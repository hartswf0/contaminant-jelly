// A demonstration of temporal credit assignment. One hot cues, three competing responses.
// The food clock never queries the random policy in the free delivery condition.
export const rules=['Every 3','Random 1–5','After 6 s','Free / 6 s','Lose 1','Extinction']
export function learner(id,human=false){
 let seed=445+id*327+(human?98:0)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const a={human,id,mode:[0,1,3][id],clock:0,time:0,trial:0,ratio:0,need:3,count:0,gain:0,loss:0,
  w:[[.24,.04,0],[.24,.04,0],[.24,.04,0]],e:Array(9).fill(0),history:[],last:null,held:false,
  actions:human?['Click','Wait','Leave']:['Peck','Turn','Wait'],period:[.79,.94,.861][id],timer:0}
 a.resetRule=m=>{a.mode=m;a.delivery=null;a.clock=a.ratio=0;a.need=m===1?1+Math.floor(rand()*5):3}
 a.cue=()=>a.clock<2?0:a.clock<4?1:2
 a.policy=()=>{
   let scores=a.w[a.cue()].map(v=>Math.exp(v*3.7))
   return scores.map(v=>v/scores.reduce((n,x)=>n+x,0))
 }
 function apply(action,r,free=false){
   const k=a.cue(),i=k*3+action
   if(!free)a.e[i]=1
   // Free food can reinforce a very recent response by proximity alone.
   let best=free?a.e.indexOf(Math.max(...a.e)):i
   let predicted=a.w[best/3|0][best%3],error=r-predicted
   const before=a.w.flat()
   a.w.forEach((row,k)=>row.forEach((v,j)=>{
     row[j]=Math.max(-1,Math.min(1,v+.27*error*a.e[k*3+j]))
   }))
   if(r>0)a.gain++
   if(r<0)a.loss++
   a.count+=r
   a.last={action:free?(a.e[best]>.06?best%3:-1):action,free,r,error,k,at:a.trial,
     before:before[best],after:a.w[best/3|0][best%3],credit:a.e[best]}
   if(free)a.delivery={...a.last,atTime:a.time}
   a.history.push(a.last);if(a.history.length>42)a.history.shift()
 }
 a.act=j=>{
   let r=0
   a.trial++
   if(j===0){
     if(a.mode<=1&&++a.ratio>=a.need){r=1;a.ratio=0;if(a.mode===1)a.need=1+Math.floor(rand()*5)}
     if(a.mode===2&&a.clock>=6-1e-9)r=1
     if(a.mode===4)r=-1
   }
   apply(j,r)
   if(r>0)a.clock=0
 }
 a.tick=(dt,automatic=true)=>{
   a.time+=dt;a.clock+=dt;a.timer+=dt
   for(let j=0;j<9;j++)a.e[j]*=Math.exp(-dt/.83)
   if(a.mode===3&&a.clock>=6-1e-9){apply(-1,1,true);a.clock=Math.max(0,a.clock-6)}
   if(a.timer>=a.period-1e-9){
     a.timer=Math.max(0,a.timer-a.period)
     if(automatic&&!a.held){
       const p=a.policy(),u=rand()
       a.act(u<p[0]?0:u<p[0]+p[1]?1:2)
     }
   }
 }
 return a
}
