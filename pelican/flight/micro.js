import * as T from 'three'
import {V,mesh,group,mat,batch,pi,paint} from './model.js'
import {flare} from './passage.js'
const sat=x=>Math.max(0,Math.min(1,x)),S=x=>(x=sat(x),x*x*(3-2*x)),TAU=pi*2
const unlit=c=>new T.MeshBasicMaterial({color:c})
// A visual metaphor for impulse and energy release. Geometry is entirely in exhibition space.
export function micro(){
 const field=new T.Scene(),eye=new T.PerspectiveCamera(57,1,.025,99)
 field.background=new T.Color(0x060e1f)
 field.fog=new T.FogExp2(0x07122a,.052)
 const left=new T.DirectionalLight(0xa9e3ff,3.2),rim=new T.DirectionalLight(0xff904b,3.5)
 left.position.set(3,5,4);rim.position.set(-4,2,-5)
 const heat=new T.PointLight(0xff7018,30,19,1.7)
 field.add(left,rim,heat,new T.HemisphereLight(0xaccfff,0x332337,.75))
 const soft=paint(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64)
 for(let [k,v] of [[0,1],[.13,.71],[.31,.34],[.59,.08],[1,0]])a.addColorStop(k,'rgba(255,255,255,'+v+')')
 g.fillStyle=a;g.fillRect(0,0,128,128)})
 const ember=flare(field)
 const cool=mat(0x64828c,.48,.31),bronze=mat(0xb56431,.54,.24),ink=mat(0x1a2a3a,.31,.53),pale=mat(0xe1c099,.32,.19)
 const track=unlit(0xff9f3f),ice=unlit(0x6ddfff)
 const drum=group(field),petals=group(field),tiles=group(field)
 const circles=[]
 function halo(p,r,t,z,m){return mesh(p,new T.TorusGeometry(r,t,8,104),m,0,0,z)}
 for(let j=0;j<8;j++){
 const z=-j*1.28
 halo(drum,3.5,.39,z,j%3?ink:bronze)
 halo(drum,3.11,.035,z,j%2?pale:cool)
 let g=group(field)
 halo(g,3.067,.048,z,track)
 halo(g,3.06,.015,z-.1,track)
 batch(g);circles.push(g)
 }
 for(let i=0;i<60;i++){
 let a=i*TAU/60,x=Math.cos(a),y=Math.sin(a)
 let box=(p,r,z,w,h,d,m)=>{let q=mesh(p,new T.BoxGeometry(w,h,d),m,x*r,y*r,z);q.rotation.z=a;return q}
 box(drum,3.59,-4.45,.31,.302,10,i%2?ink:cool)
 box(drum,3.09,-.11,i%5?.18:.54,.038,.11,i%5?pale:ice)
 box(drum,2.48,.08,.38,.186,.31,i%5?cool:pale)
 if(i%3===0){
 let v=box(petals,1.54,.15,1.56,.34,.21,bronze);v.rotation.z+=.22
 v=box(petals,1.55,.272,1.43,.034,.027,track);v.rotation.z+=.22
 box(tiles,1.89,-.8,1.94,.4,.38,cool).rotation.z+=.16
 }
 if(i%5===0){
 mesh(drum,new T.SphereGeometry(.116,10,8),bronze,2.74*x,2.74*y,.17)
 const arc=new T.CatmullRomCurve3(Array.from({length:32},(_,j)=>{
 let t=j/31,b=a+2.25*t,r=2.9-.92*S(t)
 return V(r*Math.cos(b),r*Math.sin(b),-1-t*9.5)
 }))
 mesh(drum,new T.TubeGeometry(arc,36,.05,6),i%2?bronze:cool)
 }
 }
 for(let p of [drum,petals,tiles])batch(p)
 const iris=group(field)
 halo(iris,.86,.16,.1,pale);halo(iris,.68,.035,.24,track)
 mesh(iris,new T.SphereGeometry(.65,48,32),mat(0x384862,.4,.21),0,0,.1).scale.z=.48
 batch(iris)
 let seed=186,rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const count=256
 const atoms=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshPhongMaterial({shininess:80,specular:0xceeaff}),count*4)
 const edges=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),new T.MeshPhongMaterial({shininess:48}),count*3)
 field.add(atoms,edges);atoms.frustumCulled=edges.frustumCulled=false
 const forms=Array.from({length:count},(_,i)=>{
 let a=i*2.39996,r=i%5===0?2.16+rnd()*.88:3.2+6*rnd()
 let z=-12.4-rnd()*33
 const nodes=Array.from({length:3},(_,k)=>{
 const th=a+TAU*k/3
 return V(Math.cos(th),Math.sin(th),2*rnd()-1).normalize().multiplyScalar(.68+rnd()*.49)
 })
 return {x:Math.cos(a)*r,y:Math.sin(a)*r,z,nodes,a,n:rnd(),size:.64+.6*rnd()}
 })
 Object.assign(forms[1],{x:1.05,y:-.55,z:-31.4,size:1.04})
 Object.assign(forms[2],{x:-.71,y:1.09,z:-35.2,size:.91})
 const pivot=new T.Object3D,up=V(0,1,0),col=new T.Color,col2=new T.Color
 const glow=new T.Color(0xffe65d),cinder=new T.Color(0xff4413)
 const tmp=V(),mid=V(),axis=V()
 const dust=new T.BufferGeometry(),parts=new Float32Array(840*3)
 for(let j=0;j<parts.length;j+=3){
 let a=rnd()*TAU,r=1.05+rnd()*10;parts[j]=r*Math.cos(a);parts[j+1]=r*Math.sin(a);parts[j+2]=-rnd()*46
 }
 dust.setAttribute('position',new T.BufferAttribute(parts,3))
 const flecks=new T.Points(dust,new T.PointsMaterial({map:soft,size:.18,transparent:true,depthWrite:false,color:0xaeeaff,blending:T.AdditiveBlending}))
 field.add(flecks)
 const fronts=Array.from({length:5},(_,i)=>{
 const p=group(field)
 for(let k=0;k<3;k++)halo(p,1+k*.015,.007+k*.002,0,k?track:ice)
 batch(p);return p
 })
 const blooms=Array.from({length:36},(_,i)=>{
 let o=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff7821}))
 field.add(o);return o
 })
 const renderTarget=new T.WebGLRenderTarget(4,4)
 renderTarget.texture.colorSpace=T.SRGBColorSpace
 const screen=new T.Scene,quadcam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const uniforms={image:{value:renderTarget.texture},open:{value:0},ratio:{value:1},burn:{value:0}}
 const layer=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,transparent:true,vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D image;uniform float open,ratio,burn;
 void main(){
 vec2 p=(v-.5)*vec2(ratio,1.);
 float r=length(p);float edge=open*(.15+length(vec2(ratio,1.))*.5)-.065;
 float h=smoothstep(-.06,.06,edge-r);
 vec3 ray=texture2D(image,v).rgb+vec3(1.,.43,.095)*exp(-abs(r-edge)*31.)*1.9;
 ray=mix(ray,vec3(1.,.89,.6),burn*(1.-smoothstep(.12,1.3,r)));
 gl_FragColor=vec4(ray,h);
 #include <colorspace_fragment>
 }`})
 mesh(screen,new T.PlaneGeometry(2,2),layer).frustumCulled=false
 function draw(r,u,aspect,yaw,pitch,zoom){
 if(u<=0||u>=12)return
 const aperture=S((u-.52)/.91)*(1-S((u-10.85)/1.15))
 const push=S((u-1.05)/1.1),pass=S((u-2.05)/.72)
 const port=sat((1.2-aspect)/.76)
 const depth=S((u-1.62)/10.86)
 const z=7.3+port*3.4-(3.6+port*3.4)*S(u/2.46)-45.6*depth

 let spark=u<2.1?.71-push*.6:-(u-2.1)*4.6
 spark=Math.max(spark,z-9)
 const d=S((u-3.15)/2.4)
 eye.position.set(.81*Math.sin(u*1.11)*d,.71*Math.cos(.87*u)*d,z)
 eye.aspect=aspect;eye.fov=T.MathUtils.clamp((53+port*13+9*d)*zoom,27,100)
 eye.lookAt(.2*d*Math.sin(u),.22*d*Math.cos(u),z-5.8)
 eye.rotateZ(d*.15*Math.sin(u*.82));eye.rotateY(-yaw);eye.rotateX(pitch)
 eye.updateProjectionMatrix();eye.updateMatrixWorld(true)
 iris.position.z=.85-push*1.1;iris.scale.setScalar(1-.9999*pass)
 petals.rotation.z=.09+push*.53;petals.position.z=.8-push*1.01
 tiles.rotation.z=-push*.34;tiles.position.z=push*.28
 track.color.setHex(0x7acbe2).lerp(glow,push)
 circles.forEach((g,i)=>g.visible=Math.abs(spark+i*1.28)<1.1)
 ember.visible=true;ember.position.set(0,0,spark)
 ember.scale.setScalar((.46+1.56*push+.51*d)*(.13+.87*S((z-spark)/4.8))+10*S((u-10.3)/1.2))
 heat.position.set(0,0,spark+.51);heat.intensity=7+35*push-12*d
 const burn=S((u-10.1)/1.45)
 flecks.rotation.z=u*.06;flecks.material.color.setHex(0xaeeaff).lerp(glow,d)
 field.fog.color.setHex(0x061227).lerp(cinder,burn);field.background.copy(field.fog.color)
 fronts.forEach((q,i)=>{
 let a=(u-2.04)*1.61-i
 q.visible=a>=0&&a<5
 q.position.z=spark-.54+i*.69
 q.scale.setScalar(.01+1.70*a)
 })
 const wave=spark-1.42-4.3*S((u-4.3)/3.1)
 for(let i=0;i<count;i++){
 let {x,y,z:Z,nodes,a,n,size}=forms[i],delta=Z-wave
 let f=S((delta+1.5)/3.6),split=S((delta-.15)/4),g=split*2.7
 mid.set(x*(1+g*.081)+.19*Math.sin(4*n+u),y*(1+g*.15)+.16*Math.sin(a+u*2),Z+.33*Math.cos(u+a))
 col.setHex(n>.39?0x368da7:0x284581).lerp(glow,f).lerp(cinder,split*.87)
 pivot.position.copy(mid);pivot.scale.setScalar(.37*size);pivot.updateMatrix()
 atoms.setMatrixAt(4*i,pivot.matrix);atoms.setColorAt(4*i,col)
 nodes.forEach((v,k)=>{
 tmp.copy(v).applyAxisAngle(up,u*(n-.5)+g*.36).multiplyScalar(size*(1+g)).add(mid)
 pivot.position.copy(tmp);pivot.scale.setScalar(size*(k?.183:.22));pivot.updateMatrix()
 col2.setHex(k===0?0xe65b38:0xaee7ef).lerp(glow,f)
 atoms.setMatrixAt(4*i+k+1,pivot.matrix);atoms.setColorAt(4*i+k+1,col2)
 axis.subVectors(tmp,mid)
 pivot.scale.set(.06,axis.length(),.06).multiplyScalar(1-.9999*split)
 pivot.quaternion.setFromUnitVectors(up,axis.normalize())
 pivot.position.lerp(mid,.5);pivot.updateMatrix()
 edges.setMatrixAt(i*3+k,pivot.matrix);edges.setColorAt(i*3+k,col2)
 })
 }
 for(let m of [atoms,edges]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 blooms.forEach((b,i)=>{
 const v=forms[i*5],a=v.z-wave
 b.position.set(v.x,v.y,v.z)
 b.visible=a>-2&&a<9;b.scale.setScalar(1+4*S((a+2)/4))
 b.material.opacity=S((a+2)/2)*(1-S((a-1)/8))
 })
 const {width,height}=r.domElement||{width:640,height:480}
 renderTarget.setSize(width,height)
 r.setRenderTarget(renderTarget);r.render(field,eye);r.setRenderTarget(null)
 uniforms.open.value=aperture;uniforms.ratio.value=aspect;uniforms.burn.value=burn
 r.autoClear=false;r.render(screen,quadcam);r.autoClear=true
 }
 return {draw,eye,atoms,edges,iris,field}
}
