import * as T from 'three'

// Unlabelled anatomical study viewed from the side. The superficial sulci
// are drawn on equal-area discs and pressed into a single continuous pial mesh.
export function humanBrain(){
 const root=new T.Group(),{sin,cos,PI,abs,sqrt,pow,exp,min,max}=Math
 const C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,y,z)
 const atlas=new Float32Array(448*448)
 const weight=Float32Array.from({length:901},(_,i)=>.45*exp(-i*.0026)+.55*exp(-i*.013))
 function incise(depth,w,...pts){
   const a=[]
   for(let k=0;k<pts.length;k+=2)a.push(V(pts[k],pts[k+1],0))
   const line=new T.CatmullRomCurve3(a)
   const n=Math.ceil(line.getLength()*1.15)
   for(let k=0;k<=n;k++){
     const p=line.getPoint(k/n),x=224+2*p.x,y=224+2*p.y
     const r=w*(1+.105*sin(k*.16+p.y*.16))*(.61+.39*min(1,k/14,(n-k)/14))
     for(let i=max(0,Math.floor(y-3*r));i<min(448,y+3*r);i++){
       for(let j=max(0,Math.floor(x-3*r));j<min(448,x+3*r);j++){
         const d=((j-x)**2+(i-y)**2)/(r*r)
         if(d>9)continue
         const h=depth*weight[(d*100)|0]
         const q=448*i+j
         if(atlas[q]<h)atlas[q]=h
       }
     }
   }
 }
 // Lateral fissure and the sheets of the temporal lobe.
 incise(1.52,10,-60,-79,-53,-64,-44,-51,-40,-39,-34,-24,-22,-22,-8,-17,8,-11,16,-5,24,-5,35,5,39,16)
 incise(1.05,8,-38,-46,-28,-42,-22,-37,-11,-36,0,-31,7,-23,22,-22,35,-10,44,-8,51,6,57,10)
 incise(.93,8,-31,-62,-17,-53,-7,-54,1,-47,19,-39,25,-30,37,-31,45,-20,56,-16,61,-1)
 incise(.92,8,-33,-94,-28,-80,-14,-75,-11,-68,2,-67,17,-53,35,-49,45,-35,54,-36)
 incise(.82,7,1,-96,6,-82,24,-75,26,-65,35,-62,45,-56,53,-43,62,-41)
 incise(.91,8,27,-96,38,-84,52,-75,55,-62,67,-57,78,-39,90,-41)
 incise(.79,6,-8,-33,-4,-24)
 incise(.88,7,2,-50,-3,-58)
 // Central and precentral sulci.
 incise(1.24,10,14,102,12,83,8,70,14,60,8,45,8,37,0,31,0,20,-7,11,-5,-6)
 incise(1.02,9,-5,100,-3,78,-5,67,-1,57,-6,49,-9,35,-16,25,-19,13,-16,4,-19,-9)
 incise(.95,8,30,100,32,81,24,74,30,57,21,43,22,32,16,28,13,17,5,10,6,1)
 // Frontal pole, orbital surface and inferior frontal folds.
 incise(1,9,-92,39,-76,48,-62,45,-53,54,-43,51,-35,61,-23,57,-13,57,-4,51)
 incise(.9,9,-71,67,-62,71,-47,65,-37,76,-25,74,-19,81,-15,100)
 incise(.85,7,-48,66,-51,80)
 incise(.91,8,-97,6,-83,5,-77,18,-62,23,-56,33,-46,30,-36,40,-28,36,-17,44)
 incise(.68,7,-78,17,-88,27,-83,35)
 incise(.67,6,-62,24,-68,34)
 incise(.96,8,-82,-7,-69,-4,-64,5,-53,9,-45,19,-32,17,-22,23)
 incise(.95,9,-93,-33,-78,-19,-60,-22,-52,-7,-44,-10,-38,2,-32,5,-32,18)
 incise(.82,7,-52,-7,-49,3)
 incise(.98,9,-78,-62,-68,-47,-59,-49,-47,-35,-41,-37)
 incise(.79,7,-66,-19,-61,-34,-55,-36)
 incise(.89,8,-30,-23,-30,-12,-24,-5)
 incise(.67,6,-48,-11,-44,-20)
 // Parietal and occipital folds.
 incise(.96,9,17,31,31,30,41,45,50,44,59,36,65,23,77,18,89,25,101,23)
 incise(.89,8,29,59,42,58,46,69,57,71,55,89)
 incise(.89,8,60,36,70,45,65,59,76,69)
 incise(.76,7,68,45,80,42,85,51)
 incise(.76,6,26,18,33,23,46,21,48,12)
 incise(.86,8,49,24,57,20,63,7,74,5,80,-1,92,6,102,4)
 incise(.88,8,54,-18,65,-13,74,-19,84,-15,99,-22)
 incise(.79,7,44,-36,55,-29,67,-35,78,-27)
 incise(.78,6,26,-65,17,-71)
 incise(.83,6,8,-96,2,-87,-14,-90)
 function depth(u,v){
   const i=224+2*u,j=224+2*v,k=Math.floor(i)+Math.floor(j)*448
   const x=i%1,y=j%1
   return (atlas[k]*(1-x)+atlas[k+1]*x)*(1-y)+(atlas[k+448]*(1-x)+atlas[k+449]*x)*y
 }
 const flesh=new T.MeshPhongMaterial({vertexColors:true,specular:0x745c4e,shininess:24})
 flesh.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 organ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\norgan=position;')
   s.fragmentShader='varying vec3 organ;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=organ*168.;
     vec3 t=p*.35+sin(p.zxy*.52)+.26*sin(p.yzx*2.36);
     float h=dot(sin(t),cos(t.zxy*.85));
     float r=sin(p.x*4.)*cos(p.y*3.1+p.z*2.3);
     diffuseColor.rgb*=1.+.032*h+.048*r;
     diffuseColor.gb*=1.-.115*smoothstep(1.67,2.15,h);
   `)
 }
 function skin(n,m,f){
   const g=new T.SphereGeometry(1,n,m)
   const p=g.attributes.position,cols=new Float32Array(p.count*3)
   for(let j=0;j<p.count;j++){
     const [x,y,z,c]=f(p.getX(j),p.getY(j),p.getZ(j))
     p.setXYZ(j,x,y,z)
     c.toArray(cols,3*j)
   }
   if(m===150){
    let a=p.array,b=new Float32Array(a.length)
    const row=3*(n+1)
    for(let loop=0;loop<4;loop++){
      b.set(a)
      for(let j=1;j<m;j++)for(let i=0;i<=n;i++){
        const ix=j*row+i*3
        for(let k=ix;k<ix+3;k++){
          b[k]=.34*a[k]+.165*(a[k-row]+a[k+row]+a[k+(i===0?(n-1)*3:-3)]+a[k+(i===n?3-3*n:3)])
        }
      }
      const tmp=a;a=b;b=tmp
    }
   }
   g.setAttribute('color',new T.BufferAttribute(cols,3));g.computeVertexNormals()
   const b=new T.Mesh(g,flesh);root.add(b);return b
 }
 const base=C(0xffc7a3),shadow=C(0x7a2822)
 const cortex=skin(296,150,(x,y,z)=>{
   const d=100/sqrt(1+abs(z)),a=x*d,b=y*d
   const u=a+1.57*sin(b*.29+a*.072)+1.07*cos(.49*a-.22*b)+.51*sin(.72*b-.16*a)
   const v=b+1.6*sin(a*.219+b*.11)+1.16*cos(.35*b-.39*a)+.46*cos(.53*b+.7*a)
   const cut=max(depth(u,v)*(.65+.35*min(1,abs(z)*4)),1.12*exp(-(z*z)*293))
   const puff=.014*sin(28*x+11*y)+.008*cos(28*y-7*z)+.018*cos(16*x-8*y)
   const s=1-.094*cut+puff*.66
   const frontal=exp(-((x+.66)**2)*12)
   const X=x*1.495*s-.087*y
   const Y=.155-.185*x*x-.13*x+.091*frontal+(y>0?.916:.935-.32*frontal-.21*max(x,0))*y*s
   const Z=z*(.967+.085*sin(y*3)+.04*sin(9*x+1))*s
   const col=base.clone().lerp(shadow,min(.96,cut*.86)).multiplyScalar((.95+.055*sin(v*.22+.5*u))*(.81+.19*min(1,y+1)))
   return [X,Y,Z,col]
 })
 // Fine transverse folia, darker beneath the occipital lobe.
 const pale=C(0xffc99a)
 skin(74,142,(x,y,z)=>{
   const q=59*Math.asin(min(1,max(-1,y)))+3*x+2*cos(6*x+1.5*z)+.41*sin(18*z+9*x)
   const d=pow(.5+.5*cos(q),2.2)
   const s=1-.03*d
   const col=pale.clone().lerp(shadow,.22+.5*d+.12*y)
   return [.712+.545*x*s,-.665+.397*y*s+.125*x+.067*abs(z)+.009*cos(x*14+z*5)+.006*sin(z*21+x*5),.746*z*s,col]
 })
 skin(40,38,(x,y,z)=>{
   const t=Math.asin(y)/PI+.5
   const pons=.13*exp(-((t-.47)**2)*48)
   const w=(.15+.11*t+pons)*min(1,sqrt(1-y*y)*4)
   return [.32-.239*t+x*w/max(.001,sqrt(1-y*y))-.056*sin(t*PI),-1.37+1.071*t,.99*z*w/max(.001,sqrt(1-y*y)),pale.clone().multiplyScalar(.68+.19*sin(PI*t))]
 })
 // Branching pial vessels hug the already smoothed hemisphere.
 const p=cortex.geometry.attributes.position
 const blood=new T.MeshPhongMaterial({color:0x993d32,shininess:21,specular:0xa47153})
 function arterial(r,...pts){
   const a=[]
   for(let k=0;k<pts.length;k+=2)a.push(V(pts[k]*.01,pts[k+1]*.01,0))
   const line=new T.CatmullRomCurve3(a),n=Math.ceil(line.getLength()*92)
   const v=[],t=[]
   function vertex(i,j){return V().fromBufferAttribute(p,297*j+i)}
   function onSurface(k){
     const {x,y}=line.getPoint(k/n)
     const z=1-x*x-y*y,h=sqrt(1+z)
     const u=Math.atan2(z,-x*h)*148/PI,w=Math.acos(y*h)*150/PI
     const i=Math.floor(u),j=Math.floor(w)
     return vertex(i,j).lerp(vertex(i+1,j),u-i).lerp(vertex(i,j+1).lerp(vertex(i+1,j+1),u-i),w-j)
   }
   const track=Array.from({length:n+1},(_,i)=>onSurface(i))
   const normal=V(0,0,1)
   for(let i=0;i<=n;i++){
     const dir=track[min(i+1,n)].clone().sub(track[max(0,i-1)]).normalize()
     const side=dir.clone().cross(normal).normalize()
     normal.crossVectors(side,dir).normalize()
     const s=r*(1-.79*i/n)*min(1,i*.43+.05)
     for(let j=0;j<6;j++){
       const m=track[i].clone().addScaledVector(side,s*cos(j*PI/3)).addScaledVector(normal,s*sin(j*PI/3))
       v.push(m.x,m.y,m.z)
       if(i){const b=i*6+j,c=i*6+(j+1)%6;t.push(b-6,b,c,b-6,c,c-6)}
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setIndex(t);g.computeVertexNormals()
   root.add(new T.Mesh(g,blood))
 }
 arterial(.014,-50,-65,-45,-52,-40,-40,-35,-24,-25,-24,-18,-19,-8,-17,7,-11,15,-6,25,-6,35,6,39,16)
 arterial(.012,-23,-23,-21,-19,-17,-13,-19,-8,-16,4,-20,11,-15,26,-9,34,-6,49,0,55,-5,68,-3,80)
 arterial(.007,-15,26,-26,20,-32,16,-45,19,-52,11,-63,8,-64,5,-70,-4)
 arterial(.005,-9,34,-13,42,-16,46,-28,37,-35,39,-46,32)
 arterial(.01,15,-6,10,1,10,13,16,24,21,30,25,42,32,54,24,72)
 arterial(.006,21,30,30,30,41,45,50,43,56,35,65,24)
 arterial(.006,-8,-17,-12,-22,-9,-35,-27,-42,-29,-46,-39,-48)
 arterial(.008,34,5,38,-5,46,-8,53,-18,62,-12,78,-19)
 arterial(.006,46,-8,40,-18,35,-31,25,-30,18,-39)
 root.updateMatrixWorld(true)
 return root
}
