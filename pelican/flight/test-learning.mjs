import {learner} from './learning.js'
import assert from 'node:assert/strict'
for(let rule=0;rule<6;rule++){
 let a=learner(0)
 a.resetRule(rule)
 for(let k=0;k<1210;k++)a.tick(.01,false)
 assert.equal(a.count,rule===3?2:0)
 if(rule===3)assert.equal(a.last.action,-1)
 a.act(0)
 if(rule===2)assert.equal(a.count,1)
 if(rule===4)assert(a.count===-1&&a.last.after<a.last.before)
 a.act(0);a.act(0)
 if(rule===0)assert.equal(a.gain,1)
 for(let k=0;k<1e4;k++)a.tick(.016)
 assert(a.w.flat().every(n=>Number.isFinite(n)&&Math.abs(n)<=1))
 assert.equal(a.policy().reduce((x,y)=>x+y).toFixed(5),'1.00000')
 console.log(rule,a.gain,a.loss,a.policy().map(x=>x.toFixed(2)))
}
for(const human of [true,false]){
 let fast=learner(1,human),slow=learner(1,human)
 for(let [unit,delay] of [[fast,.14],[slow,4]]){
   unit.resetRule(3)
   for(let i=0;i<600-Math.round(delay*100);i++)unit.tick(.01,false)
   unit.act(1)
   for(let i=0;i<Math.round(delay*100)+1;i++)unit.tick(.01,false)
   assert(unit.delivery.free)
 }
 assert(fast.delivery.after-fast.delivery.before>slow.delivery.after-slow.delivery.before)
 assert.equal(fast.delivery.action,1);assert.equal(slow.delivery.action,-1)
}
for(const fps of [30,60,120]){
 let a=learner(2)
 for(let i=0;i<300*fps;i++)a.tick(1/fps,false)
 assert.equal(a.gain,50)
 assert.equal(a.trial,0)
}

// Repeat a short intervention for all six policies.
for(const human of [false,true])for(let id=0;id<3;id++){
 const a=learner(id,human)
 const start=JSON.parse(JSON.stringify(a.weights))
 const check=()=>{
   const layers=a.layers()
   assert.deepEqual(layers.map(v=>v.length),[9,12,7,3])
   assert.deepEqual(layers[3],a.policy())
   assert(layers.flat().every(x=>x>=0&&x<=1))
   assert.deepEqual(a.weights.map(m=>[m.length,m[0].length]),[[12,9],[7,12],[3,7]])
   assert(a.weights.flat(2).every(x=>Math.abs(x)<=1))
 }
 function force(mode,n){
   a.resetRule(mode)
   for(let i=0;i<n;i++){
     a.tick(.7,false)
     const before=a.layers()
     a.act(0)
     assert.deepEqual(before,a.last.layers)
     assert.equal(a.last.time,a.time)
   }
   check()
   return a.policy()[0]
 }
 check()
 const base=a.policy()[0],earned=force(0,6)
 assert(earned>base)
 for(const [k,m] of a.weights.entries())assert.notDeepEqual(m,start[k])
 const punished=force(4,3)
 assert(punished<.15)
 const retrained=force(0,6),extinguished=force(5,12)
 assert(retrained>punished&&extinguished<retrained)
 console.log(human?'Human':'Bird',id+1,'before / earned / cost / retrained / extinction',
   [base,earned,punished,retrained,extinguished].map(n=>n.toFixed(3)))
}
// A single long frame, 30 Hz and 60 Hz must give the same event sequence.
function run(mode,step){
 const a=learner(1)
 a.resetRule(mode)
 for(let i=0;i<90/step;i++)a.tick(step)
 return [a.gain,a.loss,a.history.map(v=>[v.time.toFixed(6),v.action,v.r]),a.policy().map(v=>v.toFixed(7))]
}
for(let mode=0;mode<6;mode++){
 const expected=run(mode,90)
 assert.deepEqual(run(mode,1/30),expected)
 assert.deepEqual(run(mode,1/60),expected)
}
// Without any action trace the timer pays and leaves connections alone.
const passive=learner(2)
const original=JSON.stringify(passive.weights)
passive.held=true
passive.tick(30)
assert.deepEqual(passive.history.map(h=>h.time.toFixed(2)),['6.00','12.00','18.00','24.00','30.00'])
assert.equal(JSON.stringify(passive.weights),original)
assert.equal(passive.trial,0)
