import * as T from 'three'

// Geometry is shared within a scene. Destroy the whole kit when leaving a sky.
export function shapes(){
 const geometries=new Map(),materials=new Map()
 function geometry(id,fn){
  if(!geometries.has(id))geometries.set(id,fn())
  return geometries.get(id)
 }
 function material(c){
  if(c.isMaterial)return c
  if(!materials.has(c))materials.set(c,c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1),side:T.DoubleSide}):new T.MeshPhongMaterial({color:c,shininess:34,flatShading:true}))
  return materials.get(c)
 }
 function add(parent,obj,x=0,y=0,z=0){
  parent.add(obj);obj.position.set(x,y,z);return obj
 }
 const group=(p,...at)=>add(p,new T.Group(),...at)
 function mesh(p,geo,c,x,y,z,w=1,h=1,d=1){
  const o=add(p,new T.Mesh(geo,material(c)),x,y,z)
  o.scale.set(w,h,d);return o
 }
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,geometry('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
 const sphere=(p,c,x,y,z,r,h=r,d=r)=>mesh(p,geometry('orb',()=>new T.SphereGeometry(1,24,16)),c,x,y,z,r,h,d)
 const rock=(p,c,x,y,z,r,h=r,d=r)=>mesh(p,geometry('rock',()=>new T.DodecahedronGeometry()),c,x,y,z,r,h,d)
 const tube=(p,c,x,y,z,r,h,b=r,n=32)=>mesh(p,geometry('tube'+[b/r,n],()=>new T.CylinderGeometry(1,b/r,1,n)),c,x,y,z,r,h,r)
 const disc=(p,c,x,y,z,r,h=.05)=>{const o=tube(p,c,x,y,z,r,h);o.rotation.x=Math.PI/2;return o}
 const ring=(p,c,x,y,z,r,t)=>mesh(p,geometry('ring'+t/r,()=>new T.TorusGeometry(1,t/r,8,48)),c,x,y,z,r,r,r)
 function polygon(p,c,pts,z=0,depth=.1,round=.02){
  const path=new T.Shape(pts.map(a=>new T.Vector2(...a)))
  return mesh(p,new T.ExtrudeGeometry(path,{depth,bevelSegments:2,bevelSize:round,bevelThickness:round}),c,0,0,z)
 }
 function lights(p){
  add(p,new T.HemisphereLight(0xfff0ff,0xc1b7ff,1.65))
  add(p,new T.DirectionalLight(0xfff3dc,2.3),-3,5,6)
  add(p,new T.DirectionalLight(0xdedaff,2.1),5,2,-3)
 }
 return {group,box,sphere,rock,tube,disc,ring,mesh,polygon,lights,add}
}
export function dispose(scene){
 const resources=new Set()
 scene.traverse(o=>{
  if(o.geometry)resources.add(o.geometry)
  if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
 })
 resources.forEach(o=>o.dispose())
}
