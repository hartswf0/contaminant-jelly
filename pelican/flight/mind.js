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
 const u={wet:{value:0},drop:{value:0},grip:{value:0},tex:{value:null},ratio:{value:1},progress:{value:0}}
 cover.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 coord;uniform float wet,drop,grip,ratio,progress;uniform sampler2D tex;
  vec2 drops(vec2 q, float size){
    vec2 p=q*size; vec2 h=floor(p);
    vec2 seed=fract(sin(vec2(dot(h,vec2(57.1,49.87)),dot(h,vec2(127.1,131.73))))*7431.9);
    vec2 d=fract(p)-.5-(seed-.5)*.55;
    float r=dot(d,d),rad=.005+.039*seed.y*seed.y;
    return d*(1.-smoothstep(.57*rad,rad,r))*step(.65,seed.x);
  }
  void main(){
    vec2 p=(coord-.5)*vec2(ratio,1.);
    float d=length(p)/length(vec2(.5*ratio,.5));
    float f=mix(-.32,1.35,progress);
    float a=progress<0.?(-progress):(1.-smoothstep(f-.3,f+.3,d));
    vec2 at=coord;
    if(wet>.012){
      vec2 k=drops(p+vec2(0.,drop*.041),9.)+.53*drops(p+vec2(0.,drop*.009),16.);
      at-=k*vec2(1./ratio,1.)*.255*wet;
    }
    vec3 surface=texture2D(tex,at).rgb;
    if(grip>0.){
      float close=smoothstep(.24,.92,grip);
      float edge=abs(p.y)+.67*p.x*p.x;
      surface*=1.-smoothstep(.52-.61*close,.61-.62*close,edge);
    }
    gl_FragColor=vec4(surface,a);
    #include <colorspace_fragment>
  }`
 })))
 function render(sc,lens,dest=null){
   r.setRenderTarget(dest);r.render(sc,lens);r.setRenderTarget(null)
 }
 function reveal(tex,alpha,aspect,air=null){
   u.wet.value=air?air.danger.salt*(1-.98*air.danger.witness):0;u.drop.value=air?.t||0;u.grip.value=air?(1-air.danger.witness)*air.danger.grip:0
   u.tex.value=tex;u.ratio.value=aspect;u.progress.value=alpha
   const clear=r.autoClear;r.autoClear=false;render(cover,ortho);r.autoClear=clear
 }
 function draw(type,time,aspect,yaw,history,dest=null){
   const wide=1-S(aspect,.53,1.16)
   if(type==='junction'){
     const t=1.08+6.82*(.57*S(time,0,12)+.43*T.MathUtils.clamp(time/12,0,1))
     syn.pose(t,aspect,yaw*.28,0)
     syn.cam.rotateZ(-.12*sin(time*.43)*S(time,0,4)*(1-S(time,8,11.95)))
     syn.cam.updateMatrixWorld()
     render(syn.scene,syn.cam,dest);return
   }
   particle.position.set(.12*sin(time*.54),time*.028,0)
   const after=type==='trace',pull=S(time,-1.2,7)
   const v=T.MathUtils.clamp((time+.45)/12.2,0,1)
   const p=.67*v+.33*S(v,0,1),s=sin(PI*p)
   // Skim obliquely past a branch, run parallel to the membrane, then
   // fall into the cleft. Keep moving through both changes of scale.
   const center=after?V(.33*pull,.6*pull,0):V(-1.94*(1-p)**2+.26*s,.57*sin(PI*1.69*p)*s,0)
   const range=after?L(1.42,5.9+2*wide,pull):.75+(6.66+2.44*wide)*(1-p)**1.26
   const bearing=(after?.13+.37*pull:-.78+1.56*p-.35*S(p,.62,1))+yaw*.77
   const angle=after?.07-.21*pull:-.16+.42*sin(p*PI*1.26)
   fog.density=.064
   tree.rotation.z=after?.53:.04-.07*p
   fire(time,after,history)
   cam.position.copy(center).addScaledVector(V(sin(bearing)*cos(angle),sin(angle),cos(bearing)*cos(angle)),range)
   cam.aspect=aspect;cam.fov=after?38:40+6*s
   cam.lookAt(center)
   if(!after)cam.rotateZ(.165*sin(2*PI*p)*s)
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   render(scene,cam,dest)
 }
 return {draw,reveal}
}
