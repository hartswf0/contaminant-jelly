import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
let path=process.argv[2]||fileURLToPath(new URL('../dist/index.html',import.meta.url))
const source=fs.readFileSync(path,'utf8').split('<script>')[1].split('</script>')[0]
const canvas=new Proxy({createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}},{get:(o,p)=>o[p]||(()=>{})})
let nodes={}
const doc={body:{prepend(node){nodes.image=node}},createElement(){return {getContext(){return canvas}}},getElementById(k){return nodes[k]??={children:Array.from({length:8},()=>({setAttribute(){}})),addEventListener(){},getContext(){return null},setAttribute(){},querySelector(){return {}}}}}
let win={},image=class{style={}}
const run=new Function('window','document','Image','location','console','setTimeout','clearTimeout',source)
run(win,doc,image,{protocol:'file:',hash:'#world'},{error(){},warn(){}},()=>0,()=>{})
for(let [i,n] of ['Pelican','Open nose','Through the pupil','Neural','The desk','The diaphragm','Wing','Freighter'].entries()){
 nodes.stops.children[i].onclick()
 assert(nodes.image.alt.startsWith(n))
 assert(nodes.image.src.startsWith('data:image/webp;base64,'))
 assert(nodes.image.src.length>10000)
}
nodes.stops.children[4].onclick()
nodes.image.onclick()
assert.equal(nodes.image.alt,'Click')
console.log('Checked embedded assets, camera menu and desk click without WebGL',path)
nodes.impact.onclick()
assert.equal(nodes.image.alt,'Across the water')
for(let i=0;i<18;i++)nodes.ride.onclick()
assert.equal(nodes.image.alt,'Out to sea')
const photo=nodes.image
doc.createElement=()=>({style:{},getContext(){return canvas}})
globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{}
nodes.memory.onclick()
assert.equal(nodes.reelName.textContent,'Turntable')
nodes.exposure.oninput({target:{value:73}})
nodes.catch.onclick()
assert.equal(nodes.edit.textContent,'My film · 1')
nodes.nextFilm.onclick()
assert.equal(nodes.reelName.textContent,'The Reward')
nodes.bird1.onclick()
nodes.catch.onclick()
assert.equal(nodes.edit.textContent,'My film · 2')
nodes.bird2.onclick()
nodes.catch.onclick()
assert.equal(nodes.edit.textContent,'My film · 3')
nodes.undo.onclick()
assert.equal(nodes.edit.textContent,'My film · 2')
nodes.nextFilm.onclick()
assert.equal(nodes.reelName.textContent,'ORCON')
nodes.ride.onclick()
assert.equal(photo.hidden,false)
console.log('Impact, hold and all three animated reels checked')
