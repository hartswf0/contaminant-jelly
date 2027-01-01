import * as T from 'three'

// An illustrative longitudinal section. The presynaptic cut face is open to
// the witness. The spine below is whole, except for the channel lumen.
export function junction(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.003,46)
 const {sin,cos,PI,abs,pow}=Math, tau=PI*2
 const {smoothstep:S,lerp:L}=T.MathUtils
 let seed=36671
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c)
 const fog=0x486866
 scene.fog=new T.FogExp2(fog,.072);scene.background=C(fog)
 function add(l,x=0,y=0,z=0){scene.add(l);l.position.set(x,y,z);return l}
 add(new T.HemisphereLight(0xffede2,0x6c4342,1.42))
 add(new T.DirectionalLight(0xffddac,1.98),-3,6,5)
 add(new T.DirectionalLight(0x8cceeb,1.63),3,-2,-4)
 const light=add(new T.PointLight(0xffcf90,.69,4,1.6),-.35,.19,.62)
 const veil=new T.DataTexture(Uint8Array.from({length:128*128},()=>255*R()),128,128,T.RedFormat)
 veil.wrapS=veil.wrapT=T.RepeatWrapping
 veil.magFilter=T.LinearFilter;veil.minFilter=T.LinearMipmapLinearFilter
 veil.generateMipmaps=true;veil.needsUpdate=true
 const marrow=new T.MeshPhongMaterial({vertexColors:true,specular:0x937654,shininess:31,side:T.DoubleSide})
 marrow.onBeforeCompile=s=>{
   s.uniforms.veil={value:veil}
   s.vertexShader='varying vec3 micro;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmicro=position;')
   s.fragmentShader='uniform sampler2D veil; varying vec3 micro;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 u=micro.xy+micro.z*vec2(.53,.76);
    float grain=texture2D(veil,u*.95).r;
    float dust=texture2D(veil,u*3.1).r;
    float wash=texture2D(veil,u*.128).r;
    float fold=abs(sin(17.*u.x+24.*u.y+1.16*wash+.49*grain));
    diffuseColor.rgb*=.58+.41*wash+.27*grain+.21*dust-.13*smoothstep(.6,.85,fold);
    diffuseColor.rgb+=vec3(.026,.014,.007)*smoothstep(.78,.91,dust);
   `)
 }
 let p=[],tint=[],index=[]
 function shape(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
   g.setIndex(index);g.computeVertexNormals()
   const o=new T.Mesh(g,marrow)
   p=[];tint=[];index=[]
   return o
 }
 function skin(m,n,color,form){
   const col=C(color)
   for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
     const [x,y,z,h]=form(i/m,tau*j/n,i,j)
     p.push(x,y,z)
     const v=(h??1)*(.91+.16*R())
     tint.push(col.r*v,col.g*v,col.b*v)
     if(i&&j){
       const a=p.length/3-1
       index.push(a,a-n-2,a-n-1,a,a-1,a-n-2)
     }
   }
 }
 function drop(c,x,y,z,rx,ry,rz,n=7,m=5,rotation=0){
   skin(m,n,c,(u,a)=>{
     const b=PI*u,X=rx*sin(b)*cos(a),Y=ry*cos(b)
     return [x+X*cos(rotation)-Y*sin(rotation),y+X*sin(rotation)+Y*cos(rotation),z+rz*sin(b)*sin(a),.91+.14*sin(b)]
   })
 }
 function cable(points,width,color){
   const path=new T.CatmullRomCurve3(points.map(v=>V(...v)))
   const g=new T.TubeGeometry(path,18,width,6,false)
   const pts=g.attributes.position,start=p.length/3,c=C(color)
   for(let j=0;j<pts.count;j++){
     p.push(pts.getX(j),pts.getY(j),pts.getZ(j))
     tint.push(c.r,c.g,c.b)
   }
   for(let a of g.index.array)index.push(a+start)
   g.dispose()
 }
 for(let i=0;i<14;i++){
   const x=16*R()-8,z=-6.4-R()*9
   cable([[x-2,-8,z],[x+R()*3,-3,z+2*R()],[x+R()*4-2,2,z],[x+4*R(),10,z+1]],.18+R()*.56,i%2?0x5b817d:0x4f7471)
 }
 // Processes outside this cleft establish the scale of the first view.
 cable([[-6,-6,2.1],[-4.4,-2.6,1.2],[-4.8,.4,1.6],[-5.7,4,.78],[-4.5,8,-2]],.53,0x4d7775)
 cable([[-4.7,.3,1.6],[-4.36,.99,.74],[-4.02,.8,-.68],[-3.5,.9,-3.5]],.183,0x568480)
 cable([[8,-4,.1],[6.8,-.8,2.2],[5.3,1.76,2.8],[6.4,7,1]],.69,0x62867e)
 cable([[5.4,1.65,2.5],[4.31,.71,1.65],[4.64,-.2,-.73],[6,-4,-5]],.236,0x456861)
 // Rolled edge of the cutaway and the active zone at its base.
 function turn(a){return PI*.88+.62*a}
 const bouton=[[.13,.95],[.29,1],[1.18,1.02],[2.09,1.25],[2.73,1.64],[3.02,2.49],[2.84,3.71],[2.17,4.67],[1.12,5.72],[.94,7],[1.06,10.3]]
 const curve=new T.CatmullRomCurve3(bouton.map(([r,y])=>V(r,y,0)))
 function side(u,a){
   const v=curve.getPoint(u),b=turn(a),r=v.x*(1+.041*sin(7*b+u*11)+.027*cos(11*b+u*18))
   return [cos(b)*r+.32*u, v.y+.042*sin(a*3+u*23),sin(b)*r]
 }
 skin(37,68,0xbd684d,(u,a)=>[...side(u,a),.70+.27*cos(10*a+u*4)+.24*sin(a*21)])
 for(let a of [0,tau]){
   const s=Array.from({length:23},(_,k)=>side(k/22,a))
   cable(s,.071,0xeaaa77)
   for(const [x,y,z] of s)drop(0xb37556,x,y,z,.092,.1,.072)
 }
 // Membrane-bound reserve vesicles, packed away from the central fusion site.
 const reserved=[]
 for(let i=0;i<320&&reserved.length<33;i++){
   const x=R()*5.1-2.55,y=1.4+R()*3.4,z=R()*2.65-1.99,r=.24+.29*R()
   if(Math.hypot(x,z)+r>2.71-.88*abs(y-2.81)**1.94/2.6||Math.hypot(x,z)<.8+r&&y<3.53)continue
   if(reserved.some(v=>Math.hypot(x-v.x,y-v.y,z-v.z)<(r+v.r)))continue
   if(z>-.5&&x<-.6&&y>2.34||z>.1&&x>.96&&y>2)continue
   reserved.push({x,y,z,r})
   drop(i%2?0xc79771:0xb87958,x,y,z,r,.97*r,r,14,10)
   for(let j=0;j<3;j++){
     const a=R()*tau
     drop(0xa66842,x+r*.75*cos(a),y+r*.75*sin(a),z+r*.63,r*.16,r*.16,r*.07)
   }
 }
 // Cristae set into two sliced mitochondria.
 for(const [x,y,z,k] of [[-1.55,3.36,.28,-.42],[1.82,2.82,-.09,.34]]){
   const X=(a,b)=>x+a*cos(k)-b*sin(k),Y=(a,b)=>y+a*sin(k)+b*cos(k)
   drop(0x854030,x,y,z,.48,1.03,.38,21,16,k)
   skin(12,43,0xdf8c52,(u,a)=>{
     const r=.9+.11*cos(tau*u)
     return [X(.42*r*cos(a),r*.96*sin(a)),Y(.42*r*cos(a),r*.96*sin(a)),z+.23+.19*sin(tau*u)]
   })
   for(let i=-4;i<=4;i++){
     const b=i*.16,a=i%2?.068:-.063
     const r=.238*Math.sqrt(1-b*b)
     cable([[X(a-r,b),Y(a-r,b),z+.37],[X(a,b+.035),Y(a,b+.035),z+.434],[X(a+r,b),Y(a+r,b),z+.36]],.052,0xf6a152)
   }
 }
 // The receiving spine, swept from the channel rim into a narrowing stalk.
 const level=r=>-1.03-.041*r*r
 skin(24,78,0x6b9d94,(u,a)=>{
   const r=.142+u*4.67
   return [cos(a)*r,level(r)-.64*u**5+.037*Math.min(r,1)*sin(13*r+8*a),sin(a)*r,.41+.55*S(r,.12,.49)+.14*sin(13*a+5*u)]
 })
 skin(12,32,0x55887c,(u,a)=>{
   const r=4.8-3.6*S(u,0,.78)
   return [cos(a)*r,-2.56-u*5,sin(a)*r]
 })
 for(let i=0;i<298;i++){
   const a=i*2.399963,r=.39+Math.sqrt(i/298)*3.8,h=.023+R()*.061
   drop(i%2?0x80ae9d:0xa2b19d,r*cos(a),level(r),r*sin(a),h,h*1.36,h,5,4)
 }
 // Lumen lined with a pleated cuff below the five external lobes.
 skin(16,55,0x9b5031,(u,a)=>{
   const r=.1+.224*pow(u,2.7)+(.009+.031*u)*cos(5*a)+.008*cos(15*a+2*u)
   return [r*cos(a),-1.21+.223*u+.025*cos(5*a)*u,sin(a)*r,.03+.62*pow(u,1.71)]
 })
 const base=shape();scene.add(base)
 // Receptor subunits sit on a common concentric rim. A ligand stays at
 // the binding pocket outside the pore as its neighbouring subunits move.
 skin(18,18,0xc57c6c,(u,a)=>{
   const r=.018+.124*pow(sin(PI*u),.38)*(.91+.17*sin(4*a+9*u)+.09*sin(12*a+u*16))
   return [r*cos(a)+.042*sin(PI*u),-.17+.66*u,r*1.23*sin(a)+.035*sin(u*8),.27+.76*u+.16*sin(a*6-u*6)]
 })
 for(let i=0;i<5;i++){
   const a=R()*tau
   drop(0xd68962,.027+.094*cos(a),.25+R()*.19,.114*sin(a),.047,.064,.046,7,5)
 }
 const sub=shape(),sites=[]
 for(let i=0;i<4;i++){
   const a=i*2.4,r=.74+Math.sqrt(i/4)*1.52
   sites.push([r*cos(a),level(r),r*sin(a)])
 }
 const proteins=new T.InstancedMesh(sub.geometry,marrow,25)
 const node=new T.Object3D()
 function receptor(i,x,y,z,opening){
   for(let j=0;j<5;j++){
     const a=tau*j/5+i*2.92,r=.148+opening*.073,s=i===0?1:.49
     node.position.set(x+s*r*cos(a),y,z+s*r*sin(a))
     node.rotation.set(0,-a, .12*Math.sin(j*18)-.121*opening,'YXZ')
     node.scale.setScalar(s);node.updateMatrix();proteins.setMatrixAt(i*5+j,node.matrix)
   }
 }
 sites.forEach((pos,i)=>receptor(i+1,...pos,0))
 scene.add(proteins)
 const core=new T.Mesh(new T.CylinderGeometry(.104,.112,.36,40,1,true),new T.MeshBasicMaterial({color:0x080f12,side:T.DoubleSide}))
 add(core,0,-1.345,0)
 add(new T.Mesh(new T.CircleGeometry(.148,48),core.material),0,-1.21,0).rotation.x=-PI/2
 // The open cut face makes the neck of the fusion pore visible.
 skin(9,33,0xecac64,(u,a)=>{
   const b=turn(a),r=.121+.051*cos(2*PI*u)
   return [r*cos(b),.946+.109*u+.005*sin(8*b),r*sin(b),.97+.18*cos(9*b)]
 })
 const fusion=shape();scene.add(fusion)
 const vesicle=new T.Group();scene.add(vesicle)
 skin(25,55,0xebaa6b,(u,a)=>{
   const b=turn(a),h=u*PI*.919,r=.666*sin(h)*(1+.02*cos(b*7))
   return [cos(b)*r,.667*cos(h),sin(b)*r,.84+.11*cos(22*b)]
 })
 for(let j=0;j<=24;j++){
   const b=turn(j/24*tau)
   for(let i=0;i<=10;i++){
     const h=i/10*PI*.919
     drop(0xf9c981,.673*sin(h)*cos(b),.668*cos(h),.673*sin(h)*sin(b),.034,.034,.034,5,3)
   }
 }
 vesicle.add(shape())
 const bubble=new T.Mesh(new T.SphereGeometry(.671,22,14),new T.MeshPhongMaterial({color:0xf5ac64,transparent:true,opacity:.21,depthWrite:false,specular:0xffd496,shininess:28}))
 vesicle.add(bubble)
 const packet=Array.from({length:67},(_,i)=>{
   const a=R()*tau,b=Math.acos(2*R()-1),r=.52*Math.cbrt(R()),q=.55+R()**.66*.92
   return {a,x:r*sin(b)*cos(a),y:r*cos(b),z:r*sin(b)*sin(a),q,s:i<3?.079:.037+.028*R(),d:i===0?.012:i===1?.05:R()*1.36}
 })
 const transmitters=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshPhongMaterial({color:0xb17146,specular:0x684c34,shininess:37}),packet.length)
 transmitters.frustumCulled=false;scene.add(transmitters)
 // The pale ions traverse the channel. The two amber ligands stay on
 // the extracellular face. Timing and relative sizes serve the camera.
 // Keep a single near-side ligand in focus through diffusion and
 // binding. It stays outside, even as a different, pale ion goes through.
 const ligand=add(new T.Mesh(new T.SphereGeometry(1,32,22),new T.MeshPhongMaterial({
   color:0xffcd54,specular:0xfff6db,emissive:0x883608,shininess:32
 })))
 const ions=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshPhongMaterial({color:0xb4e7e2,specular:0xe1fff7,shininess:18}),12)
 ions.frustumCulled=false;scene.add(ions)
 const path=new T.CatmullRomCurve3([[2.3,2.9,11.5],[1.33,2.67,8.08],[.17,2.36,4.13],[-.17,1.93,2.62],[-.41,1.33,2.17],[-.62,.49,1.64],[-.34,.19,1.04],[-.11,.14,.47],[0,-.155,.045],[0,-1.194,0]].map(p=>V(...p)),false,'catmullrom',.4)
 const aim=new T.CatmullRomCurve3([[0,.36,0],[0,1.59,0],[0,1.92,0],[0,1.53,0],[0,1,0],[0,.17,0],[0,-.5,0],[0,-.695,0],[0,-.806,0],[0,-1.58,0]].map(p=>V(...p)),false,'catmullrom',.4)
 function pose(seconds,aspect,yaw=0,pitch=0){
   const t=T.MathUtils.clamp(seconds,0,9),w=S(t,1.04,3.26),gate=S(t,5.98,7.01)
   vesicle.position.set(.37*(1-w),2.92-1.321*w,.14*(1-w))
   fusion.scale.setScalar(.001+.999*S(t,2.64,3.21));fusion.position.y=.945*(1-fusion.scale.y)
   bubble.material.opacity=(1-S(t,2.12,3.49))*.31
   receptor(0,0,-1.03,0,gate)
   proteins.instanceMatrix.needsUpdate=true
   packet.forEach(({a,x,y,z,q,s,d},i)=>{
     const h=t-3.28-d,k=S(h,0,.79),f=S(h,.67,2.55),r=i<2?.24:q*f**.73
     const turn=i<2?(i===0?2.72:3.95):a+.4*sin(5*h+i)
     const j=f*(1-f)*(i===0?.156:.51)
     const yy=i<2?-.547-.039*gate:level(q)+.13+.37*Rfixed(i)+S(h,2.4,4.6)*.56
     const v=.014*sin(a+t*6)*(1-k)+.037*sin(t*15+a)*f*(1-f)
     node.position.set((x+vesicle.position.x)*(1-k)+v+f*r*cos(turn)+j*sin(9*h+a),L(L(y+vesicle.position.y,.942,k),yy,f)+v+j*cos(7*h+i),z*(1-k)+f*r*sin(turn)+j*sin(12*h-a))
     if(i===0){
       ligand.position.copy(node.position)
       ligand.position.z+=.174*S(h,0,1.16)*(1-S(h,1.16,2.47))
       ligand.scale.setScalar(.067+.041*S(h,.47,1.11)-.033*S(h,1.86,2.68))
       ligand.scale.y*=1.16
       ligand.rotation.set(.49*sin(h*3.3),0,.51*cos(h*4.08))
     }
     node.scale.setScalar(i===0?0:s*(i===1?.91:.72*(1-S(h,1.92,3.94))))
     node.updateMatrix();transmitters.setMatrixAt(i,node.matrix)
   })
   transmitters.instanceMatrix.needsUpdate=true
   for(let i=0;i<12;i++){
     const u=(t-6.56-i*.113)/.91
     const f=S(u,0,1)
     const a=i*2.399963+.44*sin(8*f+i)
     const r=.032+.15*(1-S(f,0,.39))
     node.position.set(r*cos(a),-.28-.942*f,r*sin(a))
     node.scale.setScalar((i===0?.042:.021+.005*cos(i))*S(u,0,.13)*(1-S(u,.78,.995)))
     node.updateMatrix();ions.setMatrixAt(i,node.matrix)
   }
   ions.instanceMatrix.needsUpdate=true
   cam.aspect=aspect;cam.fov=49+12*S(t,2.12,6.41)+10*(1-S(aspect,.52,1.26))
   cam.position.copy(path.getPoint(t/9))
   const focus=aim.getPoint(t/9),down=S(t,6.14,8.1)
   const guide=.68*S(t,3.63,4.63)*(1-S(t,5.66,6.77))
   focus.lerp(ligand.position,guide)
   cam.up.set(0,1-down,-down)
   cam.lookAt(focus)
   cam.rotateY(yaw*(1-S(t,7.8,8.7)));cam.rotateX(pitch*(1-S(t,7.8,8.7)))
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   light.position.set(-.36,cam.position.y+.22,cam.position.z*.65)
 }
 function Rfixed(i){return .5+.5*sin(i*106.5)}
 pose(0,1)
 return {scene,cam,pose}
}
