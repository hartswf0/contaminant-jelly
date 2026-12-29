import assert from 'node:assert/strict'
import {sortie,roof,perch,lane} from './sortie.js'
import {release} from './release.js'
import * as T from 'three'

const flight=sortie(),{s}=flight
flight.tick(10)
const z=s.z,y=s.y
flight.key('d',true);flight.key('w',true);flight.tick(1.2)
assert(s.z>z+1&&s.y>y+1)
flight.clear()
flight.tick(5)
const speed=s.v
flight.key(' ',true);flight.tick(.42)
assert(s.v>speed)
flight.tick(52)
assert(s.land===1)
const old=s.t
flight.remember(2)
flight.tick(20)
assert(s.visit>19.99&&s.t===old)
flight.tick(28)
assert(s.recall===-1&&s.rest>0)
flight.key(' ',true);flight.tick(5)
assert(s.launch>0&&s.rest===0&&s.y>roof+1)
flight.tick(44)
assert(s.land===1)
let seed=47
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<380;i++){
 const f=sortie(),q=f.s,ctrl=rand()*190
 f.reset(3.25)
 for(let frame=0;frame<1450&&!q.rest;frame++){
   if(frame%19===0){
     f.clear()
     if(frame<200+ctrl){
       f.key(rand()<.5?'a':'d',true)
       if(rand()<.65)f.key(rand()<.5?'s':'w',true)
       if(rand()<.5)f.key(' ',true)
     }
   }
   f.tick(.085)
   assert(Number.isFinite(q.y+q.z+q.x+q.bank+q.heading))
   assert(q.y>=1.92)
   if(q.x>-49&&Math.abs(q.z)<4.6)assert(q.y>=roof+.079)
 }
 assert(q.rest>0&&q.x===perch&&q.z===lane&&q.y===roof+.1)
}
for(const {rig,animate} of release().birds){
 rig.position.y=.10
 rig.rotation.set(0,Math.PI,0)
 animate(10,0,0,1,0)
 rig.updateMatrixWorld(true)
 let contacts=0
 rig.traverse(o=>{
   if(!o.geometry||o.geometry.attributes.mantle)return
   const v=new T.Vector3(),p=o.geometry.attributes.position
   let y=Infinity
   for(let i=0;i<p.count;i++)y=Math.min(y,v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).y)
   assert(y>=-1e-6)
   if(y<1e-7)contacts++
 })
 assert.equal(contacts,2)
}
console.log('Steering, flap, deck memory, takeoff, 380 recovery tracks and paired foot contact passed')
