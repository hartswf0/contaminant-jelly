import {keyTravel} from './lift.js'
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
// A split hull, the last piece of the ration, balances on the switch.
// Its free flight is a function of journey time so rewind retraces the hop.
function lastKernel(parent,shade){
 const steps=26,rings=17,g=new T.PlaneGeometry(1,1,steps,rings)
 const {position:pos,uv}=g.attributes,colors=[]
 for(let i=0;i<pos.count;i++){
   const a=tau*uv.getX(i),v=uv.getY(i),r=sin(Math.PI*v)**.63*(1.17-.38*v),groove=Math.exp(-((sin(a)*5)**2))*Math.max(cos(a),0)
   pos.setXYZ(i,-.00331*r*sin(a),.00292*r*cos(a)*(1-.22*groove),.0135*(v-.5))
   const tint=.97-.58*groove+.094*cos(a*13)+.08*sin(v*11)+.047*cos(a*43-3*v)
   colors.push(tint,tint*(.88+v*.19),tint)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const hull=mesh(parent,g,mat(0xd08939,0,.56,{vertexColors:true,side:T.DoubleSide}))
 const under=mesh(parent,new T.PlaneGeometry(.022,.015),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
 return (p,stroke)=>{
   if(!p){hull.visible=under.visible=false;return}
   hull.visible=true
   const h=p.u-keyTravel,S=T.MathUtils.smoothstep
   const drop=p.off?0:Math.max(0,Math.min(1,(h-.37)/1.22))
   const r=p.off?0:Math.max(0,Math.min(1,(h-1.59)/.42))
   const x=.303-.035*drop-.006*r,z=.338-.011*drop-.003*r
   const y=.80291-.0027*stroke-.0565*drop*drop+.064*drop*(1-drop)+.016*r*(1-r)
   hull.position.set(x,y+.00292,z)
   hull.rotation.set(-.058+1.1*sin(3.1416*drop),.84+drop*2.13+.37*r,6.28*drop+.55*r)
   under.position.set(x,drop<.36?.80299-.0027*stroke:.7464,z)
   under.rotation.x=-Math.PI/2-(drop<.36?.066:0)
   under.material.opacity=.84*(1-S(drop,0,.34)+S(drop,.76,1))*(1-2*r*(1-r))
 }
}
export function wages(p){
 const parent=group(p)
 const seed=new T.SphereGeometry(1,13,9),items=[]
 const shade=paint(32,32,g=>{
   const c=g.createRadialGradient(16,16,0,16,16,16)
   c.addColorStop(0,'#241202e7');c.addColorStop(1,'#1d120000')
   g.fillStyle=c;g.fillRect(0,0,32,32)
 })
 const kernel=lastKernel(parent,shade)
 const hulls=[0xe1a052,0xb3632c,0xebbb6d,0xd8943f].map(x=>mat(x,.12,.4))
 for(let i=0;i<27;i++){
   const a=mesh(parent,seed,hulls[i%4]),s=mesh(parent,new T.PlaneGeometry(.034,.022),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
   s.rotation.x=-Math.PI/2
   const r=Math.sqrt(i)*.0106
   const x=.247+r*cos(2.4*i)*.56,z=.344+r*sin(2.4*i)
   items.push({x,z,a,s})
 }
 return (w,pose,stroke=0)=>{
   kernel(pose,stroke)
   items.forEach(({x,z,a,s},i)=>{
     const f=T.MathUtils.smoothstep((w.food-.18)*33-i,.51,1)
     a.visible=s.visible=f>.001
     if(!a.visible)return
     const h=sin(f*Math.PI),y=.74929+h*(.04+.03*sin(i))
     a.position.set(.276+f*(x-.276),y,.346+f*(z-.346))
     a.scale.set(.0036,.0032,.0075).multiplyScalar(.5+.5*f)
     a.rotation.set(h*8,i*2.399+h*4,.1);s.position.set(a.position.x,.7466,a.position.z);s.material.opacity=f*.82
   })
 }
}
