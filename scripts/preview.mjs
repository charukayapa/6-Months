import {chromium} from 'playwright'
import {preview} from 'vite'
const server=await preview({preview:{port:4182,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 page.on('pageerror',console.log);page.on('console',m=>console.log(m.text()))
 await page.goto('http://127.0.0.1:4182/')
 await page.evaluate(()=>document.fonts.ready)
 for(const [width,height] of [[1440,1050],[390,844],[1024,768]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(360)
  await page.screenshot({path:'test-results/'+width+'.png'})
 }
}finally{await browser.close();server.httpServer.close()}
