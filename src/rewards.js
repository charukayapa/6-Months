import {activeSky,claim,dailyCoins,score,shift,skies,wallet} from './model'

const pixel=(rows,colors)=>'<svg aria-hidden="true" class="pixel" shape-rendering="crispEdges" viewBox="0 0 '+rows[0].length+' '+rows.length+'">'+rows.map((row,y)=>[...row].map((c,x)=>colors[c]?'<rect width="1" height="1" x="'+x+'" y="'+y+'" fill="'+colors[c]+'"/>':'').join('')).join('')+'</svg>'
const gold={y:'#ffca50',o:'#dc792e',l:'#fff298',w:'#fffad9',b:'#804334',p:'#9662bb',v:'#573872',a:'#d198ff',k:'#281d45'}
export const coin=pixel(['...yyyy...','..lllyyy..','.lwoooyyo.','yloyyyooyo','ylyylyyoyo','ylylllyoyo','yoyylyyoyo','.yoyyyoyo.','..yoooyo..','...oooo...'],gold)
const chest=pixel([
'....yyy......yyy....',
'..llwwlllllllwwlll..',
'.lyyylpppppppplyyyy.',
'.lyyylappppppplyyyy.',
'.yppooyyyyyyyyoppyy.',
'.yvvoyywwwwwwyyovvy.',
'.oooooyykkkkyyooooo.',
'.ypppoyyykkyyyopppy.',
'.ypppoyyyyyyyyopppy.',
'.yppppooooooooppppy.',
'.yppppppppppppppppy.',
'.yvvvvvvvvvvvvvvvvy.',
'.yyyyyyyyyyyyyyyyyy.',
'..oo............oo..'],gold)

export function rewardUI({state,open,icon,safe,nice,update,notify}){
 function applySky(){
  const i=activeSky(state().data),city=document.querySelector('#city')
  city.dataset.sky=i
  city.className='sky'+i
 }
 function strip(k,dialog){
  const {data,today}=state(),r=data.rewards,n=score(data.log[k])
  const amount=dailyCoins(data,k),w=wallet(data),item=r.items[r.goal]
  const detail=amount===150?'All ten done · 50 bonus earned':k<today&&!r.bonuses.includes(k)?'50-coin bonus expired':'+10 per task · +50 for all ten'
  if(dialog)return `<div class="dayCoins" role="status">${coin} ${amount} coins · ${detail}</div>`
  return `<a class="saving" href="#rewards">
   ${chest}<span class="target"><strong>${item?safe(item.name):'Choose a reward'}</strong>
   <small>${detail}</small></span>
   <span class="funds">${coin}<span>${w.balance.toLocaleString('en-US')}${!item?'':w.balance<item.cost?'<em> / '+item.cost.toLocaleString('en-US')+'</em>':'<em> · Ready</em>'}</span>${icon('chevron-right')}</span>
  </a>`
 }
 function hero(){
  const w=wallet(state().data)
  return `<p>What are you saving for?</p>
    <button class="journey balance" data-shop="history">${coin} ${w.balance.toLocaleString('en-US')} coins <span>·</span> History ${icon('chevron-right')}</button>`
 }
 function picker(){
  const {data}=state(),earned=wallet(data).earned,selected=activeSky(data)
  return `<div class="skies">${skies.map(([name,threshold],i)=>{
   const locked=earned<threshold,active=i===selected
   return `<button data-shop="sky" data-i="${i}" aria-pressed="${active}" ${locked?'disabled':''}>
    <span class="swatch sky${i}"></span>${i>=4?'<span class="badge3d">3D</span>':''}<span>${safe(name)}<small>${locked?(threshold-earned).toLocaleString('en-US')+' more coins':active?'Active':'Apply'}</small></span>
    ${locked?icon('lock-keyhole'):active?icon('check'):''}</button>`
  }).join('')}</div>`
 }
 function page(){
  const {data,today,eligible}=state(),r=data.rewards,w=wallet(data),prev=shift(today,-1)
  const n=score(data.log[today])
  const missed=eligible(prev)&&dailyCoins(data,prev)<150
  const status=!eligible(today)?'Outside your journey':n===10?'Bonus earned!':(10-n)+' task'+(n===9?'':'s')+' left today'
  return `<div class="shopColumn"><section class="panel shop">
   <div class="taskhead"><h2>${icon('gift')}My rewards</h2><button data-shop="add" class="add">${icon('plus')}Add</button></div>
   <p>Star a reward to track it on Today. You choose the treat and its price.</p>
   ${w.shortfall?`<p role="status">After your task edits, the next ${w.shortfall} coins cover rewards already claimed.</p>`:''}
   ${r.items.map(({name,cost},i)=>{
    const pinned=i===r.goal,ready=w.balance>=cost
    return `<div class="rewardRow">
     <button class="pin" aria-pressed="${pinned}" aria-label="Track ${safe(name)}" data-shop="pin" data-i="${i}">${icon('star')}</button>
     <div class="rewardName"><strong>${safe(name)}</strong><small>${coin}${cost} coins</small></div>
     <button class="buy" data-shop="claim" data-i="${i}" ${ready?'':'disabled'}>${ready?'Redeem':(cost-w.balance+w.shortfall)+' to go'}</button>
     <button aria-label="Edit ${safe(name)}" class="editReward" data-shop="edit" data-i="${i}">${icon('pencil')}</button>
    </div>`
   }).join('')}
   ${!r.items.length?'<button class="primary wide" data-shop="add">Create your first reward</button>':''}
   <button data-shop="history" class="more">Coin history ${icon('arrow-right')}</button>
  </section>
  <section class="panel shop" id="skies"><div class="taskhead"><h2>${icon('sparkles')}City skies</h2><span class="count">${skies.filter(([,cost])=>cost<=w.earned).length} / ${skies.length}</span></div>
  <p>${w.earned.toLocaleString('en-US')} coins earned. Spend freely and keep your skies.</p>
  ${picker()}</section></div>
  <aside><section class="panel bonus">
   <div class="bonusTitle">${chest}<div><h2>Daily bonus</h2><strong>${status}</strong></div></div>
   <div class="slots">${Array.from({length:10},(_,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('')}</div>
   <p>Each task earns <strong>10 coins</strong>. Finish all ten before local midnight for <strong>50 extra</strong>. Miss one and the bonus expires.</p>
   ${missed?'<div class="missed">Yesterday · '+dailyCoins(data,prev)+' earned · 50 bonus missed</div>':''}
   <a href="#today" class="more">Today’s tasks ${icon('arrow-right')}</a>
  </section>
  <section class="panel shop"><h2>${icon('chart-no-axes-column')}Coin totals</h2>
   <div class="numbers"><div><strong>${w.earned}</strong>Earned</div><div><strong>${w.spent}</strong>Spent</div><div><strong>${w.balance}</strong>Available</div></div>
  </section></aside>`
 }
 function history(){
  const {data,today}=state(),r=data.rewards,w=wallet(data)
  const rows=r.claims.map((x,i)=>({day:x.day,title:safe(x.name),value:'−'+x.cost,i})).reverse()
  for(const day of Object.keys(data.log)){
   const earned=dailyCoins(data,day),n=score(data.log[day])
   rows.push({day,title:n+' / 10 tasks'+(earned===150?' · +50 bonus':day<today&&!r.bonuses.includes(day)?' · Bonus missed':''),value:'+'+earned})
  }
  rows.sort((a,b)=>b.day.localeCompare(a.day))
  open('Coin history',`<p>${w.earned} earned · ${w.spent} spent · ${w.balance} available</p>
  ${rows.length?rows.map(x=>`<div class="entry"><div>${x.title}<small>${nice(x.day)}</small></div><strong>${x.value}</strong>
   ${x.i===r.claims.length-1?'<button data-shop="undo" class="add">Undo</button>':''}</div>`).join(''):'<p>Check off your first task to earn 10 coins.</p>'}
  <p>Unchecking a task reverses its coins. Past edits earn task coins, but can’t unlock an expired bonus.</p>`)
 }
 function edit(i){
  const r=state().data.rewards,item=r.items[i]
  open(item?'Edit reward':'Add a reward',`<form id="prizeForm">
   <label>What would you enjoy?<input required maxlength="60" id="prizeName" placeholder="An afternoon at the arcade" value="${item?safe(item.name):''}"></label>
   <label>Price in coins<input type="number" inputmode="numeric" id="price" required min="1" max="27000" step="1" value="${item?.cost??150}"></label>
   <p>10 coins per task · 150 coins for a perfect day</p>
   <button class="primary wide">Save reward</button>
   ${item?'<button type="button" data-shop="delete" data-i="'+i+'" class="remove wide">Remove reward</button>':''}</form>`)
  const name=document.querySelector('#prizeName')
  name.oninput=()=>name.setCustomValidity('')
  document.querySelector('#prizeForm').onsubmit=e=>{
   e.preventDefault()
   if(!name.value.trim()){name.setCustomValidity('Enter a name for your reward.');name.reportValidity();return}
   const value={name:name.value.trim(),cost:document.querySelector('#price').valueAsNumber}
   if(item)r.items[i]=value
   else r.goal=r.items.push(value)-1
   update();notify(item?'Reward saved':'New reward added to Today')
  }
 }
 function click(b){
  const {data,today}=state(),r=data.rewards,w=wallet(data),i=Number(b.dataset.i),item=r.items[i]
  switch(b.dataset.shop){
   case 'history':history();break
   case 'pin':r.goal=i;update();notify('Tracking '+item.name);break
   case 'sky':if(w.earned>=skies[i][1]){r.sky=i;update();window.scrollTo({top:0,behavior:data.still?'instant':'smooth'})}break
   case 'add':case 'edit':edit(i);break
   case 'delete':
    open('Remove reward?',`<p>Remove ${safe(item.name)} from your list? Past claims will stay in your history.</p><button class="primary wide" id="removePrize">Remove</button>`)
    document.querySelector('#removePrize').onclick=()=>{
     r.items.splice(i,1);r.goal=i===r.goal?0:r.goal>i?r.goal-1:r.goal;update()
    };break
   case 'claim':
    if(w.balance<item.cost)return
    open('Redeem reward?',`<div class="prize">${chest}<strong>${safe(item.name)}</strong></div>
     <p>Spend ${item.cost} coins and keep ${w.balance-item.cost}. This records your reward here. You arrange the treat yourself.</p>
     <button class="primary wide" id="redeem">Redeem for ${item.cost} coins</button>`)
    document.querySelector('#redeem').onclick=()=>{
     if(claim(data,i,today)){update();notify('Enjoy your reward! · '+(w.balance-item.cost)+' coins left')}
    };break
   case 'undo':{
    const x=r.claims.at(-1)
    open('Undo last redemption?',`<p>Return ${x.cost} coins for ${safe(x.name)}?</p><button class="primary wide" id="refund">Undo redemption</button>`)
    document.querySelector('#refund').onclick=()=>{r.claims.pop();update();history()}
    break
   }
  }
 }
 return {hero,page,picker,strip,click,applySky}
}
