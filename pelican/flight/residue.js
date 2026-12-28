import * as T from 'three'
import {mat,mesh,group,tau,paint,V} from './model.js'
const {sin,cos}=Math
export function bill(p){
 // The near half of the beak as seen from between the eyes. The tip is
 // registered to the original bird and shares its contact with the key.
 const m=mat(0x434653,.08,.44,{vertexColors:true,side:T.DoubleSide})
 const q=group(p),pos=[],col=[],idx=[]
 for(let k=0;k<=60;k++){
   const f=k/60
   for(let j=0;j<=84;j++){
     let a=tau*j/84,w=(.117-.036*sin(f*4.2))*f**.79+.003,h=.088*f**.71+.003
     const ridge=Math.exp(-((cos(a)*6)**2))
     const stria=.06*cos(52*a+f*3)+.063*cos(20*a+sin(f*11))+ .034*sin(7*k+5*j)
     const v=.38+.65*Math.max(0,sin(a))**3+stria+.53*ridge+.53*Math.exp(-f*14)
     pos.push(w*cos(a),-.005+.103*f**.63-.043*f+.013*sin(f*5)+h*sin(a)*(1+.12*ridge),f*.72)
     col.push(v*.81+.08*f,v*.93,v)
     const z=pos.length/3-1
     if(j&&k)idx.push(z,z-86,z-85,z,z-1,z-86)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(idx);g.computeVertexNormals()
 mesh(q,g,m)
 const wax=mat(0x847a69,.03,.73)
 for(let j of [-1,1]){
   const cere=mesh(q,new T.SphereGeometry(1,28,20),wax,.06*j,.103,.537)
   cere.scale.set(.043,.046,.089);cere.rotation.y=.25*j
   const pit=mesh(q,new T.SphereGeometry(1,16,12),mat(0x382a1e,.04,.86),.065*j,.133,.488)
   pit.scale.set(.013,.009,.032);pit.rotation.y=.25*j;pit.rotation.x=-.28
 }
 return q
}
export function wages(p){
 const parent=group(p)
 const seed=new T.SphereGeometry(1,13,9),items=[]
 const shade=paint(32,32,g=>{
   const c=g.createRadialGradient(16,16,0,16,16,16)
   c.addColorStop(0,'#241202e7');c.addColorStop(1,'#1d120000')
   g.fillStyle=c;g.fillRect(0,0,32,32)
 })
 const hulls=[0xe1a052,0xb3632c,0xebbb6d,0xd8943f].map(x=>mat(x,.12,.4))
 for(let i=0;i<27;i++){
   const a=mesh(parent,seed,hulls[i%4]),s=mesh(parent,new T.PlaneGeometry(.034,.022),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
   s.rotation.x=-Math.PI/2
   const r=Math.sqrt(i)*.0106
   const x=.247+r*cos(2.4*i)*.56,z=.344+r*sin(2.4*i)
   items.push({x,z,a,s})
 }
 return w=>{
   items.forEach(({x,z,a,s},i)=>{
     const f=T.MathUtils.smoothstep((w.food-.18)*33-i,0,2.8)
     a.visible=s.visible=f>.001
     if(!a.visible)return
     const h=sin(f*Math.PI),y=.7504+h*(.04+.03*sin(i))
     a.position.set(.314+f*(x-.314),y,.346+f*(z-.346))
     a.scale.set(.0036,.0032,.0075).multiplyScalar(.5+.5*f)
     a.rotation.set(h*8,i*2.399+h*4,.1);s.position.set(a.position.x,.7466,a.position.z);s.material.opacity=f*.82
   })
 }
}
