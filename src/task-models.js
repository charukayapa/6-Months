import * as T from 'three'
import {shapes} from './shapes'

const cream='#fff4ce',pink='#fc5377',navy='#262144',aqua='#48dac9',gold='#ffb22e',blue='#6275ed',lilac='#bc96ff',white='#fffaff'
const tau=Math.PI*2
const {group,box,sphere,tube,disc,ring,polygon,lights}=shapes()
function star(p,c,x,y,z,r){
 const g=group(p,x,y,z)
 polygon(g,c,Array.from({length:10},(_,j)=>[Math.sin(j*Math.PI/5)*r*(j%2?.5:1),Math.cos(j*Math.PI/5)*r*(j%2?.5:1)]),0,.042,.014)
 return g
}
function clock(g){
 disc(g,pink,0,0,0,.84,.48)
 disc(g,'!#fff5d9',0,0,.25,.71)
 ring(g,'#ff8b87',0,0,.29,.74,.064)
 for(const s of [-1,1]){
  box(g,navy,s*.47,-.75,0,.13,.34,.2).rotation.z=s*.46
  box(g,gold,s*.51,.66,0,.1,.46,.1).rotation.z=-s*.55
  sphere(g,pink,s*.61,.77,0,.38,.2,.26).rotation.z=-s*.6
 }
 for(let i=0;i<12;i++)box(g,navy,.59*Math.sin(tau*i/12),.59*Math.cos(tau*i/12),.3,.045,.11,.03).rotation.z=-tau*i/12
 const hand=group(g,0,0,.34);box(hand,navy,0,.22,0,.085,.49,.05)
 box(g,navy,.14,-.09,.34,.36,.09,.045).rotation.z=-.55
 disc(g,pink,0,0,.4,.09)
 return t=>{hand.rotation.z=-.15-t*.45;g.rotation.z=.1*Math.sin(27*t)*Math.pow(Math.max(0,Math.cos(2*t)),5)}
}
function laptop(g){
 box(g,lilac,0,-.57,0,1.94,.13,1.22)
 box(g,navy,0,-.493,-.07,1.7,.03,.64)
 for(let j=0;j<3;j++)for(let i=0;i<8;i++)box(g,'#8982c9',i*.2-.7,-.46,-.29+j*.2,.15,.026,.136)
 box(g,'#7566b7',0,-.495,.415,.55,.018,.24)
 const lid=group(g,0,-.53,-.55)
 box(lid,blue,0,.65,0,1.94,1.34,.14)
 box(lid,'!#181739',0,.65,.078,1.73,1.11,.03)
 const lines=[]
 for(let i=0;i<4;i++){
  const line=group(lid,-.67+(i%2)*.13,1-i*.22,.104)
  box(line,['!#5bf8ef','!#ffca64','!#c68aff','!#5bf8ef'][i],.51,0,0,1.02,.085,.02)
  lines.push(line)
 }
 return t=>{lid.rotation.x=-.24+.14*Math.sin(1.4*t);lines.forEach((l,i)=>l.scale.x=Math.max(.08,Math.min(1,(t*2%6)+1-i))*(i%2?.64:1.2))}
}
function book(g){
 for(const s of [-1,1]){
  const half=group(g)
  half.rotation.z=s*.18
  box(half,blue,s*.47,0,0,.96,.12,1.4)
  box(half,cream,s*.46,.12,0,.88,.16,1.32)
  for(let i=0;i<5;i++)box(half,'#c89978',.46*s,.211,i*.19-.4,.57,.015,.052)
 }
 box(g,pink,.29,.16,.67,.14,.025,.42)
 const page=group(g,0,.21,0)
 box(page,white,.437,0,0,.86,.026,1.26)
 return t=>{g.rotation.x=.82+.08*Math.sin(t);page.rotation.z=.2+(Math.PI-.4)*(.5-.5*Math.cos(t*2.2))}
}
function coin(g){
 disc(g,'#ec8725',0,0,0,.89,.25)
 for(const s of [-1,1]){
  ring(g,'#ffda5a',0,0,s*.125,.8,.09)
  disc(g,gold,0,0,s*.145,.7)
  star(g,'!#fff398',0,0,s*.205-.02,.53)
 }
 return t=>{g.rotation.y=t*1.9;g.rotation.x=.22*Math.cos(t)}
}
function weights(g){
 box(g,white,0,0,0,1.97,.15,.15)
 for(const s of [-1,1])for(const [x,r,c] of [[.61,.43,blue],[.85,.34,lilac],[1.04,.17,navy]]){
  tube(g,c,s*x,0,0,r,.19,r,12).rotation.z=Math.PI/2
 }
 return t=>{g.rotation.z=.54+.16*Math.sin(2*t);g.position.y=.24*Math.sin(t*3)}
}
function shield(g){
 const pts=[[-.84,.63],[0,.94],[.84,.63],[.78,-.13],[.57,-.55],[0,-.96],[-.57,-.55],[-.78,-.13]]
 polygon(g,aqua,pts,-.14,.26,.065)
 polygon(g,'#067d9c',pts.map(([x,y])=>[x*.81,y*.81]),.15,.07)
 polygon(g,'!#d2fff1',[[-.47,.04],[-.31,.19],[-.09,-.04],[.37,.4],[.52,.26],[-.09,-.37]],.25,.08)
 return t=>{g.rotation.y=.55*Math.sin(t*1.65);g.rotation.z=.08*Math.cos(t)}
}
function bulb(g){
 sphere(g,gold,0,.23,0,.64,.66,.64)
 tube(g,gold,0,-.34,0,.43,.4,.27)
 for(let i=0;i<3;i++)tube(g,i===2?navy:lilac,0,-.595-i*.132,0,.29-i*.036,.103)
 sphere(g,'!#ffffcc',-.25,.41,.518,.11,.18,.06).rotation.z=-.53
 const rays=group(g,0,.16,0)
 for(let j=-3;j<=3;j++){
  const r=group(rays);r.rotation.z=j*.56
  box(r,'!#ffde61',0,.9,0,.07,.21,.068)
 }
 return t=>{rays.scale.setScalar(.94+.11*Math.sin(t*3));g.rotation.z=.13*Math.sin(1.8*t)}
}
function talk(g){
 const pts=[[-.87,.61],[.87,.61],[.87,-.38],[.03,-.38],[-.49,-.84],[-.49,-.38],[-.87,-.38]]
 polygon(g,lilac,pts,-.15,.31,.13)
 const dots=[-1,0,1].map(i=>sphere(g,'!#fffaf3',i*.44,.1,.31,.13))
 return t=>{dots.forEach((d,i)=>d.position.y=.1+.19*Math.max(0,Math.sin(4*t-i)));g.rotation.z=.08*Math.sin(t)}
}
function rocket(g){
 tube(g,white,0,.08,0,.29,1,.36)
 tube(g,pink,0,.79,0,.012,.47,.31)
 disc(g,navy,0,.25,.306,.205)
 disc(g,'!#56dff5',0,.25,.34,.144)
 for(const s of [-1,1])polygon(g,pink,[[.25*s,.01],[.57*s,-.35],[.56*s,-.62],[.23*s,-.42]],-.05,.11)
 tube(g,navy,0,-.49,0,.26,.16,.32)
 const fire=group(g,0,-.55,0)
 tube(fire,'!#ff8936',0,-.25,0,.23,.54,.01)
 sphere(fire,'!#fff492',0,-.11,.14,.112,.23,.09)
 return t=>{g.rotation.z=-.55+.1*Math.sin(t);fire.scale.y=.9+.23*Math.sin(20*t);g.position.x=.09*Math.sin(2*t)}
}
function moon(g){
 const outline=[]
 // Join the two arcs exactly at the circle intersections.
 const d=Math.hypot(.52,.2),dir=Math.atan2(.2,.52)
 const outer=Math.acos((d*d+.88**2-.76**2)/(2*d*.88))
 const inner=Math.acos((d*d+.76**2-.88**2)/(2*d*.76))
 for(let j=0;j<=36;j++){const a=dir+outer+j*(tau-2*outer)/36;outline.push([.88*Math.cos(a),.88*Math.sin(a)])}
 for(let j=1;j<30;j++){const a=dir+Math.PI+inner-j*2*inner/30;outline.push([.52+.76*Math.cos(a),.2+.76*Math.sin(a)])}
 polygon(g,'#c1a1ff',outline,-.12,.24,.016)
 const big=star(g,'!#ffdd78',.56,.45,.12,.3),tiny=star(g,cream,.13,.01,.14,.14)
 return t=>{big.rotation.z=.4*t;tiny.scale.setScalar(.85+.28*Math.sin(3*t));g.rotation.z=.15*Math.sin(t)}
}

// One offscreen WebGL context renders the ten miniatures into a single atlas.
export function taskModels(){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)return
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene()
 lights(scene)
 const cam=new T.OrthographicCamera(-6,6,2.4,-2.4,.1,30)
 cam.position.z=10
 const models=[clock,laptop,book,coin,weights,shield,bulb,talk,rocket,moon].map((build,i)=>{
  const slot=group(scene,(i%5-2)*2.4,i<5?1.2:-1.2,0)
  const root=group(slot)
  return {slot,root,animate:build(root)}
 })
 let previous=0
 function draw(nodes,time,still){
  const viewer=nodes.find(c=>c.hasAttribute('data-viewer'))
  const size=viewer?384:112
  if(size!==previous){renderer.setSize(size*(viewer?1:5),size*(viewer?1:2),false);previous=size}
  const t=still ? .38 : time*.001
  for(const [i,{slot,root,animate}] of models.entries()){
   const c=nodes.find(c=>+c.dataset.model===i)
   slot.visible=!!c
   if(!c)continue
   const over=!still&&c.closest('button')?.matches(':hover')
   const elapsed=(time-Number(c.dataset.spin||-5000))/780
   const turn=elapsed<1&&!still?tau*(1-(1-elapsed)**3):0
   root.rotation.set(.17+.08*Math.cos(t+i),.29*Math.cos(t*1.4+i)+.22,0)
   animate(t)
   slot.rotation.y=turn+(viewer?Number(c.dataset.yaw||0):over?.36*Math.sin(4*t):0)
   slot.rotation.x=Number(c.dataset.pitch||0)
   slot.scale.setScalar(i===1?.91:.97)
  }
  if(viewer)cam.setViewOffset(5*size,2*size,+viewer.dataset.model%5*size,Math.floor(+viewer.dataset.model/5)*size,size,size)
  else cam.clearViewOffset()
  renderer.render(scene,cam)
  for(const c of nodes){
   const i=+c.dataset.model,ctx=c.getContext('2d')
   ctx.clearRect(0,0,c.width,c.height)
   ctx.drawImage(canvas,viewer?0:i%5*size,viewer?0:Math.floor(i/5)*size,size,size,0,0,c.width,c.height)
   c.dataset.painted='three'
  }
 }
 return draw
}
