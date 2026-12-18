import {createServer} from 'vite'
import {chromium} from 'playwright'
import sharp from 'sharp'
const server=await createServer({server:{host:'127.0.0.1',port:4194,strictPort:true,open:false}})
server.middlewares.stack.unshift({route:'/capture.html',handle:(req,res)=>{
 res.setHeader('Content-Type','text/html');res.end('<html><body style="margin:0"><canvas style="width:1500px;height:500px" id="world3d"></canvas></body></html>')
}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1500,height:500}})
 p.on('console',e=>console.log(e.text().slice(0,800)))
 p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:4194/capture.html')
 await p.evaluate(async()=>{const {skyWorlds}=await import('/src/worlds.js');window.draw=skyWorlds()})
 for(let i=4;i<=7;i++){
  const url=await p.evaluate(n=>{
   window.draw(n,1200,false)
   const c=document.querySelector('canvas')
   if(c.hidden||!c.dataset.rendered)throw Error('WebGL required to bake thumbnails')
   return c.toDataURL()
  },i)
  await sharp(Buffer.from(url.split(',')[1],'base64')).webp({quality:91}).toFile('public/sky'+i+'.webp')
  console.log('Rendered sky',i)
 }
}finally{await browser.close();await server.close()}
