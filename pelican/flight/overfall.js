import * as T from 'three'
import {V,mat,mesh,group,box,disc,batch} from './model.js'
import {tiger} from './tiger.js'
import {lunge,stream,pulse} from './shoal.js'
import {spindrift} from './spindrift.js'
import {patrol} from './patrol.js'
import {wave} from './sea.js'
const {PI,cos,sin,min,max,atan2,abs,hypot}=Math
const S=T.MathUtils.smoothstep
function store(){
 const o=new T.Group(),paint=mat(0x42473a,.44,.46),ink=mat(0x252b2b,.51,.31),band=mat(0xe4a131,.21,.48)
 const section=[[-1.26,.01],[-1.19,.16],[-1,.285],[-.69,.34],[.23,.34],[.56,.26],[.89,.125],[1.14,.068],[1.14,.001]]
 const body=mesh(o,new T.LatheGeometry(section.map(([y,x])=>new T.Vector2(x,y)),28),paint)
 for(let [y,r] of [[-.84,.325],[.235,.344]])mesh(o,new T.CylinderGeometry(r,r+.011,.067,32),band,0,y)
 for(let j=0;j<4;j++){
   const q=group(o);q.rotation.y=PI*j*.5
   box(q,ink,0,1.04,.217,.032,.69,.43);box(q,paint,0,1.18,.39,.795,.35,.031)
 }
 batch(o)
 return o
}
function tracers(root){
 const beams=[]
 for(let i=0;i<9;i++){
   const pivot=group(root)
   const tip=mesh(pivot,new T.CylinderGeometry(.037,.007,1,6),new T.MeshBasicMaterial({color:0xfffbc8}))
   for(let j=0;j<3;j++)mesh(pivot,new T.CylinderGeometry(.073+.066*j,.01,1,6),new T.MeshBasicMaterial({color:0xff701b,transparent:true,opacity:[.83,.36,.12][j],depthWrite:false,blending:T.AdditiveBlending}))
   beams.push({pivot,tip})
 }
 const up=V(0,1,0)
 let n=0
 function fire(a,b,t){
   if(n>=beams.length)return
   const {pivot,tip}=beams[n++]
   const delta=b.clone().sub(a)
   pivot.visible=true;pivot.position.copy(a).lerp(b,.5)
   pivot.scale.set(t,delta.length(),t);pivot.quaternion.setFromUnitVectors(up,delta.normalize())
   tip.scale.y=.74;tip.position.y=.13
 }
 return {fire,clear(){n=0;for(const b of beams)b.pivot.visible=false}}
}
export function overfall(parent,scene){
 const root=group(parent),flash=tracers(root)
 const fish=tiger();root.add(fish.root)
 const pods=[store(),store(),store()]
 for(let m of pods)root.add(m)
 const planes=patrol(root),wash=spindrift(root),spark=new T.PointLight(0xffc38c,0,12,1.7)
 root.add(spark)
 function pose(s,air,boat){
   const d=s.danger
   planes(s.t,!s.rest&&!s.launch)
   flash.clear();wash.begin(air);fish.root.visible=false;spark.intensity=0
   let n=0
   for(const p of pods)p.visible=false
   const height=(x,z)=>wave(boat.position.x-z,boat.position.z+x,air)
   const rings=scene.userData.foam
   let slot=0
   root.userData.mouth=null
   function ring(x,z,r,k){
     if(slot<rings.length)rings[slot++].set(boat.position.x-z,boat.position.z+x,r,k)
   }
   if(!s.rest&&!s.launch)for(const e of d.events){
     const {x,z,a,cc,ss,side,scale,id}=e
     if(e.kind==='bomb'){
       const h=height(x,z)
       if(a<.055&&n<pods.length){
         const bomb=pods[n++],j=Math.sign(side)
         bomb.visible=true
         const t=-a
         const u=t*7,v=j*(t*5.2-1.9*t*t)
         bomb.position.set(x+cc*u-ss*v,h+.34+t*(15-2*t),z+ss*u+cc*v)
         bomb.quaternion.setFromUnitVectors(V(0,1,0),V(7*cc-ss*j*5.2,15-4*t,ss*7+cc*j*5.2).normalize())
         bomb.rotateY(a*2.14);bomb.scale.setScalar(1.12*scale)
       }
       if(a>=0){
         wash.plume(x,h,z,a,scale,id)
         ring(x,z,scale*(1+3.84*a),.97*(1-S(a,1.12,4)))
         if(a<.17){spark.position.set(x,1.67+h,z);spark.intensity=64*(1-a/.17)}
       }
     }else if(e.kind==='burst'){
       for(let i=0;i<7;i++){
         const b=stream(e,i)
         if(b.a<-.85||b.a>b.end+1.53)continue
         const ux=(6-i)*2.78+(i>=3?0:4)-4*b.end,vz=side*46*b.end
         const sx=x+cc*ux-ss*vz,sz=z+ss*ux+cc*vz,sy=height(sx,sz)
         const dir=V(-cc*4-ss*side*46,(sy-(i===6?scale:scale*(.88+.14*sin(2.34*i))))/b.end,-ss*4+cc*side*46)
         const hit=V(sx,sy,sz),u=b.a-b.end
         if(u<.079){
           const from=hit.clone().addScaledVector(dir,u-.079),to=hit.clone().addScaledVector(dir,min(0,u))
           // Keep a pass within a bill's length from filling the entire
           // frame. Test the whole streak, including a tip already past us.
           const eye=V(s.x+.134*cos(s.heading),s.y+.046,s.z+.134*sin(s.heading))
           const path=to.clone().sub(from)
           const along=max(0,min(1,eye.clone().sub(from).dot(path)/max(1e-9,path.lengthSq())))
           const gap=path.multiplyScalar(along).add(from).distanceTo(eye)
           const width=.56+.54*S(to.distanceTo(V(s.x,s.y,s.z)),2,21)
           flash.fire(from,to,width*min(1,max(.025,gap/1.05)))
         }
         if(u>=0){
           wash.plume(sx,sy,sz,u,.175+.06*sin(i*4.52),id*14+i,1)
           ring(sx,sz,.29+u*1.84,.71*(1-S(u,.29,1.35)))
         }
       }
     }else if(e.kind==='shark'&&a<2.6){
       const h=lunge(e),v=height(h.x,h.z),pitch=h.angle
       const dir=atan2(ss,cc)+atan2(side*h.turn,1)+PI
       const ride=(1-h.leap)*v+h.leap*v*.074
       fish.root.visible=a<.97
       fish.root.position.set(h.x,h.y+ride,h.z)
       fish.root.rotation.set(-side*(.055+.21*h.leap),-dir,pitch,'YXZ')
       const grip=d.grip,open=h.open*(1-.91*S(grip,.11,.94))
       if(e.done&&!d.caught){
         const dive=S(a,e.bite,e.bite+.23)
         fish.root.position.y-=1.44*dive
         fish.root.position.z+=e.side*dive*.72
         fish.root.rotation.z-=dive*.84
       }
       fish.pose(s.t+grip,open,S(a,-1.78,-.52))
       if(grip){
         const reach=S(grip,0,.86)
         fish.root.rotation.z-=reach*.46
         fish.root.rotation.y+=side*.08*sin(grip*12)
         fish.root.position.y-=(.36+2.94*d.witness)*reach
         fish.root.position.x-=.51*reach
         fish.root.rotation.z-=.74*d.witness*reach
         root.userData.mouth=fish.root.localToWorld(V(-.15,-.2*open,0))
         // Light reflected off the lower jaw catches the tips of the primaries.
         spark.position.copy(root.worldToLocal(root.userData.mouth.clone())).add(V(-.35,.27,.35*side))
         spark.intensity=1.62*S(grip,0,.12)*(1-S(grip,.38,.7))*d.witness
       }
       if(a<.46&&d.grip<.45){
         const gate=pulse(a,-3.55,-2.76,.02,.46)
         const r=(a+2.3)*5
         for(let k=0;k<28;k++){
           const u=(k*.113+r)%1,q=.31+3.72*u,v=(k%2?1:-1)*(.33+.43*u),w=.37+.55*u
           const tx=h.x-q*cos(dir)-v*sin(dir),tz=h.z-q*sin(dir)+v*cos(dir)
           wash.add(tx,height(tx,tz)+.085+.11*sin(98*u),tz,w,w*.55,.31*k,.74*gate,1,1.23)
         }
         const qx=h.x-cos(dir)*1.88,qz=h.z-sin(dir)*1.88
         ring(qx,qz,1.18,.47*gate)
         scene.userData.shade.set(boat.position.x-h.z,boat.position.z+h.x,-sin(dir),cos(dir))
       }
       if(d.grip&&d.witness>.01)wash.plume(x,-.18,z,d.grip-.19,.314,88,2)
       if(a>-.88){
         const X=x+cc*1.62-ss*side*.75,Z=z+ss*1.62+cc*side*.75
         const size=.246+.08*(side>0)
         wash.plume(X,height(X,Z),Z,a+.88+grip,size,77+id,2)
         if(e.done&&!d.caught)wash.plume(x+.28,height(x,z),z,a-e.bite,.388,78+id,2)
         if(a>.15)wash.plume(x,height(x,z),z,a-.15,.29,111+id,2)
         ring(x,z,1.1+2*(a+.87),.89*(1-S(a,.28,2.5)))
       }
     }
   }
   wash.finish()
 }
 pose.mouth=()=>root.userData.mouth
 return pose
}
