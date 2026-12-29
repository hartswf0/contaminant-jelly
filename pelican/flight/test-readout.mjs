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
Object.assign(globalThis,{window:globalThis,document:doc,renderer,location:{hash:'#readout'},devicePixelRatio:1,innerWidth:396,innerHeight:708,onblur:null,onkeydown:null,onkeyup:null,localStorage:{getItem(){},setItem(){}},addEventListener(){},requestAnimationFrame:f=>step=f})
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
tap(344,548);tap(344,548);advance(.16)
assert.equal(c.dataset.paid,1)
advance(2.45);assert(c.dataset.responses-before>=3)
tap(109,491);advance(.3);assert.equal(c.dataset.channel,1);assert.equal(c.dataset.responses,2)
tap(205,552);detail('chart')
tap(198,353);detail('')
tap(197,683);advance(1.5);expect('walk')
key('4');advance(1.5);expect('readout')
key('2');tap(50,553)
function reach(phase,t=12){
  for(let i=0;i<t/.08&&c.dataset.stage!==phase;i++)advance(.08)
  expect(phase)
}
reach('meet');reach('worker-neuron')
key(' ');key('4');reach('readout',18)
const final=c.dataset.responses,paid=c.dataset.paid
tap(344,548);advance(2.3);assert.equal(c.dataset.responses,final);assert.equal(c.dataset.paid,paid)
key('1');key('e');reach('desk',14)
key('w');reach('walk')
tap(198,249);reach('readout',10)
console.log('Readout paper, notes, feed selection, payment, withdrawal and office routes passed.')
