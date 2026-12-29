import * as T from 'three'
import {release} from './release.js'
import {smooth as S,perch,lane,roof} from './sortie.js'
import {paint,mesh,group,box,batch,mat,V,pipe} from './model.js'
const {PI,max,min,sin,cos,hypot,atan2}=Math,L=T.MathUtils.lerp
function weatherDeck(root){
 const timber=paint(1536,1536,c=>{
   c.fillStyle='#402819';c.fillRect(0,0,1536,1536)
   let seed=741
   const r=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let j=0;j<24;j++){
     let y=j*64
     c.fillStyle=['#925733','#885a40','#986741','#9f6c48','#a6744d'][j%5]
     c.fillRect(0,y,1536,62)
     for(let i=0;i<310;i++){
       let a=r()*1536,b=r()*61
       c.fillStyle=i%2?'#49280e44':'#eebb822f';c.fillRect(a,y+b,r()*120,.3+r()*1.4)
     }
     for(let i=0;i<3;i++){
       const x=(i*512+(j%3)*172)%1536
       c.fillStyle='#321b11';c.fillRect(x,y,2,63)
       for(let h of [14,47])for(let s of [-1,1]){
         c.beginPath();c.arc(x+10*s,y+h,2.4,0,2*PI);c.fill()
       }
     }
   }
 })
 timber.wrapS=timber.wrapT=T.RepeatWrapping;timber.repeat.set(2,2)
 const deck=group(root)
 const wood=mat(0xffffff,.05,.87,{map:timber,bumpMap:timber,bumpScale:.0016})
 mesh(deck,new T.PlaneGeometry(6.83,7.43),wood,-45.29,roof+.0001,0).rotation.x=-PI/2
 const iron=mat(0x3c4a4b,.5),brass=mat(0xb17838,.66),rope=mat(0x936d46),cream=mat(0xfad085)
 for(let s of [-1,1]){
   for(let j=0;j<5;j++)box(deck,iron,-48.62+j*1.65,roof+.26,s*3.64,.034,.52,.034)
   for(let y of [.25,.53])box(deck,y>.4?brass:iron,-45.32,roof+y,s*3.64,6.68,.024,.028)
 }
 for(let i=0;i<7;i++)mesh(deck,new T.TorusGeometry(.29+.022*i,.022,7,52),rope,-46.5,roof+.023+.032*i,-3).rotation.x=PI/2
 pipe(deck,rope,.021,[-46.86,roof+.191,-3],[-47.11,roof+.02,-2.86],[-47.89,roof+.02,-3.22],[-48.47,roof+.02,-3.51])
 for(let i=0;i<62;i++){
   const seed=mesh(deck,new T.SphereGeometry(1,7,5),i%3?cream:brass,perch+.45+.183*sin(i*207)*sin(i*.74),roof+.003,lane+.094*cos(i*3.19))
   seed.scale.set(.005,.0026,.0023);seed.rotation.y=i*1.38
 }
 // A single split kernel is the focal point for the observer's own history.
 const germ=mat(0xa14e1e,.04,.88)
 for(let side of [-1,1]){
   const cot=mesh(deck,new T.SphereGeometry(1,22,14),cream,perch+.45,roof+.004,lane+side*.00195)
   cot.scale.set(.008,.0037,.00245);cot.rotation.z=side*.09
 }
 mesh(deck,new T.SphereGeometry(1,20,12),germ,perch+.45,roof+.004,lane).scale.set(.0068,.0028,.00085)
 batch(deck)
 return deck
}
export function landfall(scene){
 const {birds,root}=release();scene.add(root)
 const deck=weatherDeck(root);deck.matrixAutoUpdate=false
 const mark=paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#1e0f08eb');g.addColorStop(.48,'#25160ca5');g.addColorStop(1,'#1c0f0800')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const shade=birds.map(()=>{const m=mesh(root,new T.PlaneGeometry(.53,.29),new T.MeshBasicMaterial({map:mark,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;return m})
 const spots=[]
 function pose(boat,cam,s,ids,aspect){
   const t=s.t,ang=s.heading,forward=V(cos(ang),0,sin(ang)),across=V(-sin(ang),0,cos(ang))
   const d=hypot(perch-s.x,lane-s.z),near=1-S(d,5,18)
   const start=S(t,4.6,10.4),wide=S(1.45-aspect,0,.91)
   const origin=V(s.x,s.y,s.z)
   const lock=1-S(d,1.5,8)
   root.visible=true
   root.position.copy(boat.position);root.position.y=L(-44,boat.position.y,near)
   root.quaternion.setFromAxisAngle(V(0,1,0),-PI/2).slerp(boat.quaternion,near)
   root.updateMatrixWorld(true)
   deck.matrix.copy(root.matrixWorld).invert().multiply(boat.matrixWorld);deck.matrixWorldNeedsUpdate=true
   const hero=birds[ids[0]]
   const ease=S(s.launch,0,1.9)
   const recent=s.launch?1-ease:0
   const seat=s.rest?1:recent
   const pinned=s.rest||s.launch?seat:lock
   const speed=s.v
   for(let n=0;n<3;n++){
     const id=ids[n],bird=birds[id],{rig,head}=bird
     const side=n===1?-1:1,beat=t*1.84+n*3.12
     const q=rig.position.copy(origin)
     let roll=s.bank,pitch=atan2(s.vy,max(2,speed)),drive=s.drive,land=s.land,flare=s.flare,yaw=ang+s.aim
     if(n){
       // The pair leads in echelon. They bank toward the stern before the observer.
       const out=(s.launch?recent:1-S(d,1.1,4.15))
       const reach=L(.52+n*.21,2.18+.54*n+.39*sin(.85*t+n),start)
       q.addScaledVector(forward,reach)
       q.addScaledVector(across,side*L(.47,(.92-.32*wide)+.18*sin(1.03*t+n),start))
       q.y+=L(.12+.09*side,side*(.17+.24*sin(.71*t))+.12*sin(beat)+.12,start)
       q.y=max(q.y,1.65)
       const a=s.launch?0:1-S(d,3.7,11)
       if(!s.launch)q.y=L(q.y,roof+.1+.36*S(d,1,4.2),a)
       const end=V(perch+.74+.064*n,roof+.1,lane+side*.214)
       if(!s.launch)q.x=min(q.x,end.x+.07)
       q.lerp(end,out)
       if(!s.launch)q.y=max(q.y,(roof+.1)*near)
       land=s.launch?1-S(s.launch,0,.32):1-S(d,.89,1.56)
       flare=s.launch?0:(1-S(d,1.75,3.94))*(1-land)
       const look=side*(2.08+.065*sin(.71*t))
       yaw=L(ang,-look,s.launch?recent:1-S(d,.3,1.65))
       pitch*=1-a;roll*=1-a
       drive=.12+.88*S(cos(t*1.51+n*2.79),-.68,-.03)
     }
     rig.rotation.set(roll,PI-yaw,-pitch*.62,'YXZ')
     q.y+=.009*drive*cos(beat*8.3)*(1-land)*(1-flare)
     bird.animate(t,drive,roll,land,flare)
     if(n&&s.recall===n)head.rotation.y*=1-S(s.visit,.1,1.8)*(1-S(s.visit,44.4,46.5))
     if(!n){
       head.rotation.y*=1-start;head.rotation.z*=1-start
     }
     const sh=shade[id]
     sh.position.set(q.x,roof+.001,q.z);sh.visible=deck.visible&&q.x>-48.5&&q.x<-42&&Math.abs(q.z)<3.5
     sh.material.opacity=.85*(1-S(q.y,roof+.11,roof+1.2));sh.rotation.z=-yaw
   }
   root.updateMatrixWorld(true)
   const point=p=>p.applyMatrix4(root.matrixWorld)
   const focus=point(origin.clone().addScaledVector(forward,.56))
   const orbit=.145*(1-S(t,1,6)),gap=1.46+.54*wide
   const stray=origin.clone().addScaledVector(forward,-gap*cos(orbit)).addScaledVector(across,gap*sin(orbit))
   stray.y+=.29
   const head=hero.head,body=hero.rig
   const bridge=head.localToWorld(V(L(-4.48,-4.89,pinned),L(2.38,2.86,pinned),0))
   cam.position.copy(point(stray)).lerp(bridge,start)
   cam.position.y+=.18*sin(PI*start)
   const height=S(t,6.1,9.55)
   const facing=ang+s.aim
   const down=-.066+min(.16,max(-.14,s.vy*.041))+.029*pinned+s.tilt
   const gaze=V(cos(facing)*cos(down),sin(down),sin(facing)*cos(down)).applyQuaternion(root.quaternion)
   const target=focus.sub(cam.position).normalize().lerp(gaze,height).normalize()
   cam.near=.0014;cam.fov=L(52+8*wide,81+14*wide,height)
   cam.up.set(0,1,0);cam.lookAt(cam.position.clone().add(target))
   cam.rotateZ(-.57*s.bank+.008*sin(beatTime(s))*(1-s.land))
   cam.aspect=aspect
   if(s.recall>=0){
     const a=S(s.visit,0,3.8)*(1-S(s.visit,42,46.5))
     const b=birds[ids[s.recall]]
     const side=s.recall===1?-1:1
     const pupil=b.head.localToWorld(V(-3.06,1.5,side*2.35))
     if(!s.recall)pupil.copy(point(V(perch+.45,roof+.005,lane)))
     const old=cam.quaternion.clone(),v=cam.position.clone().sub(pupil)
     const length=v.length()
     const normal=s.recall?V(0,0,side).applyQuaternion(b.head.getWorldQuaternion(new T.Quaternion())):V(-.3,1,0).normalize().applyQuaternion(root.quaternion)
     v.normalize().lerp(normal,S(a,.26,.92)).normalize()
     cam.position.copy(pupil).addScaledVector(v,length*Math.pow((s.recall?.0025:.012)/length,a))
     cam.lookAt(pupil);cam.quaternion.copy(old.slerp(cam.quaternion,S(a,0,.4)))
     cam.near=.00019;cam.fov-=a*31
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   spots.length=0
   for(let i=1;i<=2;i++){
     const q=birds[ids[i]].rig.getWorldPosition(V()).project(cam)
     if(q.z<1)spots.push([i,(q.x+1)*.5,(1-q.y)*.5])
   }
   const seed=point(V(perch+.45,roof+.004,lane)).project(cam)
   if(seed.z<1)spots.push([0,(seed.x+1)*.5,(1-seed.y)*.5])
 }
 function pick(x,y){
   let i=-1,best=max(44,min(innerHeight,innerWidth)*.175)
   for(const [j,u,v] of spots){const d=hypot(x-u*innerWidth,y-v*innerHeight);if(d<best){best=d;i=j}}
   return i
 }
 return {root,pose,pick,spots}
}
const beatTime=s=>s.t*3.61
