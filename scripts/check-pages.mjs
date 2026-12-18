import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {createServer} from 'node:http'
import {extname, join} from 'node:path'
import {chromium} from 'playwright'

// Match a case-sensitive project site without a dev server or SPA rewrite.
const prefix = '/6-Months/'
const files = new Set(readdirSync('docs', {recursive:true, withFileTypes:true})
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath,entry.name).replaceAll('\\','/').slice('docs/'.length)))
assert.ok(files.has('.nojekyll') && files.has('index.html'))
const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css',
  '.webmanifest':'application/manifest+json', '.webp':'image/webp', '.png':'image/png',
  '.woff':'font/woff', '.woff2':'font/woff2', '.txt':'text/plain'}
const requests = new Set()
const errors = []
const server = createServer((req,res) => {
  const url = new URL(req.url,'http://localhost')
  const name = url.pathname.slice(prefix.length) || 'index.html'
  if (!url.pathname.startsWith(prefix) || !files.has(name)) {
    errors.push('Missing asset '+url.pathname)
    res.writeHead(404).end()
    return
  }
  requests.add(name)
  res.writeHead(200, {'Content-Type':types[extname(name)] || 'application/octet-stream'})
  res.end(readFileSync(join('docs',name)))
})
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
const app = 'http://127.0.0.1:'+server.address().port+prefix
let browser
try {
  browser = await chromium.launch({channel:'chrome'})
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(app)
  await page.waitForSelector('#begin')
  const manifest = await page.locator('link[rel=manifest]').evaluate(el=>el.href)
  const info = await (await page.request.get(manifest)).json()
  for (const field of ['start_url','scope','id']) assert.equal(new URL(info[field],manifest).href,app)
  for (const icon of info.icons) assert.ok((await page.request.get(new URL(icon.src,manifest).href)).ok())
  const appleIcon = await page.locator('link[rel=apple-touch-icon]').evaluate(el=>el.href)
  assert.equal(appleIcon,app+'apple-touch-icon.png')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  assert.equal(await page.evaluate(async()=>(await navigator.serviceWorker.ready).scope),app)
  assert.deepEqual(errors,[])
  assert.deepEqual([...files].filter(f=>f!=='.nojekyll'&&!requests.has(f)),[])
  await page.tap('#begin')
  await page.tap('#profile .primary')
  await page.tap('#list [data-task="0"]')
  await page.tap('#rewards')
  await page.waitForSelector('.balance')
  await page.context().setOffline(true)
  await page.reload()
  assert.match(await page.innerText('.balance'),/10 coins/)
  await page.tap('#today')
  await page.waitForSelector('#list [data-task="0"][aria-checked=true]')
  await page.tap('#viewModels')
  await page.waitForSelector('dialog [data-painted]')
  assert.deepEqual(errors,[])
  console.log('Pages path, assets, manifest, service worker, offline navigation, saved rewards and task viewer passed.')
} finally {
  await browser?.close()
  server.close()
}
