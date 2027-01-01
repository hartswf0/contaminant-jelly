// Relative to the ship, metres. An encounter commits to a patch of water
// ahead of the flock. Once the warning sounds you can turn away from it.
const {min,max,sin,cos,abs,hypot,exp}=Math
const sat=x=>min(1,max(x,0)),S=(x,a,b)=>{let u=sat((x-a)/(b-a));return u*u*(3-2*u)}
export const pulse=(a,x,y,z,w)=>S(a,x,y)*(1-S(a,z,w))
// Offsets in the direction of the approach, and across it. The centres
// are the times the flock reaches the beak, splash or last tracer.
const score=[
 ['bomb',6.33,27,-6.8,1.24],['bomb',7.05,19,4.45,.96],
 ['burst',8.65,14,-1,5.2],['bomb',11.08,6.9,-2.32,1.05],
 ['burst',13.32,0,1,5.52],['shark',17.68,0,-1,2.38],
 ['bomb',20.16,10.35,3.74,1.07],['burst',21.62,0,-1,3.75],
 ['shark',24.07,0,1,2.91],['bomb',25.89,12.1,-4.15,.94],
 ['burst',27.19,8,1,11.25]
]
export function school(){return {route:'warn',sent:0,reads:0,switches:0,flaps:0,saves:0,forwarded:0,calls:0,peak:0,responses:0,catches:0,clips:0,landings:0,losses:0,traces:[]}}
export function watch(ledger,at=0,pattern=score){
 return {ledger,cycle:at,events:[],schedule:pattern,index:0,phase:'cruise',witness:0,hits:0,grip:0,caught:0,lost:0,escaped:0,
   alarm:0,side:1,veer:0,duck:0,look:0,jolt:0,lift:0,fall:0,cool:0,pace:1,salt:0,drift:0,attempt:0}
}
function record(d,kind,a){
 const p=d.ledger
 if(kind==='fin'||kind==='salvo'||kind==='drop'){p.calls++;p.peak=max(p.peak,a)}
 p.traces.push({t:d.cycle,kind,a});if(p.traces.length>36)p.traces.shift()
}
export function answer(s,hear){
 const d=s.danger
 if(d.lost)return
 if(d.caught){
   d.caught=0;d.escaped++;d.ledger.saves++;d.salt=1;d.jolt=.74;d.cool=1.25;d.lift=1
   s.vy=4.3;s.boost=1;record(d,'free',1);hear('flap',0,1)
 }else if(d.alarm>.07||d.look>.1){
   d.lift=1;d.ledger.responses++;s.vy=max(3.4,s.vy);record(d,'flap',.8)
 }
}
function arrange(s,row,id){
 const [kind,at,forward,side,scale]=row,cc=cos(s.heading),ss=sin(s.heading)
 const a=s.danger.cycle-at,shark=kind==='shark',bomb=kind==='bomb'
 const lead=forward-a*s.v
 const off=bomb?side:shark?side*.23:0
 return {kind,at,side,scale,cc,ss,id,a:a-.03,x:s.x+cc*lead-ss*off,z:s.z+ss*lead+cc*off,close:!forward}
}
// A real displacement shared by the mesh, mouth and contact tests.
export function lunge(e){
 const a=e.a,leap=pulse(a,-.91,-.115,.012,.59)
 const turn=.77-(e.side>0?.17:.42)*S(a,-1.8,-.8)+.42*S(a,-.1,.61)
 const u=-a*3.28-.32*a*a*min(a,0)-.48*S(a,.08,.52)
 const v=e.side*(turn*u+(e.side>0?-1.54:.72)*pulse(a,-2.7,-1.2,-.97,-.16))
 const dive=S(a,.11,1.02)
 return {x:e.x+e.cc*u-e.ss*v,z:e.z+e.ss*u+e.cc*v,leap,turn,dive,
   y:-.36+(e.scale+.36)*leap-2.7*dive,angle:.06+.66*leap-1.26*S(a,0,.54),
   open:pulse(a,-.91,-.4,-.104,.025)}
}
export function stream(e,i){
 // Two alternating ranks. The near end rakes the surface on the far side.
 const a=e.a+(6-i)*.121,lo=i>=3,dir=e.side
 const x=(6-i)*2.78+(lo?0:4)-a*4
 const end=lo&&i<6?.29:.55
 const y=i===6?e.scale:e.scale*(.88+.14*sin(2.34*i))
 return {a,x,v:dir*46*a,y:y*(1-a/end),end}
}
export function dangerStep(s,dt,hear){
 const d=s.danger
 if(d.lost)return
 if(d.caught){
   d.caught+=dt;d.grip=min(.91,d.caught);d.phase='caught'
   if(d.caught>=.91){d.lost=1;d.ledger.losses++;record(d,'off air',1)}
   return
 }
 if(s.rest||s.launch){
   if(s.launch&&!d.attempt){
     Object.assign(d,watch(d.ledger,0,[['shark',4.74,0,1,2.56],['burst',7,0,-1,4.21],['bomb',9.12,9,3.84,.9]]))
     d.attempt=1
   }
   if(s.rest&&d.phase!=='deck'){d.phase='deck';d.ledger.landings++;record(d,'deck',0);d.attempt=0}
   return
 }
 // Propellers heard approaching from opposite quarters before each pass.
 for(const [time,pan] of [[4.27,-.74],[11.93,.8]]){
   if(s.t-dt<time&&s.t>=time)hear('prop',pan,.83)
 }
 d.cycle+=dt;d.grip=max(0,d.grip-2.35*dt)
 d.alarm*=exp(-3.22*dt);d.jolt*=exp(-4.56*dt);d.lift*=exp(-2.9*dt);d.fall*=exp(-3.1*dt);d.salt*=exp(-2.67*dt)
 d.cool=max(0,d.cool-dt)
 d.look=d.veer=d.duck=0;d.witness=0;d.pace=1;d.phase='cruise'
 const away=hypot(s.x+47.4,s.z+1.85)
 if(d.index===d.schedule.length&&away>73&&d.cycle>d.schedule.at(-1)[1]+3.55){
   d.cycle=0;d.index=0;d.events=[]
   d.schedule=[['burst',2.72,0,-1,5.17],['bomb',4.82,7.4,1.75,.9],['shark',8.54,0,sin(s.t)>0?-1:1,2.56]]
 }
 while(d.index<d.schedule.length){
   const row=d.schedule[d.index],lead=row[0]==='shark'?3.55:row[0]==='bomb'?2.65:2.08
   if(d.cycle<row[1]-lead)break
   if(away>(row[0]==='bomb'?row[2]+15:26))d.events.push(arrange(s,row,d.index))
   d.index++
 }
 d.events=d.events.filter(e=>e.a<4.15)
 for(const e of d.events){
   const before=e.a,a=e.a=d.cycle-e.at,edge=v=>before<v&&a>=v
   const side=Math.sign(e.side),dx=s.x-e.x,dz=s.z-e.z,x=dx*e.cc+dz*e.ss,z=dz*e.cc-dx*e.ss
   const shark=e.kind==='shark',bomb=e.kind==='bomb'
   const warn=d.ledger.route==='warn',cue=shark?-1.95:bomb?-1.42:-1.53
   if(edge(cue)){
     record(d,shark?'fin':bomb?'drop':'salvo',shark?1:bomb?.68:.84)
     if(warn&&e.close){hear('alarm',side*.62,.9);d.ledger.forwarded++}
   }
   if(a>=cue&&a<.52){
     if(e.close||bomb)d.phase=e.kind
     if(e.close&&warn){d.alarm=max(d.alarm,pulse(a,cue,cue+.24,-.41,.36));d.side=side}
   }
   const shove=(level,bank)=>{
     if(d.cool>0||d.caught||away<32)return
     d.hits++;d.ledger.clips++;d.jolt=level;d.side=bank;d.cool=.83;d.fall=level
     s.vy-=level*2.72;s.v=max(2.3,s.v-1.1*level);s.bank+=bank*.022*level
     record(d,'struck',level);hear('clip',bank*.6,level)
   }
   if(shark){
     // Track the low bird while submerged, then commit. Don't follow a dodge.
     if(a<cue){
       const w=1-exp(-dt*4.5)
       e.x+=w*(dx-e.cc*a*s.v-e.ss*e.side*.21)
       e.z+=w*(dz-e.ss*a*s.v+e.cc*e.side*.21)
     }
     if(edge(-.85))hear('breach',side*.37,1)
     if(edge(-.06)&&!e.done)hear('snap',side*.23,.95)
     d.look=max(d.look,pulse(a,-2.81,-1.06,-.21,.42)*(e.side>0?1.41:1))
     if(!e.wide&&(!warn||s.y<2.82&&a<-.52))e.wide=max(a,-1.95)
     if(e.wide)d.witness=max(d.witness,pulse(a,e.wide,min(e.wide+1.11,-.18),.63,2.35))
     if(a>-2.6&&a<.95){
       const k=pulse(a,warn?-1.86:-.78,-.43,-.12,.93)
       d.veer=max(d.veer,k);d.side=side
       d.pace=1-.55*pulse(a,-1,-.55,.13,.73)
       if(edge(-.11))d.salt=max(d.salt,s.y<4.8?.71:.19)
       if(a>-.47&&a<.105&&!e.done){
         const h=lunge(e),diff=s.y-h.y,dist=hypot(h.z-s.z,h.x-s.x-.14*e.cc)
         if(dist<.73&&diff<.22&&d.cool<=0){
           e.done=true;e.bite=a;d.jolt=1;d.caught=.001;d.salt=1;d.ledger.catches++
           record(d,'caught',1);hear('caught',side*.16,1)
         }else if(edge(.024)&&dist<1.18&&diff<.59)shove(.59,-side)
       }
     }
   }else if(bomb){
     if(edge(-1.42))hear('whistle',side*.69,e.scale*.77)
     if(edge(0)){hear('column',side*.58,min(1,e.scale));d.jolt=max(d.jolt,.22*e.scale)}
     if(a>-.9&&a<1.8){
       d.veer=max(d.veer,.45*pulse(a,-.9,-.2,.4,1.5))
       const dist=hypot(dx,dz)
       if(dist<4.5&&a>.05&&s.y<10.4){d.salt=max(d.salt,(1-dist/5)*.8);if(dist<2.3)shove(.87,-side)}
     }
   }else{
     if(edge(-1.03))hear('burst',-.73*side,.98)
     if(edge(-.35)||edge(-.035))hear('zip',side*(a<-.1?-.49:.54),e.close?.96:.72)
     if(a>-1.65&&a<.84)d.duck=max(d.duck,pulse(a,warn?-1.55:-.79,-.61,-.09,.71))
     for(let i=0;i<7;i++){
       const b=stream(e,i)
       if(b.a>=b.end&&b.a<b.end+dt)hear('spit',side*.66,.54)
       if(abs(b.a)<.65&&hypot(x-b.x,z-b.v,s.y-b.y)<.74)shove(.97,side)
     }
   }
 }
}
