import * as T from 'three'
// No. 3 hold, looking across the ship. All transforms are relative to its waterline.
export function hold(boat){
 const bay=new T.Group();bay.scale.z=.953;bay.name='No. 3  /  tween deck';boat.add(bay)
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const steel=0x516064,rib=0x303c42,tar=0x19262c,cream=0xb5beb1,copper=0xb56537,red=0xb32b1a
 const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(1,1,1,10),c=new T.Color()
 let p=[],col=[],n=[],lit=[],seed=377
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function piece(g,x,y,z,a,b,d,tint,rot,emit=0){
  const q=typeof rot==='object'?rot:new T.Quaternion().setFromAxisAngle(V(0,0,1),rot||0)
  const m=new T.Matrix4().compose(V(x,y,z),q,V(a,b,d)),v=new T.Vector3()
  c.set(tint)
  for(let i=0;i<g.index.count;i++){
   let k=g.index.getX(i)
   v.fromBufferAttribute(g.attributes.position,k).applyMatrix4(m);p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(g.attributes.normal,k).applyQuaternion(q);n.push(v.x,v.y,v.z)
   col.push(c.r,c.g,c.b);lit.push(emit)
  }
 }
 const box=(...args)=>piece(cube,...args)
 function tube(a,b,r,tint,emit=0){
  const v=b.clone().sub(a),m=b.clone().lerp(a,.5),l=v.length()
  piece(pipe,m.x,m.y,m.z,r,l,r,tint,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),emit)
 }
 const clock={value:0}, level={value:0}, lampPos={value:V(15,4.28,1)}
 const paint=new T.ShaderMaterial({
 uniforms:{clock,lampPos,level,mirror:{value:0}},vertexShader:`
 attribute vec3 pigment;attribute float glow;uniform vec3 lampPos;
 varying vec3 C,P,N,L; varying float G;
 void main(){P=position;C=pigment;G=glow;N=normal;L=lampPos;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 C,P,N,L;varying float G;uniform float clock,level,mirror;
 float beam(vec3 d){return (.1+max(0.,dot(normalize(d),N)))/(1.+dot(d,d));}
 void main(){
 if(mirror>0.5&&P.y<level)discard;
 float grain=fract(52.982*fract(dot(floor(P*149.),vec3(.06711,.0058,.076))));
 float rust=sin(P.y*6.3+.36*sin(dot(P.xz,vec2(89.,87.))))*.08;
 float ao=.4+.6*smoothstep(.58,1.1,P.y);
 float above=P.y-level;
 float soak=1.-smoothstep(.035,.12,above+.013*grain);
 float atDoor=(1.-smoothstep(.76,1.14,abs(P.x-15.)))*(1.-smoothstep(3.25,3.49,P.y))*smoothstep(6.81,6.87,P.z);
 ao*=1.-.72*atDoor;
 float seam=1.-smoothstep(.0,.24,abs(fract(P.x)-.5));
 ao*=1.-.42*seam*smoothstep(4.69,4.9,P.y);
 ao*=1.-.42*soak;
 float glint=sin(P.z*13.+P.x*6.+clock*1.2+sin(P.x*16.+clock*.7));
 float ripple=sin(P.y*20.+glint*1.3+clock*2.2);
 float caustic=.25*pow(abs(ripple),9.)*exp(-3.*max(0.,above));
 float light=1.-.62*exp(-clock*.56)*pow(max(0.,sin(23.*clock)),6.);
 vec3 tint=vec3(.09,.13,.17)+vec3(.64,.80,.95)*beam(vec3(15.,3.,-7.95)-P)*11.
  +vec3(1.,.56,.22)*beam(L-P)*light*5.
  +vec3(1.,.31,.07)*beam(vec3(15.,4.22,5.82)-P)*4.8
  +vec3(1.,.21,.04)*beam(vec3(14.1,2.,-7.7)-P)*22.*exp(-clock*.18);
 float jamb=exp(-2.*abs(P.x-15.))*smoothstep(6.1,6.6,P.z);
 vec3 edge=vec3(.46,.54,.55)*max(0.,.46-N.z*.38)*jamb;
 float grit=.94+.11*sin(64.*P.y+3.*sin(P.z*6.+P.x*9.))+.025*sin(135.*P.y);
 float wood=(1.-smoothstep(.25,.42,C.b/max(.001,C.r)))*smoothstep(.03,.19,C.g)*(1.-step(.2,G));
 vec3 color=C*((tint+edge+vec3(.34,.55,.71)*caustic)*ao*(.84+.19*grain+rust)*mix(1.,grit,wood)+G*light);
 float bulb=sin(clock*2.1-P.x*7.+P.z*13.);
 color+=vec3(.38,.24,.1)*pow(max(0.,dot(normalize(L-P),N)),12.)*soak*(.7+.3*bulb);
 // The bulb loses power just as the eye reaches the handwheel.
 float dim=1.-.86*smoothstep(13.58,14.51,clock);
 float smoke=exp(-.7*max(0.,P.z+6.))*smoothstep(2.,4.7,P.y);
 color*=dim*(1.-.73*smoke);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`})
 function batch(){
  let g=new T.BufferGeometry()
  for(let [key,arr] of Object.entries({position:p,pigment:col,normal:n,glow:lit}))g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='glow'?1:3))
  const m=new T.Mesh(g,paint);bay.add(m);p=[];col=[];n=[];lit=[];return m
 }
 // Frames at the sides, a torn cable tray and the clipped underside of the hatch.
 box(16,.54,0,16,.16,14.19,tar)
 box(16,4.93,0,16,.1,14.19,rib)
 for(let x=8.5;x<24;x+=1){
  box(x,4.8,0,.058,.24,14,steel);box(x,4.67,0,.18,.038,14,steel)
  for(let s of [-1,1])if(s>0||Math.abs(x-15)>2){
   box(x,2.59,s*6.93,.08,4.17,.32,rib)
   box(x,2.59,s*6.75,.19,4.17,.044,steel)
   tube(V(x,4.63,s*5.96),V(x,3.92,s*6.77),.057,steel)
  }
 }
 for(let x of [8.07,23.91])box(x,2.7,0,.13,4.38,14,steel)
 box(16,2.74,7.035,16,4.26,.07,steel)
 box(16,3.86,6.986,16,2.03,.04,cream)
 for(let x of [10.45,20.55])box(x,2.74,-7.05,x<12?4.9:6.9,4.26,.06,rib)
 for(let x of [11.1,11.55,18.74,19.05]){
  tube(V(x,4.45,-7),V(x,4.45,7),.11,copper)
  for(let z=-6;z<7;z+=2)tube(V(x,4.45,z),V(x,4.45,z+.11),.145,rib)
 }
 for(let z of [-6,-2,2,6]){
  for(let x of [10.4,20.6]){
   tube(V(x,.6,z),V(x,4.7,z),.16,cream)
   tube(V(x,.6,z),V(x,1.76,z),.168,rib)
  }
 }
 // Dogged door and cast numeral.
 box(15,1.94,6.7,1.86,2.68,.16,tar)
 box(15,1.92,6.57,1.63,2.52,.13,cream)
 box(15,1.9,6.49,1.42,2.35,.045,steel)
 for(let y of [.94,1.89,2.85])for(let x of [14.24,15.76])box(x,y,6.405,.32,.083,.14,tar)
 tube(V(15,1.88,6.5),V(15,1.88,6.16),.084,tar)
 piece(new T.TorusGeometry(.338,.032,6,28),15,1.88,6.2,1,1,1,red)
 for(let i=0;i<3;i++)box(15,1.88,6.2,.66,.038,.034,red,i*Math.PI/3)
 // Clamping dogs, washers, coaming bolts and rolled reinforcement.
 for(let y of [.94,1.89,2.85])for(let x of [14.24,15.76]){
    tube(V(x,y,6.426),V(x,y,6.277),.059,steel)
    tube(V(x,y,6.312),V(x,y,6.27),.033,copper)
 }
 for(let x of [14.14,15.86])for(let y=1.08;y<3.2;y+=.192)
   tube(V(x,y,6.66),V(x,y,6.59),.021,steel)
 for(let y of [1.43,2.37,2.98])box(15,y,6.456,1.38,.043,.056,rib)
 for(let x of [14.37,15.63])box(x,1.89,6.439,.029,2.25,.048,rib)
 tube(V(15,1.88,6.46),V(15,1.88,6.387),.177,rib)
 tube(V(15,1.88,6.43),V(15,1.88,6.354),.136,copper)
 tube(V(15,1.88,6.16),V(15,1.88,6.122),.066,red)
 tube(V(15,1.88,6.13),V(15,1.88,6.095),.036,cream)
 for(let i=0;i<6;i++){
   const theta=i*Math.PI/3,x=15+.33*Math.cos(theta),y=1.88+.33*Math.sin(theta)
   tube(V(x,y,6.19),V(x,y,6.141),.022,copper)
 }
 box(15,3.76,6.66,.95,.98,.07,tar)
 for(let y of [3.45,3.76,4.07])box(15,y,6.61,.47,.095,.036,cream)
 box(14.8,3.76,6.61,.09,.66,.036,cream)
 for(let y=.8;y<4.8;y+=.29)box(12.97,y,6.39,.56,.045,.059,copper)
 for(let x of [12.69,13.25])box(x,2.65,6.39,.067,4.2,.082,copper)
 for(let i=0;i<10;i++)box(17.53,2.8+.093*i,6.57,1.37,.062,.145,tar)
 for(let x of [14.61,15.39])for(let y of [3.37,4.15])tube(V(x,y,6.64),V(x,y,6.589),.025,steel)
 for(let x of [14.58,15.42])tube(V(x,4.33,6.32),V(x,4.33,6.88),.044,rib)
 box(15,4.33,6.28,1.1,.12,.39,rib)
 box(15,4.24,6.28,.93,.09,.21,0xff973d,0,3)
 // Battened crates with stencilled upright arrows. Some have slipped off their skids.
 for(let s of [-1,1])for(let j=-2;j<=2;j++){
  let count=1+Math.floor(rng()*3)
  for(let k=0;k<count;k++){
   let x=15+s*(2.58+rng()*.39),z=j*2.29+.1*rng(),y=1.17+k*1.098,h=x-s*.97
   box(x,y,z,1.89,1.05,2.09,0x98643a)
   for(let sign of [-1,1]){
    box(x,y+.49*sign,z,2,.097,2.2,0xbd8854)
    box(h,y,z+.97*sign,.081,.96,.117,0xb58253)
    box(x+.85*sign,y,z+1.061,.127,.96,.065,0xc18c51)
   }
   for(let l=-2;l<=2;l++)box(h+s*.021,y,z+l*.327,.02,.88,.012,0x422813)
   box(x,y,z+1.065,1.8,.132,.065,0xcd935d,.437*s)
   box(h-s*.012,y,z,.027,.34,.55,0xceb88e)
   for(let dz of [-.102,.102]){
    box(h-s*.029,y,z+dz,.01,.19,.031,tar)
    box(h-s*.029,y+.072,z+dz,.01,.046,.111,tar)
   }
  }
 }
 for(let x of [13.07,16.85]){
  tube(V(x,.62,5.6),V(x,1.54,5.6),.34,red)
  for(let y of [.68,1,1.21,1.5])tube(V(x,y,5.6),V(x,y+.035,5.6),.354,tar)
 }
 for(let i=0;i<42;i++)box(12+6*rng(),.67,-6+8*rng(),.09+.34*rng(),.05,.04+rng()*.32,i%3?rib:copper,rng()*.24)
 // Broken water line.
 tube(V(12.9,4.38,-7),V(12.9,4.38,-2.71),.098,steel)
 tube(V(12.9,4.38,-2.71),V(13.22,3.76,-2.47),.092,steel)
 const room=batch()
 // Lamp geometry rotates about a boss in deckhead. Bake its pivot into the positions.
 const top=V(15,4.88,1)
 tube(top,V(15,4.32,1),.021,tar)
 piece(new T.CylinderGeometry(.087,.31,.18,18),15,4.34,1,1,1,1,steel)
 tube(V(15,4.25,1),V(15,4.056,1),.127,0xffce6f,4)
 for(let i=0;i<6;i++){
   let a=i*Math.PI/3,x=15+.143*Math.cos(a),z=1+.143*Math.sin(a)
   tube(V(x,4.25,z),V(x,4.033,z),.008,tar)
 }
 for(let y of [4.036,4.146])piece(new T.TorusGeometry(.143,.008,5,18),15,y,1,1,1,1,tar,new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2))
 const lamp=batch();lamp.geometry.translate(-15,-4.88,-1);lamp.position.copy(top)
 // Reflect only the inside of the hold. Opposite the camera, the little
 // red wheel, slats, swinging lamp and crates all keep their own parallax.
 const film=new T.WebGLRenderTarget(8,8),reflected=new T.Scene()
 film.texture.colorSpace=T.SRGBColorSpace
 const reflectedPaint=new T.ShaderMaterial({
   uniforms:{clock,level,lampPos,mirror:{value:1}},
   vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader
 })
 const flat=new T.Group();flat.matrixAutoUpdate=false;reflected.add(flat)
 const echo=new T.Mesh(lamp.geometry,reflectedPaint)
 flat.add(new T.Mesh(room.geometry,reflectedPaint),echo)
 const strength={value:0}
 boat.userData.pool=(r,cam)=>{
   if(!bay.visible||clock.value<5.2||clock.value>15.9)return
   const h=Math.min(624,Math.max(180,r.domElement.height*.61|0))
   film.setSize(Math.min(920,Math.round(h*cam.aspect)),h)
   bay.updateWorldMatrix(true,false)
   flat.matrix.copy(bay.matrixWorld).multiply(new T.Matrix4().makeScale(1,-1,1).setPosition(0,2*level.value,0))
   flat.matrixWorldNeedsUpdate=true
   echo.position.copy(lamp.position);echo.quaternion.copy(lamp.quaternion)
   const prior=r.getRenderTarget?.()||null
   r.setRenderTarget(film);r.render(reflected,cam);r.setRenderTarget(prior)
   strength.value=T.MathUtils.smoothstep(clock.value,5.2,7.1)
 }
 const water=new T.Mesh(new T.PlaneGeometry(15.9,14.1),new T.ShaderMaterial({
 uniforms:{clock,lampPos,strength,mirrorMap:{value:film.texture}},
 vertexShader:`varying vec2 p;varying vec4 clip;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);clip=gl_Position;}`,
 fragmentShader:`uniform float clock,strength;uniform sampler2D mirrorMap;uniform vec3 lampPos;varying vec2 p;varying vec4 clip;
 void main(){
   vec2 uv=.5+.5*clip.xy/clip.w;
   float d=length(p-vec2(-2.53,2.15));
   float wake=sin(d*28.-clock*12.)*exp(-1.5*d);
   float g=sin(4.1*p.x+5.7*p.y+.89*clock)+cos(2.6*p.x-8.7*p.y-.91*clock);
   float a=.41*sin(18.1*p.y+clock*2.7+sin(5.3*p.x)+g)+.34*cos(28.*p.y-2.*clock+cos(6.*p.x+clock)+g)
          +.18*sin(dot(p,vec2(17.,47.))+clock*3.79+g*2.)+wake*1.4;
   float b=.34*sin(10.*p.x+7.9*p.y-.87*clock+g)+.38*cos(12.*p.y-1.08*clock+g)+wake;
   vec2 v=uv+vec2(.015*b,.026*a+.007*g)*(1.-.4*uv.y);
   vec3 image=texture2D(mirrorMap,v).rgb;
   float lobe=lampPos.x-16.;
   float x=p.x+1.+(lobe+1.)*.67+.23*a+.1*b;
   float gleam=exp(-3.6*abs(x))*pow(.51+.36*clamp(a,-1.,1.),2.);
   vec3 c=vec3(.009,.024,.031)+vec3(.56,.27,.086)*gleam+.042*wake;
   c+=strength*(.16+.43*smoothstep(.04,.57,uv.y))*image*vec3(.83,.94,.96);
   c*=1.-.84*smoothstep(13.7,14.51,clock);
   gl_FragColor=vec4(c,.93);
   #include <colorspace_fragment>
 }`,transparent:true,depthWrite:false}))
 water.rotation.x=-Math.PI/2;water.position.x=16;bay.add(water)
 const a=new Float32Array(144*3),g=new T.BufferGeometry(),attr=new T.BufferAttribute(a,3);g.setAttribute('position',attr)
 const drip=new T.LineSegments(g,new T.LineBasicMaterial({color:0xb7dce3,transparent:true,opacity:.59}));drip.frustumCulled=false;bay.add(drip)
 return t=>{
  bay.visible=t>=0
  if(!bay.visible)return
  strength.value=0;clock.value=t
  lamp.rotation.z=.79*Math.sin(t*3.56)*Math.exp(-.12*t)
  lampPos.value.copy(V(0,-.71,0)).applyQuaternion(lamp.quaternion).add(top)
  water.position.y=.616+.62*(1-Math.exp(-.087*t))+.018*Math.sin(2*t)
  level.value=water.position.y
  water.rotation.y=.006*Math.sin(t*1.2)
  for(let j=0;j<72;j++)for(let k=0;k<2;k++){
   let f=Math.min(1,(j*.618+t*1.29)%1+k*.023)
   attr.setXYZ(j*2+k,13.22+f*(.24+Math.sin(j*9.8)*.096),3.76-f*f*(3.82-water.position.y),-2.47+f*(.32+.12*Math.cos(j)))
  }
  attr.needsUpdate=true
 }
}
