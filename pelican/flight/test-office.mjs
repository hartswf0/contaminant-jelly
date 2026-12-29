import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// Run the actual camera graph and transport at 12.5 Hz with drawing disabled.
const gradient=()=>({addColorStop(){}})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(a,k)=>a[k]||(()=>{})})
const nodes=new Map()
const el=()=>({style:{},dataset:{},children:Array.from({length:8},()=>({setAttribute(){}})),getContext(){return ctx},addEventListener(){},setPointerCapture(){},setAttribute(){}})
const doc={body:{classList:{add(){}}},getElementById(k){if(!nodes.has(k))nodes.set(k,el());return nodes.get(k)},createElement:el}
const c=doc.getElementById('stage')
let step,ms=1
const renderer={domElement:c,info:{render:{calls:0}},setRenderTarget(){},setSize(x,y){c.width=x;c.height=y},setPixelRatio(){},render(){},getDrawingBufferSize(v){return v.set(c.width,c.height)}}
Object.assign(globalThis,{window:globalThis,document:doc,renderer,location:{hash:'#office'},devicePixelRatio:1,innerWidth:396,innerHeight:708,onblur:null,onkeydown:null,onkeyup:null,localStorage:{getItem(){},setItem(){}},addEventListener(){},requestAnimationFrame:f=>step=f})
const script=fs.readFileSync('world.js','utf8').replace(/r=new T.WebGLRenderer\(.*\)\}/,'r=globalThis.renderer}')
const result=await build({stdin:{contents:script,resolveDir:process.cwd()},bundle:true,write:false})
new Function(result.outputFiles[0].text)()
let changed=[]
function advance(seconds){
 for(let i=0;i<Math.round(seconds/.08);i++){
   step(ms);ms+=80
   const phase=c.dataset.stage
   if(phase!==changed.at(-1))changed.push(phase)
 }
}

const key=k=>{onkeydown({key:k,preventDefault(){}});onkeyup({key:k})}
const tap=(clientX,clientY)=>{const e={pointerId:1,clientX,clientY};c.onpointerdown(e);c.onpointerup(e)}
const expect=(v)=>{console.log(changed,c.dataset);changed=[];assert.equal(c.dataset.stage,v)}
advance(.32);expect('desk')
tap(172,333);advance(3.52);expect('walk')
tap(131,202);advance(8.32);expect('worker-brain')
advance(11.1);expect('synapse');advance(7);expect('worker-memory')
advance(16);expect('pigeon-brain');advance(10);expect('walk');assert.equal(c.dataset.hands,'001')
tap(200,351);advance(29);expect('worker-memory')
advance(26);expect('freedom');assert.equal(c.dataset.hands,'000')
advance(9);expect('flight')
tap(220,355);advance(29);expect('perch')
key('2');advance(5);expect('pigeon-brain');advance(10);expect('synapse')
advance(10);expect('worker-memory');assert.equal(c.dataset.bird,'2')
advance(14);expect('worker-brain')
advance(9);expect('perch')
key(' ');advance(5);expect('flight')
key('escape');advance(2.5);expect('walk')
// Revisit a worker and reward the pigeon. One working hand blocks release.
key('3');advance(27);expect('worker-memory');tap(205,340)
advance(25);expect('walk');assert.equal(c.dataset.hands,'001')
// The same worker can refuse on the next visit, without replaying Hana.
key('3');advance(47);expect('walk');advance(5);expect('freedom')
key('escape');advance(2.5);expect('walk')
key('1');advance(9);expect('desk')
key('Enter');advance(1);expect('monitor')
advance(13);expect('wing')
console.log('The three workers stop. The room can reopen. The mouse resumes flight.')

// Start the published entry page again. Use screen coordinates on the actual
// glass, with one deliberate miss. No direct calls to the scorer.
location.hash=''
new Function(result.outputFiles[0].text)()
advance(3.12);expect('desk')
for(const [x,y,score] of [[248,358,1],[96,421,1],[156,320,2],[139,345,3],[142,378,4],[151,381,5]]){
  tap(x,y);advance(1.04);assert.equal(+c.dataset.score,score)
}
function reach(stage,within){
  while(c.dataset.stage!==stage&&within>0){
    advance(.16);within-=.16
  }
  expect(stage)
}
advance(3.04);expect('reward')
tap(331,401);advance(.48)
assert.equal(c.dataset.streak,'1')
advance(5);expect('bay')
tap(360,552);advance(.48)
tap(360,552);advance(.48)
assert.equal(c.dataset.course,'wide')
// A new hit during the pullback really changes the ending.
key('Enter');advance(.48)
assert.equal(c.dataset.course,'on');assert.equal(c.dataset.score,'6')
reach('bank',9)
reach('eye',15)
reach('brain',6);reach('neuron',6);reach('synapse',8);reach('memory',9)
reach('replay',19);reach('cortex',8);reach('monitor',9)
reach('wing',12);reach('approach',30);reach('ship',18);reach('desk',30)
assert.equal(c.dataset.score,'0')
console.log('The taps enter the same bird’s memory and the next shift opens.')
advance(3)
for(let i=0;i<3;i++){tap(94,424);advance(.67)}
assert.equal(c.dataset.course,'wide')
reach('bay',14)
reach('bank',10)
advance(4.4)
tap(351,520);advance(.5)
assert.equal(c.dataset.streak,'4')
reach('eye',14);reach('memory',27);reach('wing',44)
reach('veer',31);reach('splash',19)
assert(!changed.includes('ship'))
reach('return',13);reach('desk',9)
assert.equal(c.dataset.score,'0')
console.log('A deliberate miss carries through memory, splash, intact ship and next shift.')
