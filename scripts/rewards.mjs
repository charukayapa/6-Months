import {chromium,webkit,devices} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {titles} from '../src/model.js'
import {pathToFileURL} from 'node:url'
const server=await preview({preview:{port:4182,host:'127.0.0.1',strictPort:true}})
try{
 for(const touch of [false,true]){
 const browser=await (touch?webkit:chromium).launch(touch?{}:{channel:'chrome'})
 try{
 const p=await browser.newPage({...(touch?devices['iPhone 13']:{viewport:{width:1350,height:1050}}),deviceScaleFactor:1,timezoneId:'Asia/Colombo'})
 const errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{console.log(e);errors.push(e)})
 await p.clock.setFixedTime(new Date('2026-12-17T22:00:00+05:30'))
 const click=s=>touch?p.locator(s).tap():p.locator(s).click()
 const shot=name=>p.screenshot({path:'test-results/'+name+(touch?'-mobile':'')+'.png',fullPage:!touch})
 const button=(action,i)=>'[data-shop="'+action+'"]'+(i==null?'':'[data-i="'+i+'"]')
 const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('six-month-v1')))
 await p.goto(touch?'http://127.0.0.1:4182/':pathToFileURL('6 Month.html').toString())
 const old={name:'Amal',ready:true,start:'2026-12-16',focus:'',titles,log:{'2026-12-16':1023}}
 await p.evaluate(o=>localStorage.setItem('six-month-v1',JSON.stringify(o)),old)
 await p.reload()
 assert.match(await p.innerText('.funds'),/150/)
 await click('#rewards')
 await p.waitForSelector('.rewardRow')
 await p.waitForTimeout(350)
 await shot('rewards')
 await click(button('add'))
 await p.fill('#prizeName','Play guitar')
 await p.fill('#price','160')
 await click('#prizeForm .primary')
 assert.equal((await get()).rewards.goal,3)
 assert.equal(await p.isDisabled(button('claim',3)),true)
 await click('#today')
 await click('[data-task="0"]')
 assert.match(await p.innerText('.funds'),/160/)
 await click('.saving')
 await click(button('claim',3))
 await click('#redeem')
 assert.equal((await get()).rewards.claims.length,1)
 assert.equal(await p.isDisabled(button('claim',3)),true)
 await p.reload()
 await click('.balance')
 await click(button('undo'))
 await click('#refund')
 await click('.close')
 assert.equal((await get()).rewards.claims.length,0)
 await click(button('sky',1))
 assert.equal(await p.locator('#city').getAttribute('data-sky'),'1')
 await click(button('edit',3))
 await p.fill('#prizeName','Guitar time')
 await click('#prizeForm .primary')
 await click(button('pin',1))
 await click('#today')
 await click('[data-task="0"]')
 assert.match(await p.innerText('.funds'),/150/)
 if(!touch){
  for(let j=0;j<9;j++)await click('[data-task="'+j+'"]')
  await p.clock.setFixedTime(new Date('2026-12-18T00:00:01+05:30'))
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await click('[data-day="2026-12-17"]')
  await click('dialog [data-task="9"]')
  assert.match(await p.innerText('.dayCoins'),/100 coins.*expired/)
  await click('.close')
  for(let j=0;j<10;j++)await click('#list [data-task="'+j+'"]')
  assert.match(await p.innerText('.funds'),/400/)
  await click('#rewards')
  await click(button('claim',1));await click('#redeem')
  const exported=await get()
  await click('#settings')
  await p.setInputFiles('#restore',{name:'saved.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))})
  await click('#confirm')
  assert.deepEqual(await get(),exported)
  for(const width of [320,375,390,428,731,820,900,1024,1440]){
   await p.setViewportSize({width,height:820})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width))
  }
 }
 assert.deepEqual(errors,[])
 console.log((touch?'WebKit touch':'Chrome standalone')+' rewards passed')
 }finally{await browser.close()}
 }
}finally{server.httpServer.close()}
