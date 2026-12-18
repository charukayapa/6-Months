import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {key,shift} from '../src/model.js'
import {pathToFileURL} from 'node:url'
const server=await preview({preview:{port:4182,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(4500)
 page.on('pageerror',e=>errors.push(e));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:4182/')
 const click=s=>page.locator(s).click()
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await click('#begin')
 await page.fill('#name','Amal');await page.fill('#start',shift(key(),-32));await page.fill('#focus','Make something useful every day.')
 await page.screenshot({path:'test-results/onboard.png'})
 await click('#profile .primary')
 const colors=new Set()
 for(let n=0;n<=10;n++){
  if(n)await click('#list [data-task="'+((n*3)%10)+'"]')
  colors.add(await page.locator('.current').evaluate(el=>getComputedStyle(el).backgroundColor))
  assert.ok(await page.locator('.current').evaluate((el,n)=>el.classList.contains('shade'+n),n))
 }
 assert.equal(colors.size,11)
 await click('#list [data-task="7"]')
 await page.reload()
 assert.equal(await page.locator('[aria-checked=true]').count(),9)
 await click('[aria-label="Previous month"]')
 await click('.day:enabled >> nth=0')
 await click('dialog [data-task="3"]');await click('dialog .close')
 assert.equal(await page.locator('.shade1:not(i)').count(),1)
 await click('#progress')
 await page.setViewportSize({width:390,height:844})
 await page.screenshot({path:'test-results/progress.png',fullPage:true})
 console.log('calendar, navigation, history, 11 shades and reload passed')
 await click('#today');await click('#play')
 await page.waitForSelector('body.playing')
 await click('#player');await click('[data-track="1"]');await click('#audioBtn')
 await click('.close')
 await click('#settings');await click('#motion')
 await click('#editBtn');await page.locator('#edit input').nth(0).fill('Early start')
 await click('#edit .primary')
 assert.equal(await page.locator('#list [data-task="0"]').innerText(),'Early start')
 await click('#settings')
 const download=page.waitForEvent('download')
 await click('#export')
 const file=await (await download).path()
 await click('.close');await click('#list [data-task="7"]')
 await click('#settings');await page.setInputFiles('#restore',{name:'backup.json',mimeType:'application/json',buffer:await (await import('node:fs/promises')).readFile(file)})
 await click('#confirm')
 assert.equal(await page.locator('[aria-checked=true]').count(),9)
 console.log('radio, preferences, edit, download and restore passed')
 await page.context().setOffline(true);await page.reload()
 await page.waitForSelector('.shade9.current')
 await page.screenshot({path:'test-results/offline.png',fullPage:true})
 await page.context().setOffline(false)
 console.log('offline launch passed')
 for(const width of [320,375,390,428,731,768,820,1024,1366,1920]){
  await page.setViewportSize({width,height:812})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width))
 }
 console.log('responsive layouts passed')
 if(process.argv.includes('--standalone')){
  await page.goto(pathToFileURL('6 Month.html').toString())
  await click('#begin');await click('#profile .primary');await click('[data-task="3"]');await page.reload()
  await page.waitForSelector('.shade1.current')
  console.log('standalone HTML passed')
 }
 assert.deepEqual(errors,[])
}finally{console.log(errors);await browser.close();server.httpServer.close()}
