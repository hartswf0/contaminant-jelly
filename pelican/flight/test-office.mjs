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
advance(12);expect('worker-memory')
advance(21);expect('walk');assert.equal(c.dataset.hands,'001')
tap(200,351);advance(20);expect('worker-memory')
advance(24);expect('freedom');assert.equal(c.dataset.hands,'000')
advance(9);tap(220,355);advance(2.5);expect('walk')
// Revisit a worker and reward the pigeon. One working hand blocks release.
key('3');advance(21);expect('worker-memory');tap(205,340)
advance(20);expect('walk');assert.equal(c.dataset.hands,'001')
// The same worker can refuse on the next visit, without replaying Hana.
key('3');advance(37);expect('walk');advance(5);expect('freedom')
key('escape');advance(2.5);expect('walk')
key('1');advance(9);expect('desk')
key('Enter');advance(1);expect('monitor')
advance(13);expect('wing')
console.log('The three workers stop. The room can reopen. The mouse resumes flight.')
