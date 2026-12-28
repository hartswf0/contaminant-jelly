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
 if(!objects.has(key))objects.set(key,{children:dummy.children,getContext:dummy.getContext,setAttribute(){},setPointerCapture(){}})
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
 click('memory');step(240)
 for(let j=0;j<3;j++){
 tick(.03);assert.equal(w.filmIndex,j)
 const m=w.nested.memories[j];assert(m.screen.visible)
 const middle=ndc(m.screen.getWorldPosition(new T.Vector3()))
 assert(Math.hypot(middle.x,middle.y)<.001&&Math.abs(middle.z)<1)
 for(let x of [-1,1])for(let y of [-1,1]){
 const corner=ndc(m.screen.localToWorld(new T.Vector3(x,y,0)))
 assert(Math.abs(corner.x)>1&&Math.abs(corner.y)>1)
 }
 click('nextFilm');step(55)
 }
 const pool=w.swim
 const controls=document.getElementById('stage')
 const touch=(x,y)=>({clientX:width*x,clientY:height*y,pointerId:45})
 const z=pool.z
 step(12);assert.equal(pool.z,z)
 controls.onpointerdown(touch(.8,.21));step(15);assert(pool.z>z+6&&pool.x>.2)
 const forward=pool.z
 controls.onpointermove(touch(.22,.8));step(11);assert(pool.z<forward&&pool.x<-.12)
 controls.onpointerup(touch(.22,.8));const stop=pool.z;step(25);assert.equal(pool.z,stop)
 pool.seek(0,143);pool.key('w',true);step(3);pool.stop();assert.equal(pool.scene,1)
 pool.seek(0,0);pool.key('s',true);step(3);pool.stop();assert.equal(pool.scene,2)
 for(let i=0;i<3;i++){
 click('bird'+i);pool.seek(0,60);tick(.01);click('catch')
 assert.equal(w.journal.items[i].bird,i)
 }
 for(let j=0;j<3;j++)click('undo')
 pool.seek(0,0);click('bird0')
 console.log('Swim, reversal, film gates, three birds and awakening passed')
 const seekFrame=v=>document.getElementById('exposure').oninput({target:{value:v}})
 for(let [j,f] of [[0,55],[1,115],[2,82]]){
  assert.equal(w.filmIndex,j)
  seekFrame(f);tick(.05)
  click('catch');click('catch')
  assert.equal(w.journal.items.length,j+1)
  assert.equal(w.journal.items[j].frame,f)
  click('enter');step(14);tick(.05)
  assert.equal(w.level,1)
  assert(Math.abs(w.nested.memories[j].pane.position.z)<1e-6)
  click('nextFilm');step(51)
 }
 const fresh=(await import('./reel.js')).scrapbook()
 assert.deepEqual(fresh.items,w.journal.items)
 click('recall')
 for(let i=0;i<3;i++){
  for(let j=0;j<160&&(w.go||w.recall!==i);j++)tick(.1)
  assert.equal(w.recall,i);assert.equal(w.filmIndex,i)
  assert.equal(w.frameNo,fresh.items[i].frame)
  tick(.1);assert(!w.stopped)
 }
 step(40);assert.equal(w.recall,-1)
 click('undo');click('undo');click('undo')
 assert(!w.journal.items.length)
 console.log('Film winding, capture, duplicate, storage round trip, ordered recall and undo OK')
 click('bird2');seekFrame(111);click('catch');click('wake')
 step(175);assert(w.dream);assert.equal(w.sleep.memory.bird,2);assert.equal(w.sleep.memory.frame,111)
 const prevCycle=w.cycle
 seekDream(29.24);tick(.01);click('ride');step(10);tick(.05)
 assert.equal(w.depth,6.5);assert.equal(w.cycle,prevCycle+1);assert.equal(w.filmIndex,-1)
 w.journal.undo()
 console.log('Bird 3 catch to desk confirmed')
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
