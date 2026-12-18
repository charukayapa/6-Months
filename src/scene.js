import {taskModels} from './task-models'
import {skyWorlds} from './worlds'
// Canvas reliefs keep the app usable on devices without WebGL 2.
const sprites=[
`..rrr...rrr..
.rrwr...rwrr.
rrr..rrr..rrr
.r.rrooorr.r.
..rowwwwwor..
.rwwwwkwwwwr.
.rowwwkwwwor.
.rowwwkkkwor.
.rowwwwwwwor.
.rwwwwwwwwwr.
..rowwwwwor..
...rrrrrrr...
..kk.....kk..`,
`..............
.pppppppppppp.
.pkkkkkkkkkkp.
.pkaaaaaaaakp.
.pkakkkkkkakp.
.pkakgkkkkakp.
.pkakkgkkkakp.
.pkakgkwwkakp.
.pkkkkkkkkkkp.
.pppppppppppp.
.ssssssssssss.
sswwwwwwwwwwss
pppppppppppppp`,
`..............
..wwww..wwww..
.wccccwwccccw.
bwccccwwccccwb
bwssccwwssccwb
bwccccwwccccwb
bwssscwwssscwb
bwccccwwccccwb
bwccccwwccccwb
bwwwwwccwwwwwb
bbbbbbwWbbbbbb
.bbbbbbbbbbbb.
.......rr.....`,
`.....yyyy.....
...yyyyyyyy...
..yywwwwyyyy..
.yywyyyyyyyyo.
.ywyyyooyyyyo.
yyyyoowwooyyoo
yyyoyyoyyyyyoo
yyyyoowwooyyoo
yyyyyyoyyoyyoo
.yyyooowoyyoo.
.yyyyyoooyyoo.
..yyyyyyyyoo..
...ooooooo....
.....oooo.....`,
`..........bb..
.........bwbb.
........bbwbbb
.......b.bb.bb
......bb..bb..
.....swbb..b..
....sws.bb....
..bsws........
.bbbs.........
bbbbbb........
.bb.bbb.......
..bb.b........
...bb.........`,
`......aa......
....aawwaa....
..aawggggwaa..
.awggggggggwa.
.awggggggggwa.
.awggggggwgga.
.awgggggwwgga.
.aaggwgwwggaa.
..aggwwwggga..
..aaggggggaa..
...aaggggaa...
....aaggaa....
......aa......`,
`......yy......
..y........y..
.....yyyy.....
...yyywwyyy...
..yywyyyyyyy..
..yyyyyyyyyy..
y.yyywwwwyyy.y
..oyyywwyyyo..
...oyywwyyo...
....oyyyyo....
....ssssss....
....pppppp....
.....ssss.....`,
`..............
..pppppppppp..
.pwwwwwwwwwwp.
pwwwwwwwwwwwwp
pwwwwwwwwwwwwp
pwwppwwppwwpwp
pwwppwwppwwpwp
pwwwwwwwwwwwwp
.pwwwwwwwwwwp.
..ppwwwwpppp..
...pwwpp......
...ppp........`,
`..........rrr.
........wwrrr.
.......wwwwrr.
......wbbwww..
.....wbabwss..
...rrwbbwws...
..rrrwwwwss...
.r..sswwsr....
....bbssrr....
...y.b..r.....
..oyo..r......
.oyo..........
.o............`,
`.....ppp......
...pppw....y..
..pppw....yyy.
.pppw......y..
.pppw.........
ppppw.........
pppppw........
ppppppw.......
.ppppppww...p.
.pppppppppppp.
..pppppppppp..
...pppppppp...
.....pppp.....`
]
const palette={r:'#ff6871',o:'#e38842',y:'#ffcf53',a:'#68e5ff',b:'#659bff',p:'#bc95ff',s:'#b8bbd8',k:'#393453',g:'#39caae',w:'#fff5e9',c:'#f7dca3'}
const colors=new Map()
function shade(c,n){
 // Cache the static palette and quantize only the animated glow.
 const id=c+Math.round(n*100)
 if(!colors.has(id)){
  const rgb=c.startsWith('#')?c.match(/\w\w/g).map(x=>parseInt(x,16)):c.match(/\d+/g).map(Number)
  colors.set(id,'rgb('+rgb.map(x=>Math.min(255,Math.round(x*n))).join(',')+')')
 }
 return colors.get(id)
}
const models=sprites.map((s,i)=>{
 const rows=s.toLowerCase().split('\n'), cells=[]
 rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
  if(ch==='.')return
  const z=(ch==='w'||ch==='k'&&i===0||ch==='o'&&i===3)?1.7:1
  cells.push({x:x-row.length/2,y:y-rows.length/2,z,c:palette[ch],ch})
 }))
 return cells
})
function draw(canvas,time){
 const i=+canvas.dataset.model, ctx=canvas.getContext('2d')
 const t=time*0.002+i, wave=Math.sin(t),active=canvas.closest('button')?.matches(':hover')
 let yaw=.27+.18*wave, tilt=.17, roll=0, lift=wave*.38
 switch(i){
 case 0:roll=.11*Math.sin(9*t)*Math.max(0,Math.cos(t));break
 case 1:tilt+=.1*wave;break
 case 2:yaw=.36*wave;break
 case 3:yaw=t*.85;break
 case 4:lift=wave*1.35;roll=.16*wave;break
 case 5:yaw=.55*wave;break
 case 6:roll=wave*.13;break
 case 7:lift=-Math.abs(wave);break
 case 8:lift=wave*1.1;tilt=.24+.12*wave;break
 case 9:roll=.22*wave;break
 }
 if(active)yaw+=.4*Math.sin(t*2)
 yaw+=Number(canvas.dataset.yaw||0)
 tilt+=Number(canvas.dataset.pitch||0)
 ctx.clearRect(0,0,100,100)
 const a=Math.cos(yaw),b=Math.sin(yaw),d=Math.cos(tilt),e=Math.sin(tilt)
 function point(x,y,z){
   const X=x*a+z*b,Y=y*d+(x*b-z*a)*e
   return [50+5.55*(X*Math.cos(roll)-Y*Math.sin(roll)),50+5.55*(Y*Math.cos(roll)+X*Math.sin(roll)+lift)]
 }
 const face=(color,...p)=>{
   ctx.beginPath();p.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath()
   ctx.lineWidth=.78;ctx.strokeStyle=ctx.fillStyle=color;ctx.stroke();ctx.fill()
 }
 const order=({x,y})=>-x*b+y*e
 const cells=models[i].slice().sort((x,y)=>order(x)-order(y))
 for(const cell of cells){
  let {x,y,z,c,ch}=cell
  if(i===6&&ch==='y'||i===1&&ch==='a')c=shade(c,1+wave*.17)
  if(i===8&&ch==='o'&&Math.sin(t*11)<0)continue
  if(i===7&&ch==='p'&&Math.abs(y)<1.1&&Math.sin(t*3+x)<0)c='#fff5e9'
  let front=a>=0?z:-z,side=b>0?-z:z,edge=b>0?0:1
  const X=x+edge
  face(shade(c,.62),point(X,y,-z),point(X,y,z),point(X,y+1,z),point(X,y+1,-z))
  face(shade(c,1.18),point(x,y,-z),point(x+1,y,-z),point(x+1,y,z),point(x,y,z))
  face(c,point(x,y,front),point(x+1,y,front),point(x+1,y+1,front),point(x,y+1,front))
 }
}
export function scene(){
 let models,worlds=skyWorlds()
 try{models=taskModels()}catch(e){console.warn('Using canvas tasks',e)}
 let canvas=document.querySelector('#rain'),ctx=canvas.getContext('2d')
 let w,h,drops=[],lights=[]
 const resize=()=>{
  w=canvas.width=canvas.clientWidth;h=canvas.height=canvas.clientHeight;wasStill=false
  drops=Array.from({length:Math.floor(w*h/1650)},()=>[Math.random()*w,Math.random()*h,Math.random()+.35])
  lights=Array.from({length:54},()=>[w*(.18+Math.random()*.49),h*(.4+Math.random()*.31),Math.random()*20])
 }
 new ResizeObserver(resize).observe(canvas)
 let last=-1000,wasStill=false,oldSky=-1
 function frame(time){
  requestAnimationFrame(frame)
  const still=document.body.classList.contains('still')
  if(time-last<40)return
  const i=Number(canvas.parentElement.dataset.sky)
  const nodes=[...document.querySelectorAll(document.querySelector('dialog[open]')?'dialog[open] [data-model]':'#list [data-model]')]
  if(wasStill&&still&&i===oldSky&&nodes.every(c=>c.dataset.painted))return
  oldSky=i
  wasStill=still;last=time
  if(scrollY<h||still){
   try{worlds(i,time,still)}catch(e){console.warn('Using sky artwork',e);document.querySelector('#world3d').hidden=true;worlds=()=>{}}
   ctx.clearRect(0,0,w,h)
   if(!still&&i===0){
    for(let [x,y,s] of drops){
     const Y=(y+time*s*.26)%h,X=x-Y*.09
     ctx.fillStyle='rgba(220,214,255,'+s*.25+')'
     ctx.fillRect(X,Y,1,7*s)
    }
    for(let [x,y,t] of lights){
     ctx.fillStyle='rgba(255,195,171,'+Math.max(0,Math.sin(time*.001+t)*.9)+')'
     ctx.fillRect(x,y,2,2)
    }
    // A distant commuter train crosses the bridge.
    ctx.save();ctx.beginPath();ctx.rect(.399*w,.464*h,.265*w,.034*h);ctx.clip()
    for(let j=0;j<9;j++){
     const x=((time*.000025)% .52+.26)*w-j*.017*w,y=.481*h
     ctx.fillStyle='#584067';ctx.fillRect(x,y,.016*w,.013*h)
     ctx.fillStyle='#ffd697'
     for(let k=0;k<4;k++)ctx.fillRect(x+w*.0037*k,y+1,w*.0024,h*.006)
    }
    ctx.restore()
   }else if(!still){
    // Blossoms, snow and drifting lights sit in front of the scenery.
    const petals=i===2,snow=i===3
    for(const [x,y,s] of drops.slice(0,petals?57:snow?122:75)){
     const a=time*.001*s+x
     const Y=(y+time*s*(petals?.044:snow?.032:.003))%h
     const X=(x+Math.sin(a)*17+(petals?time*.018:0))%w
     if(!petals&&!snow&&Y>h*.48)continue
     ctx.fillStyle=petals?'#ffcfdf':'#fffce7'
     ctx.globalAlpha=.53+.34*Math.sin(a*2)
     if(petals||snow){
      ctx.beginPath();ctx.ellipse(X,Y,s*(petals?5:1.8),s*1.7,a,0,Math.PI*2);ctx.fill()
     }else{
      ctx.fillRect(X,Y,2*s,2*s)
      if(s>1.24){ctx.fillRect(X-2,Y+1,7,1);ctx.fillRect(X+1,Y-3,1,9)}
     }
    }
    ctx.globalAlpha=1
   }
  }
  const visible=nodes.filter(c=>{
   const box=c.getBoundingClientRect()
   return box.bottom>0&&box.top<innerHeight||!c.dataset.painted||still
  })
  if(!visible.length)return
  if(models){
   try{models(visible,time,still);return}catch(e){console.warn('Using canvas tasks',e);models=null}
  }
  for(const c of visible){
   const g=c.getContext('2d')
   g.save();g.scale(c.width/100,c.height/100);draw(c,still?0:time);g.restore();c.dataset.painted='canvas'
  }
 }
 requestAnimationFrame(frame)
}
