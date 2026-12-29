import * as T from 'three'
import {birdBrain} from './cerebrum.js'
import {humanBrain} from './gyri.js'
import {arbor} from './arbor.js'
import {junction} from './junction.js'
const {smoothstep:S,lerp:L}=T.MathUtils,{sin,cos,PI}=Math
const V=(...p)=>new T.Vector3(...p)
// Two focal planes are needed only during a change of magnification. The
// subsequent view already runs inside the aperture before the lens gets there.
export function mind(r){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.009,80)
 const avian=birdBrain(),human=humanBrain(),tree=new T.Group()
 const fire=arbor(tree),syn=junction()
 scene.add(avian,human,tree)
 scene.background=new T.Color(0x273f40)
 const fog=scene.fog=new T.FogExp2(0x355757,.048)
 const key=new T.DirectionalLight(0xffe0bf,2.0),fill=new T.DirectionalLight(0xa6ded8,2.61)
 key.position.set(-3,5,4);fill.position.set(1.9,1,-4)
 scene.add(key,fill,new T.HemisphereLight(0xfff3d8,0x683534,1.18))
 const field=new T.Mesh(new T.SphereGeometry(39,32,20),new T.ShaderMaterial({
   side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;void main(){
    vec3 d=normalize(v);
    vec3 a=mix(vec3(.015,.026,.024),vec3(.12,.222,.197),smoothstep(-.42,.54,d.y-.22*d.x));
    a*=.88+.07*sin(d.y*11.+d.x*9.)+.05*sin(29.*d.y-18.*d.x);
    gl_FragColor=vec4(a,1.);
    #include <colorspace_fragment>
   }`}))
 scene.add(field)
 const dust=[]
 for(let i=0;i<1050;i++)dust.push(8*sin(317*i),6*cos(2.933*i),-3-3.5*sin(.35*i))
 const particle=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dust,3)),new T.PointsMaterial({size:.013,transparent:true,opacity:.33,color:0xffddac}))
 scene.add(particle)
 const cover=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={tex:{value:null},ratio:{value:1},progress:{value:0}}
 cover.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 coord;uniform float ratio,progress;uniform sampler2D tex;
  void main(){
    vec2 p=(coord-.5)*vec2(ratio,1.);
    float d=length(p)/length(vec2(.5*ratio,.5));
    float f=mix(-.32,1.35,progress);
    float a=progress<0.?(-progress):(1.-smoothstep(f-.3,f+.3,d));
    gl_FragColor=vec4(texture2D(tex,coord).rgb,a);
    #include <colorspace_fragment>
  }`
 })))
 function render(sc,lens,dest=null){
   r.setRenderTarget(dest);r.render(sc,lens);r.setRenderTarget(null)
 }
 function reveal(tex,alpha,aspect){
   u.tex.value=tex;u.ratio.value=aspect;u.progress.value=alpha
   const clear=r.autoClear;r.autoClear=false;render(cover,ortho);r.autoClear=clear
 }
 function draw(type,time,aspect,yaw,history,dest=null){
   const wide=1-S(aspect,.53,1.16)
   if(type==='junction'){
     const t=1.08+6.82*S(time,0,12)
     syn.pose(t,aspect,yaw*.28,0)
     render(syn.scene,syn.cam,dest);return
   }
   const man=type==='human',neural=type==='cell'||type==='trace'
   tree.visible=neural;avian.visible=type==='pigeon';human.visible=man
   fog.density=neural?.074:.04
   particle.position.set(.12*sin(time*.54),time*.028,0)
   const center=V(0,0,0)
   let range,bearing,angle
   if(neural){
     const after=type==='trace'
     const z=after?1-S(time,-1.8,2.1):S(time,3.75,10.7)
     const dist=(7.1+4.16*wide)*(after?.69+.27*S(time,1.4,7.5):1.22-.26*S(time,0,4.8))
     range=L(dist,1.215,z)
     bearing=(after?.24:-.35)+.053*time
     angle=.13*cos(time*.4)
     tree.rotation.z=after?.53:0
     fire(time,after,history)
   }else{
     const push=man?1-S(time,0,4.8)-.17*S(time,4.65,9.4):S(time,5.15,10)
     range=L((man?4.54:4.12)+wide*4.52,1.38,push)
     center.set(0,-.046,0).lerp(man?V(-.21,-.28,.79):V(.19,-.245,.753),push)
     bearing=(man?-.28:.41)*(1-push)*(1-.94*S(time,0,7.9))
     angle=.19-.23*S(time,1,8)
   }
   bearing+=yaw*.89
   cam.position.copy(center).addScaledVector(V(sin(bearing)*cos(angle),sin(angle),cos(bearing)*cos(angle)),range)
   cam.aspect=aspect;cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   render(scene,cam,dest)
 }
 return {draw,reveal}
}
