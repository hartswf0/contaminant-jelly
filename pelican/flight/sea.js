import * as T from 'three'
export function wave(x,z,t){
 const u=x+5.8*t,v=z+4.6*t
 return .78*Math.sin(.107*u+.169*v-t*1.31)+.32*Math.sin(.084*u-.247*v-t*1.6)+.21*Math.sin(.47*u+.214*v-t*2.05)
}
export function ocean(scene){
 const rings=scene.userData.foam=Array.from({length:7},()=>new T.Vector4(0,0,0,0))
 const shade=scene.userData.shade=new T.Vector4(0,0,0,0)
 let seed=473;const n=256,arr=new Uint8Array(n*n*4)
 for(let j=0;j<arr.length;j++)arr[j]=255*((seed=seed*16807%2147483647)/2147483647)
 const tex=new T.DataTexture(arr,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 const U={nearWater:{value:new T.Vector2()},foot:{value:shade},rings:{value:rings},after:{value:-1},shipInv:{value:new T.Matrix4},clockS:{value:0},hull:{value:new T.Vector2},noiseMap:{value:tex}}
 const env=`
 uniform float clockS;
 uniform sampler2D noiseMap;
 const vec3 sun=normalize(vec3(-.76,.325,-.56));
 vec3 sky(vec3 d){
 float h=max(0.,d.y);
 vec3 a=mix(vec3(.951,.809,.683),vec3(.27,.546,.72),smoothstep(-.02,.44,pow(h,.76)));
 a=mix(a,vec3(.08,.25,.41),smoothstep(.25,1.,h));
 vec2 q=d.xz/(h+.072)*.083+clockS*vec2(.00065,.00038);
 vec4 low=texture2D(noiseMap,q*.062);
 q+=(low.yz-.5)*.047;
 float haze=low.x*.5+texture2D(noiseMap,q*.145).y*.27+texture2D(noiseMap,q*.32).x*.15+texture2D(noiseMap,q*.79).z*.08;
 float s=max(0.,dot(d,sun));
 vec3 vapor=mix(vec3(.75,.679,.635),vec3(.998,.961,.857),smoothstep(.37,.65,haze));
 a=mix(a,vapor,smoothstep(.355,.69,haze)*smoothstep(0.,.115,h)*.77);
 return a+vec3(1.,.665,.304)*(.212*pow(s,9.)+.295*pow(s,150.)+1.5*smoothstep(.99973,.99993,s));}
 `
 // The palette is authored in display space. Decode it once so direct
 // projection and the sRGB render target in the clerk's monitor agree.
 const output=`
 vec3 rgb=clamp(gl_FragColor.rgb,0.,1.);
 gl_FragColor.rgb=mix(pow((rgb+.055)/1.055,vec3(2.4)),rgb/12.92,vec3(lessThanEqual(rgb,vec3(.04045))));
 #include <colorspace_fragment>
 `
 const dome=new T.Mesh(new T.SphereGeometry(1800,28,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 dir;void main(){dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,fragmentShader:env+`varying vec3 dir;void main(){gl_FragColor=vec4(sky(normalize(dir)),1.);${output}}`}))
 dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome)
 const vert=`
 uniform float clockS;
 varying vec3 pt;
 varying vec2 slope;uniform vec2 nearWater;
 void main(){
 vec3 p=position;float t=clockS;p.xz+=nearWater;
 vec2 q=p.xz+vec2(5.8*t,4.6*t);
 vec3 a=vec3(dot(q,vec2(.107,.169))-t*1.31,dot(q,vec2(.084,-.247))-t*1.6,dot(q,vec2(.47,.214))-t*2.05);
 vec3 amp=vec3(.78,.32,.21);
 p.y+=dot(sin(a),amp);
 vec3 w=cos(a)*amp;
 slope=vec2(dot(w,vec3(.107,.084,.47)),dot(w,vec3(.169,-.247,.214)));
 pt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
 const frag=env+`
 varying vec3 pt;
 varying vec2 slope;
 uniform vec4 rings[7];uniform vec4 foot;uniform float after;uniform vec2 hull;uniform mat4 shipInv;
 void main(){
 vec3 inside=(shipInv*vec4(pt,1.)).xyz;
 if(inside.x>7.7&&inside.x<24.4&&abs(inside.z)<6.96)discard;
 vec3 v=cameraPosition-pt;float d=length(v);v/=d;float t=clockS;
 vec2 q=pt.xz;
 vec2 r=(q-hull);float x=r.y,z=abs(r.x),behind=max(0.,52.-x);
 q+=vec2(5.8*t,4.6*t);vec2 u=vec2(q.x*.93+.52*q.y,q.y-.35*q.x);
 vec4 A=texture2D(noiseMap,(u+vec2(t*.87,t*1.8))*.024);
 vec4 B=texture2D(noiseMap,(u*vec2(1.,2.6)-t*1.21)*.0073);
 vec4 C=texture2D(noiseMap,(u-vec2(t,-t)*2.)*.00213);
 // Cross-swell and capillary ripples only perturb the reflection. Keep
 // the three displacement waves in sync with the spray and ship.
 vec4 D=texture2D(noiseMap,(vec2(u.x-u.y,u.y+u.x)-vec2(t*.52,t))*.00034);
 vec4 micro=texture2D(noiseMap,(u*vec2(1.,2.)+t*vec2(.3,1.25))*.089);
 float farSea=smoothstep(218.,610.,d);
 vec2 b=(A.rg-.5)*.096+(B.rg-.5)*.141+(C.rb-.5)*.136+(D.xy-.5)*.203;
 b+=(micro.rg-.5)*.085*(1.-smoothstep(4.,30.,d));
 b-=slope*(1.-.84*farSea+.38*(D.a-.5));
 vec3 N=normalize(vec3(b.x,1.,b.y));
 vec3 reflected=reflect(-v,N);
 float glitter=pow(max(0.,dot(normalize(v+sun),N)),158.);
 float face=clamp(dot(v,N),0.,1.);
 float rim=pow(1.-face,3.);
 float height=pt.y+44.;
 float shade=.132+.38*dot(N,sun)+(.123-.10*farSea)*height+.166*(D.b-.5);
 vec3 col=mix(vec3(.012,.083,.142),vec3(.077,.392,.433),clamp(shade,0.,1.));
 vec3 skyTint=mix(vec3(.67,.795,.827),vec3(.29,.534,.675),smoothstep(.03,.95,reflected.y));
 col=mix(col,skyTint,rim*.68)+vec3(1.,.817,.56)*glitter*.709;
 float wake=0.;
 if(x<55.&&z<120.){
 float n=C.z*.49+B.b*.22+A.b*.08+D.z*.21;
 float w=min(7.,.31*behind)+.163*behind;
 float streak=z-w+(n-.5)*min(24.,behind*.25);
 float width=1.32+behind*.021;
 float ridge=1.-smoothstep(.1,width,abs(streak));
 float froth=1.-smoothstep(0.,2.7*width,abs(streak+.74*width));
 float bubbles=smoothstep(.32,.74,.45*C.a+.34*B.a+.21*A.a);
 wake=.625*ridge+froth*(.16+.61*bubbles);
 wake+=smoothstep(37.,58.,-x)*(1.-smoothstep(0.,6.+behind*.045,z))*(.24+.59*n+.56*bubbles);
 wake*=smoothstep(0.,5.,behind)*(1.-smoothstep(95.,330.,behind));
 float seam=abs(z-min(7.32,.39*behind)+(n-.5)*2.5);
 float nearShip=(1.-smoothstep(48.,54.,abs(x)));
 wake+=nearShip*(1.-smoothstep(.08,1.63+bubbles,seam))*(.51+n+.38*bubbles);
 col*=1.-.65*nearShip*(1.-smoothstep(7.,15.+n*6.,z));
 col=mix(col,vec3(.16,.49,.507),.34*froth*smoothstep(0.,9.,behind)*(1.-smoothstep(90.,280.,behind)));}
 if(dot(foot.zw,foot.zw)>.5&&d<70.){
   vec2 f=pt.xz-foot.xy+N.xz*.27;
   float along=-dot(f,foot.zw),across=abs(dot(f,vec2(-foot.w,foot.z)));
   float band=(1.-smoothstep(.38,.92,across+.068*along))*(1.-smoothstep(0.,4.8,abs(along-1.9)));
   col*=1.-.68*band;
 }
 if(rings[0].w>0.&&d<130.){
   for(int j=0;j<7;j++){
    vec4 p=rings[j];if(p.w<=0.)break;
    float rho=length(pt.xz-p.xy+N.xz*.38);
    float d0=rho-p.z+(.38+.18*p.z)*(B.a-.5);
    float circle=1.-smoothstep(.04,.32+.14*p.z,abs(d0));
    float boiling=(1.-smoothstep(.02,.96,rho/p.z))*smoothstep(.17,.76,C.a*.62+B.z*.38);
    wake+=p.w*(circle*(.21+.87*C.r)+boiling*.87);
   }
 }
 float white=smoothstep(.94,1.36,height)*smoothstep(.41,.78,B.z*.48+C.a*.52);
 col=mix(col,vec3(.905,.978,.952),clamp(wake*(.36+.52*A.a+.27*B.a)+white*.39,0.,.98));
 if(after>=0. && after<5.){
   vec2 patchUV=inside.xz-vec2(15.,-9.);
   float dist=length(patchUV);
   float ring=abs(dist-2.-after*9.+(A.a-.5)*1.5);
   float wash=(1.-smoothstep(0.,1.6+.86*after,ring))*smoothstep(.04,.25,after)*(1.-smoothstep(.24,2.3,after));
   col=mix(col,vec3(.93,.98,.99),wash*(.39+.58*C.y));
   float streak=exp(-abs(patchUV.x+.48*patchUV.y+(A.r-.5)*4.)*.27-dist*.069);
   float glint=streak*(.27+.93*B.r+.42*A.y)*exp(-after*1.07);
   col+=vec3(1.,.43,.068)*glint*2.26;
 }
 gl_FragColor=vec4(mix(col,vec3(.94,.843,.73),smoothstep(.0,1.,1.-exp(-.00117*d))),1.);
 ${output}
 }`
 const plane=new T.PlaneGeometry(2,2,228,200);plane.rotateX(-Math.PI/2)
 let att=plane.attributes.position
 for(let j=0;j<att.count;j++){
 const u=att.getX(j),v=att.getZ(j)
 att.setXYZ(j,u*(74+2525*u**8),-44,v*(64+2520*v**8))
 }
 scene.userData.focus=U.nearWater.value
 let water=new T.Mesh(plane,new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}))
 water.frustumCulled=false;scene.add(water)
 return (t,ship,after=-1)=>{
 for(const r of rings)r.w=0
 shade.set(0,0,0,0)
 U.nearWater.value.set(-162,-89)
 U.after.value=after
 U.clockS.value=t;const x=-219+8*Math.sin(t*.081),z=-135+23*Math.sin(t*.099)
 U.hull.value.set(x,z)
 ship.position.set(x,-44+.44*Math.sin(.107*(x+5.8*t)+.169*(z+4.6*t)-t*1.31)+.16*Math.sin(.084*(x+5.8*t)-.247*(z+4.6*t)-t*1.6),z)
 ship.rotation.set(.044*Math.sin(t*1.3),-Math.PI/2,.013*Math.cos(t*1.03), 'YXZ')
 ship.updateMatrixWorld(true);U.shipInv.value.copy(ship.matrixWorld).invert()
 }
}
