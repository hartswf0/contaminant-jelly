import * as T from 'three'
import {paint,mesh,V} from './model.js'

// A copy for the operator, fed through the slot in the desktop chassis.
// Fixed grooves in the paper move with the printing as the free end curls.
export function printer(desk){
 const map=paint(560,896,()=>{})
 const paper=new T.PlaneGeometry(.135,.216,12,56)
 const slip=mesh(desk,paper,new T.MeshLambertMaterial({map,side:T.DoubleSide}),.061,.801,-.017)
 slip.visible=false;slip.frustumCulled=false
 const shade=paint(160,256,c=>{
   c.fillStyle='#241508'
   c.shadowColor='#190d07';c.shadowBlur=14
   c.fillRect(15,14,129,224)
 })
 const shadow=mesh(desk,new T.PlaneGeometry(.167,.228),new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.44,depthWrite:false}),.062,.741,.084)
 shadow.rotation.x=-Math.PI/2;shadow.visible=false
 let last
 function ink(row){
   const {shots,hits,wide,round}=row,c=map.image.getContext('2d')
   const black='#243037',red=wide?'#156b5f':'#a53220'
   c.fillStyle='#f6eacb';c.fillRect(0,0,560,896)
   const pad=n=>String(n).padStart(2,'0')
   for(let i=0;i<57;i++){
     c.fillStyle='#b2a28b';c.fillRect(0,i*16,560,1)
   }
   for(let x of [10,537])for(let y=13;y<880;y+=32){
     c.fillStyle='#b7ab90';c.fillRect(x,y,13,12);c.fillStyle='#85775d';c.fillRect(x,y,13,3)
   }
   c.fillStyle=black
   c.font='bold 33px monospace';c.textAlign='center'
   c.fillText('NIGHT SHIFT   /   '+pad(round),280,80)
   c.fillRect(46,101,468,6)
   c.font='bold 85px monospace'
   c.fillText('01  YOU',280,192)
   c.fillStyle='#f2debc';c.fillRect(48,229,464,229)
   for(let x=48;x<532;x+=29){c.fillStyle='#c79772';c.fillRect(x,230,2,230)}
   for(let y=230;y<=460;y+=23)c.fillRect(48,y,464,2)
   const first=shots[0].t,duration=shots.at(-1).t-first+.78
   c.strokeStyle=black;c.lineWidth=7;c.beginPath();c.moveTo(59,438)
   let y=438
   for(const e of shots){
     const x=63+(e.t-first+.39)/duration*440
     c.lineTo(x,y);y-=184/shots.length;c.lineTo(x,y)
     c.fillStyle=e.hit?'#bc3723':'#5d777a'
     c.fillRect(x-5,y-13,12,12)
   }
   c.lineTo(501,y);c.stroke()
   c.fillStyle=black;c.font='bold 55px monospace'
   c.fillText(pad(row.total||shots.length)+' PECKS',280,533)
   c.font='bold 40px monospace';c.fillText(pad(hits)+' PAID'+(row.held?' / HELD':''),280,593)
   c.save();c.translate(280,694);c.rotate(-.084)
   c.fillStyle=red;c.strokeStyle=red;c.lineWidth=8;c.strokeRect(-213,-57,426,114)
   c.lineWidth=2;c.strokeRect(-203,-48,406,96)
   c.font='bold 55px monospace';c.fillText(wide?'SHIP SAFE':'SHIP LOST',0,19,390)
   c.restore()
   c.fillStyle=black;c.font='bold 36px monospace'
   c.fillText('04  READOUT',297,840)
   c.strokeStyle=black;c.lineWidth=6;c.beginPath();c.moveTo(146,829);c.lineTo(108,829);c.lineTo(120,815);c.moveTo(108,829);c.lineTo(120,843);c.stroke()
   for(let j=1;j<28000;j++){
     c.fillStyle=j%2?'#fff5de42':'#7447181e'
     c.fillRect((j*321.39)%560,(j*89.7+Math.sin(21*j)*8)%896,1,2)
   }
   map.needsUpdate=true
 }
 function follow(row,cam,aim){
   slip.visible=shadow.visible=!!row
   if(!row)return 0
   if(row!==last){last=row;ink(row)}
   const {age,leave}=row,{sin,PI,max,min}=Math,S=T.MathUtils.smoothstep
   const travel=S(age,.31,2.12)
   const out=.216*travel+.00079*sin(93*age)*travel*(1-travel)
   const {uv,position}=paper.attributes
   for(let i=0;i<position.count;i++){
     const d=max(0,out-.216*uv.getY(i)),a=d/.216
     const z=d-.012*S(d,.012,.14)
     const y=-.053*S(d,0,.145)+.011*S(d,.135,.217)+.0024*sin(a*PI*2)*travel
     position.setZ(i,z);position.setY(i,y+.0011*a*sin(uv.getX(i)*11))
   }
   position.needsUpdate=true
   paper.computeVertexNormals()
   shadow.position.z=-.007+.1*travel;shadow.position.x=.067;shadow.scale.y=travel;shadow.scale.x=1.1
   const k=S(age,.18,2.86)*(1-S(leave,0,1.36))
   const target=desk.localToWorld(V(.061,.772,.086))
   const distance=max(.181/cam.aspect,.292)*desk.getWorldScale(V()).x/.955
   const look=V(.035+.014*sin(age*1.4),.92,.39).normalize().multiplyScalar(distance)
   cam.position.lerp(target.clone().add(look),k)
   cam.fov=T.MathUtils.lerp(cam.fov,51,k)
   aim.lerp(target,k)
   return k
 }
 const ray=new T.Raycaster()
 return {follow,hide(){slip.visible=shadow.visible=false},touch(x,y,cam){
   if(!slip.visible)return false
   slip.updateWorldMatrix(true,false)
   // Bounding volumes follow the paper on the two axes that bend.
   paper.computeBoundingSphere()
   ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
   return ray.intersectObject(slip,false).length>0
 }}
}
