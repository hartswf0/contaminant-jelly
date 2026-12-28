// One reversible clock for the exterior, two bodies, and the consequences.
import * as T from 'three'
import {V,mesh,group,pi} from './model.js'
import {river} from './river.js'
import {junction} from './junction.js'
import {contact} from './ending.js'
const {lerp:L,smoothstep:S,clamp}=T.MathUtils
const {min,max,sin,cos,abs,exp}=Math
const period=174
const ease=(t,a,b)=>S(t,a,b)
function range(t,keys){
 const j=keys.findIndex(k=>t<k[0])
 if(j<0)return keys.at(-1)[1]
 if(j===0)return keys[0][1]
 const [x,u]=keys[j-1],[y,v]=keys[j]
 return L(u,v,(t-x)/(y-x))
}
function target(){
 const o=new T.WebGLRenderTarget(32,32)
 o.texture.colorSpace=T.SRGBColorSpace
 return o
}
export function pupils(cells,starboard=false){
 const U={next:{value:null},size:{value:new T.Vector2()},open:{value:0}}
 const material=new T.ShaderMaterial({uniforms:U,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D next;uniform vec2 size;uniform float open;
 void main(){
  gl_FragColor=vec4(mix(vec3(.003),texture2D(next,gl_FragCoord.xy/size).rgb,open),1.);
  #include <colorspace_fragment>
 }`})
 const gates=cells.map(({b},i)=>{
   const sign=i===1&&!starboard?-1:1
   const axis=group(b.head,4.08,1.66,sign*2.055)
   axis.rotation.set(-sign*.07,sign===1?-.165:pi+.165,0)
   const gate=mesh(axis,new T.CircleGeometry(.165,72),material,0,0,.219)
   gate.visible=false
   return {gate}
 })
 return {gates,U}
}
function opening(){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={picture:{value:null},radius:{value:0},aspect:{value:1}}
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D picture;uniform float radius,aspect;
 void main(){
   float d=length((v-.5)*vec2(aspect,1.));
   float m=1.-smoothstep(radius*.77,radius+.001,d);
   gl_FragColor=vec4(texture2D(picture,v).rgb,m);
   #include <colorspace_fragment>
 }`})
 mesh(scene,new T.PlaneGeometry(2,2),mat)
 return (r,picture,q,aspect)=>{
   u.picture.value=picture;u.radius.value=q*.69*Math.hypot(aspect,1);u.aspect.value=aspect
   r.autoClear=false;r.render(scene,cam);r.autoClear=true
 }
}
export function journey(r,canvas,iris,wake,exterior,impulse){
 const test=location.hash==='#test12'
 const syn=junction(),thought=river(r),hole=opening(),view=target(),tiny=target()
 let yaw=0,pitch=0,t=location.hash==='#return'?90:location.hash==='#neuron'?20:location.hash==='#memory'?29.9:0
 let last=0,drag=null,pan=0,tilt=0,momentum=0,pause=false,rest=0
 let width=0,height=0,aspect=1,pointer=0
 canvas.setAttribute('aria-label','Pelican. Drag up or down to travel, sideways to look. Tap to hear the scene. Hold still to suspend time.')
 function resize(){
   width=innerWidth;height=innerHeight;aspect=width/height
   r.setPixelRatio(min(devicePixelRatio||1,1.55,Math.sqrt(1320000/(width*height))))
   r.setSize(width,height,false);view.setSize(canvas.width,canvas.height)
   const scale=min(1,840/max(canvas.width,canvas.height))
   tiny.setSize(Math.round(canvas.width*scale),Math.round(canvas.height*scale))
 }
 resize()
 function nerve(u,dest=null){
   syn.pose(u,aspect,yaw*.38,pitch*.46)
   r.setRenderTarget(dest);r.render(syn.scene,syn.cam);r.setRenderTarget(null)
 }
 function world(s,dest=null){
   const inbound=s<29
   const k=inbound?S(s,2,7)+S(s,7.15,11.4)+.53*S(s,11.4,14.25)+.47*S(s,16.47,19.54):3+S(s,99.26,105.2)+S(s,108.2,115.5)
   const clock=s>=122?min(37.48,s-122):-1
   const age=inbound?-1:range(s,[[88.5,9.3],[94,10.86],[97.4,11.55],[99,11.93],[105.2,13.64],[108.2,14.16],[115.5,16.76],[118,17.41],[122,19.7]])
   const d=inbound?S(s,19.8,24.3):.317*(1-S(s,93.35,97.58))
   const time=inbound?.9+s:clock>=0?110+clock:82+s-88.5-5.5*S(s,99,120)
   const orbit=yaw*(1-.88*S(d,0,.6))
   const sway=inbound?.37*sin(s*.43)*S(s,0,2)*(1-S(s,7.2,11)):.13*sin((s-99)*.61)*S(s,99,102)*(1-S(s,117,122))
   exterior({age,clock,k,time,yaw:orbit+sway,pitch:pitch*.6},data=>{
     const {cam,scene,point,eye,plane,tail,air}=data
     if(!dest&&s-previous>0&&s-previous<.19&&((s>9&&s<20)||(s>96&&s<102))){
       for(const [i,u] of [.79,.94,.861].entries()){
         const f=(time+[.03,.5,.285][i]-.209)%u
         if(f>=0&&f<Math.min(s-previous,.1))thought.audio.plate(i)
       }
     }
     const gate=iris.gates[0].gate
     gate.visible=d>.05
     if(d>0){
       const ctr=gate.getWorldPosition(V()),dir=V(0,0,1).applyQuaternion(gate.getWorldQuaternion(new T.Quaternion()))
       const start=eye.distanceTo(point),dist=start*Math.pow(.00057/start,d)
       const delta=eye.clone().sub(point).normalize().lerp(dir,S(d,0,.59)).normalize()
       point.lerp(ctr,S(d,0,.355))
       cam.position.copy(point).addScaledVector(delta,dist)
       cam.near=min(.00014,dist*.055);cam.lookAt(point)
       cam.fov=L(cam.fov,55,S(d,.4,1))
       iris.U.open.value=inbound?S(d,.65,.965):0
       iris.U.size.value.set(dest?dest.width:canvas.width,dest?dest.height:canvas.height)
       iris.U.next.value=inbound?tiny.texture:null
     }
     // Move along the exposed museum model. Both eye and focus inherit aircraft attitude.
     if(s>=100&&s<121){
       const q=S(s,100,105.2)*(1-S(s,116.6,121))
       const keys=[
         [100,-1.47,.19,.18, .21,.21,.48],[104,-1.355,.096,.327, .083,.129,.244],
         [106.8,-1.31,.095,.335, -.071,.117,.211],[109.8,-1.102,.137,.41, .081,.213,.246],
         [112.9,-.665,.172,.466,.167,.293,.316],[115,-.335,.201,1.124,.267,.354,.465],
         [117,.014,.156,1.15,.13,.289,.451],[121,-.01,.14,1,.57,1.1,1]]
       const j=keys.findIndex(a=>a[0]>=s),u=max(0,j-1),v=max(1,j)
       const f=S(s,keys[u][0],keys[v][0])
       const at=idx=>V(...keys[u].slice(idx,idx+3)).lerp(V(...keys[v].slice(idx,idx+3)),f)
       const focus=at(1),offset=at(4).multiplyScalar(1+.44*S(1-aspect,0,.59))
       offset.applyAxisAngle(V(0,1,0),yaw)
       const from=plane.localToWorld(focus.clone().add(offset))
       const aim=plane.localToWorld(focus)
       cam.position.lerp(from,q);cam.lookAt(point.clone().lerp(aim,q))
       cam.near=.001
     }
     // Before the glass fills the viewer, the picture is framed by the CRT.
     const release=dest?S(s<0?s+65:s-29,61.1,64.1):1
     cam.aspect=L(4/3,aspect,release)
     cam.updateProjectionMatrix();cam.updateMatrixWorld()
     r.setRenderTarget(dest);r.render(scene,cam);r.setRenderTarget(null)
     cam.aspect=aspect
   })
 }
 let previous=-1
 function draw(s,air=s){
   if(width!==innerWidth||height!==innerHeight)resize()
   const n=s-20.7
   if(s<24.3){
     if(s>20.1)nerve(max(0,n),tiny)
     world(s)
   }else if(s<30){
     nerve(min(n,8.99))
     if(s>=28.66){
       thought.draw(max(0,s-29),air,null,view,yaw,pitch)
       hole(r,view.texture,S(s,28.66,30),aspect)
     }
   }else if(s<94||s>=164.5){
     const local=s>=164.5?s-109:s-29
     let display=null
     if(local>59.4){
       world(s>=164.5?s-period:s,view)
       display=view.texture
     }
     thought.draw(local,air,display,null,yaw,pitch)
   }else{
     const u=s-122-contact
     if(u<1.43||u>10.85)world(s)
     if(u>.52&&u<12)impulse(u,aspect)
   }
   if(s>=158.5&&s<166.53){
     if(s<162.12)thought.draw(27.22+.59*S(s,160.36,162.13),air,null,view)
     wake.draw(r,s-158,aspect,view.texture)
   }
   if(s<30||s>=94&&s<164.5)thought.audio.outside(s,previous)
   previous=s
   return [s,r.info.render.calls,r.info.render.triangles]
 }
 if(test){window.frame12=draw;window.events12=thought.memory;return}
 function run(ms){
   const dt=last?clamp((ms-last)*.001,0,.082):0;last=ms
   if(!document.hidden){
     const k=1-exp(-dt*7)
     yaw+=(pan-yaw)*k;pitch+=(tilt-pitch)*k
     rest=max(0,rest-dt)
     if(!drag&&!rest){pan*=exp(-dt*1.44);tilt*=exp(-dt*1.44)}
     const inc=clamp(momentum*k,-dt*23,dt*23);momentum-=inc
     const go=!pause&&!drag&&!rest
     t=(t+period+inc+(go?dt:0))%period
     if(previous!==t||drag||abs(yaw)>.002||previous<0)draw(t,t)
   }
   requestAnimationFrame(run)
 }
 canvas.onpointerdown=e=>{
   if(drag)return
   thought.audio.start()
   canvas.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0,at:performance.now()}
 }
 canvas.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.dist+=Math.hypot(dx,dy)
   pan=clamp(pan-dx/width*1.78,-1.15,1.15)
   momentum=clamp(momentum-dy/height*38,-43,43)
   drag.x=e.clientX;drag.y=e.clientY
 }
 canvas.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return
   if(drag.dist<10){
     if(t>=40.5&&t<=87.35)thought.memory.write(t-29,performance.now()-drag.at>490?-1:1)
     pause=false
   }else rest=.49
   drag=null
 }
 canvas.onpointercancel=onblur=()=>{drag=null;momentum=0;pan=tilt=0}
 canvas.onwheel=e=>{e.preventDefault();thought.audio.start();momentum=clamp(momentum+e.deltaY*.017,-34,34)}
 onkeydown=e=>{
   thought.audio.start()
   if(e.key===' ')pause=!pause
   if(e.key==='ArrowRight'||e.key==='ArrowUp')momentum+=3
   if(e.key==='ArrowLeft'||e.key==='ArrowDown')momentum-=3
   if(e.key==='Enter'&&t>=40.5&&t<=87.35)thought.memory.write(t-29,e.shiftKey?-1:1)
 }
 onkeyup=()=>{}
 requestAnimationFrame(run)
}
