// Two separate passes. The second crosses the wake after the birds clear it.
// Shapes are stage miniatures and have no role in choosing what gets hit.
import * as T from 'three'
import {mesh,group,disc,batch,box} from './model.js'
const {PI,sin,cos,abs}=Math
function twin(){
 const m=c=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide})
 const o=new T.Group(),blue=m(0x273b46),gray=m(0x64747a),sand=m(0xad8553),black=m(0x12212a)
 const oval=(mat,x,y,z,a,b,c)=>mesh(o,new T.SphereGeometry(1,22,11),mat,x,y,z).scale.set(a,b,c)
 oval(blue,.63,0,0,5.42,.89,.91)
 oval(gray,.96,-.225,0,4.92,.729,.88)
 oval(black,2.82,.63,0,1.33,.67,.74)
 for(let j=0;j<3;j++)disc(o,blue,2.26+j*.54,.71,0,.59,.079,12).scale.z=1.18
 disc(o,blue,-3.59,.18,0,.61,6.06,16,.23).rotation.z=-1.603
 oval(black,5.59,0,0,.61,.49,.57)
 const canopy=(coords,m)=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(coords.flat(2),3))
   const ix=[]
   for(let i=0;i<coords.length-1;i++)for(let j=0;j<4;j++){
     const u=i*4+j,v=i*4+(j+1)%4
     ix.push(u,v,u+4,u+4,v,v+4)
   }
   g.setIndex(ix);g.computeVertexNormals()
   g.setAttribute("uv",new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
   mesh(o,g,m)
 }
 for(let k of [-1,1]){
   canopy([[.2,-.08,2.66,-1.63],[4.04,.08,2.31,-1.97],[9.57,.48,.71,-1.18],[10.46,.63,.29,-.88],[10.69,.71,-.145,-.43]].map(([z,y,a,b])=>[[a,y,z*k],[a*.67,y+.047*(a-b),z*k],[b,y,z*k],[a*.67,y-.046*(a-b),z*k]]),blue)
   oval(blue,-5.86,.37,k*1.46,1.07,.088,2.43)
   oval(blue,-6.08,.98,k*2.39,.86,1.49,.119)
   box(o,sand,-6.08,1.68,k*2.39,1.27,.177,.212)
   oval(gray,1.72,-.06,k*3,2.41,.653,.707)
   disc(o,blue,3.18,.061,k*3,.69,1.33)
   disc(o,sand,3.79,.061,k*3,.697,.12)
   disc(o,black,3.88,.061,k*3,.62,.07)
   oval(blue,4.096,.061,k*3,.67,.272,.272)
   const spin=new T.MeshBasicMaterial({color:0x34474a,transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide})
   mesh(o,new T.CircleGeometry(1.684,32),spin,4.01,.061,k*3).rotation.y=PI/2
 }
 batch(o);return o
}
export function patrol(root){
 const plane=twin(),wingman=plane.clone()
 root.add(plane,wingman)
 return (t,active)=>{
   const a=t-5.47,b=t-13.73
   plane.visible=active&&abs(a)<7.2
   plane.position.set(-122-a*15.85,22+1.13*a+.34*a*a,-9.3+22.4*a)
   plane.rotation.set(-.42+.27*sin(.94*a),-2.164,.075+.012*a,'YXZ')
   wingman.visible=active&&abs(b)<9
   wingman.position.set(-77-b*13.8,24-1.4*b+.41*b*b,-10-20*b)
   wingman.rotation.set(.65-.17*cos(.89*b),2.188,-.05+.021*b,'YXZ')
 }
}
