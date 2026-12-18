import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {titles,shift,skies} from '../src/model.js'
import {pathToFileURL} from 'node:url'
const server=await preview({preview:{port:4183,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1400,height:940},timezoneId:'Asia/Colombo'})
p.setDefaultTimeout(11000)
const errors=[]
p.on('pageerror',e=>{console.log(e);errors.push(e)})
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,300))})
const click=s=>p.locator(s).click()
const today='2026-12-18'
const profile={name:'Amal',ready:true,log:{},start:shift(today,-104),titles,focus:''}
await p.clock.setFixedTime(new Date(today+'T07:35:00+05:30'))
await p.goto('http://127.0.0.1:4183/')
await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
await p.evaluate(o=>localStorage.setItem('six-month-v1',JSON.stringify(o)),profile)
await p.reload()
await p.waitForSelector('#list [data-painted=three]')
await click('#chooseSky')
assert.equal(await p.locator('dialog [data-shop=sky]:disabled').count(),7)
await click('.close')
for(let i=0;i<5;i++)await click('#list [data-task="'+i+'"]')
await click('#chooseSky')
assert.equal(await p.locator('dialog [data-shop=sky]:disabled').count(),6)
await click('dialog [data-shop=sky][data-i="1"]')
assert.equal(await p.getAttribute('#city','data-sky'),'1')
await click('#viewModels')
const visibleModel='dialog canvas[data-painted="three"]'
for(let i=0;i<10;i++){
 await p.waitForSelector(visibleModel)
 const id=await p.getAttribute(visibleModel,'data-model')
 const before=await p.locator(visibleModel).evaluate(c=>c.toDataURL())
 await p.waitForTimeout(220)
 const after=await p.locator(visibleModel).evaluate(c=>c.toDataURL())
 assert.notEqual(before===after,true,'static model '+id)
 if(i===2)await p.screenshot({path:'test-results/task-viewer.png'})
 await p.locator(visibleModel).screenshot({path:'test-results/model'+id+'.png'})
 if(i===0){
  const b=await p.locator(visibleModel).boundingBox()
  await p.mouse.move(b.x+40,b.y+70);await p.mouse.down();await p.mouse.move(b.x+140,b.y+70,{steps:4});await p.mouse.up()
  assert.ok(Number(await p.getAttribute(visibleModel,'data-yaw'))>0)
 }
 await click('#nextModel')
}
await click('#markModel')
assert.equal(await p.locator('#list [aria-checked=true]').count(),6)
console.log('3D viewer, rotation, marking, all ten animations, first unlock passed')
for(let i=1;i<=104;i++)profile.log[shift(today,-i)]=1023
await p.evaluate(o=>localStorage.setItem('six-month-v1',JSON.stringify(o)),profile)
await p.context().setOffline(true)
await p.reload()
for(let i=0;i<8;i++){
 await click('#chooseSky')
 await click('dialog [data-shop=sky][data-i="'+i+'"]')
 assert.equal(await p.getAttribute('#city','data-sky'),String(i))
 if(i>=4)await p.waitForSelector('#world3d[data-rendered="'+i+'"]')
 await p.waitForTimeout(400)
 if(i>=4){
  const a=await p.locator('#world3d').screenshot()
  await p.waitForTimeout(300)
  assert.ok(!a.equals(await p.locator('#world3d').screenshot()),'static world '+i)
 }
 await p.screenshot({path:'test-results/world-'+i+'.png',clip:{x:0,y:0,width:1400,height:395}})
}
await p.reload();await p.waitForSelector('#world3d[data-rendered="7"]')
await click('#settings');await click('#motion');await click('.close')
await p.waitForTimeout(500)
const photo=()=>p.locator('#world3d').screenshot()
const still=await photo();await p.waitForTimeout(300);assert.ok((await photo()).equals(still))
console.log('All skies loaded offline, persistence and reduced motion passed')
await p.goto(pathToFileURL('6 Month.html').toString())
await p.evaluate(o=>localStorage.setItem('six-month-v1',JSON.stringify(o)),profile);await p.reload()
await click('#chooseSky');await click('dialog [data-shop=sky][data-i="5"]')
await p.waitForSelector('#world3d[data-rendered="5"]')
await p.waitForSelector('#list [data-painted=three]')
await p.screenshot({path:'test-results/three-desktop.png',fullPage:true})
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(300)
await p.screenshot({path:'test-results/three-phone.png'})
await click('#chooseSky')
await p.screenshot({path:'test-results/sky-picker.png'})
assert.deepEqual(errors,[])
console.log('Standalone renders Three.js offline')
}finally{await browser.close();server.httpServer.close()}
