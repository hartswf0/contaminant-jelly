import assert from 'node:assert/strict'
import {record,echo} from './recall.js'
const memory=record()
const [bird,worker]=memory.traces
for (const list of [bird,worker]){
 assert(list[1].affect>list[0].affect&&list[3].affect<0&&list[4].affect>list[3].affect)
 for(const e of list)assert(e.delta*e.r>0)
 console.log('Conditional response after each outcome',list.map(e=>e.strength.toFixed(3)))
}
assert.notDeepEqual(bird.map(e=>e.delta),worker.map(e=>e.delta))
assert.deepEqual(bird.map(e=>e.at+echo),worker.map(e=>e.at))
assert.equal(memory.read(14).open,1)
assert.equal(memory.read(24).open,0)
const tape=JSON.stringify(memory.traces)
for(let j=0;j<3;j++)for(let i=0;i<2601;i++){
 const t=(j%2?2600-i:i)*.025
 for(const h of [true,false]){
   const view=memory.read(t,h)
   for(const [k,x] of Object.entries(view))if(k!=='marks')assert(Number.isFinite(x))
 }
}
assert.equal(JSON.stringify(memory.traces),tape)
assert(!memory.write(10,1))
assert(memory.write(12.66,-1))
assert.equal(memory.read(14).food,0)
assert.equal(memory.read(44,true).food,0)
assert.equal(memory.read(44,true).marks[0],-1)
assert(memory.write(42.66,1))
assert.equal(memory.read(14).marks[0],1)
assert(memory.read(44,true).food>0)
assert(memory.write(15.1,-1))
assert.equal(memory.traces[0].length,6)
assert.equal(memory.traces[1].length,6)
console.log('Reward, loss, worker echo and reversible observation passed')
const flock=[0,1,2].map(record)
const initial=flock.map(b=>JSON.stringify(b.traces))
assert.equal(new Set(flock.map(b=>b.traces[0].map(e=>e.r).join(','))).size,3)
for(const [id,b] of flock.entries()){
 const first=b.traces[0][0]
 assert(b.write(first.at-.34,-first.r))
 assert.equal(b.traces[1][0].r,-first.r)
 assert.equal(b.traces[1][0].at,b.traces[0][0].at+echo)
 for(let n=id+1;n<3;n++)assert.equal(JSON.stringify(flock[n].traces),initial[n])
}
console.log('Three independent histories and desk echoes passed')
