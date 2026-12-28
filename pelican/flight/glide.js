// A stable, continuous camera on the starboard side of the cutaway.
// Time, focal point, view azimuth and elevation in degrees, range, narrow-screen scale.
import * as T from 'three'
import {foley} from './foley.js'
const V=(...a)=>new T.Vector3(...a)
const {smoothstep:S,lerp:L,clamp}=T.MathUtils
const {PI,exp,sin,cos,min,max}=Math
const period=72
const keys=[
 [0, 0,.16,0, 32,21,6.1,1.62],
 [4, 0,.16,0, 32,21,6.1,1.62],
 [10,-.68,.06,0, 56,20,4.65,1.74],
 [15,-1.21,.035,0, 72,18,2.32,1.75],
 [20,-1.391,.006,0, 73,9,.964,1.54],
 [25,-1.422,-.016,0, 65,13,.684,1.51],
 [29,-1.431,-.011,0, 61,23,.601,1.52],
 [34,-1.474,.085,.121, 61,17,.313,1.47],
 [38,-1.49,.085,.126, 58,9,.196,1.39],
 [42.95,-1.49,.085,.126, 58,9,.196,1.39],
 [45.5,-1.451,.095,.22, 63,16,.338,1.48],
 [48,-1.339,.108,.31, 67,23,.51,1.62],
 [50,-1.283,.123,.357, 69,23,.548,1.63],
 [53.6,-.853,.17,.47, 67,28,.723,1.66],
 [57,-.253,.178,.985, 47,32,1.12,1.68],
 [60,-.023,.166,1.144, 36,28,1.17,1.68],
 [62.5,-.053,.166,1.04, 36,24,1.67,1.79],
 [67,-.078,.14,.43, 32,21,4.0,1.8],
 [71,0,.16,0,32,21,6.1,1.62],
 [72,0,.16,0,32,21,6.1,1.62]
]
export function track(t){
 // Piecewise monotone Hermite. Holding a shot zeroes velocity at both edges.
 let i=0
 while(i<keys.length-2&&t>keys[i+1][0])i++
 const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=clamp((t-a[0])/dt,0,1)
 return a.map((x,j)=>{
   if(!j)return t
   const y=b[j],d=(y-x)/dt
   const slope=k=>{
     if(!keys[k])return 0
     const h=(keys[k][j]-x)/(keys[k][0]-a[0])
     return d*h>0?2*d*h/(d+h):0
   }
   const after=keys[i+2]
   const h=after?(after[j]-y)/(after[0]-b[0]):0
   return L(x,y,u*u*(3-2*u))+dt*u*(1-u)*((1-u)*slope(i-1)-u*(d*h>0?2*d*h/(d+h):0))
 })
}
export function glide(r,c,exterior){
 document.body.classList.add('river')
 c.setAttribute('aria-label','Pelican. Tap to hear, tap again to pause or resume. Slide vertically to travel in time, sideways to look around.')
 const audio=foley()
 let lastFrame=null,prevTime=0,prevPhase=-1,az=0
 function draw(t,clock=t){
   const near=S(t,13,21)*(1-S(t,59,68))
   const k=near*2+1.02*S(t,28,34)+1.98*S(t,42,56)
   const age=10+9.6*S(t,32,67)
   const moment=.9+.74*clock
   exterior({age,k,time:moment},({plane,scene,cam,air,cells,aspect})=>{
     // Anchor the revealing edge to the shell, even when the body bobs.
     const lift=S(t,15,21)*(1-S(t,60,65))
     air.cut.setFromNormalAndCoplanarPoint(V(0,-1,0).applyQuaternion(plane.quaternion),plane.localToWorld(V(-1.38,.34-.68*lift,0)))
     const [,x,y,z,yaw,elev,range,scale]=track(t)
     const mobile=S(1.26-aspect,0,.72)
     const theta=yaw*PI/180+az,phi=elev*PI/180
     const dist=range*L(1,scale,mobile)
     const aim=V(x,y+.68*mobile*(1-S(t,4,13)+S(t,62,71)),z)
     const offset=V(cos(theta)*cos(phi),sin(phi),sin(theta)*cos(phi)).multiplyScalar(dist)
     const pos=plane.localToWorld(aim.clone().add(offset))
     const focus=plane.localToWorld(aim)
     cam.position.copy(pos);cam.lookAt(focus)
     cam.fov=L(43,54,mobile);cam.near=clamp(dist*.003,.00085,.04)
     cam.updateProjectionMatrix();cam.updateMatrixWorld()
     r.render(scene,cam)
     audio.airframe(moment,near)
     if(t>18&&t<46&&clock>prevTime&&clock-prevTime<.18){
       for(const [i,b] of cells.entries())if(lastFrame&&lastFrame[i]>b.last)audio.plate(i)
     }
     lastFrame=cells.map(b=>b.last)
   })
   prevTime=clock;prevPhase=t
   return [t,r.info.render.calls,r.info.render.triangles]
 }
 if(location.hash==='#test13'){window.frame13=draw;return}
 let paused=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,started=false
 let look=0,scrub=0,drag=null,t=location.hash==='#birds'?24:0,last=0,dirty=true
 const sound=()=>{audio.start();started=true}
 function advance(ms){
   const dt=last?clamp((ms-last)*.001,0,.085):0;last=ms
   if(!document.hidden){
     const alpha=1-exp(-dt*8)
     const change=clamp(alpha*scrub,-9*dt,9*dt)
     scrub-=change
     if(Math.abs(scrub)<.001)scrub=0
     if(!drag&&!paused)look*=exp(-dt*1.22)
     const old=az
     az+=(look-az)*alpha
     t+=change+(!drag&&!paused?dt:0)
     const phase=((t%period)+period)%period
     if(dirty||phase!==prevPhase||Math.abs(old-az)>1e-6){
       draw(phase,t);dirty=false
     }
   }
   requestAnimationFrame(advance)
 }
 c.onpointerdown=e=>{
   if(drag)return
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0,at:performance.now(),was:started}
   c.setPointerCapture(e.pointerId);sound()
 }
 c.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.d+=Math.hypot(dx,dy)
   look=clamp(look-.72*dx/innerWidth,-.31,.31)
   scrub=clamp(scrub-dy/innerHeight*16,-15,15)
   drag.x=e.clientX;drag.y=e.clientY
 }
 c.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return
   if(drag.d<9&&performance.now()-drag.at<440){paused=drag.was?!paused:false;scrub=0}
   drag=null
 }
 c.onpointercancel=onblur=()=>{drag=null;look=scrub=0}
 c.onwheel=e=>{e.preventDefault();scrub=clamp(scrub+e.deltaY*.009,-15,15)}
 onkeydown=e=>{
   if(e.key===' '&&!e.repeat){e.preventDefault();paused=!paused;sound()}
   if(e.key==='ArrowUp'||e.key==='ArrowRight')scrub=min(15,scrub+3)
   if(e.key==='ArrowDown'||e.key==='ArrowLeft')scrub=max(-15,scrub-3)
 }
 onkeyup=()=>{}
 addEventListener('resize',()=>{dirty=true})
 requestAnimationFrame(advance)
}
