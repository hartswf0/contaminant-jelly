// Elapsed time, recent action, last outcome -> two nonlinear layers -> three action values.
// All clocks use simulation seconds. A free delivery never consults the sampled action.
export const rules=['Every 3','Random 1–5','After 6 s','Free / 6 s','Lose 1','Extinction']
const make=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const dot=(row,x)=>row.reduce((v,w,i)=>v+w*x[i],0)
const sigmoid=x=>1/(1+Math.exp(-2*x))
const unit=x=>Math.max(-1,Math.min(1,x))
function stream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function learner(id,human=false){
 const seed=445+id*327+(human?98:0)
 const rand=stream(seed),schedule=stream(seed+2707),init=stream(seed+1507)
 // Start with loose tuning to each cue. The final three detectors mix across cue groups.
 const weights=[
   make(12,i=>make(9,j=>i<9?(i===j?.97:(i/3|0)===(j/3|0)?-.47:.45*(init()-.5)):1.65*(init()-.5))),
   make(7,i=>make(12,j=>i===j||j===i+3?.91:1.1*(init()-.57))),
   make(3,i=>make(7,()=>[.075,.016,0][i]+.048*(init()-.5)))
 ]
 let previous=-1,outcome=0
 const traces=Array(9).fill(null)
 const a={human,id,mode:[0,1,3][id],clock:0,time:0,trial:0,ratio:0,need:3,count:0,gain:0,loss:0,
  weights,e:Array(9).fill(0),history:[],last:null,held:false,
  actions:human?['Click','Wait','Leave']:['Peck','Turn','Wait'],period:[.79,.94,.861][id],timer:0}
 const nextRatio=()=>1+Math.floor(schedule()*5)
 a.resetRule=m=>{a.mode=m;a.delivery=null;a.clock=a.ratio=0;a.need=m===1?nextRatio():3}
 a.resetRule(a.mode)
 a.cue=()=>a.clock<2-1e-9?0:a.clock<4-1e-9?1:2
 function inputs(k){
   const x=Array(9).fill(0)
   x[k]=1
   if(previous>=0)x[3+previous]=1
   x[7+outcome]=1
   return x
 }
 function forward(x){
   const h=weights[0].map(row=>sigmoid(dot(row,x)-.39))
   const z=weights[1].map(row=>sigmoid(dot(row,h)-.45))
   const values=weights[2].map(row=>Math.tanh(dot(row,z)))
   const scores=values.map(v=>Math.exp(v*3.7)),sum=scores.reduce((n,x)=>n+x,0)
   return {values,layers:[x,h,z,scores.map(v=>v/sum)]}
 }
 a.layers=()=>forward(inputs(a.cue())).layers
 a.policy=()=>a.layers()[3]
 // Compatibility with the original elapsed-bin table. This is a live projection.
 Object.defineProperty(a,'w',{get:()=>make(3,k=>forward(inputs(k)).values)})
 function remember(j,state){
   const {values,layers:[x,h,z]}=state
   const out=1-values[j]**2
   const dz=z.map((s,i)=>2*s*(1-s)*weights[2][j][i]*out)
   const dh=h.map((s,i)=>2*s*(1-s)*dz.reduce((sum,d,b)=>sum+d*weights[1][b][i],0))
   // Replace the previous derivative for this time bin and action.
   return {j,x,sources:[x,h,z],derivatives:[dh,dz,make(3,i=>i===j?out:0)]}
 }
 function apply(action,r,free=false){
   const k=a.cue(),state=forward(inputs(k))
   let best=k*3+action
   if(!free){
     traces[best]=remember(action,state)
     a.e[best]=1
     previous=action
   }else best=a.e.indexOf(Math.max(...a.e))
   const choice=traces[best]
   const before=choice?forward(choice.x).values[choice.j]:0
   const error=r-before
   for(let n=0;n<9;n++){
     if(!traces[n]||a.e[n]<1e-6)continue
     const {sources,derivatives}=traces[n]
     for(let layer=0;layer<3;layer++){
       const input=sources[layer],matrix=weights[layer]
       const step=error*a.e[n]*(layer===2?.102:.064)
       for(let i=0;i<matrix.length;i++){
         const d=step*derivatives[layer][i]
         if(!d)continue
         for(let j=0;j<input.length;j++)matrix[i][j]=unit(matrix[i][j]+d*input[j])
       }
     }
   }
   const after=choice?forward(choice.x).values[choice.j]:0
   outcome=r
   if(r>0)a.gain++
   if(r<0)a.loss++
   a.count+=r
   a.last={action:free?(a.e[best]>.06?best%3:-1):action,free,r,error,k,at:a.trial,time:a.time,
     layers:state.layers,before,after,credit:a.e[best]}
   if(free)a.delivery={...a.last,atTime:a.time}
   a.history.push(a.last);if(a.history.length>42)a.history.shift()
 }
 // The interactive memory supplies its own signed outcome without restarting the clock.
 a.experience=(j,r)=>{
   a.trial++
   apply(j,r)
   if(r>0)a.clock=0
 }
 a.act=j=>{
   let r=0
   a.trial++
   if(j===0){
     if(a.mode<=1&&++a.ratio>=a.need){r=1;a.ratio=0;if(a.mode===1)a.need=nextRatio()}
     if(a.mode===2&&a.clock>=6-1e-9)r=1
     if(a.mode===4)r=-1
   }
   apply(j,r)
   if(r>0)a.clock=0
 }
 a.tick=(dt,automatic=true)=>{
   if(!Number.isFinite(dt))return
   // Split at both clocks so changing rendering cadence cannot reorder two events.
   while(dt>0){
     const d=Math.max(0,Math.min(dt,a.period-a.timer,a.mode===3?6-a.clock:Infinity))
     dt-=d
     a.time+=d;a.clock+=d;a.timer+=d
     const decay=Math.exp(-d/.83)
     for(let j=0;j<9;j++)a.e[j]*=decay
     if(a.mode===3&&a.clock>=6-1e-9){apply(-1,1,true);a.clock=0}
     if(a.timer>=a.period-1e-9){
       a.timer=0
       if(automatic&&!a.held){
         const p=a.policy(),u=rand()
         a.act(u<p[0]?0:u<p[0]+p[1]?1:2)
       }
     }
   }
 }
 return a
}
