// A single sheet of glass. Its coordinates survive a change of body.
import {phosphor} from './phosphor.js'
import * as T from 'three'
const {min,max,sin,cos,abs}=Math
const {smoothstep:S,lerp:L}=T.MathUtils
export function shiftGame(study,audio){
 const screen=phosphor()
 const rolls=[null,null,null]
 let round=0,g=null,pending=null
 function course(t,n){
   return {x:.5+.192*sin(t*.68+n*2.13)+.027*sin(t*1.33),y:.49+.128*sin(t*.91+.29+n*1.45)+.029*cos(1.77*t)}
 }
 function begin(id,zoom=0){
   g={t:0,round:++round,id,ship:course(0,round-1),shots:[],hits:0,focus:0,hover:null,finish:-1,
      since:99,age:0,zoom,withdraw:false,door:0,open:0,reveal:0,contact:0,x:.5,y:.5}
   pending=null
 }
 function record(){
   const a=g.shots.slice(-12),first=a[0].t,span=a.at(-1).t-first
   const rate=min(1,13.65/max(span,.01))
   const events=a.map(e=>({...e,at:12.98+(e.t-first)*rate,r:e.hit?1:-1}))
   study.memories[g.id].remember(events)
   rolls[g.id]={round:g.round,events,rate,first}
 }
 function replay(id,time){
   const roll=rolls[id]
   if(!roll||time<11.65||time>29.95)return null
   const {first,round,rate,events}=roll
   const t=first+(time-12.98)/rate
   const shots=events.filter(a=>a.at<=time)
   const near=events.find(a=>a.at>=time-.21)||events.at(-1)
   screen.draw({t,ship:course(t,round-1),shots,hits:shots.filter(a=>a.hit).length,focus:1,round})
   return {map:screen.map,x:near.x,y:near.y}
 }
 function fire(q){
   if(!q||!g||g.withdraw||g.sealed||g.finish>=0||g.since<.14)return false
   const {x,y}=q,dx=abs(x-g.ship.x),dy=y-g.ship.y
   const hit=dx<.218&&dy<.135&&dy>-(dx<.105?.155:.083)
   g.shots.push({x,y,t:g.t,hit})
   if(g.shots.length>96)g.shots.shift()
   if(hit)g.hits++
   g.since=0;g.hover=null;g.x=x;g.y=y
   if(g.focus<.88)audio.mouse()
   pending={hit,pan:(x-.5)*1.4,peck:g.focus>.36}
   if(g.shots.length>=2&&g.fold===undefined)g.fold=g.t
   if(g.shots.length===3)g.breach=max(g.fold+.88,g.t)
   if(g.hits>=5){record();g.sealed=true}
   return true
 }
 function step(dt){
   if(!g)return
   g.t+=dt;g.since+=dt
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
     if(g.sealed&&g.focus===1&&g.since>.51&&g.finish<0){g.finish=0;audio.physical('seed')}
     if(g.finish>=0){
       g.finish+=dt
       if(g.finish>=11.5)return 'depart'
     }
   }
   const f=g.finish
   g.ship=course(g.t,g.round-1)
   g.reveal=S(f,.46,3.52)
   g.door=S(f,7.21,9.16)
   g.open=S(f,-.04,.66)*(1-S(f,2.62,3.31))
   const last=g.shots.at(-1)
   let age=g.since
   if(g.sealed&&g.breach>g.shots.at(-1).t&&g.t>=g.breach&&g.t<g.breach+.53){
     age=g.t-g.breach
     if(age>=.117&&!g.echoed){audio.physical('beak');g.echoed=true}
   }
   if(f>1.4){
     // Re-enact the last five touches in profile. The ship has to be at the
     // same place at contact even when the player left a long pause.

     const roll=rolls[g.id],lastFive=roll.events.slice(-5)
     const start=lastFive[0].t,span=lastFive.at(-1).t-start
     const repeat=lastFive.map((e,j)=>({...e,at:3.46+(e.t-start)*1.63/span+j*.26}))
     let prev=repeat[0],clock=start
     for(const next of repeat.slice(1)){
       clock=L(prev.t,next.t,S(f,prev.at,next.at))
       if(next.at>=f)break
       prev=next
     }
     clock+=max(0,f-repeat.at(-1).at)
     const q=course(clock,g.round-1)
     for(const k of ['x','y'])g.ship[k]=L(g.ship[k],q[k],S(f,1.4,3.36))
     const e=repeat.findLast(e=>e.at<=f+.15)
     if(e){
       age=f-e.at+.13
       g.x=e.x;g.y=e.y
       if(g.sound!==e.at&&age>=.115){g.sound=e.at;audio.physical('beak',(e.x-.5)*1.35)}
     }
   }
   g.contact=S(age,0,.133)*(1-S(age,.16,.42))
   g.moving=!!last&&age<.48
 }
 function draw(){screen.draw(g);return screen.map}
 return {begin,step,fire,draw,replay,rolls,get g(){return g},get map(){return screen.map},stop(){pending=null;g=null}}
}
