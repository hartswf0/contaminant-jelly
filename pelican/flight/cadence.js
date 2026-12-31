// Two hands, one spring-loaded key. Their clocks live on the office floor,
// so looking away never suspends a worker mid-gesture.
export function ledger(){
 const tracks=[0,1,2].map(()=>({
   count:0,events:[],stamps:[],paid:0,streak:0,pass:false,locked:false,waiting:false,
   age:100,boost:0,misses:0,lag:0,cue:0
 }))
 function note(i,t){
   const a=tracks[i]
   a.events.push({t,n:++a.count,paid:false})
   if(a.events.length>160)a.events.shift()
 }
 function interval(i){
   const a=tracks[i],k=a.count
   // Hana measures a regular beat, Jules double-clicks and pauses.
   const gap=i===1?[1.31,1.31,1.31,1.54][k%4]:[1.85,.69,1.51,.69][k%4]
   const speed=a.boost>0?1-.082*Math.min(a.streak+1,4):1
   if(a.boost>0)a.boost--
   return gap*speed
 }
 function sense(i,t){
   const a=tracks[i],e=a.events.at(-1)
   const delay=e?t-e.t:99
   const span=i===1?.558:.451
   return {e,delay,span,open:!!e&&!e.paid&&!e.miss&&delay>=0&&delay<span}
 }
 function pay(i,t,stopped,down=t){
   const a=tracks[i]
   note(0,t)
   if(!i)return 'COUNTED'
   if(stopped)return 'OFF DUTY'
   if(a.locked)return 'COMPLETED'
   const {e,delay,open}=sense(i,down)
   if(!open||t-down>.52){
     if(!e)return 'WAIT'
     if(e.paid&&delay-e.delay<.165)return 'PAID'
     if(!e.miss){
       a.misses++;a.streak=Math.max(0,a.streak-1);e.miss=true
     }
     return e.paid?'TOO SOON':'TOO LATE'
   }
   e.paid=true;e.delay=delay
   a.stamps.push(e.t+delay);if(a.stamps.length>3)a.stamps.shift()
   a.lag+=delay;a.age=0;a.paid++;a.boost=3;a.streak++
   if(a.streak===3)a.locked=true
   return a.locked?'QUOTA':'STAMP'
 }
 // Replay only the successful contacts. Long absences between workers
 // compress to one rest so walking to another desk cannot stall the echo.
 function echo(){
   const times=tracks.slice(1).flatMap(a=>a.stamps).sort((a,b)=>a-b)
   let beat=1.67
   return times.map((t,i)=>i?beat+=Math.max(.41,Math.min(1.86,t-times[i-1])):beat)
 }
 function clear(i){
   const a=tracks[i]
   a.streak=a.boost=0;a.stamps.length=0;a.locked=a.pass=false
 }
 return {tracks,interval,note,pay,sense,clear,echo,time:0}
}
