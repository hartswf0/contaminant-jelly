import * as T from 'three'

// The flock is rigged in centimetres. X runs from bill to tail and the
// starboard wing is mirrored only after it has been bent at the wrist.
const {sin,cos,PI,max,min,exp}=Math, tau=2*PI, tint=h=>new T.Color(h)
const S=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const feathers=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x51535b,shininess:29})
const silk=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x677e8e,shininess:16})
function palette(){
 const xyz=[],rgb=[],index=[]
 function grid(rows,cols,f){
   const base=xyz.length/3
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const [x,y,z,h,k=1]=f(j/rows,i/cols,j,i),v=base+j*(cols+1)+i
     xyz.push(x,y,z);const c=typeof h==='number'?tint(h):h
     rgb.push(c.r*k,c.g*k,c.b*k)
     if(i<cols&&j<rows)index.push(v,v+1,v+cols+1,v+1,v+cols+2,v+cols+1)
   }
 }
 function sphere(h,x,y,z,w,r,d,n=10){
   grid(7,n,(t,a)=>[x-w*cos(PI*t),y+r*sin(PI*t)*cos(tau*a),z+d*sin(PI*t)*sin(tau*a),h])
 }
 function form(rings,n=22){
   grid((rings.length-1)*2,n,(u,v,j,i)=>{
     const q=min(rings.length-2,Math.floor(j*.5)),s=j*.5-q
     const [x,y,w,d]=rings[q].slice(0,4).map((b,k)=>{
       const a=rings[max(0,q-1)][k],c=rings[q+1][k],e=rings[min(q+2,rings.length-1)][k]
       return b+.5*s*(c-a+s*(2*a-5*b+4*c-e+s*(3*(b-c)+e-a)))
     })
     const h=tint(rings[q][4]).lerp(tint(rings[q+1][4]),s)
     return [x,y+w*cos(v*tau),d*sin(v*tau),h,1+.052*sin(i*135+j*14)+.08*cos(v*tau)]
   })
 }
 function bake(parent,m=feathers){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(index);g.computeVertexNormals()
   const part=new T.Mesh(g,m);parent.add(part);return part
 }
 return {sphere,form,bake,grid}
}
function body(rig,id){
 const a=palette(),b=palette()
 let grey=[0x95a4b6,0x8291a5,0xaeb4bd][id],blue=[0x485565,0x374758,0x565e70][id]
 a.form([[-10.2,2.34,.2,.2,blue],[-9.4,1.82,1.68,1.65,blue],[-8.5,1.32,2.24,2.08,0x337577],
   [-7.52,.65,2.8,2.46,0x417775],[-6.6,.07,3.28,2.77,0x3e8682],[-5.38,-.32,3.52,3.15,0x605672],
   [-4.13,-.59,3.55,3.41,0x707389],[-2.3,-.73,3.49,3.68,0x8494ab],[.25,-.81,3.27,3.6,grey],
   [3.2,-.71,2.73,3.23,grey],[5.53,-.39,2.04,2.52,0xbbc5cc],[7.59,-.13,1.3,2.17,0xa9b4c0],[9,.04,.04,.17,0x6c7581]])
 for(let k of [-1,1]){
   // Tarsi tucked beneath the vent.
   a.sphere(0x894e51,5.24,-2.02,k*1.26,1.83,.27,.31)
   for(let j=-1;j<=1;j++)a.sphere(0x9c5f64,7.03,-1.89,k*1.26+j*.22,1.2-.18*Math.abs(j),.13,.12,7)
 }
 a.bake(rig,silk)
 const head=new T.Group()
 rig.add(head);head.position.set(-8.7,1.73,0)
 b.form([[-4.54,1,.16,.29,blue],[-4.02,1.14,1.37,1.56,blue],[-3.35,1.26,1.92,1.96,blue],
 [-2.31,1.39,2.15,2.16,blue],[-1.3,1.26,2.13,2.11,blue],[-.28,.8,1.87,1.97,0x4d6572],
 [.65,.46,1.33,1.54,0x34636e],[1.17,.06,.23,.39,0x335855]])
 b.form([[-7.24,.12,.04,.025,0x151821],[-6.9,.37,.29,.23,0x313443],[-5.84,.64,.42,.58,0x393846],
 [-4.52,.78,.63,.86,0x37323b],[-3.95,.63,.29,.57,blue]],12)
 for(let k of [-1,1]){
   b.sphere(0xe8dfcd,-4.87,1.28,k*.36,.72,.416,.391)
   b.sphere(0xbd9781,-2.97,1.48,k*2.024,.638,.64,.167)
   b.sphere(0xff9b25,-2.97,1.48,k*2.16,.511,.518,.141)
   b.sphere(0x161624,-3.06,1.5,k*2.259,.313,.311,.091)
   b.sphere(0xfffdf1,-3.16,1.63,k*2.344,.091,.092,.037,7)
 }
 b.bake(head)
 const fan=new T.Group();rig.add(fan);fan.position.set(5.25,-.61,0)
 const tail=palette()
 for(let j=0;j<12;j++){
   const q=(j-5.5)/5.5
   tail.grid(8,4,(s,u)=>{
     const f=u*2-1
     return [(11.19-.9*q*q)*s-.33*f*f,.5*s+.202*cos(3*q)+.1*(1-f*f),
       q*(.71+4.23*s)+f*(.56+.09*s),s>.73?(s===1?0x657183:0x283044):0x707789,
       1-.2*f*f+(u===.5?.09:0)]
   })
 }
 tail.bake(fan)
 return {head,fan}
}
function wing(parent,side,id){
 const a=palette(),dove=[0xa6b1c4,0x8c9eab,0xb6c0cb][id]
 // Remiges fan from the ulna and hand. Each blade carries a raised shaft,
 // a rounded tip and a dark inner vane.
 function vane(x,z,tx,tz,w,y,h,bar=false){
   let X=tx-x,Z=tz-z,span=Math.hypot(X,Z)
   a.grid(9,4,(s,u)=>{
     const v=u*2-1,length=s*(1-.046*v*v),q=w*v*(.75+.31*sin(s*PI)-.44*s**8)
     const shade=1-.27*v*v+(u===.5?.1:0)-.32*s*s
     const hue=bar&&s>.62&&s<.9?0x293143:h
     return [x+X*length+Z*q/span,y+.21*(1-v*v)+.32*sin(s*PI)-.3*s*s,z+Z*length-X*q/span,hue,shade]
   })
 }
 for(let j=0;j<10;j++){
   const f=j/9
   vane(-3.8+3.1*f,12.6-.73*f,-.57+11.15*Math.pow(f,.84),26.93-10.18*f*f,1.13+.26*f,
      -.47+j*.04,j<5?0x4d576c:0x687589)
 }
 for(let j=0;j<12;j++){
   const f=j/11
   vane(-2.83+.51*f,12.44-12*f,10.69-1.16*f,16.35-15.97*f,1.31,-.07+.02*j,0x758093,true)
 }
 // Dorsal coverts overlap the wing roots and carry twin black bars.
 for(let j=0;j<16;j++){
   const f=j/15
   vane(-4.84+.8*f,14.63*f,5.85-f*2.7,17.45*f,1.34,.38+.05*j/16,dove,true)
 }
 for(let j=0;j<13;j++){
   const f=j/12
   vane(-5.14,14.22*f,.92+1.47*f,15.25*f,1.3,.72,dove)
 }
 a.grid(18,10,(s,u)=>{
   const edge=-5.4+.71*sin(s*PI)+2.88*s*s
   return [edge+(4.57-.44*s)*u,1.08*(1-s**4)*sin(u*PI)+.36-.32*s,s*17.1,dove,.83+.31*sin(PI*u)]
 })
 const material=feathers.clone(),blade=a.bake(parent,material)
 blade.scale.z=side;blade.position.set(-.88,.76,side*2.1)
 blade.frustumCulled=false
 // Each strip is continuous over both joints. The inner and outer fans
 // share the same bend field, so overlapping vanes do not detach.
 const rise={value:new T.Vector3()},reach={value:new T.Vector3()},flex={value:new T.Vector2()}
 material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{rise,reach,flex})
   shader.vertexShader='uniform vec3 rise,reach; uniform vec2 flex;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     float wingSpan=position.z;
     float sweep=smoothstep(8.,26.,wingSpan);
     float twist=.034+flex.y*sweep;
     float innerBend=smoothstep(6.,8.,wingSpan);
     float outerBend=smoothstep(13.,15.,wingSpan);
     vec3 bone=vec3(1.-innerBend,innerBend-outerBend,outerBend);
     float Y=dot(bone,rise),Z=dot(bone,reach);
     objectNormal=vec3(normal.x-normal.y*twist,normal.y*Z+normal.z*Y,normal.z*Z-normal.y*Y);
    `)
    .replace('#include <begin_vertex>',`
     vec3 arm=vec3(min(wingSpan,7.),clamp(wingSpan-7.,0.,7.),max(wingSpan-14.,0.));
     float depth=position.y+position.x*twist;
     vec3 transformed=vec3(position.x+sweep*flex.x,dot(arm,rise)+depth*Z,dot(arm,reach)-depth*Y);
    `)
 }
 // Elbow and wrist lag the power stroke; the outer fan folds on recovery.
 return (phase,drive,bank)=>{
   const beat=phase+side*.039
   const a=.136+drive*(.87*sin(beat)+.078*cos(2*beat))+side*bank
   const b=.093+drive*(1.03*sin(beat-.36)+.07*cos(beat*2))
   const c=-.044+drive*(1.27*sin(beat-.65)-.11*cos(beat*2))
   const fold=drive*S(cos(beat-.25),-.1,.81)
   rise.value.set(sin(a),sin(b),sin(c))
   reach.value.set(cos(a),cos(b),cos(c))
   flex.value.set(fold*4+.68*sin(beat)*drive,drive*cos(beat)*.33)
 }
}
export function release(){
 const root=new T.Group();root.visible=false
 const birds=[[-.2,0,.28],[.167,.308,-.224],[.301,-.287,-.038]].map(([x,y,z],id)=>{
   const rig=new T.Group();root.add(rig)
   rig.scale.setScalar([.01,.00964,.0101][id])
   const {head,fan}=body(rig,id),left=wing(rig,-1,id),right=wing(rig,1,id)
   return t=>{
     const u=t+id*2.704
     // Slow-motion wingbeat with short glides at different times.
     const phase=tau*([2.68,2.95,2.52][id]*t+.079*sin(2.38*u))+id*1.42
     const drive=.054+.946*S(cos(u*1.39+.18*sin(t*1.85)),-.71,-.03)
     const bank=.107*sin(u*1.55)+.068*cos(u*.87)
     rig.position.set(x+.049*sin(.81*u)+.019*cos(1.22*u),
       y+.053*sin(1.24*u)+.013*cos(2.28*u)-.012*drive*sin(phase-.4),z+.056*cos(.96*u))
     rig.rotation.set(bank,.136*cos(1.78*u),-.024+.039*cos(1.04*u)+.046*drive*cos(phase),'YXZ')
     left(phase,drive,bank*.27);right(phase,drive,bank*.27)
     fan.rotation.z=.053+.087*drive*sin(phase-.73)
     fan.rotation.y=.071*cos(u*1.2)
     fan.scale.z=.89+.18*drive+.14*sin(u*1.49)
     head.rotation.y=.152*cos(.8*u)+.05*sin(.46*u)
     head.rotation.z=-.67*rig.rotation.z+.021*drive*cos(phase+.64)
   }
 })
 function pose(t){for(const move of birds)move(t)}
 pose(0)
 return {root,pose}
}
