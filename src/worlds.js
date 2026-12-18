import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shapes,dispose} from './shapes'

const tau=Math.PI*2
// Merge opaque scenery by material. Keep moving parts on separate pivots.
function batch(group){
 group.updateMatrixWorld()
 const parts=new Map()
 for(const obj of group.children){
  if(!parts.has(obj.material))parts.set(obj.material,[])
  const copy=obj.geometry.clone()
  copy.applyMatrix4(obj.matrix);copy.deleteAttribute('uv')
  parts.get(obj.material).push(copy.index?copy.toNonIndexed():copy)
 }
 group.clear()
 for(const [material,geo] of parts){
  group.add(new T.Mesh(mergeGeometries(geo),material))
  geo.forEach(g=>g.dispose())
 }
}
function skyTexture(i,rand){
 const canvas=document.createElement('canvas');canvas.width=2100;canvas.height=700
 const c=canvas.getContext('2d')
 const [top,mid,low,horizon]=[
  ['#183067','#578adc','#f99db0','#ffe29f'],
  ['#100e39','#381e74','#ca539a','#ffbb95'],
  ['#623564','#ea7777','#ffb25c','#fff0b4'],
  ['#070d3c','#203685','#6552a6','#f48e9a']
 ][i-4]
 const gradient=c.createLinearGradient(0,0,0,700)
 ;[top,mid,low,horizon,mid].forEach((color,n)=>gradient.addColorStop([0,.31,.54,.68,1][n],color))
 c.fillStyle=gradient;c.fillRect(0,0,2100,700)
 for(let j=0;j<(i%2?1250:130);j++){
  const x=rand()*2100,y=rand()*360,s=rand()**6*2.5+.6
  c.globalAlpha=rand()*.72+.21;c.fillStyle='#fffad9'
  c.fillRect(x,y,s,s)
  if(s>2.6){c.fillRect(x-3,y+1,9,1);c.fillRect(x+1,y-4,1,11)}
 }
 if(i===5){
  for(let j=0;j<7500;j++){
   const x=rand()*2100,y=540-.31*x+(rand()+rand()+rand()-1.5)*155
   c.globalAlpha=rand()*.072;c.fillStyle=j%3?'#ae7bed':'#f4c1e7'
   c.fillRect(x,y,rand()*7+1,rand()*5+1)
  }
 }
 for(let j=0;j<43;j++){
  const x=rand()*2300-150,y=60+rand()*380,s=rand()*.9+.18
  c.globalAlpha=i%2?.07:.14;c.fillStyle=j%2?horizon:mid
  for(let n=0;n<9;n++){
   const h=(.4+rand())*s*(5-Math.abs(n-4))*5
   c.beginPath();c.ellipse(x+n*30*s,y-h*.7,58*s,h,0,0,tau);c.fill()
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return map
}
function makeWorld(i){
 const {group,box,sphere,rock,tube,disc,mesh,polygon,lights,add}=shapes()
 const scene=new T.Scene(),fixed=group(scene),motions=[]
 const camera=new T.OrthographicCamera(-15,15,5,-5,.1,105)
 camera.position.set(0,0,40)
 let seed=1701*i
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 lights(scene)
 const backdrop=skyTexture(i,rand)
 scene.background=backdrop
 const haloMap=document.createElement('canvas');haloMap.width=haloMap.height=128
 const c=haloMap.getContext('2d'),glow=c.createRadialGradient(64,64,0,64,64,64)
 glow.addColorStop(0,'#fff');glow.addColorStop(.25,'#ffffff66');glow.addColorStop(1,'#ffffff00');c.fillStyle=glow;c.fillRect(0,0,128,128)
 const texture=new T.CanvasTexture(haloMap)
 const halo=(p,x,y,z,r,color,opacity)=>{
  const sprite=add(p,new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,blending:T.AdditiveBlending,opacity,depthWrite:false})),x,y,z)
  sprite.scale.setScalar(r);return sprite
 }
 const sun=(x,y,r,color)=>{
  disc(fixed,'!'+color,x,y,-25,r)
  halo(scene,x,y,-24,r*5,color,.7)
 }
 function mountain(layer,y,scale,color){
  const path=[[-22,-9]]
  for(let j=0;j<=96;j++){
   const x=j*44/96-22
   path.push([x,y+scale*(Math.sin(x*1.27+layer)*.38+Math.sin(x*.62)*.6+rand()*.58)])
  }
  path.push([22,-9])
  const mountain=polygon(fixed,'!'+color,path,-19+layer,.18,0)
  mountain.rotation.z=.022*layer
 }
 function clouds(){
  for(let j=0;j<11;j++){
   const x=rand()*34-17,y=rand()*4-3.5
   const cloud=group(scene,x,y,-10+rand()*3)
   for(let n=0;n<8;n++)rock(cloud,j%2?'!#ffd6cf':'!#ffe7d1',n*.36,rand()*.24,0,.66,.2+rand()*.4,.4)
   batch(cloud)
   motions.push(t=>cloud.position.x=(x+20+t*(.052+j*.007))%40-20)
  }
 }
 if(i===4){
  sun(1.8,1.3,1.19,'#fff8d3')
  mountain(0,-1.2,1.5,'#c88bb1');mountain(1,-2.2,1.8,'#8278b6');mountain(2,-3,2,'#555b96')
  clouds()
  function island(x,y,z,s,windmill){
   const land=group(scene,x,y,z),base=group(land)
   land.scale.setScalar(s)
   for(let j=0;j<30;j++){
    const a=j*tau/30,r=rand()
    rock(base,['#775696','#725080','#604d83','#906493'][j%4],Math.sin(a)*1.67,-.48-r*.18,Math.cos(a)*.93,.6,.6+r*.49,.63)
   }
   rock(base,'#56487c',0,-.97,0,1.64,1.42,1.21)
   tube(base,'#6ac597',0,.015,0,2.02,.28,2.16,16).scale.z*=.68
   for(let j=0;j<14;j++){
    const a=j*tau/14
    if(Math.cos(a)>.2)continue
    const h=rand()*.67+.29,tx=Math.sin(a)*1.71
    tube(base,j%2?'#248884':'#286a77',tx,.19+h/2,Math.cos(a),.013,h,.34,7)
   }
   for(let j=0;j<5;j++)rock(base,'#fd8fbc',-1.22+rand()*.56,.34+rand()*.44,.38+rand()*.24,.52,.47,.48)
   box(base,'#724469',-1.14,.43,.32,.14,.81,.15)
   if(windmill){
    tube(base,'#ffebcb',.38,.9,-.08,.42,1.64,.67,12)
    tube(base,'#db4d66',.38,2.01,-.08,.015,.69,.63,12)
    box(base,'#764969',.37,.42,.56,.31,.54,.12)
    const wheel=group(land,.38,1.55,.56)
    disc(wheel,'#e77061',0,0,.11,.16,.25)
    for(let j=0;j<4;j++){
     const blade=group(wheel);blade.rotation.z=j*Math.PI/2
     box(blade,'#74436d',0,.64,0,.062,1.32,.08)
     box(blade,'#fff6d4',.132,.85,0,.22,.94,.065)
    }
    motions.push(t=>wheel.rotation.z=-t*.64)
   }
   batch(base)
   for(let j=0;j<5;j++){
    const w=box(land,j%2?'!#c2faff':'!#67d4f5',-.43+j*.09,-1.42,1.39,.09,2.9,.06)
    motions.push(t=>{w.scale.y=3.1+.31*Math.sin(t*3+j);w.position.y=.1-w.scale.y/2})
   }
   motions.push(t=>{land.position.y=y+Math.sin(t*.7+z)*.135;land.rotation.y=Math.sin(t*.24)*.15-.12})
  }
  island(-7,.6,-3,.7,true);island(12,.9,-6,.55,false);island(.2,-.26,-3,.36,false);island(6,-.75,2,1.25,true)
 }else if(i===5){
  // A layered gas giant with a tilted, physically occluded ring system.
  const planet=group(scene,6,1.45,0)
  planet.rotation.z=.3
  const surface=new T.ShaderMaterial({
   uniforms:{time:{value:0}},
   vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normal;v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 n;varying vec3 v;uniform float time;
   void main(){
    float latitude=n.y+.042*sin(n.x*4.+time*.3)*cos(n.y*8.)+.012*sin(n.x*15.+n.z*7.+time);
    float band=.5+.25*sin(latitude*14.)+.12*sin(latitude*49.)+.09*sin(latitude*85.);
    vec3 col=mix(vec3(.36,.17,.68),vec3(1.,.69,.57),band+n.y*.22);
    col*=.43+.65*max(0.,dot(normalize(v),normalize(vec3(-.8,.7,.4))));
    col+=vec3(.49,.36,.66)*pow(1.-max(v.z,0.),3.);
    gl_FragColor=vec4(col,1.);
   }`})
  sphere(planet,surface,0,0,0,2.23)
  halo(planet,0,0,-3,10,'#ff87c4',.56)
  const rings=group(planet)
  for(const [r,w,color] of [[2.72,.045,'#a498ff'],[2.92,.24,'#aa83ec'],[3.18,.39,'#ffd1ae'],[3.65,.11,'#ff95cd'],[4.02,.034,'#fff4da']]){
   mesh(rings,new T.RingGeometry(r,r+w,128),'!'+color,0,0,0)
  }
  const moon=sphere(scene,'#ffda96',0,0,0,.28)
  motions.push(t=>{surface.uniforms.time.value=t;rings.rotation.x=1.27+.06*Math.sin(.5*t);moon.position.set(6+Math.sin(t*.28)*4.6,1.7+Math.cos(t*.28)*1.15,5*Math.cos(t*.28))})
  for(let j=0;j<3;j++)for(let x=-17;x<17;x+=.42+rand()*.58){
   const h=.6+rand()*1.61+Math.abs(x)*.062-j*.37
   const y=-3.1+h,z=3+j*1.4,w=rand()*.56+.18
   const color=['!#623976','!#392659','!#201841'][j]
   box(fixed,color,x,y-3,z,w,6,.43)
   if(rand()>.5)box(fixed,color,x,y+.14,z,.04,.32,.04)
   for(let k=0;k<9;k++)if(rand()>.44)box(fixed,k%3?'!#ed879e':'!#9fa5ff',x+.18*w,y-k*.18-.1,z+.23,.065,.055,.01)
  }
 }else if(i===6){
  sun(3.1,.86,1.25,'#fff8c4')
  for(let j=0;j<5;j++){
   mountain(j,-.57-j*.65,.88+j*.33,['#ef956b','#da6971','#b84d62','#833e66','#512f59'][j])
  }
  for(let j=0;j<7;j++){
   const x=[-8,1.1,10.4,-1.5,13,-3.8,6][j],s=[.75,.32,.48,.44,.25,.55,1.28][j],y=[1,1.68,.67,.49,1.4,2.2,1.05][j]
   const b=group(scene,x,y,j)
   b.scale.setScalar(s)
   for(let l=0;l<12;l++){
    const a=tau*l/12
    const orb=sphere(b,l%2?'#ffdf87':j%2?'#489fa6':'#db3e53',.62*Math.sin(a),.27,.62*Math.cos(a),.38,1.1,.38)
    orb.rotation.y=a
   }
   tube(b,'#b94748',0,-.65,0,.76,.76,.23,12)
   for(const side of [-1,1])box(b,'#704150',side*.19,-1.18,0,.034,.37,.04)
   box(b,'#7a4852',0,-1.45,0,.44,.27,.36)
   sphere(b,'!#ffef97',0,-1.12,0,.1,.16,.1)
   halo(b,0,-1.09,.3,.9,'#ffbc35',.73)
   motions.push(t=>{b.rotation.y=.18*t;b.position.x=x+.84*Math.sin(.21*t+j);b.position.y=y+.24*Math.cos(.52*t+j);b.rotation.z=.06*Math.sin(t*.53+j)})
  }
 }else{
  sun(3.1,1.77,1.08,'#feebd5')
  mountain(0,-1.28,.7,'#634c9a')
  mountain(1,-1.61,.88,'#383168')
  const sea=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
  uniform float t;varying vec2 v;
  void main(){
   float k=v.y*200.;float x=v.x+sin(k*3.+t)*.013+sin(k*19.+t*.6)*.01;
   vec3 c=mix(vec3(.03,.06,.19),vec3(.29,.26,.59),v.y);
   float shine=exp(-abs(x-.596875)*45.)*smoothstep(.15,.95,sin(k+t*1.2+x*80.));
   gl_FragColor=vec4(c+shine*vec3(1.,.78,.47),1.);
  }`})
  mesh(scene,new T.PlaneGeometry(32,4),sea,0,-3.12,-4)
  for(let j=0;j<24;j++)rock(fixed,'#23214a',6.4+rand()*4.5,-2.33+rand()*.67,0,1.44,1.04,1.06)
  const tower=group(scene,7.42,-1.05,2)
  for(let n=0;n<5;n++)tube(tower,n%2?'#d4485b':'#fff6d4',0,n*.53+.265,0,.66-.064*(n+1),.54,.66-.064*n)
  tube(tower,'#272747',0,2.68,0,.63,.13)
  tube(tower,'!#ffe8a0',0,3,0,.39,.56)
  tube(tower,'#d7485a',0,3.53,0,.04,.53,.62)
  halo(tower,0,3,.65,2.3,'#ffd76f',.8)
  const beam=group(tower,0,3,0)
  const light=polygon(beam,'!#ffedbc',[[0,0],[-12,1.25],[-12,-1.25]],0,.01,0)
  light.material.transparent=true;light.material.opacity=.075;light.material.depthWrite=false
  const boat=group(scene,0,-1.55,-1)
  polygon(boat,'#201942',[[-.85,0],[.85,0],[.57,-.24],[-.53,-.24]])
  polygon(boat,'#ffcfab',[[.05,.08],[.05,1.57],[.77,.08]])
  polygon(boat,'#b6a6ee',[[-.06,.08],[-.06,1.3],[-.68,.08]])
  motions.push(t=>{boat.position.x=1+Math.sin(.1*t)*3;boat.rotation.z=.074*Math.sin(1.7*t);beam.rotation.y=Math.sin(t*.46)*1.5;sea.uniforms.t.value=t})
 }
 batch(fixed)
 return {scene,camera,update(t){
  for(const fn of motions)fn(t)
  camera.position.x=.4*Math.sin(.21*t);camera.lookAt(0,0,0)
 },destroy(){backdrop.dispose();dispose(scene)}}
}
export function skyWorlds(){
 const canvas=document.querySelector('#world3d')
 let current=-1,world,renderer,disabled=false
 return (i,time,still)=>{
  if(disabled)return
  if(i!==current){
   world?.destroy();world=null;current=i
   canvas.hidden=true
   if(i<4)return
   if(!renderer){
    const context=canvas.getContext('webgl2',{antialias:true})
    if(!context){disabled=true;return}
    renderer=new T.WebGLRenderer({canvas,context,antialias:true})
   }
   world=makeWorld(i)
   canvas.hidden=false
  }
  if(!world)return
  const width=Math.min(1800,Math.ceil(canvas.clientWidth*Math.min(1.4,devicePixelRatio)))
  if(width&&canvas.width!==width)renderer.setSize(width,Math.round(width/3),false)
  world.update(still?0:time*.001)
  renderer.render(world.scene,world.camera)
  canvas.dataset.rendered=String(i)
 }
}
