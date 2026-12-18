import '@fontsource/jersey-10/latin-400.css'
import '@fontsource-variable/dm-sans/wght.css'
import './style.css'
import './rewards.css'
import {Gift,Plus,LockKeyhole,Box,CloudMoon} from 'lucide'
import {initRewards,checkTask,wallet,skies} from './model'
import {rewardUI} from './rewards'
import {createIcons,House,ChartNoAxesColumn,Settings,Play,Pause,CalendarDays,ListChecks,ChevronLeft,ChevronRight,ArrowRight,Check,X,Flame,Sparkles,CloudRain,Volume2,Music2,Download,Upload,Pencil,Smartphone,ExternalLink,Star,ArrowLeft,Sunrise,SlidersHorizontal,CalendarCheck,Headphones} from 'lucide'
import {key,date,shift,month,lengthOfMonth,days,end,titles,score,stats,valid} from './model'
import {scene} from './scene'
import {tracks,sound,toggle,isPlaying,levels,choose} from './audio'

const $=x=>document.querySelector(x), modal=$('#modal')
const icons=()=>createIcons({icons:{Box,CloudMoon,Gift,Plus,LockKeyhole,House,ChartNoAxesColumn,Settings,Play,Pause,CalendarDays,ListChecks,ChevronLeft,ChevronRight,ArrowRight,Check,X,Flame,Sparkles,CloudRain,Volume2,Music2,Download,Upload,Pencil,Smartphone,ExternalLink,Star,ArrowLeft,Sunrise,SlidersHorizontal,CalendarCheck,Headphones},attrs:{'aria-hidden':'true'}})
const icon=s=>'<i data-lucide="'+s+'"></i>'
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const storeKey='six-month-v1'
const read=()=>{try{return JSON.parse(localStorage.getItem(storeKey))}catch{return null}}
try{
 const prefs=JSON.parse(localStorage.getItem('six-month-audio'))
 if(prefs&&tracks[prefs.track]&&Number.isInteger(prefs.track)){
  choose(prefs.track)
  for(const k of ['volume','rain'])if(Number.isFinite(prefs[k])&&prefs[k]>=0&&prefs[k]<=1)sound[k]=prefs[k]
 }
}catch{}
function saveSound(){
 try{localStorage.setItem('six-month-audio',JSON.stringify(sound))}catch{}
}
const initial={name:'',focus:'',start:key(),titles,log:{},still:matchMedia('(prefers-reduced-motion: reduce)').matches}
let data=initRewards(read()||initial), today=key(), viewing=month(today),selected=today,summary=false,shopping=false
if(!data.ready)data.start=today
const save=()=>{
 try{localStorage.setItem(storeKey,JSON.stringify(data))}
 catch{notify('Could not save on this device. Export a backup from Settings.')}
}
const fmt=(k,opt)=>date(k).toLocaleDateString('en-US',opt)
const monthName=k=>fmt(k,{year:'numeric',month:'long'})
const nice=k=>fmt(k,{year:'numeric',month:'short',day:'numeric'})
const dayName=k=>fmt(k,{weekday:'long',month:'long',day:'numeric',year:'numeric'})
const limit=()=>end(data.start)
const eligible=k=>k>=data.start&&k<=limit()&&k<=today
const count=k=>score(data.log[k])
const rewards=rewardUI({state:()=>({data,today,eligible}),open,icon,safe,nice,notify,
 update:()=>{modal.close();render();save()}})
function resetView(){
 selected=[data.start,today,limit()].sort()[1];viewing=month(selected)
}
resetView()
let timeout
function notify(text){
 const toast=$('#toast')
 toast.textContent=text;toast.classList.add('show')
 clearTimeout(timeout);timeout=setTimeout(()=>toast.classList.remove('show'),3000)
}
function open(title,html){
 modal.innerHTML='<header><h2 id="heading">'+title+'</h2><button class="round close" aria-label="Close">'+icon('x')+'</button></header>'+html
 modal.querySelector('.close').onclick=()=>modal.close()
 icons();if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal){
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
}}
function setup(then){
 open(data.ready?'Your journey':'Begin your journey',`
 <form id="profile">
 <label>What should we call you?<input id="name" placeholder="Your name" maxlength="32" autocomplete="given-name" value="${safe(data.name)}"></label>
 <label>When will you start?<input type="date" required id="start" value="${data.start}" min="2000-01-01" max="2099-06-30"></label>
 <label>What do you want to achieve? <small>Optional</small><input id="focus" maxlength="120" placeholder="Your six-month goal" value="${safe(data.focus)}"></label>
 <p id="range"></p>
 <button class="primary wide">${data.ready?'Save changes':'Start my journey'} ${icon('arrow-right')}</button>
 </form>`)
 const start=$('#start')
 const range=()=>{$('#range').textContent=start.value?'Your journey runs from '+nice(start.value)+' through '+nice(end(start.value))+'.':''}
 start.oninput=range;range()
 $('#profile').onsubmit=e=>{
  e.preventDefault()
  if(Object.keys(data.log).some(k=>data.log[k]&&(k<start.value||k>end(start.value)))){
   $('#range').textContent='Choose dates that include all your tracked days.';return
  }
  Object.assign(data,{ready:true,start:start.value,name:$('#name').value.trim(),focus:$('#focus').value.trim()})
  save();modal.close();resetView();render()
  if(typeof then==='function')then()
 }
}
function hero(){
 const hour=new Date().getHours(),greet=hour<5?'Good night':hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'
 const title=shopping?'Your rewards':summary?'Your progress':greet+(data.name?', '+safe(data.name):'')
 let day=days(data.start,today)+1, span=days(data.start,limit())+1
 $('#hero').innerHTML=`<div class="date">${icon('calendar-days')}${dayName(today)}</div>
 <h1 class="${title.length>26?'long':''}">${title}<span class="stars" aria-hidden="true"></span></h1>
 `+(shopping?rewards.hero():`<p>${safe(data.focus||'Everything can change in six months.')}</p>
 ${data.ready?`<button class="journey" id="begin">${icon('sparkles')}${day<1?'Starts '+nice(data.start):day>span?'Journey complete':'Day '+day+' of '+span}<span>·</span> ${nice(data.start)} – ${nice(limit())}</button>`:
 '<button class="primary" id="begin">Start my journey '+icon('arrow-right')+'</button>'}`)
 if(!shopping)$('#begin').onclick=()=>setup()
 $('#hero').insertAdjacentHTML('beforeend','<button id="chooseSky" aria-label="Choose city sky">'+icon('cloud-moon')+'<span>'+skies[Number($('#city').dataset.sky)][0]+'</span>'+icon('chevron-right')+'</button>')
 $('#chooseSky').onclick=()=>open('City skies',rewards.picker())
}
function tasks(k,dialog=false){
 let n=count(k)
 return `<div class="taskhead"><h2>${icon('list-checks')}${dialog?'Daily tasks':k===today?"Today’s tasks":nice(k)}</h2>
 ${dialog?'':'<button id="viewModels" aria-label="Open 3D task viewer">'+icon('box')+'3D view</button>'}
 <span class="count">${n} <span>/ 10</span></span></div>
 <div class="meter"><div style="width:${n*10}%"></div></div>
 <div class="rewardStrip">${rewards.strip(k,dialog)}</div>
 <div class="tasklist">${data.titles.map((label,i)=>`
 <button class="task" role="checkbox" aria-checked="${!!(data.log[k]&(1<<i))}" data-task="${i}" data-date="${k}" ${eligible(k)?'':'disabled'}>
 <canvas aria-hidden="true" width="100" height="100" data-model="${i}"></canvas>
 <span>${safe(label)}</span><span class="check">${icon('check')}</span></button>`).join('')}</div>`
}
function viewModel(i){
 const done=!!(data.log[selected]&(1<<i))
 open('Task '+(i+1)+' of 10',`<div class="showcase">
 <button id="previousModel" class="round" aria-label="Previous task">${icon('chevron-left')}</button>
 <canvas width="384" height="384" data-model="${i}" data-viewer></canvas>
 <button id="nextModel" class="round" aria-label="Next task">${icon('chevron-right')}</button>
 </div><div class="focusTitle">${safe(data.titles[i])}<small>Drag to rotate</small></div>
 <button id="markModel" class="primary wide" ${eligible(selected)?'':'disabled'}>${done?'Undo completion':'Complete task'} ${icon('check')}</button>`)
 $('#previousModel').onclick=()=>viewModel((i+9)%10)
 $('#nextModel').onclick=()=>viewModel((i+1)%10)
 const canvas=modal.querySelector('canvas')
 let x,y
 canvas.onpointerdown=e=>{x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  canvas.dataset.yaw=Number(canvas.dataset.yaw||0)+(e.clientX-x)*.018
  canvas.dataset.pitch=Math.max(-1.2,Math.min(1.2,Number(canvas.dataset.pitch||0)+(e.clientY-y)*.018))
  x=e.clientX;y=e.clientY
  delete canvas.dataset.painted
 }
 $('#markModel').onclick=()=>{
  modal.close()
  toggleTask($('#list [data-task="'+i+'"]'))
 }
}
function calendar(){
 const offset=date(viewing).getDay(),total=lengthOfMonth(viewing)
 const prev=month(viewing,-1),next=month(viewing,1)
 const current=month(today)
 const min=[month(data.start),current].sort()[0],max=[month(limit()),current].sort()[1]
 return `<div class="calhead"><h2>${icon('calendar-days')}${monthName(viewing)}</h2><div class="arrows">
 <button aria-label="Previous month" data-month="${prev}" ${viewing<=min?'disabled':''}>${icon('chevron-left')}</button>
 <button aria-label="Next month" data-month="${next}" ${viewing>=max?'disabled':''}>${icon('chevron-right')}</button></div></div>
 <div class="grid">
 ${'Sun Mon Tue Wed Thu Fri Sat'.split(' ').map(w=>'<small>'+w+'</small>').join('')}
 ${'<span></span>'.repeat(offset)}
 ${Array.from({length:total},(_,i)=>{
  const k=shift(viewing,i),n=count(k),label=nice(k)+' · '+n+' of 10'
  return `<button class="day shade${n} ${k===today?'current':''}" data-day="${k}" aria-label="${label}" title="${label}" ${eligible(k)?'':'disabled'}>${i+1}</button>`
 }).join('')}</div>
 <div class="legend">Less ${[0,2,4,6,8,10].map(n=>'<i class="shade'+n+'"></i>').join('')}More</div>`
}
function monthly(){
 const first=viewing<data.start?data.start:viewing, last=shift(month(viewing,1),-1)
 const st=stats(data.log,first,last>limit()?limit():last,today)
 return `<h2>${icon('chart-no-axes-column')}Monthly progress</h2>
 <div class="numbers"><div><strong>${st.percent}%</strong>Completion</div><div><strong>${st.full}</strong>Perfect days</div><div><strong>${st.best}</strong>Best streak</div></div>
 ${!summary?`<a class="more" href="#progress">View progress ${icon('arrow-right')}</a>`:''}`
}
function report(){
 let st=stats(data.log,data.start,limit(),today)
 return `<h2>${icon('sparkles')}Six-month overview</h2>
 <p>${nice(data.start)} – ${nice(limit())}</p>
 <div class="numbers"><div><strong>${st.percent}%</strong>Completion</div><div><strong>${st.full}</strong>Perfect days</div><div><strong>${st.streak}</strong>Current streak</div></div>
 <p>Each task counts equally. A perfect day means all ten. Your streak counts consecutive perfect days.</p>
 <h2>${icon('list-checks')}Task consistency</h2>
 ${data.titles.map((label,i)=>`<div class="metric"><span>${safe(label)}</span><strong>${st.counts[i]} / ${st.elapsed}</strong></div><div class="meter"><div style="width:${100*st.counts[i]/(st.elapsed||1)}%"></div></div>`).join('')}`
}
function render(){
 summary=location.hash==='#progress'
 shopping=location.hash==='#rewards'
 rewards.applySky()
 document.body.classList.toggle('still',!!data.still)
 $('#today').classList.toggle('active',!summary&&!shopping);$('#progress').classList.toggle('active',summary)
 $('#rewards').classList.toggle('active',shopping)
 hero()
 $('#dashboard').innerHTML=shopping?rewards.page():`<section id="list" class="panel">${summary?report():tasks(selected)}</section>
 <aside><section class="panel" id="calendar">${calendar()}</section>
 <section class="panel" id="monthly">${monthly()}</section></aside>`
 icons()
}
function toggleTask(btn){
 const k=btn.dataset.date,i=+btn.dataset.task
 if(!eligible(k))return
 if(!data.ready){setup(()=>{if(eligible(k))toggleTask(btn)});return}
 const before=wallet(data)
 const delta=checkTask(data,k,i,today)
 save()
 const inDialog=modal.open
 if(inDialog)render()
 else {
  $('#calendar').innerHTML=calendar()
  $('#monthly').innerHTML=monthly()
 }
 const area=inDialog?modal:$('#list')
 const task=area.querySelector('[data-task="'+i+'"]')
 task.setAttribute('aria-checked',String(!!(data.log[k]&(1<<i))))
 area.querySelector('.meter div').style.width=count(k)*10+'%'
 area.querySelector('.count').firstChild.textContent=count(k)+' '
 area.querySelector('.rewardStrip').innerHTML=rewards.strip(k,inDialog)
 rewards.applySky()
 const label=$('#chooseSky span')
 if(label)label.textContent=skies[Number($('#city').dataset.sky)][0]
 if(!data.still)task.querySelector('canvas').animate([{transform:'scale(1)'},{transform:'scale(1.3) rotate(-9deg)'},{transform:'scale(1)'}],{duration:350})
 if(delta>0)task.querySelector('canvas').dataset.spin=performance.now()
 icons()
 const after=wallet(data),goal=data.rewards.items[data.rewards.goal]
 const unlock=skies.find(([,cost])=>cost>before.earned&&cost<=after.earned)
 let message=delta===60?'Perfect day! +10 coins + 50 bonus':(delta>0?'+':'−')+Math.abs(delta)+' coins'
 if(goal&&before.balance<goal.cost&&after.balance>=goal.cost)message+=' · Reward ready!'
 if(unlock)message+=' · '+unlock[0]+' unlocked'
 if(!inDialog)notify(message)
 if(!data.still&&delta>0){
  const box=task.querySelector('.check')
  for(let j=0;j<(delta===60?18:7);j++){
   const dot=document.createElement('i')
   dot.className='glint';box.append(dot)
   const angle=j*2.4,distance=delta===60?65:32
   dot.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:'translate('+Math.cos(angle)*distance+'px,'+(Math.sin(angle)*distance-14)+'px) rotate(90deg)'}],{duration:620,easing:'ease-out'}).onfinish=()=>dot.remove()
  }
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(key()!==today){refresh();return}
 if(b.id==='viewModels'){
  const next=data.titles.findIndex((_,i)=>!(data.log[selected]&(1<<i)))
  viewModel(Math.max(0,next));return
 }
 if(b.dataset.shop){rewards.click(b);return}
 if(b.dataset.task!=null)toggleTask(b)
 if(b.dataset.month){
  viewing=b.dataset.month
  $('#calendar').innerHTML=calendar();$('#monthly').innerHTML=monthly();icons()
 }
 if(b.dataset.day){
  const k=b.dataset.day
  if(!data.ready){setup();return}
  open(nice(k),tasks(k,true))
 }
})
window.addEventListener('hashchange',()=>{modal.close();resetView();render();window.scrollTo(0,0)})
function editTasks(){
 open('Edit daily tasks',`<form id="edit"><p>Renaming a task keeps its history across your journey.</p>
 ${data.titles.map((t,i)=>`<label>Task ${i+1}<input required maxlength="100" pattern=".*\\S.*" value="${safe(t)}"></label>`).join('')}
 <button class="primary wide">Save tasks</button></form>`)
 $('#edit').onsubmit=e=>{
  e.preventDefault()
  data.titles=[...modal.querySelectorAll('input')].map(x=>x.value.trim());save();modal.close();render()
 }
}
function settings(){
 open('Settings',`
 <button id="profileBtn" class="option">${icon('sparkles')}Your journey ${icon('chevron-right')}</button>
 <button id="editBtn" class="option">${icon('pencil')}Edit daily tasks ${icon('chevron-right')}</button>
 <label class="option">${icon('sliders-horizontal')}Reduce motion<input type="checkbox" id="motion" ${data.still?'checked':''}></label>
 <button id="install" class="option">${icon('smartphone')}Add to iPhone Home Screen ${icon('chevron-right')}</button>
 <p>Progress is saved only in this browser or installed app. Export a backup before switching devices or clearing browser data.</p>
 <button class="option" id="export">${icon('download')}Export backup</button>
 <label class="option">${icon('upload')}Restore backup<input id="restore" type="file" accept=".json" class="visually-hidden"></label>
 <p id="error" role="alert"></p>`)
 $('#motion').onchange=e=>{data.still=e.target.checked;save();render()}
 $('#install').onclick=()=>open('Add to Home Screen','<p>Open the hosted HTTPS link on your iPhone in Safari. Tap Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.</p><p>Open the new icon once online. Use it for daily check-ins. If you started in another browser, export your backup there and restore it inside the app.</p>')
 $('#profileBtn').onclick=()=>setup()
 $('#editBtn').onclick=editTasks
 $('#export').onclick=()=>{
  const a=document.createElement('a')
  a.download='6-month-'+today+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('#restore').onchange=async e=>{
  try{
   const parsed=JSON.parse(await e.target.files[0].text())
   if(!valid(parsed))throw Error()
   open('Restore this backup?',`<p>Replace your current journey with ${Object.keys(parsed.log).length} tracked days starting ${nice(parsed.start)}?</p><button id="confirm" class="primary wide">Replace current journey</button>`)
   $('#confirm').onclick=()=>{data=initRewards({...parsed,ready:true});save();resetView();render();modal.close();notify('Backup restored')}
  }catch{$('#error').textContent='Could not read this backup. Choose a 6 Month JSON file.'}
 }
}
$('#settings').onclick=settings
function updatePlay(){
 const play=isPlaying()
 document.body.classList.toggle('playing',play)
 $('#play').setAttribute('aria-label',(play?'Pause':'Play')+' lo-fi radio')
 $('#play').innerHTML=icon(play?'pause':'play')
 if($('#audioBtn'))$('#audioBtn').innerHTML=icon(play?'pause':'play')+(play?'Pause':'Play')
 icons()
}
async function handlePlay(){
 try{await toggle();updatePlay()}catch{notify('Audio unavailable. Try reopening the app.')}
}
$('#play').onclick=handlePlay
$('#player').onclick=()=>{
 open('Lo-fi Radio',`
 <p>Original mixes</p>
 ${tracks.map((t,i)=>`<button class="option track" aria-pressed="${i===sound.track}" data-track="${i}">${icon('music-2')}${t}${icon('check')}</button>`).join('')}
 <label class="option">${icon('volume-2')}Music<input aria-label="Music volume" type="range" id="volume" value="${100*sound.volume}"></label>
 <label class="option">${icon('cloud-rain')}Rain<input aria-label="Rain volume" type="range" id="rainVol" value="${100*sound.rain}"></label>
 <button id="audioBtn" class="primary wide"></button>
 <p>Also on YouTube</p>
 ${['P0jqz-voAb0','OvhkPKY14EU'].map((v,i)=>`<a class="option" href="https://youtu.be/${v}" target="_blank" rel="noopener noreferrer">${icon('headphones')}Reference mix ${i+1}${icon('external-link')}</a>`).join('')}`)
 $('#volume').oninput=e=>{sound.volume=e.target.value/100;levels();saveSound()}
 $('#rainVol').oninput=e=>{sound.rain=e.target.value/100;levels();saveSound()}
 $('#audioBtn').onclick=handlePlay
 modal.querySelectorAll('.track').forEach((b,i)=>b.onclick=()=>{
  choose(i);saveSound();modal.querySelectorAll('.track').forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
  if(!isPlaying())handlePlay()
 })
 updatePlay()
}
function refresh(){
 const now=key()
 if(now!==today){
  today=now
  if(!data.ready)data.start=now
  resetView();modal.close();render()
 }else if(!modal.open){hero();icons()}
}
window.addEventListener('storage',e=>{
 if(e.key===storeKey&&valid(read())){data=initRewards(read());resetView();modal.close();render()}
})
setInterval(refresh,60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
render();updatePlay();scene()
if(import.meta.env.PROD&&location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notify('Offline mode unavailable'))
