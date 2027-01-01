// Galeocerdo. Mouth at the origin. Longitudinal stations measured aft from the lip.
// The whole fish shares one deformable surface, including the webs at the jaw
// corners. A separate ribbon for each tooth keeps the notched cutting profile.
import * as T from 'three'
const {sin,cos,pow,sqrt,PI,exp,min,max}=Math
const {lerp:L,smoothstep:S}=T.MathUtils
const rgb=s=>new T.Color(s)
const V=(...a)=>new T.Vector3(...a)
const mix=(a,b,q)=>a.clone().lerp(b,q)
const station=[
 // station, seam, crown, belly, half beam
 [-.147,.029,.029,.021,0],[-.115,.021,.092,.016,.148],[-.06,.021,.132,.012,.236],
 [0,.02,.161,.011,.278],[.09,.022,.191,-.123,.331],[.26,.034,.253,-.198,.387],
 [.48,.065,.322,-.27,.433],[.69,.075,.377,-.316,.459],[1.07,.083,.459,-.376,.487],
 [1.46,.086,.51,-.405,.481],[1.85,.08,.528,-.409,.447],[2.38,.06,.494,-.369,.395],
 [2.94,.035,.383,-.293,.307],[3.43,.014,.278,-.221,.235],[3.9,.004,.179,-.161,.166],
 [4.23,.003,.125,-.125,.113],[4.39,.003,.119,-.114,.093],[4.56,.03,.147,-.104,.093],
 [4.69,.092,.177,-.008,.05],[4.81,.15,.17,.129,.006]
]
function sample(rows,x){
 const last=rows.length-1
 const i=x>=rows[last][0]?last-1:max(0,rows.findIndex(r=>x<=r[0])-1)
 const a=rows[i],b=rows[i+1],prev=rows[max(0,i-1)],next=rows[min(last,i+2)]
 const d=b[0]-a[0],h=(x-a[0])/d
 return a.map((v,j)=>L(v,b[j],h*h*(3-2*h))+d*h*(1-h)*((1-h)*(b[j]-prev[j])/(b[0]-prev[0])-h*(next[j]-a[j])/(next[0]-a[0])))
}
const dorsal=rgb(0x536066),pale=rgb(0xe6dec9),flank=rgb(0x89928c),band=rgb(0x262c32)
const flesh=rgb(0xab5951),bone=rgb(0xfff2ca),palate=rgb(0x6a2a28),throat=rgb(0x0e0809)
function pigment(d,v){
 const w=d+.027*sin(d*13+v*4)+.013*sin(d*31-v*12)+.085*v*v
 const tooth=.44+.14*sin(3*d)+.18*cos(18*d)
 const ink=S(d,.4,1.2)*S(v,-.39+tooth*.48,tooth*.82)*(1-S(v,.78,.96))
 const bars=ink*(.755*S(cos(w*25),-.12,.87)+.206*S(cos(w*49+sin(v*7)),.25,.91))
 const under=-.25+.24*exp(-pow(d-.04,2)*2.6)+.019*sin(w*34)+.03*sin(w*8)
 const c=mix(flank,dorsal,S(v,under,.76)).lerp(band,bars)
 return c.lerp(pale,1-S(v,under-.24,under+.055)).multiplyScalar(.89+.054*cos(31*w+12*v)+.04*sin(w*19-26*v))
}
export function tiger(){
 const root=new T.Group(),P=[],C=[],F=[],J=[]
 root.name='Galeocerdo'
 function put(x,y,z,col,jaw=0){P.push(x,y,z);C.push(col.r,col.g,col.b);J.push(jaw)}
 function grid(n,m,point,flip=false){
   const a=J.length
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     point(i/n,j/m,i)
     if(!i||!j)continue
     const k=a+i*(m+1)+j
     if(!flip)F.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
     else F.push(k-m-2,k,k-1,k-m-2,k-m-1,k)
   }
 }
 function egg(x,y,z,a,b,c,col,angle=0,n=12,m=9){
   grid(n,m,(u,v)=>{
     const q=PI*(v-.5),p=PI*2*u,i=a*cos(q)*cos(p),h=c*cos(q)*sin(p)
     put(x+i*cos(angle)-h*sin(angle),y+b*sin(q),z+i*sin(angle)+h*cos(angle),col)
   },true)
 }
 // The upper jaw projects past the mouth and shades it. Bottom of snout
 // turns into the palate. Lower lip has its own half-section.
 const hinge=d=>1-S(d,.243,.763)
 function section(d,top){
   let [,y,high,low,w]=sample(station,d)
   if(d<-.06)w=.236*sqrt(max(0,(d+.147)/.087))
   if(!top&&d<.48)w=min(w,.656*sqrt(max(0,d-.008)))
   return {y:y-(top?0:.009*hinge(d)),h:top?high:L(y-.009,min(y-.012,low),S(d,.008,.064)),w}
 }
 const start=top=>top?-.147:.008
 const depth=(u,top)=>u<.25?L(start(top),.46,(4*u)**1.54):L(.46,4.81,(u-.25)/.75)
 for(const top of [true,false]){
   grid(112,26,(u,v)=>{
     const d=depth(u,top),s=section(d,top)
     const p=PI*v,r=pow(max(0,sin(p)),top?.87:.95)
     const mask=(1-S(d,.1,.59))*(1-S((top?r:-r),-.21,.105))
     const col=pigment(d,top?r:-r).lerp(pale,.68*mask)
     put(-d,L(s.y,s.h,r),s.w*cos(p),col,top?0:hinge(d))
   },top)
 }
 const ochre=rgb(0x9a7a51),eye=rgb(0x080f15)
 for(const k of [-1,1]){
   // Eyes recessed into pigmented sockets, upper lid rims and paired nares.
   const d=.199,y=.118,z=.315
   egg(-d,y,k*z,.069,.052,.035,band,-.43*k)
   egg(-d+.003,y,k*(z+.009),.045,.04,.03,ochre,-.43*k)
   egg(-d+.007,y,k*(z+.011),.041,.037,.033,eye,-.43*k)
   egg(-d+.017,y+.013,k*(z+.039),.008,.005,.005,rgb(0xd6e6e6),-.43*k,9,6)
   egg(.067,.046,k*.222,.046,.016,.012,band,-.7*k)
   egg(.081,.047,k*.208,.019,.015,.013,dorsal,-.7*k)
   for(let i=0;i<14;i++){
     const d=-.126+i*.0317,p=.33-.013*i+.024*sin(i*8),s=section(d,true)
     const y=L(s.y,s.h,pow(sin(p),.87)),z=s.w*cos(p)+.0004
     const a=.0027+.001*sin(12.13*i)
     egg(-d,y,z*k,.006,a,a,band,0,6,4)
   }
   for(let i=0;i<5;i++){
     // Five curved slits with raised leading edges.
     grid(11,4,(u,v)=>{
       const p=PI*u,d=.788+.078*i+.041*sin(p)+.049*u+v*sin(p)*.035
       const y=.258-.374*u-.008*i,top=y>section(d,true).y,s=section(d,top)
       const a=Math.asin(pow(min(1,Math.abs((y-s.y)/(s.h-s.y))),top?1/.87:1/.95))
       const z=s.w*cos(a)+.003+sin(p)*.007*sin(PI*v)
       put(-d,y,z*k,v>.39?mix(rgb(0x514142),band,v):flank)
     },k<0)
   }
 }
 // Flow sections of fins. Rounded leading edge and narrow trailing edge.
 function fin(rows,side=0,light=false){
   grid(19,12,(u,v)=>{
     const [,d,h,lead,a,b]=sample(rows,u),p=v*2*PI
     const along=.5-.5*cos(p),x=-d-lead*along
     const r=b*sin(p)*(1.22-.79*along)
     const shade=mix(dorsal,band,.75*S(u,.7,1)+.12*cos(12*u))
     const c=light&&r<0?mix(flank,pale,.68):shade
     if(side)put(x,h+r,side*a,c)
     else put(x,h,r,c)
   },side===-1||(!side&&rows.at(-1)[2]>rows[0][2]))
 }
 for(const k of [-1,1]){
   fin([[0,1.11,-.1,.63,.31,.067],[.17,1.19,-.14,.51,.49,.071],[.58,1.55,-.224,.376,.89,.046],[.9,1.95,-.32,.215,1.16,.022],[1,2.13,-.344,.018,1.22,.002]],k,true)
   fin([[0,2.92,-.133,.4,.15,.04],[.55,3.07,-.202,.271,.36,.028],[1,3.32,-.216,.012,.54,.003]],k,true)
 }
 fin([[0,1.57,.43,.97,0,.103],[.19,1.68,.565,.635,0,.073],[.67,1.967,.854,.293,0,.039],[.94,2.2,1.013,.119,0,.018],[1,2.31,1.033,.01,0,.002]])
 fin([[0,3.58,.169,.39,0,.046],[.43,3.71,.26,.189,0,.037],[1,3.91,.378,.026,0,.003]])
 fin([[0,3.65,-.139,.36,0,.041],[.49,3.8,-.235,.148,0,.029],[1,3.976,-.338,.01,0,.003]])
 fin([[0,4.394,-.011,.455,0,.083],[.19,4.53,.149,.334,0,.078],[.53,4.884,.448,.327,0,.052],[.768,5.234,.672,.205,0,.026],[.836,5.349,.717,.246,0,.024],[1,5.653,.873,.003,0,.001]])
 fin([[0,4.396,.027,.387,0,.081],[.39,4.569,-.204,.302,0,.052],[.88,4.952,-.461,.107,0,.021],[1,5.082,-.513,.005,0,.002]])
 // Both gums roll inward over the lips into a concave palate.
 for(const upper of [true,false]){
   const side=upper?1:-1
   grid(31,26,(u,v)=>{
     const d=depth(u*31/112,upper),s=section(d,upper)
     const z=(v*2-1)*s.w,q=z/.327,p=(d-.415)/.389,r=sqrt(p*p+q*q)
     const edge=S(r,.82,.965),rim=S(r,.79,.918)*(1-S(r,1.04,1.203))
     const y=s.y+side*(1-Math.abs(2*v-1))*(.064*(1-edge)-.018*rim)*S(d,start(upper),start(upper)+.032)
     const c=mix(throat,palate,S(r,.661,.862)).lerp(flesh,S(r,.81,.973))
       .lerp(pale,S(r,.971,1.084))
     put(-d,y,z,c,upper?0:hinge(d))
   },upper)
   for(let i=-13;i<=13;i++){
     const p=i*.102,q=Math.sign(i||1),sz=(1-.26*pow(Math.abs(p)/1.39,2))*(.97+.072*sin(i*15.3))
     const tooth=[[0,0],[.042,0],[.044,.022],[.033,.029],[.036,.038],[.033,.038],[.041,.048],[.038,.048],[.05,.078],[.024,.056],[.008,.027],[0,.02],[0,0]]
     const d=.391-.338*cos(p),z=.305*sin(p),s=section(d,upper)
     const y=s.y-side*.007
     grid(tooth.length-1,2,(u,v,j)=>{
       const [x,h]=tooth[j],g=(x-.022)*q*.74*(1-v*v),lift=(h-.014)*(1-v*v)+.016*v*v
       const tx=-d-g*sin(p)-v*.017*cos(p)+.018*(h/.08)*cos(p),tz=z+g*cos(p)-v*.022*sin(p)
       put(tx,y-side*sz*lift,tz,mix(bone,pale,v*.7),upper?0:hinge(d))
     },upper===!!(q<0))
   }
 }
 // A single folded wall joins the two moving edges far enough forward
 // to conceal the back of the lower jaw when seen through a full gape.
 grid(89,13,(u,v)=>{
   const p=(u-.5)*PI
   const bend=Math.abs(p)-.078*sin(v*PI)
   const rib=S(bend,.41,.698)*(1-S(bend,1.33,1.41))
   const folds=rib*S(cos(bend*34),-.4,.74)
   const d=.279+.152*cos(p),w=.358*sin(p)
   const s=section(d,true),z=w*(1+(-.11-.151*rib+.054*folds)*sin(v*PI))
   const lip=S(Math.abs(p),.621,1.54)
   const c=mix(throat,palate,lip).lerp(flesh,.52*lip+.38*rib).lerp(throat,.93*folds)
   put(-d,s.y-v*.009*hinge(d)+.076*(1-Math.abs(z/s.w))*cos(PI*v),z,c,v*hinge(d))
 })
 for(const k of [-1,1]){
   grid(21,7,(u,v)=>{
     const d=L(.269,.773,u),a=section(d,true),b=section(d,false)
     put(-d,L(a.y,b.y,v),k*(L(a.w,b.w,v)-sin(PI*v)*.048),mix(palate,flank,S(d,.285,.63)).lerp(flesh,S(.274-d,0,.045)),v*hinge(d))
   },k<0)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setAttribute('gape',new T.Float32BufferAttribute(J,1))
 geo.setIndex(F);geo.computeVertexNormals()
 // A fixed, mipmapped grain field follows the undeformed skin. No frame noise.
 const N=192,pat=new Uint8Array(N*N*4)
 let seed=221
 for(let i=0;i<pat.length;i++)pat[i]=255*((seed=seed*16807%2147483647)/2147483647)
 const grain=new T.DataTexture(pat,N,N)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
 grain.generateMipmaps=grain.needsUpdate=true
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.024,roughness:.415})
 const spine=Array.from({length:17},()=>V()),jawAngle={value:0}
 mat.onBeforeCompile=shader=>{
   shader.uniforms.spine={value:spine}
   shader.uniforms.jawAngle=jawAngle
   shader.uniforms.seal={value:grain}
   shader.fragmentShader=`
     varying vec2 salt;
     varying float cavity;
     uniform sampler2D seal;
   `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 pore=texture2D(seal,salt*1.79).rgb-.5;
     vec3 wash=texture2D(seal,salt*.151).rgb-.5;
     diffuseColor.rgb*=1.+.29*pore.x+.18*wash.y+.10*texture2D(seal,salt*.035).x;
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor+=.22*pore.z+.16*wash.x;
     roughnessFactor=mix(roughnessFactor,.96,cavity);
   `).replace('#include <lights_fragment_end>',`
     #include <lights_fragment_end>
     reflectedLight.directSpecular*=1.-.983*cavity;
   `)
   shader.vertexShader=`
     varying vec2 salt;
     varying float cavity;
     attribute float gape;
     uniform vec3 spine[17];
     uniform float jawAngle;
     mat2 turn(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
   `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
     float n=clamp((-position.x-1.01)*(16./4.66),0.,15.999);
     int i=int(n);
     vec3 frame=mix(spine[i],spine[i+1],fract(n));
     mat2 fin=turn(frame.z);
     mat2 jaw=turn(-jawAngle*gape);
     vec3 objectNormal=normal;
     objectNormal.xy=jaw*objectNormal.xy;
     objectNormal.xz=fin*objectNormal.xz;
   `).replace('#include <begin_vertex>',`
     cavity=(1.-smoothstep(.002,.066,color.g))*smoothstep(.0001,.002,color.r-color.g);
     salt=position.xy+position.z*vec2(.814,-.623);
     vec3 transformed=position;
     vec2 pivot=vec2(-.691,.031);
     transformed.xy=jaw*(transformed.xy-pivot)+pivot;
     transformed.xz=vec2(transformed.x,0.)+frame.xy+fin*vec2(0.,transformed.z);
     float flare=smoothstep(-.538,-.038,position.x)*(1.-smoothstep(.037,.153,abs(position.y)));
     transformed.y+=jawAngle*flare*(1.-gape)*(.032-.61*position.z*position.z);
     transformed.y+=jawAngle*flare*gape*(.278*position.z*position.z-.008);
   `)
 }
 const skin=new T.Mesh(geo,mat)
 geo.boundingSphere=new T.Sphere(V(-2.8,0,0),3.42)
 root.add(skin)
 // Integrate sixteen constant-length links. The upper lobe of the
 // caudal fin swings forward as the tail bends, without axial stretch.
 function pose(t,open=0,effort=0){
   jawAngle.value=min(1,max(0,open))*.833
   const step=4.66/16,amp=.423+.584*min(1,max(0,effort))
   let x=0,z=0,angle=0
   for(let i=1;i<=16;i++){
     const u=i/16,a=amp*pow(u,1.8)*sin(t*4.77-u*5.42)
     x+=step*(1-cos(.5*(angle+a)))
     z+=step*sin(.5*(angle+a))
     spine[i].set(x,z,-a)
     angle=a
   }
 }
 return {root,pose}
}
