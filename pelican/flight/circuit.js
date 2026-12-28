import {flightMemory} from './flight-memory.js'
import * as T from 'three'
import {V,group,mesh} from './model.js'
const TAU=Math.PI*2,cl=x=>Math.min(1,Math.max(0,x)),s=x=>cl(x)**2*(3-2*cl(x))
const colors=[[.21,.85,1],[.30,1,.77],[1,.51,.36],[1,.78,.36]]

const wave=`
uniform float clock;
uniform float pulse;
uniform float tone;
uniform float reward;
uniform float strike;
uniform float focal;
uniform float mixBird;
uniform float arc[31];
uniform float returning;
uniform vec3 drive[31];
vec3 sway(vec3 a){
 return a+vec3(.071*sin(a.z*1.24+a.y*.8+clock*.63),.088*sin(a.x*.94+a.z*.87-clock*.74),.065*cos(a.y*.65+clock*.54+a.x));
}
float gauss(float t){return exp(-t*t);}
float passing(float l){return gauss((pulse-l)*6.);}
vec3 fire(){return mix(vec3(1.,.57,.16),vec3(1.,.085,.042),step(reward,-.1));}
float att(float z){return smoothstep(.30,1.48,z)*exp(-max(z-12.,0.)*.108);}
vec3 tint(vec3 c){return mix(c,c.zyx*.8+vec3(.2,.03,.0),mixBird*.43);}
`
export function circuit(brain,path,reels){
 const memories=[.21,.46,.705].map((u,i)=>({d:1.5+u*4,aim:path.getPointAt(u+.08),i}))
 const scene=new T.Scene(),world=group(scene)
 scene.background=new T.Color(0x020612)
 const centers=[],counts=[9,12,7,3],base=[0,9,21,28]
 let seed=192711
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=()=>rand()-.5
 const vars={clock:0,pulse:0,tone:0,reward:0,strike:0,focal:680,mixBird:0,drive:Array.from({length:31},()=>V(.4,.4,0)),human:null,film:reels.textures[0],imprint:0}
 const uniforms=Object.fromEntries(Object.entries(vars).map(([k,value])=>[k,{value}]))
 function material(v,f,opts={}){
   return new T.ShaderMaterial({uniforms,vertexShader:wave+v,fragmentShader:wave+f,transparent:true,depthWrite:false,blending:T.AdditiveBlending,...opts})
 }
 function attr(g,key,arr,size=3){g.setAttribute(key,new T.Float32BufferAttribute(arr,size))}
 function points(pts,params,cols,m,order=3){
   let g=new T.BufferGeometry
   attr(g,'position',pts);attr(g,'details',params,4);attr(g,'hue',cols)
   let o=new T.Points(g,m);world.add(o);o.frustumCulled=false;o.renderOrder=order;return o
 }
 const bg=mesh(scene,new T.PlaneGeometry(2,2),material(`
 varying vec2 v;
 void main(){v=position.xy;gl_Position=vec4(v,1.,1.);}`,`
 varying vec2 v;
 void main(){
 float d=dot(v,v);
 float gr=fract(sin(dot(gl_FragCoord.xy,vec2(21.13,74.79)))*456.42);
 vec3 c=mix(vec3(.014,.094,.135),vec3(.006,.009,.029),smoothstep(.05,1.48,d));
 c+=vec3(.008,.042,.037)*exp(-2.8*length(v-vec2(.44,.67)));
 c+=mix(vec3(.046,.009,.0),vec3(.11,.024,.004),strike)*exp(-2.1*length(v+vec2(.35,.6)));
 gl_FragColor=vec4(c+(gr-.5)*.014,1.);}`,{depthTest:false,transparent:false,blending:T.NoBlending}))
 bg.frustumCulled=false;bg.renderOrder=-5
 const sparks=[],sdata=[],scol=[],lines=[],ld=[],lc=[],edges=[]
 function dust(p,r,b,i,h,c){sparks.push(p.x,p.y,p.z);sdata.push(r,b,i,h);scol.push(...c)}
 function thread(a,b,i,j,f0,f1,k,c){
   lines.push(...a.toArray(),...b.toArray());ld.push(i,j,f0,k,i,j,f1,k);lc.push(...c,...c)
 }
 for(let l=0;l<4;l++){
   for(let n=0;n<counts[l];n++){
     const i=centers.length
     const phi=(n/counts[l]+.135*l+.034)*TAU
     let rad=[2.42,2.86,2.23,1.58][l]*(1+.14*R())
     if(l===1&&n%3===0)rad*=.48
     if(l===0&&n%3===1)rad*=.41
     if(l===2&&n===6)rad*=.09
     let p=V(rad*Math.cos(phi),4.53-l*3.05+.19*Math.sin(2*phi+l)+.14*R(),rad*Math.sin(phi))
     if(l===3)p.set((n-1)*1.78,-4.57+(n===1?-.23:.13),n===1?.62:-.42)
     centers.push(p)
     let size=[.175,.217,.273,.405][l]*(.95+rand()*.1)
     let c=colors[l]
     dust(p,size*9,.41,i,0,c)
     dust(p,size*2.24,1,i,1,c)
     // Twisted fibrils around each cell, with a branching crown of boutons.
     for(let h=0;h<23;h++){
       let a=TAU*(h+R())/23,r=rand()*.59+.53,up=.63*R()
       let q=p.clone(),f=R(),jitter=R()
       for(let k=1;k<=10;k++){
         let v=k/10,x=a+v*f*.94+.071*Math.sin(v*6+jitter*6)
         let pt=p.clone().add(V(Math.cos(x),up+Math.sin(v*5+h)*.088,Math.sin(x)).multiplyScalar(v*r*(.73+size*1.52)))
         thread(q,pt,i,i,0,0,.09*(1-v)+.024,c)
         if(k===10||rand()>.79)dust(pt,.023+rand()*.039,.55,i,2,c)
         if(k===6){
           const br=pt.clone().add(V(Math.cos(x+.61),up+.23,Math.sin(x+.61)).multiplyScalar(.28))
           thread(pt,br,i,i,0,0,.058,c);dust(br,.029,.62,i,2,c)
         }
         q=pt
       }
     }
     for(let j=0;j<96;j++){
       let a=rand()*TAU,b=R()*2,r=size*(.89+rand()*.35)
       let y=Math.sqrt(1-b*b)
       dust(p.clone().add(V(Math.cos(a)*y,b,Math.sin(a)*y).multiplyScalar(r)),.014+rand()*.021,.51,i,2,c)
     }
   }
 }
 for(let l=0;l<3;l++){
   for(let n=0;n<counts[l];n++)for(let m=0;m<counts[l+1];m++){
     const i=base[l]+n,j=base[l+1]+m,p=centers[i],q=centers[j]
     let r=V(R(),R()*.24,R()).multiplyScalar(.91)
     let b=p.clone().add(V(0,-1.47,0)).add(r)
     let d=q.clone().add(V(0,1.36,0)).sub(r)
     const arc=new T.CubicBezierCurve3(p,b,d,q)
     const start=ld.length/4
     let prev=p
     for(let k=1;k<=32;k++){
       const v=k/32,pt=arc.getPoint(v)
       thread(prev,pt,i,j,(k-1)/32,v,.072,colors[l]);prev=pt
       if(k%2===0)dust(pt,.035+rand()*.045,.45,i,3+v,colors[l])
     }
     edges.push({start,l,n,m})
     // Secondary fibres peel from the larger axons before meeting at the next cell.
     if((m*5+n*7)%7===0||l===2)for(let z=0;z<3;z++){
       let prev=p
       const rot=2.4*z
       for(let k=1;k<=24;k++){
         let f=k/24,phi=rot+f*6.35,sep=Math.sin(f*Math.PI)*(.06+z*.034)
         let h=arc.getPoint(f).add(V(Math.cos(phi)*sep,0,Math.sin(phi)*sep))
         thread(prev,h,i,j,(k-1)/24,f,.063,colors[l]);prev=h
       }
     }
   }
 }
 // Every layer has a horizon of miniature receptor cells.
 for(let l=0;l<4;l++)for(let j=0;j<1450;j++){
   let a=TAU*rand(),r=[2.8,3.24,2.7,2.22][l]+R()*(.11+rand()**4*1.32)
   let p=V(Math.cos(a)*r,4.53-l*3.05+.17*Math.sin(2*a+l)+R()*.13,Math.sin(a)*r)
   dust(p,.011+.042*rand()**3,.18+.31*rand(),base[l],2,colors[l])
 }
 for(let j=0;j<4300;j++){
   let p=V(R()*27,R()*23,R()*26)
   dust(p,.018+.067*rand()**5,.18+.45*rand(),-1,2,colors[rand()*4|0])
 }
 const g=new T.BufferGeometry
 attr(g,'position',lines);attr(g,'connect',ld,4);attr(g,'hue',lc)
 const axons=new T.LineSegments(g,material(`
 attribute vec4 connect;attribute vec3 hue;varying vec3 color;
 void main(){
   vec3 a=drive[int(connect.x)],b=drive[int(connect.y)];
   float f=connect.z,l=mix(a.z,b.z,f);
   float power=.19+.81*max(a.x*b.x,b.y);
   float h=passing(l);
   float after=gauss((pulse-l-.22)*2.8);
   float ignition=strike*gauss((l-tone)*2.);
   float gold=arc[int(connect.x)]*arc[int(connect.y)]*gauss((returning-l)*3.25);
   vec3 pos=sway(position);
   vec4 v=modelViewMatrix*vec4(pos,1.);
   vec3 c=mix(tint(hue),fire(),.7*h);
   color=att(-v.z)*connect.w*(c*(.32+power*1.42+after*1.4*power)+fire()*(h*8.5*power+ignition*3.3+gold*11.));
   gl_Position=projectionMatrix*v;
 }`,`varying vec3 color;void main(){gl_FragColor=vec4(color,1.);}`))
 world.add(axons);axons.frustumCulled=false
 points(sparks,sdata,scol,material(`
 attribute vec4 details;attribute vec3 hue;
 varying vec3 dye;varying vec4 mode;
 void main(){
   vec3 a=drive[int(max(0.,details.z))];
   float k=details.w;
   float dust=step(details.z,-.01);
   float layer=a.z+max(0.,k-3.);
   float g=passing(layer)*(1.-dust);
   float bloom=strike*gauss((layer-tone)*2.2)*(1.-dust);
   float w=.4+.6*sin(clock*.85+dot(position,vec3(1.9,2.8,1.36)));
   float p=max(a.x,a.y)*(1.-dust);
   vec3 here=sway(position)+dust*.32*vec3(w,sin(position.z+clock*.3),cos(position.x+clock*.23));
   vec4 v=modelViewMatrix*vec4(here,1.);
   float z=-v.z;
   float fact=att(z);
   float size=details.x*focal/max(.26,z);
   float outputCell=step(2.99,a.z)*(1.-dust);
   float winner=arc[int(max(details.z,0.))]*outputCell;
   float strength=details.y*fact*mix(1.,.22+1.44*winner,outputCell);
   float echo=gauss((returning-layer)*3.65)*arc[int(max(details.z,0.))]*(1.-dust);
   strength*=1.+echo*1.6;
   if(k>2.5)strength*=1.+g*(1.+p)*1.68;
   if(k>1.5)strength*=min(1.,size*.63)*(.85+.21*w+g*p*3.7+bloom*2.);
   else strength*=.58+.58*p+g*.7+bloom;
   dye=mix(tint(hue),fire(),clamp(echo+g*(.33+p*.97)+bloom+.68*a.y*(1.-dust),0.,1.));
   mode=vec4(k,strength,p,g);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(size*(1.+.16*g+.035*w),1.,480.);
 }`,`
 varying vec3 dye;varying vec4 mode;
 void main(){
   vec2 q=gl_PointCoord*2.-1.;float r=length(q);
   if(r>1.)discard;
   vec3 c;
   if(mode.x<.5)c=dye*(.24*exp(-r*r*5.)+.48*exp(-r*r*21.));
   else if(mode.x<1.5){
     float a=atan(q.y,q.x);float d=r+.023*sin(5.*a+clock*.83)+.014*cos(9.*a-clock*.72);
     float membrane=gauss((d-.85)*19.)+.36*gauss((d-.72)*27.);
     float strands=.5+.5*sin(34.*a+4.*r+sin(a*11.+clock)*1.3);
     float nucleus=exp(-r*r*11.);
     c=dye*(membrane*.72+exp(-r*r*3.)*.58+strands*.23*gauss((r-.58)*3.2))
       +vec3(1.,.95,.73)*(nucleus*1.92+.64*gauss(length(q+vec2(.34,.44))*10.));
   }else c=dye*(exp(-r*r*4.)+.23*exp(-r*r*18.));
   gl_FragColor=vec4(c*mode.y,1.);
 }`),4)
 // A moving memory exists as spatial samples above the input cells.
 const grid=new T.BufferGeometry,uv=[],ps=[],dest=[]
 for(let y=0;y<106;y++)for(let x=0;x<138;x++){
   const u=(x+.14*R())/137,v=(y+.14*R())/105,r=Math.hypot(u-.5,v-.5)
   if(r>.53+.035*R())continue
   uv.push(u,v)
   ps.push((u-.5)*5.57,5.72+(v-.5)*2.78+Math.sin(6*u)*.11-r*r,-(v-.5)*3.4+.35*r*r)
   dest.push(...centers[Math.min(2,Math.floor(cl(u)*3))+Math.min(2,Math.floor(cl(v)*3))*3].toArray())
 }
 attr(grid,'position',ps);attr(grid,'picture',uv,2);attr(grid,'landing',dest)
 const retina=new T.Points(grid,material(`
 uniform sampler2D human;uniform sampler2D film;uniform float imprint;
 attribute vec2 picture;attribute vec3 landing;
 varying vec3 light;
 void main(){
  float r=length(picture-.5);
  vec3 rgb=mix(texture2D(human,picture).rgb,texture2D(film,picture).rgb,mixBird);
  float grey=dot(rgb,vec3(.3,.59,.11));
  float f=smoothstep(.06,.96,1.-imprint+.14*length(picture));
  vec3 p=mix(position,landing,f);
  p.y+=.18*grey+.065*sin(clock*1.4+picture.x*10.+picture.y*6.);
  p.x+=sin(f*3.14159)*.52*sin(picture.y*8.+clock);
  vec4 v=modelViewMatrix*vec4(sway(p),1.);
  float z=-v.z;
  float m=1.-smoothstep(.4,.55,r);
  light=mix(sqrt(rgb)*vec3(1.31,1.16,.91),vec3(.17,.72,1.),f)*m*att(z)*(.76*pow(1.-f,2.)+.0018);
  gl_Position=projectionMatrix*v;gl_PointSize=clamp(focal*.058/max(z,.4),1.,25.);
 }`,`varying vec3 light;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(light*(1.-smoothstep(.18,.52,r)),1.);}`))
 world.add(retina);retina.frustumCulled=false;retina.renderOrder=5
 uniforms.arc={value:new Float32Array(31)}
 uniforms.returning={value:-100}
 const emerge=flightMemory(world,material,uniforms)
 const poses=[
 [4.4,3.3,13.4, 0,.4,0],[3.7,6.3,11.2, 0,2.3,0],[1.75,9.3,7.93, 0,4.67,0],
 [0,10.2,4.77, 0,5.42,0],[-1.64,8.8,3.36, 0,4.48,0],[-3.86,6,3.7, -.6,2.5,0],
 [-4.44,3.77,3.07, -.4,1,0],[-3.97,1.9,3.33, 0,-.63,0],[-2.66,.08,5.05,0,-2.34,0],
 [-1.41,-1.95,5.97,0,-3.68,0],[.24,-3.68,5.88,0,-3.65,0],[2.0,-4.4,6.1,0,-3.51,0],
 [4.91,-4.73,7.73,0,-2.36,0],[7.92,-3.7,8.36,0,-.84,0],[8.65,-1.4,10.74,0,-.12,0],[6.87,1,12.9,0,.12,0]]
 const curve=j=>new T.CatmullRomCurve3(poses.map(a=>V(...a.slice(j,j+3))),true,'catmullrom',.5)
 const rail=curve(0),sight=curve(3),Y=V(0,1,0)
 let sweep=0
 function fly(cam,aspect,u,angle,panel=0){
   sweep=u
   const q=u*.25,p=rail.getPoint(q),focus=sight.getPoint(q)
   const portrait=cl((1.12-aspect)/.64)
   const zoom=1+portrait*(.21+.22*Math.sin(q*Math.PI)**2+.072*Math.exp(-((u-2.54)**2)/.19))
   p.sub(focus).multiplyScalar(zoom).applyAxisAngle(Y,angle).add(focus)
   // Roll into a diagonal on wider screens, keeping all four layers in the opening frame.
   cam.position.copy(p);cam.aspect=aspect;cam.fov=53+panel*5;cam.lookAt(focus);cam.rotateX(-.064*panel)
   cam.rotateZ(.88*s((aspect-1.06)/.66)*(.61+.39*Math.cos(q*TAU))+.085*Math.sin(q*TAU*2)+.045*Math.cos(q*TAU))
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 let prev=null,layer=null
 function update(a,t,inside,cam,frame,height=720,mixBird=a.human?0:1){
   if(!inside)return
   const U=uniforms
   const evt=a.last,elapsed=evt?Math.max(0,a.time-evt.time):0
   const phase=evt?elapsed/a.period:((t*.9)%1)
   U.clock.value=t;U.pulse.value=phase*4.12;U.tone.value=3-(phase-.72)*11
   U.reward.value=evt?.r||0;U.strike.value=evt?.r?s((phase-.63)*10)*(1-s((phase-1.01)*6)):0
   if(evt?.free){U.pulse.value=-2;U.strike.value=1-s(phase);U.tone.value=3-phase*3}
   U.focal.value=height*.5*cam.projectionMatrix.elements[5]
   U.human.value=frame
   U.mixBird.value=mixBird
   U.imprint.value=s((sweep-.12)/.53)*(1-s((sweep-.82)/.57))
   retina.visible=U.imprint.value>.008
   if(mixBird>0&&retina.visible){
     let idx=a.id%3
     reels.update(a.time,idx,a.id);U.film.value=reels.textures[idx]
   }
   const layers=evt?.layers||a.layers()
   // Trace the dominant contribution to the actual chosen output backwards.
   const out=a.history.findLast(e=>!e.free&&a.time-e.time>=.57*a.period)
   const decision=out??(evt&&!evt.free?evt:null)
   const delay=decision?(a.time-decision.time)/a.period:5
   let j=decision?.action??-1
   const history=decision?.layers||layers
   const path=U.arc.value
   path.fill(0)
   if(j>=0){
     // Crossfade the last response into the new one as the pulse arrives.
     const arrive=s((delay-.57)/.17)
     const previous=arrive<1&&a.history.findLast(e=>!e.free&&e.time<decision.time)
     if(previous)path[28+previous.action]=(1-arrive)*(1-s(((a.time-previous.time)/a.period-1.6)/.67))
     path[28+j]+=arrive*(1-s((delay-1.6)/.67))
     for(let l=2;l>=0;l--){
       const scores=a.weights[l][j].map((w,i)=>Math.abs(w*history[l][i]))
       j=scores.indexOf(Math.max(...scores));path[base[l]+j]=1
     }
   }
   U.returning.value=3-(delay-.74)*4.04
   emerge(sweep,decision?.action??-1,centers,Math.exp(-((delay-.78)**2)/.012))

   for(let l=0;l<4;l++)for(let i=0;i<counts[l];i++){
     const pick=l===3?path[28+i]:0
     U.drive.value[base[l]+i].set(layers[l][i],pick,l)
   }
   if(prev!==evt||layer!==a){
     prev=evt;layer=a
     const ar=g.attributes.connect
     for(let {start,l,n,m} of edges){
       let weight=Math.abs(a.weights[l][m][n]),x=cl(weight*1.44)
       for(let i=start;i<start+64;i++)ar.setW(i,.076+.19*x)
     }
     ar.needsUpdate=true
   }
 }
 function choose(x,y,cam){
   let best=.084,result=-1
   for(let j=0;j<3;j++){
     let p=centers[28+j].clone().project(cam)
     if(p.z>1||p.z<0)continue
     let d=Math.hypot((x-.5-p.x/2)*cam.aspect,y-.5+p.y/2)
     if(d<best){best=d;result=j}
   }
   return result
 }
 return {scene,memories,update,fly,choose}
}
