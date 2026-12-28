import {shift} from './shift.js'
import {circuit} from './circuit.js'
import * as T from 'three'
import {V,pi,group,mesh,mat,paint,batch} from './model.js'
import {neurons} from './neurons.js'
import {films} from './films.js'
import {office} from './office.js'
const sat=x=>Math.max(0,Math.min(1,x)),S=x=>sat(x)**2*(3-2*sat(x)),blend=(a,b,t)=>a+(b-a)*sat(t)
const light=(color,other={})=>new T.MeshBasicMaterial({color,...other})
// Tiny illuminated core, soft corona. Size is expressed in each space's own units.
let haloMap
export function flare(parent){
 if(!haloMap)haloMap=paint(128,128,(g)=>{let a=g.createRadialGradient(64,64,0,64,64,64)
 for(const [n,c] of [[0,1],[.085,.9],[.2,.42],[.46,.105],[1,0]])a.addColorStop(n,'rgba(255,255,255,'+c+')')
 g.fillStyle=a;g.fillRect(0,0,128,128)})
 const o=group(parent)
 mesh(o,new T.SphereGeometry(.087,20,12),light(0xfff4bb,{fog:false}))
 let h=new T.Sprite(new T.SpriteMaterial({map:haloMap,color:0xff6122,transparent:true,blending:T.AdditiveBlending,fog:false,depthWrite:false}))
 o.add(h);h.scale.setScalar(1.7)
 const h2=h.clone();h2.material=h.material.clone();h2.material.color.setHex(0xffc43c);h2.scale.setScalar(.65);o.add(h2)
 o.visible=false
 return o
}
export function passage(cells){
 const space=new T.Scene
 space.background=new T.Color(0x020919)
 space.fog=new T.FogExp2(0x020919,.066)
 const lightA=new T.DirectionalLight(0xf7fcff,1.1);lightA.position.set(-2,6,3)
 space.add(new T.HemisphereLight(0xecffff,0x7a7185,1.1),lightA)
 const path=new T.CatmullRomCurve3([[0,0,0],[0,0,-2.4],[-.72,.59,-6.9],[.68,.06,-11.4],[.29,-.92,-15.3],[-.7,-.11,-19.9],[.18,.39,-24],[0,0,-26.8],[0,0,-28]].map(v=>V(...v)))
 const brain=group(space),updateBrain=neurons(brain,path)
 const reels=films()
 const net=circuit(brain,path,reels),memories=net.memories
 const module=group(space),scale=2.5
 module.scale.setScalar(scale)
 module.position.set(0,-1.48*scale,-28-1.6*scale)
 const desk=office(module),floor=shift(module,desk)
 const neuronCam=new T.PerspectiveCamera(68,1,.015,140)
 floor.choose=(x,y)=>net.choose(x,y,neuronCam)
 const recall=new T.WebGLRenderTarget(384,384)
 recall.texture.colorSpace=T.SRGBColorSpace
 let observed=-1
 const capture=new T.PerspectiveCamera(60,1,.019,35)
 const windowScene=new T.Scene,planeCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const apertureMat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
 uniforms:{world:{value:null},aspect:{value:1},radius:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform float aspect,radius;uniform sampler2D world;
 void main(){float r=length((v-.5)*vec2(aspect,1.));vec3 c=texture2D(world,v).rgb;
 float a=1.-smoothstep(radius-.048,radius,r);gl_FragColor=vec4(c+vec3(.74,.31,.07)*a*(1.-a),a);
 #include <colorspace_fragment>
 }`})
 mesh(windowScene,new T.PlaneGeometry(2,2),apertureMat)

 const socket=group(space,0,0,-28)
 const wall=new T.Shape()
 wall.moveTo(-65,-65);wall.lineTo(65,-65);wall.lineTo(65,65);wall.lineTo(-65,65);wall.lineTo(-65,-65)
 const aperture=new T.Path();aperture.absarc(0,0,1.38,0,2*pi,true);wall.holes.push(aperture)
 mesh(socket,new T.ShapeGeometry(wall,60),light(0x08142a,{side:T.DoubleSide}))
 const gold=light(0xffb458),cold=light(0x84c3c4)
 for(let j=0;j<8;j++){
 let m=mat(j%2?0x324655:0x0e2436,.22,.62)
 mesh(socket,new T.TorusGeometry(1.47+j*.088,.094,10,88),m,0,0,-.02+j*.038)
 mesh(socket,new T.TorusGeometry(1.44+j*.088,j===0?.023:.007,6,88),j===0||j===5?gold:cold,0,0,.086+j*.038)
 }
 for(let i=0;i<48;i++){
 const th=2*pi*i/48
 mesh(socket,new T.BoxGeometry(i%6===0?.23:.08,.016,.012),i%6===0?gold:cold,2.23*Math.cos(th),2.23*Math.sin(th),.02).rotation.z=th
 }
 batch(socket)
 const spine=new T.CatmullRomCurve3(Array.from({length:121},(_,j)=>{
 let u=j/120,p=path.getPointAt(u)
 const d=Math.min(S(u*8),S((1-u)*9))
 return p.add(V(d*.365*Math.sin(u*13+.1),-.42-d*.18*Math.cos(10*u),0))
 }))
 const ribbon=mesh(brain,new T.TubeGeometry(spine,165,.012,6),light(0x7bb1cb,{transparent:true,opacity:.25}))
 const lightpath=mesh(brain,new T.TubeGeometry(spine,165,.025,7),light(0xff9630))
 const wire=mesh(module,new T.TubeGeometry(desk.cable,60,.005,8),light(0xffb148))
 const mouseStar=flare(module), star=flare(space),echo=flare(space)
 const crt=V(0,1.06,-.086)
 const link=new T.CatmullRomCurve3([desk.cable.getPointAt(1),V(.135,.862,-.03),V(.045,.965,-.036),crt,V(-.04,1.064,.14),V(-.03,1.24,.91),V(0,1.312,1.6)])
 const arc=mesh(module,new T.TubeGeometry(link,100,.0045,7),light(0xffc76e))
 let target=new T.WebGLRenderTarget(640,480,{depthBuffer:true})
 target.texture.colorSpace=T.SRGBColorSpace
 const inner=new T.PerspectiveCamera(60,1,.008,140)
 let uniforms={tex:{value:target.texture},size:{value:new T.Vector2(1,1)},open:{value:0}}
 // The aperture samples the full inner camera at the same screen coordinates.
 let portalMaterial=new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec2 tc;uniform sampler2D tex;uniform vec2 size;uniform float open;
 void main(){vec3 col=texture2D(tex,gl_FragCoord.xy/size).rgb;float q=length(tc-.5)*2.;
 col*=1.-.85*smoothstep(.72,1.,q);gl_FragColor=vec4(mix(vec3(.004,.004,.006),col,open),1.);
 #include <colorspace_fragment>
 }`})
 let gates=cells.map(({b},i)=>{
 let s=i===1?-1:1
 let g=group(b.head,4.08,1.66,s*2.055)
 g.rotation.set(-s*.07,s===1?-.165:pi+.165,0)
 const gate=mesh(g,new T.CircleGeometry(.165,96),portalMaterial,0,0,.219)
 const glow=mesh(g,new T.TorusGeometry(.169,.005,8,96),light(0xffc366),0,0,.22)
 return {gate,glow}
 })
 const local=v=>v.clone().multiplyScalar(scale).add(module.position)
 const world=v=>v.clone().sub(module.position).divideScalar(scale)
 const entry=V(0,0,-28)
 function guide(d,aspect,yaw,pitch,zoom,age,t,pos,into,flash,bay,swim){
 let portrait=sat((1.2-aspect)/.7)
 let fov=68+portrait*13
 const u=sat((d-1.5)/4)
 let eye=path.getPointAt(u)
 let look=path.getPointAt(Math.min(1,u+.105))
 if(d<1.5){eye.set(0,0,Math.min(6,Math.max(.0,(1.5-d)*6)));look.set(0,0,-4)}
 let wt=S((u-.835)/.165)
 let from=local(V(.008,1.24,.95+portrait*.08))
 let to=local(V(.08+.074*portrait,.935,.085))
 let beyond=entry.clone().add(V(0,0,-2.75))
 look.lerp(beyond,wt).lerp(to,S((u-.932)/.068))
 if(d>=5.5){
 const a=sat(d-5.5),b=S((d-6.5)*2)
 eye.lerp(from,a).lerp(local(V(.366,.985,.605+portrait*.084)),b)
 look.copy(to).lerp(local(V(.34,.779,.395)),b)
 fov=blend(fov,57+portrait*18,S(a));fov=blend(fov,41+portrait*10,b)
 }
 const turn=S((d-1.5)/.45)
 for(const m of memories)if(age<0)look.lerp(m.aim,.88*S(1-Math.abs(m.d-d)/.49))
 inner.aspect=aspect;inner.position.copy(eye);inner.lookAt(look)
 if(swim){
 const w=1-into
 const extent=eye.distanceTo(look)*Math.tan(fov*pi/360)
 const move=V(swim.x*extent*aspect*w,swim.y*extent*w,0).applyQuaternion(inner.quaternion)
 inner.position.add(move);inner.rotateZ(swim.bank*w*.37)
 }
 inner.rotateY(-yaw*turn);inner.rotateX(pitch*turn)
 inner.fov=blend(68+portrait*13,Math.min(105,Math.max(25,fov*zoom)),turn)
 inner.updateProjectionMatrix();inner.updateMatrixWorld(true)
 }
 function draw(r,cam,point,eye,d,t,bay,age,aspect,yaw,pitch,zoom,filmStart=0,into=0,flash=0,caught=[],swim=null){
 const g=gates[bay]
 for(const h of gates){h.gate.visible=h===g&&d>.1&&d<1.5;h.glow.visible=h===g&&d>.3&&d<1.5}
 if(!d)return false
 guide(d,aspect,yaw,pitch,zoom,age,t,t-filmStart,into,flash,bay,swim)
 const p=sat((age-2.97)/6.43)
 brain.visible=d<5.51
 const inOffice=d>=5.96
 socket.visible=!inOffice
 space.fog.density=inOffice?.016:.066
 module.visible=true
 floor.camera(inner,t,inOffice)
 if(brain.visible)net.update(floor.birds[bay],t,false,inner)
 updateBrain(t,age<2.97||age>9.65?-1:1-p)
 if(module.visible)desk.press(t,age)
 const c=sat(age/.82),b=sat((age-.82)/2.15)
 const wait=d>6.19&&age<0
 mouseStar.visible=wait&&!floor.reject
 if(wait){mouseStar.position.copy(desk.pad);mouseStar.position.y+=.009+.004*Math.sin(t*4);mouseStar.scale.setScalar(.045+.017*Math.sin(t*4))}
 wire.visible=age>=0&&age<1.65
 wire.geometry.setDrawRange(0,Math.floor(c*60)*48)
 arc.visible=age>=.82&&age<3.15
 arc.geometry.setDrawRange(0,Math.floor(b*100)*42)
 star.visible=age>=0&&age<9.55
 if(star.visible){
 let sp=age<.82?local(desk.cable.getPointAt(c)):age<2.97?local(link.getPointAt(b)):spine.getPointAt(1-p)
 star.position.copy(sp)
 star.scale.setScalar((.13+.33*S(b*2)+.56*S((age-2.9)*2))*(1-S((age-9.22)/.33)))
 }
 echo.visible=age>1.1&&age<2.97
 if(echo.visible){echo.position.copy(local(crt));echo.scale.setScalar(Math.sin(pi*(age-1.1)/1.87)*1.16)}
 ribbon.visible=d>1.5;ribbon.material.opacity=.23*S((d-1.5)/.62)
 lightpath.visible=age>2.97&&age<9.52
 let first=Math.floor((1-p)*165)
 lightpath.geometry.setDrawRange(first*42,Math.min(18,165-first)*42)
 if(age>0&&age<9.4){
 const q=inner.quaternion.clone();inner.lookAt(star.position)
 inner.quaternion.copy(q.slerp(inner.quaternion,.31*S(age/.43)*(1-S((age-8.5)/.8))))
 inner.updateMatrixWorld(true)
 }
 if(d>=1.5){
 const m=floor.inside
 if(!m)observed=-1
 if(m>0&&observed!==floor.focus.id){
   observed=floor.focus.id
   const x=observed===1?3.25:-3.25
   capture.position.copy(local(observed?V(x,1.268,5.64):V(.008,1.24,.95)))
   capture.lookAt(local(observed?V(x-.11,.93,6.08):V(.16,.932,.069)))
   r.setRenderTarget(recall);r.render(space,capture);r.setRenderTarget(null)
 }
 if(m<1)r.render(space,inner)
 if(m>.35){
   module.visible=socket.visible=false;brain.visible=true;space.fog.density=.061
   ribbon.visible=mouseStar.visible=false
   net.fly(neuronCam,aspect,floor.u,floor.angle,floor.focus)
   net.update(floor.focus,t,true,neuronCam,recall.texture)
   const fade=floor.crossing
   if(fade>.001)space.fog.density=.061+fade*2.3
   if(m===1)r.render(space,neuronCam)
   else{
     const {width,height}=r.domElement||{width:640,height:480}
     target.setSize(width,height);r.setRenderTarget(target);r.render(space,neuronCam);r.setRenderTarget(null)
     apertureMat.uniforms.world.value=target.texture;apertureMat.uniforms.aspect.value=aspect
     apertureMat.uniforms.radius.value=S((m-.35)/.65)*(.06+.5*Math.hypot(aspect,1))
     const auto=r.autoClear;r.autoClear=false;r.render(windowScene,planeCam);r.autoClear=auto
   }
 }
 return true}
 const progress=S(d/.9)
 const center=g.gate.getWorldPosition(V()),dir=V(0,0,1).applyQuaternion(g.gate.getWorldQuaternion(new T.Quaternion()))
 const v=eye.clone().sub(point).normalize().lerp(dir,progress).normalize()
 let dist=eye.distanceTo(point)*Math.pow((aspect<1?.016:.012)/eye.distanceTo(point),d)*Math.exp(-3.6*Math.max(0,d-1))
 point.lerp(center,S(d/.83))
 eye.copy(point).addScaledVector(v,dist)
 cam.position.copy(eye);cam.fov=blend(cam.fov,inner.fov,S((d-.76)/.65))
 cam.near=Math.min(dist*.05,.00014)
 cam.lookAt(point);cam.updateProjectionMatrix()
 uniforms.open.value=S((d-.18)/.52)
 if(d>.1){
 const {width,height}=r.domElement||{width:640,height:480}
 uniforms.size.value.set(width,height)
 let res=Math.min(1,Math.max(.24,d*1.6-.77))
 if(d>1.22)res=1
 res=res<.4?.25:res<.75?.5:1
 target.setSize(Math.round(width*res),Math.round(height*res))
 r.setRenderTarget(target);r.render(space,inner);r.setRenderTarget(null)
 }
 return false
 }
 return {floor,reels,memories,star,draw,desk,inner,gates,space,mousePoint:local(desk.pad),world,path}
}
