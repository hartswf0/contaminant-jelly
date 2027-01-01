// Position in metres in the ship's moving frame. +X points forward, +Z to camera right.
// Keep the boat's heave out of the horizon until feet and roof share a frame.
const {min,max,sin,cos,exp,hypot,atan2,PI}=Math
export const smooth=(x,a,b)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const clamp=(x,d=1)=>max(-d,min(x,d)),wrap=x=>atan2(sin(x),cos(x)),follow=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt))
export const roof=7.61,perch=-47.4,lane=-1.85
// Keep the body approach and the recovery gentle. Cross the remembered
// interval briskly without changing the gesture or flight clocks.
export function recallRate(t){
 return 1.36+1.32*smooth(t,1,5)-.82*smooth(t,16,20)+.79*smooth(t,35,38)-1.29*smooth(t,41,46)
}
import {school,watch,answer,dangerStep} from './shoal.js'
export function sortie(hear=()=>{},messages=school()){
 const s={},keys=new Set()
 let steer=0,climb=0,touch=null,beat=0
 function clear(){steer=climb=0;touch=null;keys.clear()}
 function reset(t=0){
   clear();beat=0
   Object.assign(s,{danger:watch(messages,t),x:-192,y:6.9,z:-15,heading:.1,v:6,vy:0,bank:0,boost:0,t,land:0,rest:0,aim:0,tilt:0,flare:0,recall:-1,visit:0,phase:0,drive:1,launch:0})
 }
 reset()
 function key(k,down){
   if(!down){keys.delete(k);return}
   if(s.recall>=0){if(k==='escape'||k===' ')s.visit=max(s.visit,41);return}
   if(k===' '||k==='enter')flap()
   else if(s.rest&&['1','2','3'].includes(k))remember(+k-1)
   else keys.add(k)
 }
 function remember(i){clear();s.recall=i;s.visit=0;hear('cloth')}
 function flap(){
   if(s.danger.lost)return
   if(!s.rest)messages.flaps++
   if(s.danger.caught){answer(s,hear);return}
   if(!s.rest)answer(s,hear)
   if(s.rest){s.launch=.00001;s.rest=0;s.launchHeading=s.heading+s.aim;s.aim=s.tilt=0;hear('cloth')}
   else if(s.x<perch-18){s.boost=1;s.vy=min(3,s.vy+.84);hear('flap')}
 }
 function pointer(e,type,pick,leave,mark){
   const x=e.clientX,y=e.clientY
   if(type==='down'){
     if(!touch)touch={x,y,id:e.pointerId,at:performance.now(),moved:false,old:y,oldX:x}
     return
   }
   if(!touch||e.pointerId!==touch.id)return
   const dx=x-touch.x,dy=y-touch.y
   if(hypot(dx,dy)>7)touch.moved=true
   if(type==='up'){
     const p=touch;touch=null;steer=climb=0
     if(p.moved)return
     if(s.recall>=0){
       if(s.visit>20.1&&s.visit<37.3)mark(s.recall,s.visit,performance.now()-p.at<470)
       return
     }
     if(performance.now()-p.at>890){leave();return}
     const i=s.rest?pick(x,y):-1
     if(i>=0)remember(i);else flap()
   }else if(touch.moved){
     if(s.recall>=0)s.visit=max(0,min(46.3,s.visit+(touch.old-y)*23/innerHeight))
     else if(s.rest){
       s.aim=wrap(s.aim-(x-touch.oldX)*2.6/innerWidth)
       s.tilt=clamp(s.tilt+(y-touch.old)*1.8/innerHeight,1.1)
     }else{
       steer=clamp(dx/min(110,innerWidth*.24));climb=clamp(-dy/min(125,innerHeight*.23))
     }
     touch.old=y;touch.oldX=x
   }
 }
 function step(dt){
   if(s.recall>=0){
     s.visit+=dt*recallRate(s.visit)
     if(s.visit>=46.5){s.recall=-1;s.visit=0;clear()}
     return
   }
   const d0=s.danger
   if(d0.caught){s.t+=dt;dangerStep(s,dt,hear);return}
   dt*=d0.pace
   s.t+=dt;dangerStep(s,dt,hear)
   if(d0.caught)return
   const k=(a,b)=>Number(keys.has(a)||keys.has(b))
   const yaw=clamp(steer+k('arrowright','d')-k('arrowleft','a')),up=clamp(climb+k('arrowup','w')-k('arrowdown','s'))
   if(s.rest){
     s.rest+=dt;s.aim+=yaw*dt*1.33;s.tilt=clamp(s.tilt+up*dt,1.1)
     s.land=smooth(s.rest,0,.69);s.flare=1-s.land
     s.phase+=dt*2
     return
   }
   const duration=10.5
   if(s.launch){
     s.launch+=dt
     // A widening bank out over the port quarter and back into the wake.
     const u=min(1,s.launch/duration),angle=PI*smooth(u,0,.57)
     s.heading=-angle+wrap(s.launchHeading)*(1-smooth(u,0,.17));s.bank=-.47*sin(angle);s.land=1-smooth(u,0,.04)
     s.v=7.9*smooth(u,0,.16);s.vy=3.4*(1-smooth(u,.08,.26))-1.65*smooth(u,.33,.6)
     s.x+=cos(angle)*s.v*dt;s.z-=sin(angle)*s.v*dt;s.y+=s.vy*dt
     s.flare=0
     if(u>=1)s.launch=0
   }else{
     const dx=perch-s.x,dz=lane-s.z,d=hypot(dx,dz),to=atan2(dz,dx)
     const lock=1-smooth(d,14,38),bound=max(smooth(d,214,242),smooth(s.x,-90,-70))
     const weight=max(lock,bound)
     const turn=clamp(wrap(to-s.heading)*1.55)
     const pilot=clamp(yaw*1.11+.08*sin(.59*s.t))
     const rate=(turn+(pilot-turn)*(1-weight)*max(Math.abs(yaw),.14))*smooth(d,1.4,5)
     s.heading=wrap(s.heading+rate*dt*(.81+lock))
     s.bank=follow(s.bank,.52*rate,3.7,dt)
     s.boost*=exp(-dt*1.88)
     const speed=(5.48+2.85*s.boost+.34*sin(s.t*.7))*(.73+.27*smooth(s.t,6,11))
     s.v=follow(s.v,speed,2.2,dt)
     if(d<13)s.v=min(s.v,.37+5.0*smooth(d,.12,11))
     const high=7.70+1.51*smooth(d,0,4.1)+.67*smooth(d,1.6,5.6)
     const avoid=(messages.route==='warn'?1.06:.11)*d0.veer
     const ask=avoid+d0.lift*1.6+3.08+.78*sin(.62*s.t)+3.8*(1-smooth(s.t,7,15))
     const pull=1-smooth(d,15,41)
     const level=ask+(high-ask)*pull
     const control=clamp(1-Math.abs(up)*(1-pull))
     let vy=control*clamp((level-s.y)*1.26,3.7)+(1-pull)*(up*3.8+1.2*s.boost)
     if(d<9)vy=(high-s.y)*3.4
     s.vy=follow(s.vy,vy,d<10?9:3.5,dt)
     s.y=max(1.92,min(18,s.y+s.vy*dt))
     s.x+=cos(s.heading)*s.v*dt;s.z+=sin(s.heading)*s.v*dt
     // Brake along the remaining displacement. The bird can yaw into
     // the wind while its feet close the last lateral gap to the deck.
     const brace=1-smooth(d,1.4,6)
     if(brace>0){
       s.x+=(dx/d-cos(s.heading))*s.v*dt*brace
       s.z+=(dz/d-sin(s.heading))*s.v*dt*brace
       s.heading=wrap(s.heading-wrap(s.heading)*(1-exp(-dt*brace*3)))
     }
     s.flare=1-smooth(d,.1,2.28)
     if(d<.036){
       s.x=perch;s.z=lane;s.y=roof+.10;s.heading=0;s.v=s.vy=s.bank=0;s.rest=.00001
       clear();hear('perch')
     }
   }
   s.drive=max(smooth(s.vy,-.12,1.5),s.boost,.06+.94*smooth(sin(s.t*1.75),-.8,.12),s.flare,s.launch?1:0)
   s.phase+=dt*(2.72+s.drive*.63)
   if(Math.floor(s.phase)>beat&&s.drive>.48)hear('stroke',s.bank,.32+.45*s.drive)
   beat=Math.floor(s.phase)
 }
 function tick(dt){while(dt>1e-8){const h=min(dt,1/90);step(h);dt-=h}}
 return {s,tick,key,reset,clear,pointer,remember}
}
