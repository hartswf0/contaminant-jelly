// A single sheet of glass. Its coordinates survive a change of body.
import {phosphor} from './phosphor.js'
import * as T from 'three'
const {min,max,sin,cos,abs}=Math
const {smoothstep:S,lerp:L}=T.MathUtils
export function shiftGame(study,audio,recordPress=()=>{}){
 const screen=phosphor()
 const rolls=[null,null,null]
 let round=0,g=null,pending=null,returnSlip=null
 function course(t,n){
   return {x:.5+.192*sin(t*.68+n*2.13)+.027*sin(t*1.33),y:.49+.128*sin(t*.91+.29+n*1.45)+.029*cos(1.77*t)}
 }
 function begin(id,zoom=0,beats=[],arrive=false){
   const end=beats.at(-1)||0
   const cues=beats.length===6?[...beats,...[.85,2.64,4.34,6.75,9.37,12.91,13.83].map(s=>end+s)]:[]
   g={t:0,total:0,ticket:arrive?returnSlip:null,cues,nextCue:0,lastCue:-10,round:++round,id,ship:course(0,round-1),shots:[],hits:0,focus:0,hover:null,finish:-1,
      since:99,misses:0,wide:false,sweep:0,bank:0,lane:0,zoom,withdraw:false,door:0,open:0,reveal:0,contact:0,x:.5,y:.5}
   pending=null;returnSlip=null
 }
 // Prepare the next desk inside its live CRT without starting a second clock.
 function preview(id,approach,aspect){
   const shot={id,aspect,round:round+1,t:0,hits:0,shots:[],since:99,contact:0,misses:0,focus:0,finish:-1,zoom:0,ship:course(0,round),approach,x:.5,y:.5}
   screen.draw(shot)
   return shot
 }
 function record(){
   if(g.cues.length){
     returnSlip={age:0,leave:0,action:'',total:g.total,shots:g.shots.slice(),round:g.round,hits:g.hits,wide:g.wide}
   }
   const a=g.shots.slice(-12),first=a[0].t,span=a.at(-1).t-first
   const rate=13.65/max(span,.01)
   const events=a.map(e=>({...e,at:12.98+(e.t-first)*rate,r:e.hit?1:-1}))
   study.memories[g.id].remember(events)
   rolls[g.id]={round:g.round,events,rate,first,bank:g.bank}
 }
 function replay(id,time){
   const roll=rolls[id]
   if(!roll||time<11.65||time>29.95)return null
   const {first,round,rate,events}=roll
   const t=first+(time-12.98)/rate
   const shots=events.filter(a=>a.at<=time)
   const last=shots.at(-1),misses=last?.misses||0
   const past=last||events[0],next=events[shots.length]||past
   const span=next.at-past.at
   const q=span>0?S((time-past.at)/span,.16,.91):0
   screen.draw({t,ship:course(t,round-1),shots,hits:last?.hits||0,misses,wide:misses>=3,focus:1,round,replaying:true})
   const start=events[0].at,end=events.at(-1).at
   const follow=S(time,start-.17,start+.38)*(1-S(time,end-.59,end+.02))
   return {map:screen.map,x:L(past.x,next.x,q),y:L(past.y,next.y,q),follow}
 }
 function fire(q){
   if(!q||!g||g.ticket||g.withdraw||g.since<.15)return false
   const {x,y}=q,dx=abs(x-g.ship.x),dy=y-g.ship.y
   const hit=dx<.218&&dy<.135&&dy>-(dx<.105?.155:.083)
   recordPress()
   g.total++
   g.shots.push({x,y,t:g.t,hit,hits:g.hits+Number(hit),misses:hit?0:g.misses+1})
   if(g.shots.length>96)g.shots.shift()
   if(hit)g.hits++
   g.misses=hit?0:g.misses+1
   g.wide=g.misses>=3
   g.turn=hit?0:x<g.ship.x?-1:1
   if(g.sweep>=2.6&&g.sweep<6.1)audio.physical('turn',(x-.5)*1.3)
   if(g.sweep>4.52)g.sweepBack=true
   g.since=0;g.hover=null;g.x=x;g.y=y
   if(g.focus<.88)audio.mouse()
   pending={hit,pan:(x-.5)*1.4,peck:g.focus>.36}
   if(g.shots.length>=2&&g.fold===undefined)g.fold=g.t
   if(g.shots.length===3)g.breach=max(g.fold+.88,g.t)
   if(g.finish<0)g.ready=g.hits>=5||g.wide
   return true
 }
 function step(dt){
   if(!g)return
   if(g.ticket){
     const a=g.ticket
     if(a.age===0)audio.physical('print',.1)
     a.age+=dt
     if(a.action){
       a.leave+=dt
       if(a.leave>1.36){g.ticket=null;if(a.action==='readout')return 'report'}
     }
     return
   }
   g.t+=dt;g.since+=dt
   if(g.nextCue<6&&g.t>=g.cues[g.nextCue]){
     g.lastCue=g.cues[g.nextCue++]
     audio.physical(g.nextCue>3?'double':'tick',g.nextCue>3?.24:-.24,.62)
   }
   if(g.since>=.117&&pending){
     if(pending.peck)audio.physical('beak',pending.pan)
     audio.physical(pending.hit?'paid':'water',pending.pan)
     pending=null
   }
   if(g.withdraw){
     g.focus=max(0,g.focus-dt*.71)
     if(!g.focus)g.zoom=max(0,g.zoom-dt*.65)
     if(!g.zoom&&!g.focus)return 'stand'
   }else{
     g.zoom=max(g.zoom,S(g.t,.45,2.65),g.shots.length?S(g.t-g.shots[0].t,0,1.17):0)
     if(g.fold!==undefined)g.focus=.48*S(g.t-g.fold,.06,.85)+(g.breach===undefined?0:.52*S(g.t-g.breach,.29,2.26))
     if(g.ready&&g.focus===1&&g.finish<0){
       g.finish=0;g.fed=!g.wide
       audio.physical(g.fed?'seed':'stop')
     }
     if(g.finish>=0){
       // Keep taps, payouts and peck delays in real seconds. Only the
       // camera travels faster. The exterior still waits for the player.
       g.finish+=dt*(1.42+.66*S(g.finish,1.8,4.3)-.54*S(g.finish,6,9)+.63*S(g.finish,10.4,14.6))
       const ease=S(g.sweep,.66,1.25)*(1-S(g.sweep,2.72,3.41))
       const drift=dt*(1.42+.24*S(g.sweep,1.6,3.6))*(1-.32*ease)
       if(g.finish>15){
         // Hold the exterior while the player is working. A pause carries
         // the camera back to the three keys, then through the eye.
         if(g.sweepBack){
           g.sweep=Math.max(4.4,g.sweep-drift)
           if(g.sweep<=4.4)g.sweepBack=false
         }else if(g.sweep<4.4)g.sweep=Math.min(4.4,g.sweep+drift)
         else if(g.sweep>4.52||g.since>2.35&&g.finish>26.2)g.sweep+=drift
         if(g.sweep>=8.8){record();return 'depart'}
       }
     }
   }
   const f=g.finish
   // The bank is an animation cue. Miss streaks select one of two endings.
   const bank=(g.turn||(g.shots.length?1.3*(g.x-.5):0))*(g.wide?.49:.38)*(g.wide?1:.19+.81*(1-S(g.since,.63,1.73)))
   g.bank=L(g.bank,bank,1-Math.exp(-dt*4.8))
   g.lane=L(g.lane,(g.turn||0)*min(g.misses*.47,1.33),1-Math.exp(-dt*2.25))
   g.ship=course(g.t,g.round-1)
   g.reveal=S(f,0,2.73)
   g.door=S(f,7.21,9.16)
   // The hopper completes its own cycle, even during another contact.
   g.open=(g.fed?1:0)*S(f,-.04,.66)*(1-S(f,1.73,2.45))
   if(f>=7){
     for(const [i,delay] of [[1,.104],[2,.245]]){
       const e=g.shots.findLast(v=>v.t+.14+delay<=g.t)
       if(e&&g.t-e.t<.61&&g["echo"+i]!==e.t){g["echo"+i]=e.t;audio.physical("beak",i===1?-.58:.54)}
     }
   }
   const age=g.since
   g.contact=S(age,0,.133)*(1-S(age,.16,.42))
 }
 function draw(){screen.draw(g);return screen.map}
 function withhold(){
   if(returnSlip){returnSlip.wide=true;returnSlip.held=true}
 }
 return {begin,withhold,step,fire,draw,preview,replay,rolls,get g(){return g},get map(){return screen.map},stop(){pending=null;g=null}}
}
