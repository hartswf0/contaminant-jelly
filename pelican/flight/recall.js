import {learner} from './learning.js'
// Each entry is one remembered contact. A scrub replays evidence up to the cursor.
// Editing one contact recomputes both histories from their original seeds.
const clamp=x=>Math.max(0,Math.min(1,x))
export const schedule=[13,16.65,20.05,23.42,27.42]
export const echo=30
export function record(id=0){
 const times=[schedule,[12.9,15.55,19.83,22.44,26.92],[13.06,17.83,20.78,24.7,27.42]][id]
 const outcomes=[[1,1,-1,-1,1],[-1,1,1,1,-1],[1,-1,-1,1,1]][id]
 const events=times.map((at,i)=>({at,r:outcomes[i]}))
 let histories=[]
 function train(human){
   const agent=learner(id,human)
   let previous=0,food=.19,affect=0
   return events.map((e,i)=>{
     const at=e.at+(human?echo:0)
     agent.tick(at-previous,false)
     const before=agent.policy()[0]
     agent.experience(0,e.r)
     const strength=agent.policy()[0],delta=agent.last.after-agent.last.before
     const old=food,mood=affect
     food=clamp(food+(e.r>0?.395:-.42))
     affect=Math.tanh(affect*.71+delta*1.5+e.r*.26)
     previous=at
     return {at,old,food,r:e.r,before,strength,delta,mood,affect,marks:events.slice(0,i+1).map(x=>x.r)}
   })
 }
 function rebuild(){histories=[train(false),train(true)]}
 rebuild()
 return {
  remember(contacts){
    events.splice(0,events.length,...contacts.map(({at,r})=>({at,r})))
    rebuild()
  },
  get traces(){return histories},
  write(t,r){
    if(t>=echo)t-=echo
    if(t<11.5||t>28.35)return false
    const idx=events.findIndex(e=>Math.abs(e.at-(t+.34))<1.16)
    if(idx>=0)events.splice(idx,1)
    events.push({at:Math.min(28.68,t+.34),r})
    events.sort((a,b)=>a.at-b.at)
    rebuild();return true
  },
  read(t,human=false){
   const items=histories[+human]
   const last=items.findLast(e=>e.at<=t),next=items.find(e=>e.at>t)
   const since=last?t-last.at:100,until=next?next.at-t:100
   const smooth=v=>clamp(v)**2*(3-2*clamp(v))
   const win=(a,b,c,d)=>smooth((since-a)/(b-a))*(1-smooth((since-c)/(d-c)))
   const r=last?.r||0,k=smooth((since-.09)/.57)
   const valence=last?last.mood+(last.affect-last.mood)*k:0
   const approach=next?smooth(1-until/(.49+.3*(next.before-.5))):0
   const contact=Math.exp(-since*9)+smooth(1-until/.1)
   const loss=r<0?win(0,.13,.37,.92):0
   const open=r>0?win(.06,.49,1.79,2.44):r<0?.37*win(0,.077,.11,.23):0
   return {r,valence,since,until,approach,contact,loss,open,
     marks:last?.marks||[],food:last?last.old+(last.food-last.old)*k:.19,
     withdraw:r<0?win(.04,.38,1.28,2.7):0,
     anticipation:smooth(1-until/1.8)*valence,probability:next?.before??last?.strength??.5,
     dip:r>0?win(.31,.94,1.42,2.13):r<0?.29*win(.11,.35,.43,.82):0}
  }
 }
}
