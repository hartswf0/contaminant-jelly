import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=(...x)=>new T.Vector3(...x)
const {sin,cos,PI}=Math
// Rostral end points left. The large optic lobe sits below the cerebral
// hemisphere, in front of the transverse folds of the cerebellum.
export function birdBrain(){
 const o=new T.Group(),pieces=[]
 let seed=771
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function add(g,color){
   const a=g.attributes.position,c=new T.Color(color),rgb=[]
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
     const k=(.79+.17*rand()+.063*cos(21*x+8*z)*sin(y*24))*(1+.18*y)
     rgb.push(c.r*k,c.g*k,c.b*k)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   pieces.push(g.index?g.toNonIndexed():g)
 }
 function soft(x,y,z,w,h,d,tilt,col,folds=0){
   const g=new T.SphereGeometry(1,folds?112:48,folds?94:34),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     let a=p.getX(i),b=p.getY(i),q=p.getZ(i)
     const r=1+.016*sin(a*8+b*4)*cos(q*8)+.008*cos(b*12+a*7+q*13)
     const rib=folds?1-.092*Math.pow(.5+.5*cos(23*Math.atan2(b,a)+q*q*2),4):1
     p.setXYZ(i,a*r*rib,b*r*rib,q*r)
   }
   g.scale(w,h,d);g.rotateZ(tilt);g.translate(x,y,z);g.computeVertexNormals();add(g,col)
 }
 function cord(points,w,color){
   const line=new T.CatmullRomCurve3(points.map(a=>V(...a)))
   add(new T.TubeGeometry(line,22,w,7,false),color)
 }
 cord([[.48,-.24,0],[.91,-.42,0],[1.2,-.81,0],[1.48,-1.36,0]],.159,0xc5795c)
 soft(.76,-.35,0,.56,.303,.342,-.55,0xcb7e60)
 soft(.81,.257,0,.61,.508,.58,-.5,0xd68967,1)
 for(const sign of [-1,1]){
   soft(-.394,.251,.359*sign,1.012,.737,.58,.36,0xe4a884)
   soft(-1.3,-.03,.115*sign,.225,.128,.146,.15,0xeab78d)
   soft(.87,-.048,.434*sign,.25,.215,.18,.18,0xd98c65,1)
   soft(.22,-.263,.455*sign,.476,.425,.394,.07,0xec9b72)
   cord([[-1.31,-.776,.72*sign],[-1.07,-.634,.53*sign],[-.724,-.485,.21*sign],[-.47,-.419,0],[-.13,-.318,-.14*sign]],.083,0xf0cc9c)
   // Small pial vessels follow the hemispheric surface.
   const surf=(u,v)=>{
     const a=cos(u)*cos(v),b=sin(v),z=sin(u)*cos(v)
     const r=1.006+.016*sin(a*8+b*4)*cos(z*8)+.008*cos(b*12+a*7+z*13)
     return [-.394+r*(.947*a-.26*b),.251+r*(.357*a+.69*b),sign*(.359+.58*z*r)]
   }
   for(let j=0;j<4;j++){
     const start=.31+j*.81
     const vein=(v,d=0)=>surf(start+.135*sin(v*2+j*4)+.071*cos(v*5+j)+.025*sin(13*v+j)+d,v)
     cord(Array.from({length:21},(_,k)=>vein(-.85+k*.09)),.008,0xb0584e)
     for(let h=0;h<5;h++){
       const v=-.69+.32*h
       cord(Array.from({length:10},(_,k)=>vein(v+k*.047,(h%2?1:-1)*(.041*k+.018*sin(k)))),.0041,0xad5447)
     }
   }
 }
 soft(-.39,-.49,0,.182,.134,.124,0,0xc67756)
 const all=mergeGeometries(pieces)
 o.add(new T.Mesh(all,new T.MeshPhongMaterial({vertexColors:true,specular:0xa77e66,shininess:33})))
 return o
}
