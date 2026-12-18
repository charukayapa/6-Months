export const titles=[
 'Wake up at 4:00 AM',
 'Study networking & cybersecurity',
 'Learn something new',
 'Work toward earning income',
 'Exercise',
 'Avoid porn and masturbation',
 'Research ideas that advance human civilization',
 'Practice English communication',
 'Learn a new skill',
 'Go to bed at 10:00 PM'
]
export const pad=n=>String(n).padStart(2,'0')
export const key=(d=new Date())=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
export const date=k=>new Date(k+'T12:00:00')
export const shift=(k,n)=>{let d=date(k);d.setDate(d.getDate()+n);return key(d)}
export const month=(k,n=0)=>{let d=date(k);d.setDate(1);d.setMonth(d.getMonth()+n);return key(d)}
export const lengthOfMonth=k=>date(shift(month(k,1),-1)).getDate()
export const days=(s,e)=>Math.round((date(e)-date(s))/86400000)
export function end(start){
 const m=month(start,6)
 return shift(m,Math.min(lengthOfMonth(m)+1,date(start).getDate())-2)
}
export function score(mask=0){
 let n=0
 for(let i=0;i<10;i++)n+=(mask>>i)&1
 return n
}
export function stats(log,start,stop,today){
 let total=0,full=0,elapsed=0,run=0,best=0,streak=0,counts=titles.map(()=>0)
 for(let k=start;k<=stop&&k<=today;k=shift(k,1)){
  const bits=log[k]||0, n=score(bits)
  elapsed++;total+=n
  if(n===10){full++;run++}else if(k!==today)run=0
  best=Math.max(best,run)
  if(k===today||k===shift(today,-1)||k===stop)streak=run
  counts.forEach((v,i)=>counts[i]+=bits>>i&1)
 }
 return {total,elapsed,full,best,streak,counts,percent:elapsed?Math.round(10*total/elapsed):0}
}
export function valid(data){
 return data&&typeof data.name==='string'&&data.name.length<=32&&typeof data.focus==='string'&&data.focus.length<=120&&
 typeof data.start==='string'&&/^\d{4}-\d\d-\d\d$/.test(data.start)&&key(date(data.start))===data.start&&
 Array.isArray(data.titles)&&data.titles.length===10&&data.titles.every(x=>typeof x==='string'&&x.trim()&&x.length<=100)&&
 data.log&&typeof data.log==='object'&&!Array.isArray(data.log)&&Object.entries(data.log).every(([k,n])=>k>=data.start&&k<=end(data.start)&&key(date(k))===k&&Number.isInteger(n)&&n>=0&&n<=1023)&&
 (data.rewards===undefined||validRewards(data.rewards))
}

export const skies=[
 ['Violet rain',0],
 ['Blue hour',50],
 ['Apricot dusk',300],
 ['Northern lights',1050],
 ['Floating isles',2100],
 ['Saturn rising',4500],
 ['Balloon valley',9000],
 ['Moonlit harbor',15000]
]
export function activeSky(data){
 const i=data.rewards.sky
 return wallet(data).earned>=skies[i][1]?i:0
}
const validItem=x=>x&&typeof x.name==='string'&&x.name.trim()&&x.name.length<=60&&Number.isInteger(x.cost)&&x.cost>=1&&x.cost<=27000
const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&key(date(s))===s
function validRewards(r){
 return !!r&&Array.isArray(r.items)&&r.items.every(validItem)&&
 Number.isInteger(r.goal)&&r.goal>=0&&r.goal<Math.max(1,r.items.length)&&
 Number.isInteger(r.sky)&&!!skies[r.sky]&&
 Array.isArray(r.bonuses)&&r.bonuses.every(validDay)&&
 Array.isArray(r.claims)&&r.claims.every(x=>validItem(x)&&validDay(x.day))
}
export function initRewards(data){
 // Older versions stored only checkmarks. Honor existing perfect days once.
 data.rewards??={
  items:[{name:'A favorite coffee',cost:30},{name:'Movie night',cost:150},{name:'A new book',cost:600}],
  goal:1,sky:0,claims:[],
  bonuses:Object.keys(data.log).filter(k=>data.log[k]===1023)
 }
 return data
}
export function dailyCoins(data,k){
 const n=score(data.log[k])
 return n*10+(n===10&&data.rewards.bonuses.includes(k)?50:0)
}
export function wallet(data){
 const earned=Object.keys(data.log).reduce((sum,k)=>sum+dailyCoins(data,k),0)
 const spent=data.rewards.claims.reduce((sum,x)=>sum+x.cost,0)
 return {earned,spent,balance:Math.max(0,earned-spent),shortfall:Math.max(0,spent-earned)}
}
export function checkTask(data,k,i,today){
 const before=dailyCoins(data,k)
 data.log[k]^=1<<i
 if(!data.log[k])delete data.log[k]
 // Keep the original eligibility on undo. Editing yesterday cannot create a bonus.
 if(k===today&&data.log[k]===1023&&!data.rewards.bonuses.includes(k))data.rewards.bonuses.push(k)
 return dailyCoins(data,k)-before
}
export function claim(data,index,today){
 const item=data.rewards.items[index]
 if(!item||item.cost>wallet(data).balance)return false
 data.rewards.claims.push({name:item.name,cost:item.cost,day:today})
 return true
}
