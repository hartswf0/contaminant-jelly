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
