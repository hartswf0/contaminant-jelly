// The shared image at the end of a decision. Sample an articulated bird in 3D,
// from the keel and neck through overlapping coverts to individual primary vanes.
import * as T from 'three'
export function flightMemory(world,shader,U){
 let seed=73281
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const pts=[],data=[]
 function put(x,y,z,f,b=1){pts.push(x,y,z);data.push(f,b,r(),r())}
 function oval(n,x,y,z,a,b,c,rot,br){
   for(let i=0;i<n;i++){
     let u=Math.PI*2*r(),v=r()*2-1,w=Math.sqrt(1-v*v)
     let j=v*b,k=Math.sin(u)*w*c
     put(x+Math.cos(u)*w*a,y+j*Math.cos(rot)-k*Math.sin(rot),z+j*Math.sin(rot)+k*Math.cos(rot),0,br)
   }
 }
 oval(1850,0,0,0,.219,.236,.56,-.15,.61)
 oval(870,0,.14,.37,.157,.158,.325,-.49,.67)
 oval(980,0,.297,.57,.142,.142,.153,0,.84)
 for(let i=0;i<246;i++){
   let t=r(),a=r()*Math.PI*2
   put(Math.cos(a)*.053*(1-t),.282-.041*t+.042*Math.sin(a)*(1-t),.685+t*.212,0,1.5)
 }
 for(let side of [-1,1]){
   oval(92,side*.134,.315,.605,.016,.026,.022,0,1.73)
   // Vanes curve progressively back from the leading edge. Raise the
   // secondaries from the shoulder and allow the long primaries to lag.
   for(let tier=0;tier<2;tier++)for(let i=0;i<20;i++){
     let f=i/19,x0=.16+.7*f,z0=.154+.19*Math.sin(f*Math.PI),x1=.28+1.51*Math.pow(f,1.04),z1=-.55+.77*Math.pow(f,2.9)
     if(tier){x1=x0+(x1-x0)*.57;z1=z0+(z1-z0)*.52}
     for(let j=0;j<165;j++){
       let v=r(),a=(r()-.5)*.145*Math.sin(Math.PI*v)**.55
       if(j<39)a=0
       let x=x0+(x1-x0)*v+.074*Math.sin(v*Math.PI)+a*(z0-z1)
       let z=z0+(z1-z0)*v+a*(x1-x0+.23)
       let y=.083+.19*Math.sin(x*1.69)+.026*tier-.055*v+.018*Math.cos(a*20)
       put(x*side,y,z,1,(j<39?.8:.37)+.41*v)
     }
   }
 }
 for(let j=-6;j<=6;j++)for(let k=0;k<139;k++){
   let u=r()
   put((.065+u*.315)*j/6+.066*(r()-.5)*Math.sin(u*Math.PI),-.061-.094*u,-.31-u*(.719-.0032*j*j),0,.54)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('meta',new T.Float32BufferAttribute(data,4))
 Object.assign(U,{rise:{value:0},source:{value:new T.Vector3()},gesture:{value:0}})
 const bird=new T.Points(geo,shader(`
 attribute vec4 meta;
 uniform vec3 source;
 uniform float rise;
 uniform float gesture;
 varying vec3 flame;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  float f=smoothstep(meta.z*.32,.66+meta.z*.34,rise);
  vec3 p=position;
  float phi=clock*4.16-.71*abs(p.x);
  float span=max(0.,abs(p.x)-.17);
  float stroke=.19+.535*sin(phi);
  p.y+=meta.x*span*stroke;
  p.x*=1.-meta.x*(1.-cos(stroke))*.69;
  p.yz=rot(.02-.23*gesture)*p.yz;
  p.xy=rot(-.21+.18*sin(clock*1.42))*p.xy;
  p.xz=rot(.79+.24*sin(clock*.82))*p.xz;
  p+=vec3(.0,-3.15+.13*sin(clock*4.16),.89);
  vec3 q=mix(sway(source),p,f);
  q.xz+=.22*sin(3.14159*f)*vec2(sin(meta.z*39.+f*6.),cos(meta.w*33.+f*6.));
  vec4 v=modelViewMatrix*vec4(q,1.);
  flame=mix(vec3(.5,.94,1.),vec3(1.,.76,.36),mixBird)*meta.y*(.44+.36*meta.w)*att(-v.z)*f*f;
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp(focal*(.029+.012*meta.z)/max(.5,-v.z),1.,10.);
 }`,`varying vec3 flame;
 void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(flame*exp(-dot(p,p)*18.),1.);}`))
 world.add(bird);bird.frustumCulled=false;bird.renderOrder=6
 let held=-1
 return (sweep,choice,outputs,beat)=>{
   const v=T.MathUtils.smoothstep(sweep,2.04,2.43)*(1-T.MathUtils.smoothstep(sweep,2.91,3.29))
   if(!v)held=-1
   else if(held===-1)held=choice>=0?choice:1
   bird.visible=v>0
   U.source.value.copy(outputs[28+Math.max(0,held)])
   U.rise.value=v;U.gesture.value=choice===0?beat:0
 }
}
