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
Object.assign(globalThis,{window:globalThis,document:doc,renderer,location:{hash:'#watch'},devicePixelRatio:1,innerWidth:396,innerHeight:708,onblur:null,onkeydown:null,onkeyup:null,localStorage:{getItem(){},setItem(){}},addEventListener(){},requestAnimationFrame:f=>step=f})
const script=fs.readFileSync('world.js','utf8').replace(/r=new T.WebGLRenderer\(.*\)\}/,'r=globalThis.renderer}')
const result=await build({stdin:{contents:script,resolveDir:process.cwd()},bundle:true,write:false})
new Function(result.outputFiles[0].text)()
let changed=[],marks=[]
function advance(seconds){
 for(let i=0;i<Math.round(seconds/.08);i++){
   step(ms);ms+=80
   const phase=c.dataset.stage
   if(phase!==changed.at(-1)){changed.push(phase);marks.push(ms/1000)}
 }
}
function reach(stage,budget=205){
 for(let i=0;i<budget/.08;i++){
   advance(.08)
   if(c.dataset.stage===stage)return
 }
 assert.fail('Timed out before '+stage)
}
reach('ship')
reach('awake',35)
const key=k=>onkeydown({key:k,preventDefault(){}})
advance(4)
assert.equal(c.dataset.stage,'awake')
key('Enter')
reach('flight',14)
console.log(changed.map((p,i)=>[p,marks[i].toFixed(2)]))
const duration=stage=>marks[changed.indexOf(stage)+1]-marks[changed.indexOf(stage)]
assert(marks[changed.indexOf('awake')]<78)
assert(duration('approach')>6&&duration('approach')<11)
assert(duration('ship')>6&&duration('ship')<10)

assert.deepEqual(changed,['flight','eye','neuron','synapse','memory','glass','hand','desk','monitor','wing','approach','ship','return','awake','return','flight'])
reach('eye',27)
assert.equal(c.dataset.bird,'2')
key(' ');advance(10);assert.equal(c.dataset.stage,'eye');key(' ')
reach('awake');key('Enter');reach('flight');assert.equal(c.dataset.stage,'flight')
reach('eye',27);assert.equal(c.dataset.bird,'3')
console.log('Automatic journey, pause and all three selections passed')

// A sideways drag can span the boundary between scales. A held
// pointer carries us through the branches faster than coasting.
const down=(x=130,y=304)=>c.onpointerdown({pointerId:9,clientX:x,clientY:y})
const up=(x=130,y=304)=>c.onpointerup({pointerId:9,clientX:x,clientY:y})
down()
c.onpointermove({pointerId:9,clientX:209,clientY:305})
reach('neuron',4)
up(209,305)
const start=ms
down()
reach('synapse',3.1)
assert(ms-start<duration('neuron')*1000)
c.onpointercancel()
reach('memory',5)
reach('glass',9)
reach('hand',5)
down();up();down();up()
advance(8);assert.equal(c.dataset.stage,'hand')
down();up()
reach('desk',9)
console.log('Drag across eye, hold acceleration, interruption, double tap pause and resume passed')
