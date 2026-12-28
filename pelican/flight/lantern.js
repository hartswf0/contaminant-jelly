import * as T from 'three'
import {mesh,group,pi} from './model.js'
const sat=x=>Math.max(0,Math.min(1,x)),S=x=>(x=sat(x),x*x*(3-2*x))
// Four strips share a contact sheet. Each pair of perforations belongs to one exposure.
let cached
export function lantern(parent,film,index){
 const dock=group(parent)
 const sheets=cached??(cached=typeof EMULSION==='undefined'?null:EMULSION.map(src=>{const tex=new T.TextureLoader().load(src);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}))
 const common={roll:{value:null},roll1:{value:null},roll2:{value:null},lead:{value:0},reel:{value:film.textures[index]},open:{value:0},fade:{value:0},frame:{value:0},clock:{value:0},flash:{value:0},lengthZ:{value:1},shade:{value:0},ratio:{value:1}}
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2700},(_,i)=>Math.sin(i*64.15)*Math.cos(13.18*i+.08)),3))
 const dust=new T.Points(motes,new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,uniforms:common,
 vertexShader:`uniform float frame,clock,lengthZ,open,fade,flash; varying vec3 rgb;
 void main(){
 vec3 p=position;
 float k=fract(p.z-frame/24.);
 p.xy*=.93+.05*sin(clock+p.y*3.);
 p.z=-lengthZ*k;
 rgb=vec3(1.,.68,.23)*(.18+flash+pow(abs(position.y),3.)*.67)*fade*open*smoothstep(.0,.13,k)*(1.-smoothstep(.75,.99,k));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=clamp(6./gl_Position.w,1.,5.);
 }`,
 fragmentShader:`varying vec3 rgb;void main(){
 gl_FragColor=vec4(rgb,1.-smoothstep(.1,.5,length(gl_PointCoord-.5)));
 #include <colorspace_fragment>
 }`}))
 dock.add(dust);dust.renderOrder=65;dust.frustumCulled=false
 const planes=[]
 for(let i=0;i<4;i++){
 const material=new T.ShaderMaterial({
 transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false,forceSinglePass:true,
 uniforms:{...common,wall:{value:i}},
 vertexShader:`varying vec2 v;void main(){
 v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;
 uniform sampler2D roll,roll1,roll2;uniform float lead;
 uniform float wall,open,fade,frame,clock,flash,lengthZ,ratio;
 void main(){
 float vertical=mod(wall,2.);
 float x=v.x,depth=v.y;
 float rows=mix(1.,ratio<.72?3.:ratio<1.08?2.:1.,vertical);
 float row=floor(x*rows);
 x=fract(x*rows);
 float t=((depth*lengthZ-lead)*mix(clamp(.54/ratio,.32,1.),.48+.29*(rows-1.),vertical))+frame;
 float n=mod(floor(t)+wall*2.+row*3.,72.);float film=floor(n/24.);n=mod(n,24.);
 float y=fract(t);
 vec2 cell=vec2(mod(n,4.),5.-floor(n/4.));
 float u=(x-.095)/.81,w=(y-.033)/.934;
 vec2 source=mix(vec2(u,w),vec2(w,u),vertical);
 if(wall>1.5)source=1.-source;
 vec2 uv=(cell+clamp(source,.007,.993))/vec2(4.,6.);
 vec3 pix=film<.5?texture2D(roll,uv).rgb:film<1.5?texture2D(roll1,uv).rgb:texture2D(roll2,uv).rgb;
 float k=abs(x-.5);
 float ink=smoothstep(.031,.048,min(y,1.-y))*(1.-smoothstep(.403,.409,k));
 float window=1.-smoothstep(.8,1.,max(abs(k-.454)*44.,abs(fract(t*7.)-.5)*4.7));
 float edge=exp(-abs(k-.414)*250.)+.48*exp(-abs(k-.494)*340.);
 float lum=dot(pix,vec3(.27,.66,.07));
 vec3 gold=vec3(1.,.61,.24);
 vec3 c=mix(vec3(.011,.004,.002),vec3(1.06,.71,.41)*pow(lum,.84)+vec3(.008,.004,.002),ink);
 c+=gold*(window*1.29+edge*.37+.053*exp(-abs(k-.39)*22.));
 c*=.63+.36*cos(1.6*wall+floor(t)*4.+row*1.5);
 c+=vec3(1.,.51,.15)*.07*exp(-abs(y-.48)*7.);
 c*=.91-.58*depth;
 c*=.73+.27*sin(3.14*w)*sin(3.14*u);
 c+=gold*(.025+.25*flash)*smoothstep(.3,.49,k);
 c+=vec3(1.,.54,.19)*(.06+flash)*pow(depth,5.);
 gl_FragColor=vec4(c,fade*open);
 #include <colorspace_fragment>
 }`})
 const w=mesh(dock,new T.PlaneGeometry(2,1),material)
 w.renderOrder=61;planes.push(w)
 }
 // A broken-up imprint of the moving film hangs from the synapse.
 let seed=9821+index*57
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const p=[],s=[]
 for(let j=0;j<7800;j++){
 const a=rand()*pi*2,r=Math.sqrt(rand()),x=Math.cos(a)*r,y=Math.sin(a)*r
 p.push(x,y,rand()*.5*(1-r*r))
 s.push(rand(),rand(),0)
 }
 for(let i=0;i<54;i++){
 let x=rand()*1.72-.86,dx=rand()-.5,l=.18+rand()**2*1.7
 for(let k=0;k<54;k++){
 let y=k/54
 p.push(x+dx*y*.34,-.35-.22*(1-x*x)-l*y,.15*Math.sin(13*x))
 s.push(rand(),x,y+.01)
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('key',new T.Float32BufferAttribute(s,3))
 const seeds=new T.Points(geo,new T.ShaderMaterial({
 uniforms:common,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 key;uniform float open,clock,fade,flash,shade;uniform sampler2D reel;
 varying vec3 rgb;
 void main(){
 vec3 P=position;
 float t=clock*1.72;
 float dissolve=open*(1.-shade);
 float thread=step(.001,key.z);
 float drift=.04*sin(t+5.*P.y+key.y*2.);
 float l=texture2D(reel,clamp(vec2(.5)+P.xy*.5,.005,.995)).g;
 P.y*=.69;
 P.x+=drift*(.24+thread*key.z*3.);
 P.z+=.09*sin(t*.8+key.y*3.)+.11*l;
 P.xy*=1.+.05*sin(t+key.y)+dissolve*(.51+2.57*key.x);
 P.z+=dissolve*key.x*1.7;
 P=mix(P,P*.101+vec3(.12*sin(clock*1.37),-.27+.046*sin(t),.36),shade);
 float a=mix(.075+pow(l,.64)*1.24,.8*(1.-key.z),thread);
 rgb=vec3(1.,.58+.21*l,.21+.32*l)*a*fade*mix(1.-open,.18,shade)*(.26+key.x*.82)*(1.+flash);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
 gl_PointSize=mix(1.,.63,shade)*clamp((1.1+key.x*2.7)/max(gl_Position.w*.46,.44),1.,7.);
 }`,
 fragmentShader:`varying vec3 rgb;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(rgb,1.-smoothstep(.08,.5,d));
 #include <colorspace_fragment>
 }`}))
 parent.add(seeds);seeds.renderOrder=67;seeds.frustumCulled=false
 function update(f,alpha,time,pos,into,flash,aspect,bird=0,swim=null){
 const opened=S((f-.22)/.72),len=(9.2+2.05*Math.cos(pos*.78539816))*opened*(1-into)
 const src=swim?swim.scene:index
 const extra=swim?3*(1-into):0
 dock.visible=len>.002
 if(dock.visible){common.ratio.value=aspect;common.roll.value=sheets?sheets[bird*3]:film.textures[0];common.roll1.value=sheets?sheets[bird*3+1]:film.textures[1];common.roll2.value=sheets?sheets[bird*3+2]:film.textures[2]}
 common.clock.value=time;common.open.value=opened;common.fade.value=alpha
 common.reel.value=film.textures[src];common.lead.value=extra;common.lengthZ.value=len+extra;common.frame.value=pos*3+src*24;common.flash.value=flash
 common.shade.value=S((opened-.86)/.14)*(1-S(into/.8))
 seeds.visible=opened<1||common.shade.value>0
 for(let i=0;i<4;i++){
 const w=planes[i],a=i*pi/2
 w.position.set(-Math.sin(a),Math.cos(a),(extra-len)*.5)
 w.rotation.set(-pi*.5,0,a,'ZXY')
 w.scale.y=len+extra
 }
 return {z:-len,opacity:alpha*opened}
 }
 return {update,dock,wall:planes[0],seeds}
}
