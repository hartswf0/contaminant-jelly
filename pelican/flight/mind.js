import * as T from 'three'
import {arbor} from './arbor.js'
import {junction} from './junction.js'
const {smoothstep:S,lerp:L}=T.MathUtils,{sin,cos,PI}=Math
const V=(...p)=>new T.Vector3(...p)
// Two focal planes are needed only during a change of magnification. The
// subsequent view already runs inside the aperture before the lens gets there.
export function mind(r){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.009,80)
 const tree=new T.Group()
 const fire=arbor(tree),syn=junction()
 scene.add(tree)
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
   particle.position.set(.12*sin(time*.54),time*.028,0)
   const after=type==='trace',p=S(time,-.5,10.7)
   // Enter obliquely between the fibres, then follow the cell wall in.
   const near=S(time,1,10.65),pull=S(time,-1.2,7)
   const center=after?V(.33*pull,.6*pull,0):V(-1.46*(1-p),.38*Math.sin(PI*p),0)
   const range=after?L(1.42,5.9+2*wide,pull):1.15+(4.5+2.15*wide)*(1-near)+1.72*(1-p)
   let bearing=after?.13+.37*pull:-.42+.6*p
   const angle=after?.07-.21*pull:.11-.21*p
   fog.density=.072
   tree.rotation.z=after?.53:.04-.07*p
   fire(time,after,history)
   bearing+=yaw*.89
   cam.position.copy(center).addScaledVector(V(sin(bearing)*cos(angle),sin(angle),cos(bearing)*cos(angle)),range)
   cam.aspect=aspect;cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   render(scene,cam,dest)
 }
 return {draw,reveal}
}
