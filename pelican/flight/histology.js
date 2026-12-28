import * as T from 'three'

// Longitudinal section through a cell. The mouth is an illustrative opening
// in the section, with the same radial clearance as the passage behind it.
export function tissue(parent,seed=51,human=false){
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const r=()=>rng()*2-1, V=(x,y,z)=>new T.Vector3(x,y,z)
  const {PI,sin,cos,exp,max,min,pow}=Math, tau=PI*2, phase=r()*PI
  const color=n=>new T.Color(n)
  const pos=[],index=[],rgb=[]
  function vertex(v,c,d){
    const radius=Math.hypot(v.x,v.y)
    const clearance=radius<.518 ? .518/max(.0001,radius) : 1
    pos.push(v.x*clearance,v.y*clearance,v.z)
    rgb.push(c.r*d,c.g*d,c.b*d)
  }
  function stitch(n){
    const b=pos.length/3-n*2
    for(let i=0;i<n;i++){
      let a=b+i,d=b+(i+1)%n
      index.push(a,a+n,d,d,a+n,d+n)
    }
  }
  // Small ovoids and spine heads share the same surface as the arbor.
  function bud(o,dir,size,length,col,shade,n=4){
    const U=V(dir.z,0,-dir.x)
    if(U.lengthSq()<.0001)U.set(1,0,0)
    U.normalize()
    const W=dir.clone().cross(U)
    for(let k=0;k<4;k++){
      let c=o.clone().addScaledVector(dir,length*[-.18,.52,.84,1][k])
      for(let j=0;j<n;j++){
        const a=j*tau/n,s=size*[.47,.5,1,.01][k]
        vertex(c.clone().addScaledVector(U,s*cos(a)).addScaledVector(W,-s*sin(a)),col,shade*[.5,.78,1,1.11][k])
      }
      if(k)stitch(n)
    }
  }
  const flesh=color(human?0xb26040:0xb86436),ochre=color(0xedbd72),plum=color(0x6e2b26)
  const roots=[],count=human?8:9
  for(let i=0;i<count;i++){
    const a=(i+r()*.23)*tau/count+phase
    roots.push({a,z:r()*.51,w:.7+.3*r()})
  }
  // A continuous folded lip, a darker inner layer and a flared attachment
  // at the base of each of the large branches.
  const buds=[]; const shell=[
    [.67,-.07,.02,.57],[.68,.25,.07,.63],[.66,.48,.08,.57],[.617,.67,.12,.54],
    [.596,.85,.117,.66],[.64,1.016,.14,.84],[.657,1.094,.14,1],
    [.763,1.028,.169,.86],[.90,.89,.11,.84],[1.06,.687,.13,.90],
    [1.22,.37,.14,.94],[1.25,.06,.155,.87],[1.20,-.23,.13,.68],
    [1.11,-.56,.10,.68],[.88,-.899,.079,.55],[.662,-.98,.014,.40]
  ]
  const div=128,steps=5
  for(let i=0;i<=(shell.length-1)*steps;i++){
    const u=i/steps,l=min(shell.length-2,Math.floor(u)),f=u-l
    function at(k){
      const a=shell[max(0,l-1)][k],b=shell[l][k],c=shell[l+1][k],d=shell[min(shell.length-1,l+2)][k]
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)))
    }
    const rad=at(0),dep=at(1),amp=at(2),base=at(3)
    for(let j=0;j<div;j++){
      const a=j*tau/div, t=a+phase
      const frac=.45*sin(3*t+.32*u)+.3*cos(6*t-.21*u)+.15*sin(13*t+.45*u)+.1*cos(26*t-u)
      const sh=.46*sin(2*t-.4*u)+.28*cos(5*t-.26*u)+.13*sin(15*t+.55*u)
      let crease=sin(23*t+6.1*sin(5*t-.14*u)+1.45*u)
      let swell=0
      if(u>7.7&&u<14.65)for(let root of roots)
        swell+=root.w*exp((cos(a-root.a)-1)*32-5*(dep-root.z)**2)*min(1,(u-7.7)*.74,14.65-u)
      const d=max(.525,rad+amp*(frac+.1*crease+.72*sin(2*t+.3))+.41*swell)
      const z=dep+amp*(sh*1.5+.05*crease)
      const c=flesh.clone().lerp(plum,.65*exp(-((u-2)**2)/13)).lerp(ochre,.42*exp(-((u-6.1+sh*.85)**2)/1.8)+.09*(crease+1))
      let v=V(d*cos(a),d*sin(a),z)
      if(i>12&&i<61&&rng()<.048){
        let outward=V(cos(a)*(u<6?-1:1),sin(a)*(u<6?-1:1),u<3?.12:1).normalize()
        let size=.006+.026*rng()**3
         buds.push([v,outward,size,size*(1.25+rng()),rng()<.46?ochre:plum,.58+.48*rng(),6])
      }
      vertex(v,c,base*(.92+.085*crease+.33*frac+.16*sh+.05*r()))
    }
    if(i)stitch(div)
  }
  // Transport each ring's frame along the branch. Children inherit the
  // parent's tangent, then fan and taper in three dimensions.
  function limb(start,axis,length,width,order,background=false){
    const n=background?4:[11,7,5][order]
    const steps=background?12:[34,18,12][order]
    const p=start.clone(),d=axis.clone().normalize()
    let h=V(-d.y,d.x,0).normalize(),b=d.clone().cross(h)
    const noise=r()*PI,side=r()>0?-1:1
    const children=[],yolk=rng()
    const tint=background?color(0x4a6765):flesh.clone().lerp(ochre,.1+order*.17+yolk*.14)
    const distance=length/steps
    for(let i=0;i<=steps;i++){
      const u=i/steps
      if(i){
        const bend=background?.18:order===0?.139:.17
        d.addScaledVector(h,bend*(r()+.68*sin(u*10+noise))).addScaledVector(b,bend*(r()+.48*cos(u*13-noise)))
        const m=Math.hypot(p.x,p.y)
        if(background){
          // Distant arbors skirt the reverse side of the open canal.
          if(m<2.25){
            const out=V(p.x/m,p.y/m,0)
            d.addScaledVector(out,max(0,.26-d.dot(out)))
          }
        }else{
          if(m<1.66)d.addScaledVector(V(p.x,p.y,0),.13)
          d.z*=.958
        }
        d.normalize()
        h.addScaledVector(d,-d.dot(h)).normalize()
        b.crossVectors(d,h)
        p.addScaledVector(d,distance)
      }
      let size=width*(order?(.06+.94*(1-u)**1.2):.024+.8*exp(-18*u)+.176*(1-u))*(1+.1*r()+.11*sin(19*u+noise))
      if(i===steps)size=.001
      for(let j=0;j<n;j++){
        const a=j*tau/n
        const w=size*(1+.09*sin(4*a+noise+i*.37)+r()*.08)
        const q=p.clone().addScaledVector(h,w*cos(a)).addScaledVector(b,-w*sin(a))
        vertex(q,tint,(.74+.18*u+.18*sin(a*3+i*.33)+.10*r())*(background?.86:1))
      }
      if(i)stitch(n)
      if(!background&&i>2&&i<steps&&rng()<(order?.35:.74)){
        let angle=rng()*tau
        let stem=h.clone().multiplyScalar(sin(angle)).addScaledVector(b,cos(angle)).addScaledVector(d,.38*r()).normalize()
        let s=(order?.012:.019)*(.65+.7*rng())
        buds.push([p.clone().addScaledVector(stem,size*.67),stem,s,s*(2+2*rng())+size*.38,ochre,.62+.37*rng(),5])
      }
      if((background?order===0:order<2)&&i!==0&&i<steps-1&&i%(background?5:order?7:5)===0){
        const alt=(children.length%2?1:-1)*side
        const dir=d.clone().multiplyScalar(.83+.23*r()).addScaledVector(h,alt*(.84+.44*r())).addScaledVector(b,.84*r()).normalize()
        let rad=order?size*.75:min(.084,size*.77)
        children.push([p.clone().addScaledVector(dir,-.02),dir,length*(.46+.16*r()),rad,order+1,background])
      }
    }
    children.forEach(row=>limb(...row))
  }
  for(const {a,z,w} of roots){
    limb(V(.89*cos(a),.89*sin(a),z),V(cos(a),sin(a),z+.79*r()),6.5+r()*1.9,.36*w+.116,0)
  }
  for(const {a,z,w} of roots){
    const q=a+r()*.27
    limb(V(1.00*cos(a),1.00*sin(a),z*.7),V(cos(q),sin(q),z-.61*r()),3.5+r(),.079*w+.07,1)
  }
  for(let j=0;j<4;j++){
    let a=(j+.14*r())*PI/2+.42
    let o=V(4.6*cos(a),4.1*sin(a),-4.7-2*rng())
    for(let h=0;h<6;h++){
      let q=(h+.22*r())*tau/6
      limb(o,V(cos(q),sin(q),r()*.34),6+r(),.24,0,true)
    }
  }
  for(const args of buds)bud(...args)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(index);g.computeVertexNormals()
  const m=new T.MeshPhongMaterial({vertexColors:true,shininess:31,specular:0xa58058,side:T.DoubleSide})
  // Tissue granulation is anchored in object space. A fine layer and a
  // coarse cellular one break up the skin at both viewing distances.
  const tex=new Uint8Array(128*128)
  for(let i=0;i<tex.length;i++)tex[i]=rng()*255
  const grain=new T.DataTexture(tex,128,128,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=true;grain.needsUpdate=true
  m.onBeforeCompile=shader=>{
    shader.uniforms.veil={value:grain}
    shader.vertexShader='varying vec3 micro;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmicro=position;')
    shader.fragmentShader='uniform sampler2D veil; varying vec3 micro;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvw=micro.xy+micro.z*vec2(-.37,.64);
      float nucleus=texture2D(veil,uvw*.127).r;
      float grit=texture2D(veil,uvw*.88).r;
      float cortex=texture2D(veil,uvw*2.14).r;
      float plasma=texture2D(veil,uvw*.049).r;
      float ridges=abs(sin(plasma*12.+nucleus*1.54+.45*grit+uvw.x*27.));
      diffuseColor.rgb*=(.44+.52*nucleus+.31*grit+.21*cortex)*(.68+.36*smoothstep(.02,.37,ridges));
      diffuseColor.rgb+=vec3(.15,.068,.034)*(1.-smoothstep(.02,.10,ridges));
      diffuseColor.rgb+=vec3(.089,.067,.045)*smoothstep(.71,.87,plasma);
      diffuseColor.rgb+=vec3(.115,.079,.046)*smoothstep(.78,.96,grit);
    `)
  }
  const body=new T.Mesh(g,m)
  parent.add(body)
  return (t,v=0)=>{
    const phasePulse=sin(t*1.53+phase)*.006
    body.scale.set(1+phasePulse,1-phasePulse*.59,1+phasePulse*.78)
    m.color.setRGB(1+.22*v,1+.36*v,1-.13*v)
  }
}
