import * as T from "three"
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js"
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const pi=Math.PI,tau=pi*2,V=(...v)=>new T.Vector3(...v)
export function group(p,x=0,y=0,z=0){let o=new T.Group;p.add(o);o.position.set(x,y,z);return o}
function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
const mat=(color,metalness=.1,roughness=.5,opt={})=>new T.MeshStandardMaterial({color,metalness,roughness,...opt})
const black=mat(0x191d1c,.34,.42), body=mat(0x374542,.53,.37), rim=mat(0x99a09a,.88,.29),edge=mat(0xe7dfc7,.8,.27),brass=mat(0xc68538,.75,.33),tube=mat(0x98492d,.35,.54),steel=mat(0x454642,.77,.32),red=mat(0xc8401b,.21,.43), rubber=mat(0x232320,.05,.76),ivory=mat(0xd4c9ae,.2,.5)
export function paint(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:true}),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
let seed=79111;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const wood=mat(0xffffff,.04,.5,{map:paint(1024,1024,(c,w,h)=>{c.fillStyle='#8d512b';c.fillRect(0,0,w,h);for(let i=0;i<1700;i++){c.strokeStyle=rnd()>.47?'#56291a2a':'#ffcd8b24';c.lineWidth=1+rnd()*3;let y=rnd()*h,f=rnd()*6;c.beginPath();for(let x=0;x<=w;x+=18)c.lineTo(x,y+Math.sin(x*.009+y*.02)*7+Math.sin(x*.034+f)*1.5+3*rnd());c.stroke()}})})
export function studio(renderer,scene){
const map=paint(256,128,(c,w,h)=>{c.scale(.25,.25);w=1024;h=512;c.fillStyle='#282a2e';c.fillRect(0,0,w,h);c.fillStyle='#818583';c.fillRect(0,0,w,176);c.fillStyle='#b9ae99';c.fillRect(0,300,w,212);c.fillStyle='#fff';for(let i of [60,350,676,733,796,950])c.fillRect(i,80,i==350?169:38,175);c.fillRect(0,278,w,13)})
map.mapping=T.EquirectangularReflectionMapping;let pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(map).texture;map.dispose();pm.dispose()
let key=new T.DirectionalLight(0xfff5e2,2.15);key.position.set(35,78,38);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-56,right:56,top:48,bottom:-48,near:4,far:190});key.shadow.normalBias=.065;key.shadow.bias=-.00021;scene.add(key,new T.HemisphereLight(0xeef6ff,0xffe0ba,1.18));let back=new T.DirectionalLight(0xdaf2ff,2.25);back.position.set(-15,24,-53);scene.add(back)
let shadow=paint(256,256,c=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(45,31,17,0.39)');g.addColorStop(.5,'rgba(45,31,17,0.16)');g.addColorStop(1,'rgba(45,31,17,0)');c.fillStyle=g;c.fillRect(0,0,256,256)})
let floor=mesh(scene,new T.PlaneGeometry(134,85),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),0,-31,0);floor.rotation.x=-pi/2;floor.castShadow=false;return floor
}
function box(p,m,x,y,z,a,b,c,r=0){return mesh(p,r?new RoundedBoxGeometry(a,b,c,1,r):new T.BoxGeometry(a,b,c),m,x,y,z)}
function disc(p,m,x,y,z,r,len,n=48,r2=r){let o=mesh(p,new T.CylinderGeometry(r,r2,len,n),m,x,y,z);o.rotation.z=-pi/2;return o}
function ring(p,m,x,y,z,r,t,n=72){let o=mesh(p,new T.TorusGeometry(r,t,8,n),m,x,y,z);o.rotation.y=pi/2;return o}
function pipe(p,m,r,...points){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>V(...q))),Math.max(12,points.length*5),r,8),m)}
function revolved(p,m,profile,arc=tau,offset=0){let o=mesh(p,new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),Math.ceil(112*arc/tau),offset,arc),m);o.rotation.z=-pi/2;return o}
function shell(p,m,a,b,r,t,arc=tau,offset=0){return revolved(p,m,[[a,r-t],[a,r-.08],[a+.08,r],[b-.08,r],[b,r-.08],[b,r-t],[a,r-t]],arc,offset)}
function screw(p,x,y,z,s=.4,d=1){disc(p,rim,x,y,z,s,s*.42,14);box(p,black,x+d*s*.22,y,z,.025,s*1.55,s*.22).rotation.x=rnd()*pi}
function screws(p,x,r,n,d=1){for(let k=0;k<n;k++)screw(p,x,r*Math.cos(k*tau/n),r*Math.sin(k*tau/n),.39,d)}
function plate(p,x,r,holes,th,m,d=0){
let shape=new T.Shape();shape.absarc(0,0,r,0,tau,false);for(let [y,z,rad] of holes){let h=new T.Path();h.absarc(-z,y,rad,0,tau,true);shape.holes.push(h)}
let geo=new T.ExtrudeGeometry(shape,{depth:th,bevelEnabled:false,curveSegments:52}),{position,uv}=geo.attributes
for(let k=0;k<uv.count;k++)uv.setXY(k,.5+position.getX(k)/(2*r),.5+position.getY(k)/(2*r))
let o=mesh(p,geo,m,x,0,0);o.rotation.y=pi/2;return o}
export function batch(parent){
let bins=new Map();parent.updateWorldMatrix(true,true);let inv=parent.matrixWorld.clone().invert()
parent.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));if(!bins.has(o.material))bins.set(o.material,[]);bins.get(o.material).push(g)})
parent.clear();for(let [m,gs] of bins){let o=mesh(parent,mergeGeometries(gs),m);if(m.isMeshBasicMaterial)o.castShadow=false;gs.forEach(g=>g.dispose())}
}
export const pos=[[7.25,12.55,7.48],[7.25,-12.55,7.48],[-14.5,0,7.48]]
function badge(p,text,x,y,z,w,h,rotation=0){
let map=paint(512,128,c=>{c.fillStyle='#202220';c.fillRect(0,0,512,128);c.strokeStyle='#d7ceb2';c.lineWidth=4;c.strokeRect(6,6,500,116);c.fillStyle='#eee6cd';c.textAlign='center';c.font='bold 66px monospace';c.fillText(text,256,87,445)})
mesh(p,new T.PlaneGeometry(w,h),mat(0xffffff,.25,.46,{map}),x,y,z).rotation.y=rotation
}
function lens(p,y,z){
let q=group(p,0,y,z);disc(q,black,-19,0,0,7.39,10);disc(q,steel,-24.4,0,0,7.27,1.1)
for(let i=0;i<6;i++)ring(q,i===2?brass:rim,-24.8+i*.26,0,0,7.24,.09)
for(let d of [-1,1]){let x=d<0?-24.96:-13.95
ring(q,edge,x,0,0,6.94,.27);ring(q,black,x,0,0,6.46,.25)
for(let i=0;i<4;i++)ring(q,steel,x,0,0,5.63+i*.17,.08)
let gl=mesh(q,new T.SphereGeometry(1,56,28),mat(0x183038,.62,.115,{envMapIntensity:1.4}),x,0,0);gl.scale.set(1.6,5.6,5.6)
for(let i=0;i<8;i++)screw(q,x+d*.13,6.69*Math.sin(i*pi/4),6.69*Math.cos(i*pi/4),.18,d)}
}
function valve(q,j){
let v=group(q);v.rotation.x=j*pi/2
box(v,steel,-.1,8.05,0,2.9,2.12,2.4,.25);box(v,brass,1.19,7.6,0,.5,2.3,1.55,.16);disc(v,edge,1.45,8,0,.63,.6,6);screw(v,1.8,8,0,.34)
disc(v,brass,-2.17,8.13,0,.53,1.46,6);ring(v,rim,-2.73,8.13,0,.48,.1,16)
pipe(v,j%2?tube:black,.26,[-2.84,8.13,0],[-4.3,8.6,.3],[-4.7,9.1,1],[-3.8,9.65,2.15],[-2.2,9.7,2.5],[-1,9.5,2.6])
disc(v,brass,-1.39,9.5,2.6,.5,.83,6)
}
export function pelican(scene){
let root=group(scene),cap=group(root),deck=group(root),cover=group(root),hull=group(root)
revolved(cap,body,[[-23,23],[-23,23.5],[-22.7,24],[-20,25.1],[-16,26.45],[-11,27.4],[-7,27.9],[-3,28.1],[-3,27.3],[-8,27.1],[-16,25.65],[-23,23]])
plate(cap,-23,23.3,pos,1.65,body);plate(cap,-21.32,23.1,pos,.28,black)
screws(cap,-23.07,22.77,24,-1);ring(cap,edge,-22.93,0,0,23.5,.21);ring(cap,rim,-6.9,0,0,27.86,.24);shell(cap,steel,-5,-2.6,28.4,1.9);ring(cap,edge,-2.6,0,0,27.58,.47)
plate(deck,-2.55,27.7,pos,1.8,wood);shell(deck,rim,-2.58,-.48,28.35,1.07);screws(deck,-.56,26.5,32);screws(deck,-2.6,26.5,32,-1)
pos.forEach(([y,z,r],i)=>{
lens(cap,y,z);let q=group(deck,0,y,z)
shell(q,black,-3.4,.1,7.65,1.08);ring(q,edge,0,0,0,6.9,.29);ring(q,brass,-3.43,0,0,7.3,.28)
for(let j=0;j<4;j++){valve(q,j);screw(q,.15,5.12*(j<2?1:-1),5.12*(j%2?1:-1),.28)}
let s=group(hull,0,y,z)
box(s,steel,19,-9,0,29,1,10,.26)
for(let j of [-1,1]){disc(s,brass,.64,-9.73,3.75*j,.87,1.36,12);disc(s,black,33.66,-9.73,3.75*j,.82,2.2,18)}
for(let xx of [14.3,22.4]){
box(s,brass,xx,-8.46,0,1.3,.5,8,.18)
for(let sign of [-1,1]){box(s,rim,xx,-7.51,3.75*sign,1.15,2.16,.68,.16);box(s,black,xx,-7.32,3.41*sign,1.35,1.3,.35,.1)}}
for(let j of [-1,1])disc(s,rim,18,-9.73,3.75*j,.51,35.8,20)
badge(s,'BAY   '+ 'ABC'[i],19,-8.82,5.025,4,.92)
})
shell(hull,body,0,35,28.27,1.05,pi*.53,pi*.235)
shell(cover,body,0,35,28.27,1.05,pi*1.47,pi*.765)
for(let h of [hull,cover]){
let [a,o]=h===hull?[pi*.53,pi*.235]:[pi*1.47,pi*.765]
for(let x of [0,31.7]){shell(h,steel,x,x+2,28.65,1.63,a,o);shell(h,rim,x+.2,x+.5,28.73,.25,a,o)}
}
plate(hull,34.7,28.2,[],1.5,body);ring(hull,rim,34.75,0,0,27.76,.58);ring(hull,edge,36.25,0,0,27.6,.44);screws(hull,36.28,26.5,28)
for(let [y,z] of pos){disc(hull,steel,36.3,y,z,9,.65);ring(hull,rim,36.75,y,z,8.5,.35);disc(hull,body,36.9,y,z,8.2,.5);box(hull,black,37.85,y,z,1.8,1.42,7,.42);for(let j of [-1,1])screw(hull,38.84,y,z+2.5*j)}
for(let d of [-1,1]){box(cover,steel,16,0,d*28.1,18,5,.75,.23);for(let x of [9,23])box(cover,rim,x,0,d*29,1.1,2.5,2.5,.2);box(cover,black,16,0,d*30.25,15.2,2.32,1.6,.67)}
let nameplate=group(cover,17,8.75,27.06);nameplate.rotation.x=-.312
box(nameplate,brass,0,0,.01,13.6,3.2,.28,.08);badge(nameplate,'PELICAN',0,0,.16,13.1,2.83)
for(let sign of [-1,1]){box(nameplate,steel,sign*5.8,0,-.135,1.7,2,.28)
let grab=group(cover,0,0,sign*28.35)
for(let x of [8,24])box(grab,black,x,0,0,1.5,4,.64,.1)}
for(let h of [deck,hull,cover,cap])batch(h)
for(let mesh of cover.children){
mesh.material=mesh.material.clone()
mesh.material.clipShadows=true;mesh.material.clippingPlanes=[new T.Plane(V(0,-1,0),32)]
}
return {root,cap,cover,hull,deck}}
export function orcon(scene){
let root=group(scene),m=group(root)
box(m,body,-4.75,-1,0,7.6,26,27,.75);box(m,ivory,-.85,-1,0,.62,25,26,.33)
for(let d of [-1,1]){
box(m,black,-.29,0,d*7.04,.78,15.7,1.8,.12);box(m,black,-.29,d*7.04,0,.78,1.82,12.6,.1)
box(m,brass,-.04,d*6.22,0,.32,.38,12,.07)
for(let dd of [-1,1]){screw(m,.16,d*7.03,dd*7.03,.29);screw(m,-.5,d*10.3-1,dd*11,.38)}
box(m,steel,-4.7,-15.8,d*9,6,4.8,2,.21)
disc(m,rim,14,-11.72,d*3,.61,29,24);box(m,steel,20,-14,d*3,3.17,6.4,2.2,.15);box(m,rim,20,-11.6,d*3,4,1.84,2.75,.15)
}
box(m,wood,11,-18,0,47,2,29,.36);box(m,black,11,-19.07,0,46.7,.3,28.6,.1);box(m,body,18,-9.9,0,20,2.53,10,.33)
for(let x of [14.3,22.4]){box(m,steel,x,-8.7,0,1.6,.42,11.85,.2);for(let d of [-1,1]){
box(m,rim,x,-5.97,d*5.59,1.6,5.55,.57,.13);box(m,steel,x,-3.06,d*5.3,1.6,.59,1.2,.14)
}}
badge(m,'O R C O N',-.51,-10,0,9.2,2.3,pi/2);badge(m,'N R L',18,-9.9,5.04,5.6,1.7)
disc(m,brass,.13,-6.5,9.45,.75,1.43,6);disc(m,black,.82,-6.5,9.45,.55,1,16)
pipe(m,black,.29,[-4,3,-13],[-4,3,-15],[-4,-9,-16],[-4,-16,-12],[1,-16,-8],[18,-16,-4],[19,-14,-4])
for(let i=0;i<12;i++)box(m,black,-4.43,-8.66+i*1.4,13.48,4.7,.54,.28,.13)
for(let y of [4,-6])for(let d of [-1,1])screw(m,-8.62,y,d*9,.36,-1)
batch(m)
let lead=new T.CatmullRomCurve3([V(),V(),V(),V(1.27,-6.5,9.45)]),wire=mesh(root,new T.TubeGeometry(lead,24,.055,6),black)
return {root,attach(v){lead.points[0].copy(v);lead.points[1].set(v.x+.5,v.y-.72,v.z+1.5);lead.points[2].set(v.x*.7+1.56,-7.65,6.5);wire.geometry.dispose();wire.geometry=new T.TubeGeometry(lead,24,.055,6)}}}
export function screen(p,map,square=false){
let o=mesh(p,square?new T.PlaneGeometry(12.4,12.4):new T.CircleGeometry(6.65,80),new T.MeshBasicMaterial({map,side:T.DoubleSide}));o.rotation.y=pi/2;o.castShadow=false;return o}

export {mesh,mat,box,disc,ring,pipe,revolved,shell,screw,screws,badge,black,body,rim,edge,brass,steel,red,rubber,ivory}
