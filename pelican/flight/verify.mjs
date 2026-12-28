import fs from 'node:fs'
import * as T from 'three'
globalThis.localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
let canvas=new Proxy({createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}},{get:(o,p)=>o[p]||(()=>{})})
let dummy=new Proxy({children:Array.from({length:8},()=>({setAttribute(){}})),getContext(){return canvas},setAttribute(){},addEventListener(){}},{get:(o,p)=>o[p]||''})
Object.assign(globalThis,{window:globalThis,addEventListener(){},document:{createElement:()=>dummy,getElementById:()=>dummy},location:{hash:'#render'},devicePixelRatio:1,innerWidth:620,innerHeight:408,onblur:null,onkeydown:null,onkeyup:null,renderer:{info:{render:{calls:0}},setSize(){},setPixelRatio(){},render(){},setRenderTarget(){}}})
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const objects=new Map()
document.getElementById=key=>{
 if(!objects.has(key))objects.set(key,{style:{},children:dummy.children,getContext:dummy.getContext,setAttribute(){},setPointerCapture(){}})
 return objects.get(key)
}
const fn='check-'+process.pid+'.mjs'
fs.writeFileSync(fn,fs.readFileSync('world.js','utf8').replace(/r=new T.WebGLRenderer\(.*\)\}/,'r=globalThis.renderer}')+'\nexport {cam,update,plane,air,advance,select,stops,cells,resize,tour,go,play,pause,slow,route,goal,bay,zoom,yaw,leave,t,pick,depth,age,fire,nested,clicks,goal as goalID,chooseBird,tail,packet,clock,boat,filmIndex,reverse,finaleScene,pulseField,journal,level,frameNo,recall,stopped,swim,dream,cycle,startEnding,sleep}')
const w=await import('./'+fn).finally(()=>fs.unlinkSync(fn))
const click=id=>document.getElementById(id).onclick()
const step=(n=60)=>{for(let i=0;i<n;i++) w.advance(.1)}
const tick=dt=>{w.advance(dt);w.update(w.t+(w.pause?0:dt),w.route)}
const ndc=pt=>pt.clone().project(w.nested.inner)
const v2=p=>new T.Vector2((p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2)
for(const [width,height] of [[1200,680],[390,805]]){
 innerWidth=width;innerHeight=height;w.resize()
 w.select(0);step(130);w.stops[1].onclick();step(1);w.stops[1].onclick();step()
 assert.equal(w.route,2.53)
 for(let i of [2,0,1,2,0]){w.chooseBird(i);step();assert.equal(w.bay,i);assert.equal(w.route,3)}
 for(let n of [4,5,7,0,7,1,2,4,3,5,0]){
 w.stops[n].onclick();step(210);assert.equal(w.goal,n)
 }
 click('ride');step(32);w.leave();const kp=w.route;step();assert.equal(w.route,kp)
 w.select(0);step();w.tour()
 let delta=0,prev=0
 for(let j=0;j<1170;j++){
 w.advance(.05)
 if(j%6===0)w.update(j/20,w.route)
 delta=Math.max(delta,Math.abs(w.depth-prev));prev=w.depth
 assert([...w.cam.position.toArray(),...w.cam.quaternion.toArray(),...w.nested.inner.position.toArray()].every(Number.isFinite))
 assert(w.plane.visible);assert(w.cam.position.y>=-41.65)
 }
 assert(!w.play);assert.equal(w.depth,6.5);assert(delta<.12)
 const pad=ndc(w.nested.mousePoint)
 console.log('Mouse in viewport',width,v2(pad).toArray())
 assert(Math.abs(pad.x)<.95&&Math.abs(pad.y)<.81)
 w.nested.space.updateMatrixWorld(true)
 let count=w.clicks
 w.pick(v2(pad));w.fire();assert.equal(w.clicks,count+1);assert.equal(w.age,0)
 tick(.1);click('pause');tick(.1);assert.equal(w.age,.1);click('pause')
 click('slow');tick(.1);assert.equal(w.age,.125);click('slow')
 let visible=0,total=0,poses=[]
 for(let j=0;j<202;j++){
 w.advance(.099)
 if(j%3===0){
 w.update(j*.1,w.route);w.cam.updateMatrixWorld(true);w.plane.updateMatrixWorld(true)
 if(w.age>0&&w.age<=9.4){
 const v=ndc(w.nested.star.position)
 if(Math.max(Math.abs(v.x),Math.abs(v.y))<=1&&v.z<1)visible++
 else console.log('out of view',w.age,v.toArray().map(x=>x.toFixed(2)))
 total++
 }
 if(w.age>12&&w.age<17){const p=w.tail[0].getWorldPosition(new T.Vector3).project(w.cam);assert(Math.abs(p.x)<.93&&Math.abs(p.y)<.93);poses.push([w.age,p.x,p.y].map(n=>n.toFixed(2)).join(','))}
 }
 }
 assert.equal(visible,total);console.log('Pulse inside',visible,total,'outside',poses.join(' '))
 assert(w.age<0);assert(w.route===0)
 assert(w.dream)
 const seekDream=n=>document.getElementById('timeline').oninput({target:{value:n}})
 seekDream(22.53);tick(.03);seekDream(27.43);tick(.02)
 seekDream(28.85);tick(.02);const oldCycle=w.cycle
 click('ride');step(12);tick(.05)
 assert(w.clock<0&&w.depth===6.5&&w.cycle===oldCycle+1)
 w.select(0);step(165);tick(.02)
 w.startEnding(false)
 let oldQ,oldP,worst=0,maxMove=0,maxOff=0
 for(let i=0;i<775;i++){
 tick(.05)
 assert(w.clock>=0)
 let a=w.clock-21.2
 assert.equal(w.plane.visible,a<0)
 assert.equal(w.boat.userData.skin.visible,a<0)
 assert.equal(w.finaleScene.root.visible,a>=0)
 let q=w.cam.quaternion,p=w.cam.position
 if(oldQ){if(oldQ.angleTo(q)>.16)console.log("shudder",w.clock,p.toArray(),q.toArray());worst=Math.max(worst,oldQ.angleTo(q));maxMove=Math.max(maxMove,p.distanceTo(oldP))}
 oldQ=q.clone();oldP=p.clone()
 let local=w.boat.worldToLocal(p.clone())
 if(local.z>-8&&local.z<-6&&a>4)assert(Math.abs(local.x-15)<.8&&Math.abs(local.y-3)<.6)
 if(w.clock>10.15&&w.clock<22){
 const field=w.pulseField
 assert(Number.isFinite(field.eye.position.z))
 assert(field.atoms.instanceMatrix.array.every(Number.isFinite))
 assert(field.edges.instanceMatrix.array.every(Number.isFinite))
 }
 if(a<0){
 let focus=w.clock>8.1?w.plane.localToWorld(new T.Vector3(-1.77,.071,.214)).project(w.cam):w.plane.position.clone().project(w.cam)
 maxOff=Math.max(maxOff,Math.abs(focus.x),Math.abs(focus.y))
 }
 }
 assert.equal(w.clock,37.5)
 console.log('Maximum angle, distance per .05s, aircraft offset',worst,maxMove,maxOff)
 assert(worst<.17&&maxOff<.85)
 let pt=w.boat.worldToLocal(w.cam.position.clone());console.log('Hold',pt.toArray());assert(pt.z>2&&pt.z<4)
 const seek=n=>document.getElementById('timeline').oninput({target:{value:n}})
 seek(10.44);tick(.03);const spot=w.cam.position.clone(),shipPos=w.boat.position.clone(),proj=w.cam.quaternion.clone()
 seek(27.3);tick(.03)
 seek(10.44);tick(.03)
 assert(w.cam.position.distanceTo(spot)<1e-7&&w.boat.position.distanceTo(shipPos)<1e-7&&w.cam.quaternion.angleTo(proj)<1e-6)
 seek(7.5);tick(.03);assert(w.plane.visible)
 seek(12.8);tick(.03);assert(w.plane.visible)
 const x=w.pulseField.eye.position.clone()
 seek(19.7);tick(.03);assert(x.distanceTo(w.pulseField.eye.position)>20)
 seek(12.8);tick(.03);assert(x.distanceTo(w.pulseField.eye.position)<.00001)
 seek(21.7);tick(.03);assert(!w.plane.visible)
 seek(33.1);tick(.03);assert(!w.plane.visible)
 click('ride');tick(.2);assert(w.clock>19.7)
 w.select(4);step(280);tick(.01)
 const floor=w.nested.floor
 assert(floor.active);step(95);assert(floor.reject)
 floor.rise();step(15)
 function walk(key,n){
   floor.key(key,true)
   for(let i=0;i<n;i++)w.advance(.05)
   floor.key(key,false)
 }
 walk('w',37);walk('a',30)
 assert(floor.p.x>2.6);floor.action();step(20);tick(.05)
 assert(floor.met[1]&&floor.inside===1)
 floor.back();step(18);walk('d',60);floor.action();step(21);tick(.05)
 assert(floor.met[2]&&floor.inside===1)
 floor.back();step(17);walk('a',30);walk('w',60)
 assert(floor.p.z>7.65&&floor.p.z<8.1)
 floor.action();step(22);tick(.05);assert(!floor.focus.human)
 floor.back();step(20);walk('s',95);floor.action();step(22)
 assert(floor.p.z>.8&&floor.p.z<1.8)
 console.log('Walked to both workers, entered three circuits and returned to own desk.')
 click('impact');step(160);tick(.1);assert(w.clock>=0)
 click('impact');step(55);assert(w.clock<0)
 w.select(4);step(155);tick(.05);assert.equal(w.depth,6.5);w.select(4);step(30);tick(.1);w.nested.space.updateMatrixWorld(true)
 w.pick(v2(ndc(w.nested.mousePoint)));assert.equal(w.age,0)
 step(81);w.select(0);step(205);assert.equal(w.route,0)
 console.log(width,height,'inbound, signal, interruption, second click and return OK')
}

for(let i=0;i<3;i++){
 let first=w.packet[i].getPointAt(0)
 const {pos}=await import('./model.js')
 assert(first.distanceTo(new T.Vector3(-1.54,pos[i][0]*.01,pos[i][1]*.01))<1e-7)
}
console.log('All three plate positions match the signal origin')
w.select(4);step(220)
const floor=w.nested.floor
floor.watch()
let flight=0,paid=-1
for(let i=0;i<480;i++){
 tick(.1)
 if(i===120)assert(floor.focus.human&&floor.focus.id===1&&floor.inside===1)
 if(i===165)assert(!floor.focus.human&&floor.focus.id===1)
 if(i===300)assert(floor.focus.human&&floor.focus.id===2)
 if(i===320){assert(floor.focus.held&&floor.focus.id===2);paid=floor.focus.gain;flight=floor.focus.trial}
 if(i===394)assert(floor.focus.gain>paid&&floor.focus.trial===flight)
 assert(w.nested.inner.position.toArray().every(Number.isFinite))
}
assert(!floor.watching&&floor.met[1]&&floor.met[2]&&floor.standing)
console.log('Guided walk ended at',floor.p,'with both workers linked and food observed during withheld responses')
