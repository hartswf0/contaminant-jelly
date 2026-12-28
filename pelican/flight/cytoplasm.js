import * as T from 'three'
import {group,mesh,mat,paint,V,tau} from './model.js'
import {tissue} from './histology.js'
const {sin,cos,pow}=Math
export function cell(parent,human){
 let seed=human?816:227
 const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pulse=tissue(parent,seed,human)
 const cortex=group(parent,0,0,.74)
 const noise=paint(512,512,(g,w,h)=>{
   g.fillStyle='#c0a782';g.fillRect(0,0,w,h)
   for(let i=0;i<6600;i++){
     let x=next()*w,y=next()*h
     g.fillStyle=['#5c342c47','#fff5c75a','#76392724'][i%3]
     g.beginPath();g.ellipse(x,y,next()*5,next()*3,0,0,tau);g.fill()
   }
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(3,5)
 const shell=mat(human?0x9bb8a9:0xf5b479,.12,.18,{map:noise,transparent:true,opacity:.83,depthWrite:false})
 shell.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      float side=1.-abs(dot(normalize(vViewPosition),normal));
      float chroma=texture2D(map,vMapUv*1.68).r;
      outgoingLight=outgoingLight*(.63+.56*chroma)+vec3(.142,.075,.03)*pow(side,1.34);
      diffuseColor.a*=.48+.43*side+.24*chroma;
      #include <opaque_fragment>
    `)
 }
 const nucleus=mesh(cortex,new T.SphereGeometry(.556,56,34),shell)
 nucleus.scale.z=.83
 const center=mesh(cortex,new T.SphereGeometry(.338,40,30),mat(0x81452a,.03,.68,{map:noise}),-.015,.036,.07)
 for(const piece of [nucleus,center]){
   const g=piece.geometry,p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const v=V().fromBufferAttribute(p,i),{x,y,z}=v
     const scale=1+.048*sin(14*x+y)*sin(13*y+z)+.022*sin(29*y+9*x)*cos(18*z)+.011*sin(42*x+7*z)
     p.setXYZ(i,x*scale,y*scale,z*scale)
   }
   g.computeVertexNormals()
 }
 const grainMat=mat(0xffde97,.1,.46,{vertexColors:true,side:T.DoubleSide,map:noise})
 const p=[],uv=[],colors=[],tri=[],n=76,m=116
 const wall=(f,a)=>{
   const h=f*f*(3-2*f)
   const d=.66+.50*h-.29*f**4+(.048+.093*h)*(sin(4*a+6*f)+.52*cos(9*a-21*f)+.33*sin(22*a+18*f)+.28*sin(41*f+4*sin(4*a)))
   return V(d*cos(a)+.14*sin(f*7)-(human?0:1.14*T.MathUtils.smoothstep(f,.25,.71)),d*sin(a)+.136*sin(f*9)+(human?0:.55*T.MathUtils.smoothstep(f,.21,.74)),-.006-8.15*f)
 }
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   let f=i/m,a=tau*j/n,k=p.length/3
   p.push(...wall(f,a).toArray());uv.push(j/n,f)
   let c=.56+.16*sin(a*9-f*21)+.11*cos(29*a+10*f)+.23*next()
   colors.push(c,c*(.74+.38*f),c*(.78+.76*f))
   if(i&&j)tri.push(k,k-1,k-n-2,k,k-n-2,k-n-1)
 }
 let geo=new T.BufferGeometry()
 for(const [name,data,d] of [['position',p,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,d))
 geo.setIndex(tri);geo.computeVertexNormals()
 mesh(parent,geo,grainMat)
 const organelles=new T.InstancedMesh(new T.SphereGeometry(1,7,5),mat(0xffffff,.19,.29),940)
 const node=new T.Object3D(),pigment=new T.Color()
 for(let i=0;i<940;i++){
   const f=next(),a=next()*tau,rad=.012+next()**4*.057
   const q=wall(f,a)
   node.position.copy(q);node.position.x*=.944;node.position.y*=.944
   node.scale.set(rad,.72*rad,rad*(i%5===0?3.91:1.42));node.rotation.set(.38*sin(3*a),.64*cos(a),a)
   node.updateMatrix();organelles.setMatrixAt(i,node.matrix)
   organelles.setColorAt(i,pigment.setHex([0x893e23,0xc68e52,0xa98b68,0xf1c98b,0x803027][i%5]))
 }
 parent.add(organelles)
 const light=new T.PointLight(0xffbe82,1,4,1.55);parent.add(light)
 return (t,dist,v)=>{
   pulse(t,v)
   let x=T.MathUtils.smoothstep(dist,1.43,3.92)
   cortex.visible=x>0;center.visible=x>0
   shell.opacity=.98*x
   cortex.scale.setScalar(.995+.009*sin(2.4*t))
   center.position.x=-.026-.28*(1-x);center.position.y=.035+.2*(1-x);center.scale.set(x,x*.87,x*.73)
   light.position.set(.09-(human?0:T.MathUtils.smoothstep(-dist,2,5)),-.12,Math.max(-7.6,Math.min(.58,dist-.6)))
   light.intensity=.67+.085*sin(t*2)+.14*v
 }
}
