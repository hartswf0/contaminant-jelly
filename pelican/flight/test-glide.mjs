import assert from 'node:assert/strict'
import {track} from './glide.js'
const end=72
let a=track(0),maxTurn=0,maxZoom=0
for(let i=1;i<=60*end;i++){
 const b=track(i/60)
 assert(b.every(Number.isFinite)&&b[6]>0&&b[7]>0)
 maxTurn=Math.max(maxTurn,60*Math.hypot(b[4]-a[4],b[5]-a[5]))
 for(const narrow of [0,1]){
   const rate=60*Math.abs(Math.log(b[6]/a[6])+narrow*Math.log(b[7]/a[7]))
   maxZoom=Math.max(maxZoom,rate)
 }
 a=b
}
assert.deepEqual(track(0).slice(1),track(end).slice(1))
assert.deepEqual(track(38).slice(1),track(42.95).slice(1))
assert(maxTurn<8&&maxZoom<.35)
console.log('Camera path at 60 Hz, maximum local degrees/s and log range/s',maxTurn,maxZoom)
