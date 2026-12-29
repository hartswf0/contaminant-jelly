import * as T from 'three'
const {sin,cos,exp,PI,abs,max,min}=Math
const v=(...p)=>new T.Vector3(...p),c=h=>new T.Color(h)
export function arbor(parent,seed=2121){
 const pick=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),r=()=>2*pick()-1
 const backIndices=[],roots=[],p=[],rgb=[],idx=[],buttons=[],sites=[]
 let link=-1,vein=0
 const grain=new T.DataTexture(Uint8Array.from({length:128*128},()=>255*pick()),128,128,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipMapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
 const wave={value:20},charge={value:1},hue={value:0},stamp={value:-8}
 let flesh=new T.MeshPhongMaterial({vertexColors:true,specular:0xab684c,shininess:39,side:T.DoubleSide})
 flesh.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{grain:{value:grain},wave,charge,hue,stamp})
   s.vertexShader='attribute vec2 branch; varying vec2 imprint; varying vec3 at;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat=position;imprint=branch;')
   s.fragmentShader='varying vec2 imprint; varying vec3 at;uniform float stamp;uniform sampler2D grain;uniform float wave,charge,hue;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=at.xy+vec2(.81,.38)*at.z;
    float a=texture2D(grain,q*.16).r,b=texture2D(grain,q*1.35).r;
    float fibre=pow(.5+.5*cos(imprint.y*6.283+4.*a),4.);
    diffuseColor.rgb*=.48+.53*a+.32*b+.29*fibre;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.75,1.17,1.22),hue);
    float beat=exp(-pow(abs(length(at)-wave)*2.94,2.));
    float selectBranch=1.-smoothstep(.1,.8,abs(imprint.x-stamp));
    float activeSite=mix(1.,selectBranch,smoothstep(.39,.93,length(at)));
    diffuseColor.rgb=mix(diffuseColor.rgb,charge>0.?vec3(.95,.52,.153):vec3(.17,.033,.058),.91*beat*activeSite);
   `)
 }
 function put(x,col,light){
   sites.push(link,vein);p.push(x.x,x.y,x.z);rgb.push(col.r*light,col.g*light,col.b*light)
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
   let base=0,prior=0,f=dir.clone(),center=o.clone(),normal=v(0,0,1),tangent=v(),a=v()
   for(let j=0;j<=steps;j++){
     let u=j/steps
     if(j){
       f.addScaledVector(v(r(),r(),r()*.62),level===0?.126:.25).lerp(dir,.123).normalize()
       center.addScaledVector(f,len/steps)
     }
     tangent.crossVectors(normal,f).normalize()
     normal.crossVectors(f,tangent).normalize()
     const radius=w*(1-.80*u+.50*exp(-u*10))*(1+.142*r())*(j===steps?.25:1)
     const col=c(kind===0?0xbf734a:0xd58358).lerp(c(0x7d3031),u*.4+level*.19)
     for(let i=0;i<sides;i++){
       const angle=i*PI*2/sides
       vein=i+1.8*u
       a.copy(center).addScaledVector(tangent,cos(angle)*radius).addScaledVector(normal,sin(angle)*radius)
       put(a,col,.87+.145*r())
     }
     vein=0
     // Laterals and spines can intervene between successive rings.
     const current=p.length/3-sides
     if(!j&&!level){
       // The opaque core continues under the transparent membrane.
       // Close and taper it so no exposed tube ends appear at macro scale.
       const end=p.length/3
       put(center.clone().addScaledVector(f,-.26),c(0xa75b3d),.94)
       for(let i=0;i<sides;i++)idx.push(end,current+(i+1)%sides,current+i)
     }
     if(j){
       join(base,sides,current)
       // Neighboring cells are further away. Share the vertex buffers,
       // keeping only every second ring around each of their processes.
       if(j%2===0||j===steps){
         for(let k=0;k<sides;k++){
           const l=(k+1)%sides
           backIndices.push(prior+k,prior+l,current+l,prior+k,current+l,current+k)
         }
         prior=current
       }
     }
     if(!j)prior=current
     base=current
     if(level<2&&j>2&&j%5===0){
       const g=(j%10===0?1:-1)*(kind%2===0?1:-1)
       const h=f.clone().addScaledVector(tangent,g*(.63+pick())).addScaledVector(normal,r()*.79).normalize()
       sprig(center,h,len*(.38+.26*pick()),radius*.51,level+1,kind)
     }
     if(j>1&&pick()<.57){
       const g=pick()*6.28,b=level===0?.03:.013
       const q=tangent.clone().multiplyScalar(cos(g)).addScaledVector(normal,sin(g))
       // A spine grows from its narrow neck into a lobed tip.
       const span=b*(1.76+1.13*sin(j*13.4+g))
       const tip=center.clone().addScaledVector(q,radius+span).addScaledVector(f,b*.5)
       const start=center.clone().addScaledVector(q,radius*.77)
       const side=f.clone().cross(q)
       const base=p.length/3
       for(let k=0;k<5;k++){
         const rad=b*[.69,.36,.87,1,.27][k],t=[0,.55,.79,1,1.25][k]
         for(let h=0;h<5;h++){
           const m=2*PI*h/5
           put(start.clone().lerp(tip,t).addScaledVector(f,rad*cos(m)).addScaledVector(side,rad*sin(m)),c(k<2?0xb5684a:0xdfa36e),.91+.11*cos(m))
         }
         if(k)join(base+(k-1)*5,5)
       }
     }
     if(level===0&&j===5&&![3,5,7].includes(kind))buttons.push({anchor:center.clone().addScaledVector(normal,radius*.63),normal:normal.clone(),tangent:tangent.clone(),f:f.clone()})
   }
 }
 for(let i=0;i<8;i++){
   const a=i*PI/4+.18+r()*.277,d=v(cos(a),sin(a),r()*.43).normalize()
   link=[0,1,2,-1,3,-1,4,-1][i]
   roots.push(d);sprig(d.clone().multiplyScalar(.52),d,3.2+pick()*1.74,.094+pick()*.045,0,i)
 }
 link=-1
 // Fine crossing fibres go behind the clearing around the cell. Nearby
 // axons are held away from the optical axis of the scale transition.
 function cord(points,w,color,knots=30,beads=1){
   const path=new T.CatmullRomCurve3(points)
   const {normals,binormals}=path.computeFrenetFrames(knots,false)
   const first=p.length/3,col=c(color)
   for(let j=0;j<=knots;j++){
     const f=j/knots,mid=path.getPointAt(f)
     const varix=abs(cos(PI*(f*beads+.15)))**18
     const rad=w*(.87+.15*r()+1.18*varix)*(knots===14?min(1,.075+f*6,.075+(1-f)*6):1)
     for(let k=0;k<6;k++){
       const a=k*PI/3
       put(mid.clone().addScaledVector(normals[j],cos(a)*rad).addScaledVector(binormals[j],sin(a)*rad),col,.86+.15*r()+.23*varix)
     }
     if(j)join(first+6*(j-1),6)
   }
 }
 for(let i=0;i<32;i++){
   const a=2*PI*pick(),u=v(cos(a),sin(a),0),d=v(-u.y,u.x,0)
   const near=i<7,dist=near?2.28+pick()*2.7:.35+pick()*5
   const depth=near?1.6+pick()*1.8:-2.1-pick()*5
   const points=[]
   for(let j=0;j<=13;j++){
     const pt=u.clone().multiplyScalar(dist+.41*sin(j*.89+a*7)+.29*r()).addScaledVector(d,j-6.5)
     pt.z=depth+.45*sin(j*.9)+.3*r()
     points.push(pt)
   }
   cord(points,.009+pick()*.018,near?0x95513c:i%2?0x765147:0x457069,70,6+pick()*9)
 }
 for(const [i,b] of buttons.entries()){
   link=i
   const {anchor,normal,tangent,f}=b
   const q=normal.clone().addScaledVector(tangent,i%2?1.15:-1.05).normalize()
   b.axis=q
   b.site=anchor.clone().addScaledVector(q,.163)
   const bulb=anchor.clone().addScaledVector(q,.307)
   const z=q.clone().addScaledVector(f,.92)
   // Axon of a second cell approaches the neck, then turns back into tissue.
   cord([bulb,bulb.clone().addScaledVector(z,.25),bulb.clone().addScaledVector(z,.61).addScaledVector(tangent,.2),anchor.clone().addScaledVector(f,1.6).addScaledVector(q,1.05),anchor.clone().addScaledVector(f,2.7).addScaledVector(q,1.64).add(v(0,0,-2.3)),anchor.clone().addScaledVector(f,5).addScaledVector(q,1.9).add(v(0,0,-4.3))],.032,0x7d4845,44,8)
   bead(bulb,.11,c(0xb45f46),11,8)
   cord([anchor,b.site],.044,0xd78755,6,.5)
 }
 link=-1
 const shell=new T.SphereGeometry(1,60,36),xyz=shell.attributes.position
 for(let j=0;j<xyz.count;j++){
   const n=v().fromBufferAttribute(xyz,j)
   const reach=roots.reduce((s,d)=>s+.27*Math.pow(max(0,d.dot(n)),22),0)
   const rad=.604+reach+.019*sin(11*n.x+3*n.z)*cos(12*n.y)+.009*sin(28*n.x+n.z)*cos(24*n.y-3*n.x)
   xyz.setXYZ(j,n.x*rad,n.y*rad,n.z*rad*.9)
 }
 shell.computeVertexNormals()
 const soma=new T.Mesh(shell,new T.MeshPhongMaterial({color:0xd48253,transparent:true,opacity:.52,depthWrite:false,specular:0xf6ad77,shininess:47}))
 soma.material.onBeforeCompile=s=>{
   s.uniforms.grain={value:grain}
   s.vertexShader='varying vec3 skinAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskinAt=position;')
   s.fragmentShader='varying vec3 skinAt;uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 q=skinAt.xy+skinAt.z*vec2(.65,.23);
     float a=texture2D(grain,q*.29).r,b=texture2D(grain,q*.88).r;
     diffuseColor.rgb*=.66+.4*a+.19*b;
     float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
     diffuseColor.a*=.64+.3*a+.62*rim;
   `)
 }
 parent.add(soma)
 const nuclear=new T.MeshPhongMaterial({color:0x874838,specular:0xae7856,shininess:26})
 nuclear.onBeforeCompile=s=>{
   s.uniforms.grain={value:grain}
   s.vertexShader='varying vec3 interior;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ninterior=position;')
   s.fragmentShader='varying vec3 interior;uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=interior.xy+vec2(.72,.63)*interior.z;
     float m=texture2D(grain,p*.082).r;
     float n=texture2D(grain,p*.264+m*.012).r;
     float fine=texture2D(grain,p*1.28).r;
     float speckle=m*.55+n*.3+fine*.15;
     float ridges=pow(.5+.5*cos(39.*speckle+13.*p.x),6.);
     diffuseColor.rgb*=.28+speckle*1.22+.29*ridges;
     diffuseColor.rgb+=vec3(.14,.063,.016)*smoothstep(.62,.72,speckle);
   `)
 }
 const nucleus=new T.Mesh(new T.SphereGeometry(.364,40,30),nuclear)
 nucleus.position.set(-.046,.018,.086);parent.add(nucleus)
 bead(v(-.108,.072,.403),.104,c(0xf0ba6f),16,12)
 // Nissl-like granules within the translucent margins of the soma.
 // Curled lamellae crowd the nuclear envelope.
 for(let i=0;i<21;i++){
   const points=[],f=2*PI*pick(),h=.45*r()
   for(let j=0;j<6;j++){
     const a=f+j*.162,rad=Math.sqrt(.48*.48-h*h)+r()*.013
     points.push(v(rad*sin(a),h+.031*sin(j*.73+i),rad*.94*cos(a)))
   }
   cord(points,.006+.004*pick(),i%3?0xb65939:0xe6a460,14,2)
   if(i>=8)continue
   for(let m=1;m<=3;m++){
     const q=points.map(a=>a.clone().add(v(-.002*m,.011*m,.003*m)))
     cord(q,.004+m*.00035,0xc47853,14,2)
   }
 }
 for(let i=0;i<255;i++){
   const q=v(r(),r(),r()).normalize().multiplyScalar(.421+.16*pick());q.z*=.91
   bead(q,.005+.017*pick(),c(i%4?0xbb6743:0xf5c98f),6,4)
 }
 // Oval organelles surround the nucleus. Folds follow the long axis.
 for(let j=0;j<29;j++){
   const n=v(r(),r(),r()).normalize(),o=n.clone().multiplyScalar(.48+.068*pick())
   const a=n.clone().cross(v(r(),r(),r())).normalize(),b=a.clone().cross(n)
   const w=.016+pick()*.014,len=.046+pick()*.068
   const first=p.length/3
   for(let k=0;k<=12;k++){
     const t=k*PI/12,span=cos(t),rad=w*sin(t)*(1+.12*cos(t*8))
     const center=o.clone().addScaledVector(a,len*span).addScaledVector(n,.012*span*span)
     for(let m=0;m<7;m++){
       const u=m*PI*2/7
       put(center.clone().addScaledVector(n,rad*cos(u)).addScaledVector(b,rad*sin(u)),c(j%3?0xb23d29:0xe89650),.83+.24*cos(t*8))
     }
     if(k)join(first+(k-1)*7,7)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('branch',new T.Float32BufferAttribute(sites,2))
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals()
 const main=new T.Mesh(g,flesh);parent.add(main)
 const buds=buttons.map(q=>{
   const b=new T.Mesh(new T.SphereGeometry(.132,16,13),new T.MeshPhongMaterial({color:0xbf6545,shininess:33}))
   b.position.copy(q.site);b.quaternion.setFromUnitVectors(v(0,1,0),q.axis);parent.add(b);return b
 })
 const secondary=new T.MeshPhongMaterial({color:0x844e44,specular:0x544f47,shininess:12})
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
   const period=human?5.94:7.52
   const span=max(.01,events.at(-1).at-events[0].at)
   const moment=events[0].at+(time-.6)*span/period
   const e=events.findLast(a=>a.at<=moment)
   const elapsed=e?(moment-e.at)*period/span:30
   const slot=e?events.lastIndexOf(e)%buds.length:0
   stamp.value=slot
   wave.value=buttons[slot].site.length()-2.16*elapsed
   charge.value=e?.r||0;hue.value=human?.79:0
   const arrive=exp(-((wave.value-.42)**2)*5.9)
   const touched=charge.value>0?0xffba53:0x522932
   soma.material.color.setHex(human?0xa5967b:0xe68e54).lerp(c(touched),arrive*.83)
   nucleus.material.color.setHex(human?0x7d5543:0x844733).lerp(c(touched),arrive*.84)
   buds.forEach((b,i)=>{
     // Later edits can add a sixth contact and reuse an earlier site.
     let event=events[i%events.length]
     for(let j=i+buds.length;j<events.length&&events[j].at<=moment;j+=buds.length)event=events[j]
     const delta=moment-event.at
     const val=T.MathUtils.smoothstep(delta,0,.75)
     const pulse=exp(-delta*delta*5.9)
     const impact=min(1,.41+3.1*abs(event.delta||0))
     const w=.62+val*impact*(event.r>0?.57:-.36)+.29*pulse
     b.scale.set(w,.36+.06*pulse,.88*w)
     b.material.color.setHex(0xad653f).lerp(c(event.r>0?0xffcd76:0x4b2436),val)
   })
 }
}
