import * as T from 'three'
import {V,group,mesh,pi,paint} from './model.js'
import {hold} from './hold.js'
const sat=t=>Math.min(1,Math.max(0,t)),S=t=>(t=sat(t),t*t*(3-2*t))
export const contact=10.1,hitTime=21.2,finish=37.5
// Stretch only the on-screen instant. Freeze exterior translation during the dive.
export function outside(t){
 if(t<=6.7)return t
 if(t<7.8){const u=(t-6.7)/1.1;return 6.7+u*(1.1+.618*u-.752*u*u)}
 if(t<contact)return 7.666+.033999*S((t-7.8)/2.3)
 if(t<hitTime)return 7.699999
 return 7.7+(t-hitTime)
}
// A reversible film cue. All poses are keyed to the same clock in the ship's space.
export function finale(boat,plane,cam){
 const cabin=hold(boat)
 const {skin,edge}=boat.userData
 const root=group(boat,15,3,-7.24)
 let seed=7731
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const geom=new T.BufferGeometry(),verts=[],cols=[]
 const tri=(a,b,c,k)=>{verts.push(...a,...b,...c);cols.push(k,k*.74,k*.58,.012,.012,.012,.028,.024,.023)}
 for(let i=0;i<edge.length;i++){
 let a=edge[i],b=edge[(i+1)%edge.length]
 let x=a.x-15,y=a.y-3
 let u=b.x-15,v=b.y-3
 const A=[x,y,.03-y*.047],B=[u,v,.03-v*.047],C=[x*(.84+.18*rand()),y*(.88+.14*rand()),-.10-.49*rand()]
 tri(A,B,C,.26);const mid=1.03+.35*rand()
 tri(B,[u*mid,v*(1.01+.12*rand()),-.10-v*.042],A,.055)
 tri([u*mid,v*1.08,-.10-v*.042],A,[x*1.16,y*1.09,-.1-y*.042],.025)
 tri(A,C,[x*.99,y,.38],.46)
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 mesh(root,geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 // Turbulent luminous lobes cool independently into a rolling plume.
 const size=192,pix=new Uint8Array(size*size*4),grid=Array.from({length:65536},rand)
 const at=(x,y)=>grid[(x&255)+256*(y&255)]
 function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),u=S(x-i),v=S(y-j)
 return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1))
 }
 for(let j=0,n=0;j<size;j++)for(let i=0;i<size;i++){
 let a=i/size*2-1,b=j/size*2-1,f=0
 for(let k=2;k<100;k*=2)f+=(noise(a*k+13,b*k+4)-.5)*Math.pow(k,-.63)
 // Light the folds in each billow. Broken edges should survive a silhouette.
 let r=Math.hypot(a,b)+f*.43,c=sat(.64-.16*r+.18*b+1.52*f+.18*noise(a*21,b*21))*255
 pix[n++]=c;pix[n++]=c;pix[n++]=c;pix[n++]=255*S((.91-r)*5.6)*sat(.94+1.63*f)*S((1-Math.hypot(a,b))*6)
 }
 const map=new T.DataTexture(pix,size,size);map.magFilter=map.minFilter=T.LinearFilter;map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true
 let clouds=Array.from({length:60},(_,i)=>{
 const m=new T.SpriteMaterial({map,depthWrite:false,rotation:rand()*pi*2})
 const o=new T.Sprite(m);root.add(o)
 const hot=i<32,th=rand()*pi*2,r=rand()**.5
 return {m,o,hot,delay:i===0?0:hot?rand()*.47:rand()*1.1,life:hot?1.32+rand()*1.55:6.5+rand()*5.5,sz:hot?4+rand()*5:6+rand()*9,x:Math.sin(th)*r*6,y:Math.cos(th)*r*5,z:rand()*4.7,spin:rand()-.5}
 })
 const fire=new T.Color(0xff9a19),ash=new T.Color(0x241d1b),red=new T.Color(0xb72e0b)
 const flash=new T.Sprite(new T.SpriteMaterial({map,color:0xffe6ac,blending:T.AdditiveBlending,depthWrite:false}))
 root.add(flash);flash.position.z=-.56;flash.renderOrder=8
 const core=Array.from({length:23},(_,i)=>{
 const q=flash.clone();q.material=flash.material.clone();root.add(q)
 const t=rand()*pi*2
 return {q,delay:rand()*.6,u:Math.cos(t)*rand(),v:Math.sin(t)*rand(),size:1.4+4.9*rand()}
 })
 const count=240,sparks=new T.BufferGeometry(),lines=new T.BufferAttribute(new Float32Array(count*6),3),rgb=new T.BufferAttribute(new Float32Array(count*6),3)
 sparks.setAttribute('position',lines);sparks.setAttribute('color',rgb)
 const embers=new T.LineSegments(sparks,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 embers.frustumCulled=false;root.add(embers)
 const frag=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x443934}),54)
 root.add(frag);frag.frustumCulled=false
 const velocities=Array.from({length:count},()=>V((rand()-.5)*30,rand()*20-5,-rand()*14))
 const heatSpot=new T.PointLight(0xff8c28,0,1.5,1.45)
 boat.add(heatSpot)
 const hit=group(boat)
 const ripple=mesh(hit,new T.TorusGeometry(1,.012,5,84),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xffc56a}))
 const bloom=paint(128,128,g=>{
 let a=g.createRadialGradient(64,64,0,64,64,64)
 for(let [r,c] of [[0,1],[.065,.92],[.2,.46],[.5,.15],[1,0]])a.addColorStop(r,'rgba(255,255,255,'+c+')')
 g.fillStyle=a;g.fillRect(0,0,128,128)})
 const star=new T.Sprite(new T.SpriteMaterial({map:bloom,color:0xffb048,blending:T.AdditiveBlending,depthTest:false,depthWrite:false}))
 star.renderOrder=30;hit.add(star)
 // A sheet of spray breaks into separate white fingers, then falls.
 const jets=Array.from({length:22},(_,i)=>{
   const o=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,color:0xd3eff6}))
   root.add(o)
   const k=(i-10.5)/10.5
   return {o,k,wait:.085+rand()*.18+.2*Math.abs(k),span:1.1+rand()*1.38,
    size:1.2+rand()*2.85,depth:2+5*rand(),speed:.42+rand()*.58}
 })
 const soot=Array.from({length:16},(_,i)=>{
   const o=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,color:0x392922}))
   root.add(o)
   return {o,k:rand()-.5,n:i/16,size:2.8+4.3*rand()}
 })
 // Material stays blackened as the smoke lifts. Keep the opening clear.
 const scar=mesh(root,new T.PlaneGeometry(12,9),new T.ShaderMaterial({
   uniforms:{flecks:{value:map}},depthWrite:false,transparent:true,side:T.DoubleSide,
   vertexShader:`varying vec2 v;void main(){v=uv;vec3 p=position;
    p.z-=.074+.044*p.y-.009*p.x;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec2 v;uniform sampler2D flecks;
   void main(){
     vec2 p=v-.5;float f=texture2D(flecks,v).r;
     float d=length(p)-.021*f;
     float alpha=smoothstep(.137,.164,d)*(1.-smoothstep(.19,.4,d+.063*f));
     gl_FragColor=vec4(vec3(.008,.006,.005),alpha*(.95-.16*f));
     #include <colorspace_fragment>
   }`
 }))
 const light=new T.PointLight(0xff9134,0,40,1.62)
 root.add(light);light.position.set(0,1.7,-5)
 const obj=new T.Object3D
 function fx(a){
 skin.visible=a<0;root.visible=a>=0;plane.visible=a<0
 cabin(a)
 if(a<0)return
 for(let {q,delay,u,v,size} of core){
 const f=(a-delay)/1.62
 q.visible=f>0&&f<1
 if(q.visible){
 const scale=S(f*3.4)
 q.position.set(u*5.1*scale,scale*(v*3.6+2.4)+f,-2.4-1.7*scale)
 q.scale.setScalar(size*scale)
 q.material.opacity=.54*(1-S((f-.28)/.72));q.material.rotation=u*2+f
 q.material.color.setHex(0xfff286).lerp(red,S(f*1.65))
 }
 }
 flash.visible=a<.62
 flash.scale.setScalar(14+10*S(a/.15));flash.material.opacity=1-S((a-.025)/.56)
 const burn=Math.exp(-1.72*a)*(1+.14*Math.cos(a*22))
 light.intensity=burn*820+42*Math.exp(-.38*a)
 star.visible=a<1.6;hit.visible=star.visible
 hit.position.set(15,3.25,-8.42);ripple.visible=false
 star.scale.setScalar(36+7*S(a/.25));star.material.opacity=1.33*Math.exp(-a*4.)
 for(const {o,k,wait,span,size,depth,speed} of jets){
   const t=(a-wait)/span
   o.visible=t>0&&t<1
   if(!o.visible)continue
   const h=4*t*(1-t),rise=h*(4.1-1.45*Math.abs(k))*speed
   o.position.set(k*(4.7+11.4*t),-3.55+rise,-depth*(.77+t)-3)
   o.scale.set(size*(.58+t),1.1+rise*2.57,1)
   o.material.rotation=-k*.64
   o.material.opacity=.89*S(t*9)*(1-S((t-.47)*1.89))
 }
 for(const {o,k,n,size} of soot){
   const t=(a-.38-2*n)*.35
   o.visible=t>0&&a<11
   if(!o.visible)continue
   const h=(t%1)
   o.position.set(k*(3+h*6)-4*h*h,.12+13*h*h,-.93-h*1.82)
   o.scale.setScalar(size*(.56+1.34*h))
   o.material.rotation=n*6+h*k
   o.material.opacity=.81*S(h*9)*(1-S(h*1.08))*(1-S((a-5.5)/5.1))
 }
 for(let {o,m,hot,delay,life,sz,x,y,z,spin} of clouds){
 const f=(a-delay)/life
 o.visible=f>=0&&f<1
 if(!o.visible)continue
 const r=1-Math.exp(-9*f),b=r*(hot?1:.69)
 o.position.set(x*b-(hot?1:12)*f,y*b*.82+f*(hot?6:23)+r*(hot?1.4:3.8),-z*b-(hot?1.1:.15)-f*2)
 o.scale.setScalar(sz*(.08+.83*r+.52*f))
 m.color.setHex(0xffffe2)
 if(hot)m.color.lerp(fire,S(f*5)).lerp(red,S((f-.17)*3.7)).lerp(ash,S((f-.31)*3.5))
 else m.color.setHex(0x261e1b).lerp(new T.Color(0x88817b),f)
 m.rotation=spin*(6+a*.69)
 m.opacity=(1-S((f-.51)*2.05))*(hot?1:.83)*S(f*35)
 }
 embers.visible=a<3.6;frag.visible=a<4.6
 if(a<4.6)velocities.forEach((v,i)=>{
 const d=a*(.76+.24*Math.cos(i)),u=Math.max(0,d-.05*(1+Math.sin(i)))
 for(let j=0;j<2;j++){
 let t=j?d:u,l=(j?1:.32)*(1-S((t-.35)/1.7))
 lines.setXYZ(2*i+j,t*v.x,t*v.y-7*t*t,t*v.z*1.25)
 rgb.setXYZ(2*i+j,l,l*(.36+.21*Math.cos(i)),.045*l)
 }
 if(i<frag.count){
 obj.position.set(d*v.x*.61,d*v.y*.73-5*d*d,d*v.z*.7)
 obj.rotation.set(d*i,d*(i%9),d*5)
 obj.scale.set(.1+.28*(i%4)/4,.045,.19+.037*(i%8))
 obj.updateMatrix();frag.setMatrixAt(i,obj.matrix)
 }
 })
 lines.needsUpdate=rgb.needsUpdate=frag.instanceMatrix.needsUpdate=true
 }
 function pose(time,drift,direct=false){
 const clock=direct?time:outside(time)
 boat.updateMatrixWorld(true)
 const a=clock-7.7
 fx(a+drift)
 hit.visible=a>=0&&a<1.6;heatSpot.intensity=0
 if(clock<=0)return
 const u=sat(clock/7.7),f=u*u*(1.55-.55*u)
 const dest=boat.localToWorld(V(15,3,-8.90))
 plane.position.lerp(dest,f)
 plane.rotation.y+=(-.48-plane.rotation.y)*S(u*3)
 plane.rotation.z+=(.165-plane.rotation.z)*S(u*3)
 plane.rotation.x+=.29*Math.sin(2*pi*u)*Math.sin(pi*u)
 plane.updateMatrixWorld(true)
 }
 function camera(time,aspect,yaw,pitch,zoom){
 const clock=outside(time)
 if(clock<=0)return
 const a=clock-7.7,port=sat((1.12-aspect)/.64),rel=(...v)=>boat.localToWorld(V(...v))
 const follow=S(clock/3.6),stay=S((clock-5.93)/1.77)
 const p=cam.position.clone()
 const m=plane.position.clone()
 const dx=1+port*.52
 p.lerp(m.clone().add(V(7*dx,2.66*dx,1.45*dx)),follow)
 const end=rel(33+port*5,10+port*3,-35-port*13)
 // Drift into the passing broadside before the impact.
 p.lerp(end.sub(rel(15,3,-8.97)).add(m),stay)
 const arrive=S((a-2.88)/5.5)
 p.lerp(rel(15,3,-11.9),arrive)
 const enter=S((a-8.38)/5.02)
 p.lerp(rel(15,2.76,3.42),enter)
 const focus=m.clone().lerp(rel(15,4.2,-7.25),S((a+.27)/.73))
 focus.lerp(rel(15,2.84,-5.6),arrive).lerp(rel(15,2.62,6.75),enter)
 const shake=a<0?0:Math.exp(-2*a)
 p.y+=.54*shake*Math.sin(52*a)
 p.z+=.39*shake*Math.sin(45*a)
 // Settle alongside the glass rim at the contact patch.
 const close=S((time-6.68)/3.21)*(1-S((time-11.68)/5.5))
 const tip=plane.localToWorld(V(-1.77,.071,.214))
 const anchor=boat.worldToLocal(tip.clone())
 const d=time-contact
 if(d>0&&d<1.47){
 hit.visible=true;ripple.visible=true;star.visible=true;hit.position.copy(anchor)
 const f=S(d/.15)*(1-S((d-.86)/.55))
 star.scale.setScalar(.06+.74*S(d/1.2)+.28*Math.exp(-6*d))
 star.material.opacity=f
 heatSpot.position.copy(anchor).add(V(.117,0,-.116));heatSpot.intensity=f*1.73
 ripple.position.z=-7.25-anchor.z-.046*(anchor.y-3)
 ripple.rotation.x=-.045;ripple.scale.setScalar(.015+.85*d)
 ripple.material.opacity=f*(1-S(d/.93))
 }
 const dolly=1-Math.pow(1-close,2.6)
 const alongside=rel(anchor.x+1.27,anchor.y+.36,anchor.z-.27)
 p.lerp(alongside,dolly)
 focus.lerp(tip,close)
 const original=cam.quaternion.clone()
 cam.position.copy(p);cam.lookAt(focus)
 cam.quaternion.copy(original.slerp(cam.quaternion,S(clock/.8)))
 const wt=S(clock/.84)
 cam.rotateY(-yaw*wt+S((a-13.4)/2.9)*pi*.91);cam.rotateX(pitch*wt)
 cam.fov=T.MathUtils.clamp((cam.fov+8*follow+19*arrive)*zoom,23,98)
 cam.near=.009;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 return {pose,camera,root}
}
