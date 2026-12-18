import {chromium} from 'playwright'
import {titles,shift} from '../src/model.js'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({timezoneId:'Asia/Colombo',viewport:{width:1366,height:1220}})
 await page.clock.setFixedTime(new Date('2026-12-29T19:30:00+05:30'))
 const start='2026-12-01'
 const scores=[4,5,2,7,5,4,6,3,6,7,8,7,10,9,8,7,8,10,10,10,7,8,6,9,8,10,10,10,6]
 const log=Object.fromEntries(scores.map((n,i)=>[shift(start,i),(1<<n)-1]))
 await page.goto(pathToFileURL('6 Month.html').toString())
 await page.evaluate(data=>localStorage.setItem('six-month-v1',JSON.stringify(data)),{name:'Amal',start,log,focus:'',titles,ready:true})
 await page.reload()
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(380)
 await page.screenshot({path:'test-results/example-month.png'})
}finally{await browser.close()}
