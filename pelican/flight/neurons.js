import * as T from 'three'

// All positions are in the same space as the camera rail. A fixed seed keeps
// the same synapses on both legs of the flight.
export function neurons(parent,path){
  const V=T.Vector3, tau=Math.PI*2
  let seed=861021
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const range=(a,b)=>a+(b-a)*rand()
  function unit(){
    const z=range(-1,1),a=rand()*tau,r=Math.sqrt(1-z*z)
    return new V(r*Math.cos(a),r*Math.sin(a),z)
  }

  const rail=path.getSpacedPoints(240)
  function axis(z){
    let a=0,b=rail.length-1
    while(b>a+1){
      const k=(a+b)>>1
      if(rail[k].z>z) a=k
      else b=k
    }
    return rail[a].clone().lerp(rail[b],(z-rail[a].z)/(rail[b].z-rail[a].z))
  }
  function clear(p,pad=0){
    p.z=T.MathUtils.clamp(p.z,-26.93+pad,-1.07-pad)
    const c=axis(p.z),d=p.clone().sub(c)
    const r=pad+1.48+.53*(1-T.MathUtils.smoothstep(Math.min(-p.z,28+p.z),3.3,5.4))
    if(d.lengthSq()<r*r) p.copy(c).add(d.setLength(r))
    return p
  }
  const positions=[],indices=[],params=[],fibres=[],hairLight=[],sprites=[],lights=[]
  const sphere=[0,2,5].map(level=>new T.IcosahedronGeometry(1,level).attributes.position)
  function vertex(p,shade,type,phase,light){
    positions.push(p.x,p.y,p.z)
    params.push(shade,type,phase,light)
  }
  function body(p,r,level,shade,phase,light){
    const attr=sphere[level],first=positions.length/3
    // Shared vertices give the lobed membrane a continuous normal.
    const ids=new Map(),q=new V()
    for(let j=0;j<attr.count;j++){
      q.fromBufferAttribute(attr,j)
      const key=Math.round(q.x*1000)+2048*Math.round(q.y*1000)+4194304*Math.round(q.z*1000)
      if(!ids.has(key)){
        ids.set(key,first+ids.size)
        const s=1+.082*Math.sin(4*q.x+phase)*Math.cos(5*q.y-2*q.z)+.055*Math.sin(6*q.z+3*q.y+phase)
        q.multiply(new V(1,.87,1.07)).multiplyScalar(r*s).add(p)
        vertex(q,shade,level?1:.43,phase,light)
      }
      indices.push(ids.get(key))
    }
  }
  function glow(p,r,shade,opacity,kind){
    sprites.push(p.x,p.y,p.z)
    lights.push(r,shade,opacity,kind)
  }
  function filament(points,light){
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j]
      fibres.push(a.x,a.y,a.z,b.x,b.y,b.z)
      hairLight.push(light*(1-(j-1)/points.length),light*(1-j/points.length))
    }
  }
  // Parallel-transported rings keep forks smooth through tight bends.
  function branch(pts,radii,sides,shade,phase,light){
    let normal=unit()
    const tangent=new V(),side=new V(),v=new V()
    pts.forEach((p,i)=>{
      tangent.subVectors(pts[Math.min(i+1,pts.length-1)],pts[Math.max(0,i-1)]).normalize()
      side.crossVectors(tangent,normal).normalize()
      normal.crossVectors(side,tangent).normalize()
      const offset=positions.length/3
      for(let k=0;k<sides;k++){
        const angle=tau*k/sides
        v.copy(p).addScaledVector(normal,radii[i]*Math.cos(angle)).addScaledVector(side,radii[i]*Math.sin(angle))
        vertex(v,shade,0,phase,light)
        if(i){
          const a=offset+k,b=offset+(k+1)%sides
          indices.push(a-sides,b-sides,a,b-sides,b,a)
        }
      }
    })
  }
  // Grow a winding primary dendrite, its thinner daughters and terminal hairs.
  function grow(p,dir,len,r,order,hero,shade,phase,light){
    const count=order===2?(hero?18:13):order===1?(hero?9:7):6
    const pts=[p],radii=[],bias=unit()
    let d=dir.clone(),wobble=unit()
    for(let i=1;i<=count;i++){
      wobble.lerp(unit(),.59)
      d.addScaledVector(wobble,order===2?.33:.56).addScaledVector(dir,.12).addScaledVector(bias,.024).normalize()
      const next=pts[i-1].clone().addScaledVector(d,len/count*range(.77,1.23))
      clear(next,order===2?r*.6+.05:.07)
      if(next.distanceToSquared(pts[i-1])<.0001)break
      pts.push(next)
    }
    if(pts.length<2)return
    if(order===0){
      filament(pts,light)
      if(rand()<.27)glow(pts.at(-1),range(.033,.094),shade,.7*light,1)
      return
    }
    for(let i=0;i<pts.length;i++){
      const t=i/(pts.length-1)
      const root=order===2?1.81*Math.exp(-t*13):.29*Math.exp(-t*12)
      radii.push(r*(root+(.125+.66*(1-t))*(1+.24*Math.sin(2.6*i+phase)+range(-.1,.1))))
    }
    branch(pts,radii,order===2?(hero?7:5):(hero?5:4),shade,phase,light)
    const forks=order===2?(hero?3:2):2
    for(let k=0;k<forks;k++){
      const i=Math.max(1,Math.floor((.22+.76*(k+rand())/forks)*(pts.length-1)))
      const n=pts[i].clone().sub(pts[i-1]).normalize()
      const off=unit()
      off.addScaledVector(n,-off.dot(n)).normalize()
      const fork=n.clone().addScaledVector(off,range(.6,2.6)).normalize()
      grow(pts[i],fork,len*range(.34,.67),radii[i]*.8,order-1,hero,shade,phase,light*.84)
      if(order===2 || rand()<.21){
        const bead=Math.max(.012,radii[i]*range(1.1,1.56))
        body(pts[i],bead,0,shade,phase,light)
        glow(pts[i],bead*5.8,rand()<.078?-1:shade,.56*light,1)
      }
    }
    if(hero && order===2){
      for(let i=3;i<pts.length;i++){
        const end=clear(pts[i].clone().addScaledVector(unit(),range(.08,.21)),.045)
        filament([pts[i],end],light)
        glow(end,range(.03,.083),shade,light*.71,1)
      }
    }
    glow(pts.at(-1),range(.082,.18),rand()<.067?-1:shade,.85*light,1)
  }
  function cell(z,a,dist,r,hero){
    const p=axis(-z).add(new V(dist*Math.cos(a),dist*Math.sin(a),0))
    clear(p,r*1.24)
    const phase=rand()*tau,shade=rand(),light=hero?range(.77,1.05):range(.26,.6)
    body(p,r,hero?2:1,shade,phase,light)
    glow(p,r*7.8,shade,.47*light,0)
    glow(p,r*3.3,shade,.35*light,0)
    const n=hero?7:6
    const rotation=new T.Quaternion().setFromAxisAngle(unit(),rand()*tau)
    for(let j=0;j<n;j++){
      const h=2*(j+.5)/n-1,s=Math.sqrt(1-h*h),az=j*2.4+range(-.25,.25)
      const dir=new V(s*Math.cos(az),s*Math.sin(az),h).applyQuaternion(rotation)
      grow(p.clone().addScaledVector(dir,r*.49),dir,range(2.45,5.65),r*range(.19,.29),2,hero,shade,phase,light)
    }
    for(let j=0;j<(hero?52:16);j++){
      const q=unit().multiply(new V(1,.87,1.07)).multiplyScalar(r*range(.98,1.26)).add(p)
      glow(q,r*range(.045,.19),rand()<.038?-1:shade,range(.47,1.05)*light,1)
    }
  }
  // Hero cells alternate in depth and height like landmarks in the parallax.
  for(const args of [
    [2.8,3.85,3.3,.58],[4.9,.32,2.24,.54],[6.4,2.84,2.57,.67],
    [8,-1.35,2.68,.45],[9.5,1.88,2.27,.57],[11,-.32,2.59,.81],
    [13,3.52,2.36,.53],[14.9,1.11,2.98,.68],[16.2,-.94,2.29,.48],
    [18.1,2.98,2.45,.72],[20.6,.14,2.27,.59],[22.3,-1.96,2.6,.67],
    [24.2,2.06,2.65,.51],[25.5,5.55,3.08,.79]
  ])cell(...args,true)
  for(let i=0;i<26;i++)cell(range(1.95,26.05),i*2.4,range(4.3,9),range(.32,.83),false)
  for(let i=0;i<88;i++){
    const a=rand()*tau,rad=range(5.5,13)
    const p=axis(-range(1.5,26.5)).add(new V(rad*Math.cos(a),rad*Math.sin(a),0))
    glow(p,range(1,4),rand(),.19,0)
    for(let j=0;j<9;j++){
      const d=unit(),pts=[p]
      for(let k=0;k<11;k++){
        d.addScaledVector(unit(),.32).normalize()
        pts.push(clear(pts.at(-1).clone().addScaledVector(d,range(.22,.66)),.1))
      }
      filament(pts,range(.07,.33))
    }
  }
  for(let i=0;i<3950;i++){
    const p=clear(new V(range(-8,8),range(-8,8),range(-26.8,-1.2)),.2)
    glow(p,range(.015,.085),rand()<.028?-1:rand(),range(.15,.82),2)
  }

  const uniforms={clock:{value:0},wave:{value:100}}
  const common=`
    uniform float clock,wave;
    float excitation(float z){
      float x=(z-wave)*.78;
      return exp(-x*x);
    }
    float visibility(float depth){return exp(-.004356*depth*depth);}
    vec3 cyan(float hue){
      return mix(vec3(.025,.69,.82),vec3(.135,.19,.98),hue);
    }
  `
  function material(vertexShader,fragmentShader,additive=false){
    return new T.ShaderMaterial({
      uniforms,vertexShader:common+vertexShader,
      fragmentShader:common+fragmentShader+`
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
      transparent:additive,depthWrite:!additive,
      blending:additive?T.AdditiveBlending:T.NormalBlending
    })
  }
  const tissue=new T.BufferGeometry()
  tissue.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  tissue.setAttribute('cell',new T.Float32BufferAttribute(params,4))
  tissue.setIndex(indices)
  tissue.computeVertexNormals()
  const membrane=material(`
    attribute vec4 cell;
    varying vec3 p,N,E;
    varying vec4 data;
    void main(){
      p=position;
      data=cell;
      N=normalMatrix*normal;
      E=-(modelViewMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*vec4(-E,1.);
    }`,`
    varying vec3 p,N,E;
    varying vec4 data;
    // Smooth value noise in tissue coordinates, stable as the eye moves past.
    float hash(vec3 x){
      x=fract(x*vec3(.1031,.103,.0973));
      x+=dot(x,x.yzx+33.33);
      return fract((x.x+x.y)*x.z);
    }
    float grain(vec3 x){
      vec3 i=floor(x);
      vec3 f=fract(x); f=f*f*(3.-2.*f);
      return mix(
        mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),
        f.z);
    }
    void main(){
      vec3 n=normalize(N),v=normalize(E),l=normalize(vec3(-.5,.69,.42));
      float rim=1.-clamp(dot(n,v),0.,1.);
      float diffuse=.5+.5*dot(n,l);
      float spec=pow(max(0.,dot(n,normalize(l+v))),24.);
      float flash=excitation(p.z);
      float slow=.5+.5*sin(clock*1.6+data.z);
      float impulse=pow(.5+.5*sin(p.z*2.2+p.x*1.4+p.y*.68+clock*3.8+data.z),14.);
      float noise1=grain(p*7.);
      float noise2=grain(p*39.+noise1*1.6);
      float detail=.42+.45*noise1+.28*noise2;
      vec3 ice=cyan(data.x);
      vec3 tint=mix(ice,vec3(1.,.26,.032),flash*(.5+.44*slow));
      vec3 c=tint*(.048+.15*diffuse*diffuse+.58*pow(rim,2.)+.29*impulse)*detail;
      c+=vec3(.55,.87,1.)*(spec*.61+pow(rim,5.)*.24);
      if(data.y>0.){
        // Scattering, a suspended nucleus and an opalescent inner edge.
        float rad=sqrt(max(0.,rim*(2.-rim)));
        float membrane=rad+.115*(noise1-.5)+.043*(noise2-.5);
        float nucleus=1.-smoothstep(.42,.5,membrane);
        float ring=exp(-abs(membrane-.46)*57.);
        float veins=pow(1.-abs(noise2*2.-1.),7.);
        float inclusion=smoothstep(.68,.95,noise2);
        vec3 pearl=mix(tint,vec3(1.,.96,.79),.46+flash*.39);
        c+=data.y*(
          tint*(.19+.19*slow+.25*veins+.6*inclusion+.7*ring)
          +pearl*nucleus*(.23+.45*noise2+.59*pow(1.-rad,3.)+.45*slow+.69*flash)
          +vec3(.46,.78,1.)*(ring*.43+spec*.71+inclusion*.33));
      }
      c*=data.w*(.92+.13*slow+.83*flash);
      c=mix(vec3(.00061,.00273,.00972),c,visibility(length(E)));
      gl_FragColor=vec4(c,1.);
    `)
  parent.add(new T.Mesh(tissue,membrane))

  const fine=new T.BufferGeometry()
  fine.setAttribute('position',new T.Float32BufferAttribute(fibres,3))
  fine.setAttribute('strength',new T.Float32BufferAttribute(hairLight,1))
  const hair=material(`
    attribute float strength;
    varying vec4 light;
    void main(){
      vec4 mv=modelViewMatrix*vec4(position,1.);
      float x=excitation(position.z);
      light=vec4(mix(vec3(.068,.34,.92),vec3(1.,.31,.06),x),
        strength*visibility(length(mv.xyz))*(.62+x*.34));
      gl_Position=projectionMatrix*mv;
    }`,`
    varying vec4 light;
    void main(){
      gl_FragColor=light;
    `,true)
  parent.add(new T.LineSegments(fine,hair))

  // Instanced billboards avoid device point-size limits on nearby halos.
  const mist=new T.InstancedBufferGeometry()
  mist.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3))
  mist.setIndex([0,1,2,0,2,3])
  mist.setAttribute('center',new T.InstancedBufferAttribute(new Float32Array(sprites),3))
  mist.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(lights),4))
  mist.instanceCount=sprites.length/3
  const sparkle=material(`
    attribute vec3 center;
    attribute vec4 lamp;
    varying vec2 st;
    varying vec4 light;
    varying float sharp;
    void main(){
      vec3 q=center;
      float a=dot(q,vec3(17.32,3.74,-7.1));
      float x=excitation(q.z);
      float blink=.5+.5*cos(a+clock*(1.5+sin(a)));
      if(lamp.w>1.5) q+=.13*vec3(sin(.33*clock+a),cos(.29*clock+a),sin(.4*clock-a));
      vec4 mv=modelViewMatrix*vec4(q,1.);
      sharp=step(.5,lamp.w);
      vec3 color=lamp.y<0.?vec3(1.,.26,.037):mix(cyan(lamp.y),vec3(1.,.24,.018),x*(.76+.21*blink));
      light=vec4(color,lamp.z*(.58+.52*blink+.71*x)*visibility(length(mv.xyz)));
      mv.xy+=position.xy*lamp.x*(.89+.15*blink+.32*x);
      st=position.xy*2.;
      gl_Position=projectionMatrix*mv;
    }`,`
    varying vec2 st;
    varying vec4 light;
    varying float sharp;
    void main(){
      float d=dot(st,st);
      float glow=max(0.,exp(-4.9*d)-.0075);
      float core=sharp*exp(-29.*d);
      gl_FragColor=vec4(light.rgb+core*.44,light.a*(glow*(1.-sharp*.41)+core));
    `,true)
  const halos=new T.Mesh(mist,sparkle)
  halos.frustumCulled=false
  parent.add(halos)
  return (time,progress=-1)=>{
    uniforms.clock.value=time
    uniforms.wave.value=progress<0?100:path.getPointAt(Math.min(progress,1)).z
  }
}
