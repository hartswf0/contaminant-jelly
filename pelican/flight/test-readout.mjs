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
Object.assign(globalThis,{window:globalThis,document:doc,renderer,location:{hash:['hold','film'].includes(process.argv[2])?'#night':process.argv[2]?.startsWith('fourth')?'#fourth':process.argv[2]==='wire'?'#wire':'#readout'},devicePixelRatio:1,innerWidth:396,innerHeight:708,onblur:null,onkeydown:null,onkeyup:null,localStorage:{getItem(){},setItem(){}},addEventListener(){},requestAnimationFrame:f=>step=f})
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
const detail=kind=>{advance(.96);assert.equal(c.dataset.detail,kind)}
function pulse(){
  for(let i=0;i<29&&c.dataset.lamp!=='on';i++)advance(.08)
  assert.equal(c.dataset.lamp,'on')
}
function toStage(name,seconds=15){
  for(let i=0;i<Math.ceil(seconds/.08)&&c.dataset.stage!==name;i++)advance(.08)
  assert.equal(c.dataset.stage,name,changed.join(' → '))
}
function press(){
  pulse()
  tap(344,548)
  advance(.08)
  assert.equal(c.dataset.lamp,'off')
}
function refuse(){
  const e={pointerId:2,clientX:344,clientY:548}
  c.onpointerdown(e);advance(1.26);c.onpointerup(e)
  advance(2.26)
}
if(process.argv[2]?.startsWith('fourth')){
  const interrupt=process.argv[2]==='fourth-save'
  advance(.32);tap(198,352)
  advance(5.4)
  assert.equal(c.dataset.copy,'operator')
  advance(6)
  assert.equal(c.dataset.route,'file')
  assert.equal(c.dataset.copy,'flock')
  if(interrupt){tap(199,473);advance(.4);assert.equal(c.dataset.route,'warn')}
  toStage('flight',22)
  toStage('readout',70)
  detail('wire')
  assert.equal(c.dataset.distress,interrupt?10:6)
  assert.equal(changed.includes('perch'),interrupt)
  assert.equal(c.dataset.copy,'flock')
  advance(4.5)
  assert.equal(c.dataset.copy,'operator')
  assert.equal(c.dataset.reads,2)
  advance(1.2)
  tap(197,354);advance(.24)
  assert.equal(c.dataset.copy,'flock')
  console.log('The Fourth Listener',changed)
  process.exit(0)
}
if(process.argv[2]==='wire'){
  // Full phone touch path. A click on the paper is itself recorded.
  detail('wire')
  const read=()=>{tap(197,354);advance(.12)}
  assert.equal(c.dataset.copy,'flock')
  read()
  assert.equal(c.dataset.copy,'operator')
  read();read()
  assert.equal(c.dataset.reads,2)
  tap(91,476);advance(3.2)
  assert.equal(c.dataset.copy,'flock')
  tap(199,473);advance(3)
  assert.equal(c.dataset.route,'file')
  tap(306,475)
  toStage('flight',35)
  toStage('readout',65)
  detail('wire')
  assert.equal(c.dataset.distress,6)
  assert.equal(c.dataset.escaped,0)
  assert.equal(c.dataset.copy,'flock')
  key('c');advance(.16)
  assert.equal(c.dataset.reads,3)
  key('r');advance(.16)
  assert.equal(c.dataset.route,'warn')
  key('f');toStage('flight',35)
  toStage('perch',55)
  // The full route leaves at t=0. The final salvo would be too close to the ship.
  assert.equal(c.dataset.distress,6+10)
  key('Escape');toStage('readout',28)
  detail('wire')
  console.log('Carbon copies, shared ledger, both warning routes, loss, retry, deck and return passed')
  process.exit(0)
}
if(process.argv[2]==='hold'){
  advance(.32)
  tap(198,362)
  toStage('desk',22)
  toStage('reward',18)
  toStage('eye',28)
  toStage('hand',32)
  // A brief press, followed by focus loss, can't count as refusal.
  const e={pointerId:1,clientX:222,clientY:404}
  c.onpointerdown(e);advance(.24);onblur();advance(.21)
  assert.equal(c.dataset.course,'on')
  c.onpointerdown(e);advance(.72);c.onpointerup(e)
  assert.equal(c.dataset.course,'wide')
  for(const stage of ['monitor','wing','veer','splash','return','receipt'])toStage(stage,28)
  assert(!changed.includes('ship'))
  advance(2.65);tap(197,348);toStage('readout',16)
  advance(.96);assert.equal(c.dataset.responses,19)
  console.log('Interrupted press, held key, intact ship and original ledger',changed)
  process.exit(0)
}
if(process.argv[2]==='film'){
  advance(.32)
  tap(198,362)
  toStage('desk',22)
  assert.equal(c.dataset.stamps,'33')
  for(const stage of ['peck','reward','bay','bank','eye','neuron','synapse','memory','glass','hand','monitor','wing','approach','ship','return','receipt'])toStage(stage,25)
  assert.equal(c.dataset.score,'0')
  advance(1)
  tap(197,348);advance(.32)
  assert.equal(c.dataset.stage,'receipt')
  // Turn the phone while the strip is coming out and return to portrait.
  innerWidth=820;innerHeight=390;advance(1.44)
  innerWidth=396;innerHeight=708;advance(.56)
  tap(197,348)
  toStage('readout',16)
  advance(.96)
  assert.equal(c.dataset.channel,1)
  assert.equal(c.dataset.responses,19)
  console.log('One continuous run',changed)
  process.exit(0)
}
if(process.argv[2]==='shift'){
  advance(.64)
  press();assert.equal(c.dataset.stamps,'10')
  advance(.52);tap(344,548);advance(.08)
  assert.equal(c.dataset.stamps,'00')
  for(let i=0;i<3;i++)press()
  assert.equal(c.dataset.stamps,'30')
  advance(1.6);assert.equal(c.dataset.channel,3)
  for(let i=0;i<3;i++)press()
  toStage('desk')
  assert.equal(c.dataset.stamps,'33');assert.equal(c.dataset.score,'0')
  innerWidth=850;innerHeight=390;advance(.4);innerWidth=396;innerHeight=708;advance(2.36);key('Enter');advance(.28);assert.equal(c.dataset.score,'1')
  key('4');toStage('readout')
  advance(1.24);key('2');advance(.48)
  assert.equal(c.dataset.stamps,'00')
  refuse();assert.equal(c.dataset.hands,'001');assert.equal(c.dataset.channel,3)
  // A worker can walk away after the other channel has paid them.
  for(let i=0;i<3;i++)press()
  advance(1.75)
  assert.equal(c.dataset.stamps,'03')
  refuse();assert.equal(c.dataset.hands,'000')
  toStage('freedom',14);toStage('flight',12);toStage('perch',55)
  console.log('Shift, false start, channel change, return, refusal, walk, flight and landing',changed)
  process.exit(0)
}
advance(2);expect('readout')
tap(55,108);detail('card0')
for(let i=1;i<8;i++){key('ArrowRight');detail('card'+i)}
tap(196,330);detail('')
tap(344,105);detail('card4')
key('Escape');detail('')
assert.equal(c.dataset.channel,2)
for(const [x,y,name] of [[72,184,'sheet0'],[193,184,'sheet1'],[311,184,'sheet2'],[28,346,'slip0'],[366,332,'slip1'],[29,422,'slip2'],[357,435,'slip3']]){
  tap(x,y);detail(name)
  tap(198,338);detail('')
}
tap(198,355);detail('monitor')
tap(307,530);detail('monitor');assert.equal(c.dataset.channel,3)
tap(178,346);detail('')
tap(194,490);detail('');assert.equal(c.dataset.channel,2)
const before=c.dataset.responses
// Let a complete pulse pass before trying to pay the same click twice.
for(let i=0;i<10&&c.dataset.lamp==='on';i++)advance(.08)
assert.equal(c.dataset.lamp,'off')
pulse()
tap(344,548);tap(344,548);advance(.16)
assert.equal(c.dataset.paid,1)
advance(2.86);assert(c.dataset.responses-before>=3)
tap(109,491);advance(.3);assert.equal(c.dataset.channel,1);assert.equal(c.dataset.responses,2)
tap(205,552);detail('chart')
tap(198,353);detail('')
tap(197,683);advance(.25);expect('readout')
tap(194,106);advance(1.5);expect('walk')
key('4');advance(1.5);expect('readout')
key('2');tap(50,553)
function reach(phase,t=12){
  for(let i=0;i<t/.08&&c.dataset.stage!==phase;i++)advance(.08)
  expect(phase)
}
reach('meet');reach('worker-neuron')
key(' ');key('4');reach('readout',18)
advance(1.2)
const final=c.dataset.responses,paid=c.dataset.paid
tap(344,548);advance(2.3);assert.equal(c.dataset.responses,final);assert.equal(c.dataset.paid,paid)
key('1');key('e');reach('desk',14)
key('w');reach('walk')
tap(198,249);reach('readout',10)
console.log('Readout paper, notes, feed selection, payment, withdrawal and office routes passed.')
