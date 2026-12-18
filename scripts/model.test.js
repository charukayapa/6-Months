import test from 'node:test'
import assert from 'node:assert/strict'
import {days,end,score,stats,shift,valid,titles} from '../src/model.js'
import {initRewards,claim,checkTask,wallet,dailyCoins} from '../src/model.js'
const today='2026-12-17'
const sample=()=>initRewards({start:today,name:'',focus:'',titles,log:{}})
test('a checkbox pays once, with a reversible daily bonus',()=>{
 const data=sample()
 for(let i=0;i<10;i++)assert.equal(checkTask(data,today,i,today),i===9?60:10)
 assert.equal(wallet(data).balance,150)
 for(let i=0;i<10;i++){
  assert.equal(checkTask(data,today,i,today),-60)
  assert.equal(checkTask(data,today,i,today),60)
 }
 assert.equal(wallet(data).balance,150)
 assert.deepEqual(data.rewards.bonuses,[today])
 assert.equal(claim(data,1,today),true)
 assert.equal(claim(data,1,today),false)
 checkTask(data,today,4,today)
 assert.equal(wallet(data).balance,0)
 assert.equal(wallet(data).shortfall,60)
 checkTask(data,today,4,today)
 assert.equal(wallet(data).balance,0)
 assert.equal(valid(data),true)
})
test('midnight expires unfinished bonuses and preserves earned bonuses',()=>{
 const data=sample()
 const tomorrow=shift(today,1)
 for(let i=0;i<9;i++)checkTask(data,today,i,today)
 assert.equal(checkTask(data,today,9,tomorrow),10)
 assert.equal(dailyCoins(data,today),100)
 for(let i=0;i<10;i++)checkTask(data,tomorrow,i,tomorrow)
 assert.equal(wallet(data).balance,250)
 assert.equal(wallet(initRewards(JSON.parse(JSON.stringify(data)))).balance,250)
})
test('old perfect days get credit and invalid claims are rejected',()=>{
 const data=sample()
 delete data.rewards
 data.log[today]=1023
 assert.equal(wallet(initRewards(data)).balance,150)
 data.rewards.claims.push({day:today,name:'x',cost:-1})
 assert.equal(valid(data),false)
})
test('calendar boundaries',()=>{
 assert.equal(end('2026-12-17'),'2027-06-16')
 assert.equal(end('2024-08-31'),'2025-02-28')
 assert.equal(end('2023-08-31'),'2024-02-29')
 assert.equal(end('2026-01-01'),'2026-06-30')
 assert.equal(days('2026-01-01','2026-07-01'),181)
 assert.equal(shift('2028-02-28',1),'2028-02-29')
})
test('every subset can be completed in any order',()=>{
 for(let i=0;i<1024;i++)assert.equal(score(i),i.toString(2).split('1').length-1)
})
test('partial today preserves yesterday’s streak until midnight',()=>{
 const log={'2026-11-30':1023,'2026-12-01':1023,'2026-12-02':15}
 const s=stats(log,'2026-11-30','2027-05-29','2026-12-02')
 assert.equal(s.total,24);assert.equal(s.percent,80);assert.equal(s.full,2)
 assert.equal(s.streak,2);assert.equal(s.counts[0],3);assert.equal(s.counts[9],2)
 assert.equal(stats(log,'2026-11-30','2027-05-29','2026-12-03').streak,0)
 assert.equal(stats(log,'2026-12-01','2026-12-31','2026-12-02').percent,70)
})
test('validate backups',()=>{
 const sample={start:'2026-12-01',name:'',focus:'',titles,log:{'2026-12-01':15}}
 assert.ok(valid(sample));assert.ok(!valid({...sample,titles:[]}));assert.ok(!valid({...sample,log:{'2026-11-30':1023}}))
})
