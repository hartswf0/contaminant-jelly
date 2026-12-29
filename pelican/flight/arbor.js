import * as T from 'three'
const {sin,cos,exp,PI,abs,max,min}=Math
const v=(...p)=>new T.Vector3(...p),c=h=>new T.Color(h)
export function arbor(parent,seed=2121){
 const pick=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),r=()=>2*pick()-1
 const backIndices=[],roots=[],p=[],rgb=[],idx=[],buttons=[]
 const grain=new T.DataTexture(Uint8Array.from({length:128*128},()=>255*pick()),128,128,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipMapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
 const wave={value:20},charge={value:1},hue={value:0}
 let flesh=new T.MeshPhongMaterial({vertexColors:true,specular:0xd3a37d,shininess:29,side:T.DoubleSide})
 flesh.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{grain:{value:grain},wave,charge,hue})
   s.vertexShader='varying vec3 at;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat=position;')
   s.fragmentShader='varying vec3 at;uniform sampler2D grain;uniform float wave,charge,hue;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=at.xy+vec2(.81,.38)*at.z;
    float a=texture2D(grain,q*.16).r,b=texture2D(grain,q*1.35).r;
    diffuseColor.rgb*=.51+.53*a+.39*b;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.56,1.38,1.75),hue);
    float beat=exp(-pow(abs(length(at)-wave)*2.94,2.));
    diffuseColor.rgb=mix(diffuseColor.rgb,charge>0.?vec3(1.,.61,.16):vec3(.17,.04,.06),.78*beat);
   `)
 }
 function put(x,col,light){
   p.push(x.x,x.y,x.z);rgb.push(col.r*light,col.g*light,col.b*light)
 }
 function join(j,n,next=j+n){
   for(let k=0;k<n;k++){const a=j+k,b=j+(k+1)%n;idx.push(a,b,b-j+next,a,b-j+next,a-j+next)}
 }
 function bead(o,rad,col,n=5,k=3){
   for(let j=0;j<=k;j++){
     const f=j*PI/k
     for(let i=0;i<n;i++){
       const a=i*2*PI/n
       put(o.clone().addScaledVector(v(cos(a)*sin(f),sin(a)*sin(f),cos(f)),rad),col,.84+.13*cos(f))
     }
     if(j)join(p.length/3-2*n,n)
   }
 }
 function sprig(o,dir,len,w,level,kind){
   const steps=level===0?21:10,sides=level===0?11:6
   let base=0,f=dir.clone(),center=o.clone(),normal=v(0,0,1),tangent=v(),a=v()
   for(let j=0;j<=steps;j++){
     let u=j/steps
     if(j){
       f.addScaledVector(v(r(),r(),r()*.62),level===0?.126:.25).lerp(dir,.123).normalize()
       center.addScaledVector(f,len/steps)
     }
     tangent.crossVectors(normal,f).normalize()
     normal.crossVectors(f,tangent).normalize()
     const radius=w*(.93-.78*u+.75*exp(-u*13))*(1+.105*r())
     const col=c(kind===0?0xb97549:0xcd845a).lerp(c(0x844238),u*.4+level*.19)
     for(let i=0;i<sides;i++){
       const angle=i*PI*2/sides
       a.copy(center).addScaledVector(tangent,cos(angle)*radius).addScaledVector(normal,sin(angle)*radius)
       put(a,col,.88+.19*r())
     }
     // Laterals and spines can intervene between successive rings.
     const current=p.length/3-sides
     if(j){
       const offset=idx.length
       join(base,sides,current)
       for(let k=offset;k<idx.length;k++)backIndices.push(idx[k])
     }
     base=current
     if(level<2&&j>2&&j%5===0){
       const g=(j%10===0?1:-1)*(kind%2===0?1:-1)
       const h=f.clone().addScaledVector(tangent,g*(.63+pick())).addScaledVector(normal,r()*.79).normalize()
       sprig(center,h,len*(.38+.26*pick()),radius*.51,level+1,kind)
     }
     if(j>1&&pick()<.57){
       const g=pick()*6.28,b=level===0?.03:.013
       const q=tangent.clone().multiplyScalar(cos(g)).addScaledVector(normal,sin(g))
       bead(center.clone().addScaledVector(q,radius),b*.93,c(0xc38050))
       bead(center.clone().addScaledVector(q,radius+b*1.36),b*1.17,c(0xdfae73))
     }
     if(level===0&&j===5&&![3,5,7].includes(kind))buttons.push(center.clone().addScaledVector(normal,radius))
   }
 }
 for(let i=0;i<8;i++){
   const a=i*PI/4+.18+r()*.277,d=v(cos(a),sin(a),r()*.43).normalize()
   roots.push(d);sprig(d.clone().multiplyScalar(.52),d,3.2+pick()*1.74,.094+pick()*.045,0,i)
 }
 const shell=new T.SphereGeometry(1,60,36),xyz=shell.attributes.position
 for(let j=0;j<xyz.count;j++){
   const n=v().fromBufferAttribute(xyz,j)
   const reach=roots.reduce((s,d)=>s+.27*Math.pow(max(0,d.dot(n)),22),0)
   const rad=.588+reach+.021*sin(11*n.x+3*n.z)*cos(12*n.y)
   xyz.setXYZ(j,n.x*rad,n.y*rad,n.z*rad*.9)
 }
 shell.computeVertexNormals()
 const soma=new T.Mesh(shell,new T.MeshPhongMaterial({color:0xd48253,transparent:true,opacity:.66,depthWrite:false,specular:0xd6a783,shininess:23}))
 parent.add(soma)
 const nucleus=new T.Mesh(new T.SphereGeometry(.364,40,30),new T.MeshPhongMaterial({color:0x874838,specular:0xdb9c65,shininess:16}))
 nucleus.position.set(-.046,.018,.086);parent.add(nucleus)
 bead(v(-.108,.072,.403),.104,c(0xf0ba6f),16,12)
 // Nissl-like granules within the translucent margins of the soma.
 for(let i=0;i<480;i++){
   const q=v(r(),r(),r()).normalize().multiplyScalar(.421+.16*pick());q.z*=.91
   bead(q,.008+.022*pick(),c(i%4?0xb9673d:0xf5c98f))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals()
 const main=new T.Mesh(g,flesh);parent.add(main)
 const buds=buttons.map(q=>{
   const b=new T.Mesh(new T.SphereGeometry(.132,16,13),new T.MeshPhongMaterial({color:0xbf6545,shininess:33}))
   b.position.copy(q);parent.add(b);return b
 })
 const secondary=new T.MeshPhongMaterial({color:0x755448,specular:0x544f47,shininess:12})
 const sparse=new T.BufferGeometry()
 sparse.setAttribute('position',g.attributes.position);sparse.setAttribute('normal',g.attributes.normal)
 sparse.setIndex(backIndices)
 for(let i=0;i<3;i++){
   const a=i*2*PI/3+.85,o=new T.Group()
   o.position.set(2.68*cos(a),2.24*sin(a),-1.42-pick()*3.4)
   o.rotation.set(r(),r(),pick()*6)
   o.scale.setScalar(.62+.24*r())
   o.add(new T.Mesh(sparse,secondary),new T.Mesh(new T.IcosahedronGeometry(.66,3),secondary))
   parent.add(o)
 }
 return (time,human,trace)=>{
   const events=trace[human?1:0]
   const moment=human?events[0].at+(time-.6)*(events.at(-1).at-events[0].at)/5.94:0
   const e=events.findLast(a=>a.at<=moment)
   const elapsed=human?(e?moment-e.at:30):time-1.66
   wave.value=human?1.98-1.48*elapsed:3.44-.91*elapsed
   charge.value=human?(e?.r||0):1;hue.value=human?.79:0
   const arrive=exp(-((wave.value-.42)**2)*5.9)
   const touched=charge.value>0?0xffba53:0x522932
   soma.material.color.setHex(human?0xa5967b:0xe68e54).lerp(c(touched),arrive*.83)
   nucleus.material.color.setHex(human?0x7d5543:0x844733).lerp(c(touched),arrive*.84)
   buds.forEach((b,i)=>{
     const event=events[i%events.length],delta=moment-event.at
     const val=human?T.MathUtils.smoothstep(delta,0,.75):0
     const pulse=human?exp(-delta*delta*3.9):0
     b.scale.setScalar(.75+val*(event.r>0?.58:-.45)+.46*pulse)
     b.material.color.setHex(0xad653f).lerp(c(event.r>0?0xffcd76:0x4b2436),val)
   })
 }
}
