import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,mesh,V,box,pipe} from './model.js'

// Each joint owns a single vertex-painted mesh, including its small fittings.
const cloth=new T.MeshLambertMaterial({vertexColors:true})
const paint=c=>({color:new T.Color(c)})
const ink=paint(0x231f29), trim=paint(0x535660), brass=paint(0xeac377), ivory=paint(0xfff3da)
const sides=[-1,1], up=V(0,1,0)
function fuse(p){
  p.updateWorldMatrix(true,true)
  const inv=p.matrixWorld.clone().invert(), gs=[]
  p.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
    g.deleteAttribute('uv')
    const rgb=new Float32Array(g.attributes.position.count*3)
    for(let j=0;j<rgb.length;j+=3)o.material.color.toArray(rgb,j)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    gs.push(g);o.geometry.dispose()
  })
  p.clear()
  mesh(p,mergeGeometries(gs),cloth)
  gs.forEach(g=>g.dispose())
}
function oval(p,c,x,y,z,w,h,d){
  let o=mesh(p,new T.SphereGeometry(1,14,10),c,x,y,z)
  o.scale.set(w,h,d)
  return o
}
function taper(p,m,r,s,a,b){
  const d=V(...b).sub(V(...a))
  let o=mesh(p,new T.CylinderGeometry(s,r,d.length(),12),m)
  o.position.copy(d).multiplyScalar(.5).add(V(...a))
  o.quaternion.setFromUnitVectors(up,d.normalize())
  return o
}
// Horizontal sections give the jaw, forehead, shoulders and waist their own contours.
function contour(p,c,rows){
  const pos=[],index=[],n=24
  rows.forEach(([y,w,d,z],k)=>{
    for(let i=0;i<n;i++){
      const u=i*2*Math.PI/n
      pos.push(w*Math.sin(u),y,z+d*Math.cos(u))
      if(k){
        const a=(k-1)*n+i,b=(k-1)*n+(i+1)%n
        index.push(a,b,a+n,b,b+n,a+n)
      }
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(index);geo.computeVertexNormals()
  mesh(p,geo,c)
}
function seat(p,uniform){
  taper(p,trim,.047,.038,[0,.07,0],[0,.403,0])
  taper(p,ink,.055,.055,[0,.08,0],[0,.217,0])
  for(let i=0;i<5;i++){
    const b=group(p); b.rotation.y=i*Math.PI*.4
    box(b,trim,0,.098,.15,.042,.03,.295,.008).rotation.x=.12
    for(const s of sides) taper(b,ink,.034,.034,[s*.005,.034,.28],[s*.023,.034,.28])
    taper(b,trim,.016,.016,[0,.034,.28],[0,.079,.28])
  }
  box(p,ink,0,.384,0,.456,.057,.445,.023)
  box(p,uniform,0,.433,0,.47,.087,.46,.04)
  pipe(p,trim,.024,[0,.37,0],[0,.38,-.217],[0,.495,-.27],[0,.765,-.271])
  box(p,ink,0,.75,-.229,.435,.275,.059,.029).rotation.x=-.11
  box(p,uniform,0,.75,-.197,.452,.275,.082,.038).rotation.x=-.11
  for(const s of sides){
    box(p,trim,s*.104,.75,-.263,.17,.017,.012,.004)
    oval(p,brass,s*.178,.75,-.27,.006,.006,.003)
  }
}
function head(p,h,skin,hair,accent){
  const shade=paint(h?0xd88769:0x8c4737)
  contour(p,skin,[[-.119,0,0,.051],[-.115,.036,.049,.04],[-.091,h?.064:.077,.08,.016],
    [-.049,.089,.101,-.001],[-.021,.097,.107,-.004],[.012,.096,.103,-.003],
    [.059,.099,.105,-.006],[.096,.074,.08,-.01],[.124,0,0,-.013]])
  oval(p,hair,0,.035,-.049,.108,.108,.094)
  oval(p,hair,0,.085,-.012,.11,.075,.114)
  if(h){
    oval(p,hair,-.024,.098,.049,.105,.048,.067).rotation.z=.39
    oval(p,hair,.073,.08,.045,.048,.048,.054)
    oval(p,brass,0,.092,-.135,.065,.059,.035).rotation.x=-.45
    oval(p,hair,0,.107,-.171,.085,.072,.066)
    for(let i=-2;i<=2;i++)
      pipe(p,paint(0x635057),.002,[i*.025,.16,-.17],[i*.027,.114,-.235+.006*i*i],[i*.021,.052,-.197])
  }else{
    for(let i=0;i<12;i++){
      let a=i*Math.PI/6
      oval(p,hair,.075*Math.sin(a),.096+.015*Math.cos(3*a),.08*Math.cos(a)-.01,.05,.051,.05)
    }
    oval(p,hair,-.025,.145,.018,.094,.054,.089).rotation.z=-.2
  }
  for(const s of sides){
    oval(p,hair,s*.088,.034,-.001,.026,.07,.064).rotation.x=.27
    oval(p,skin,s*.095,-.023,.006,.021,.032,.019)
    oval(p,shade,s*.109,-.024,.01,.008,.021,.013)
    if(h)oval(p,brass,s*.103,-.05,.014,.009,.01,.009)
    const a=group(p,s*.036,0,.094)
    a.rotation.y=s*.325
    oval(a,ink,0,0,0,.011,.014,.005)
    oval(a,accent,0,-.001,.004,.008,.009,.003)
    oval(a,ink,0,0,.006,.005,.007,.002)
    oval(a,ivory,-.002,.005,.008,.0028,.003,.0016)
    pipe(a,hair,h?.0035:.0055,[-s*.019,.024,.004],[s*.004,.03+(s<0?.004:0),.004],[s*.021,.026,.001])
    if(h){
      let rim=mesh(a,new T.TorusGeometry(.03,.0036,7,26),ink,0,0,.013)
      rim.scale.y=.82
      pipe(p,ink,.0034,[s*.063,.007,.097],[s*.095,.008,.079],[s*.103,.009,.008])
    }
  }
  oval(p,skin,0,-.021,.098,.014,.024,.017).rotation.x=-.26
  oval(p,shade,0,-.034,.115,.014,.009,.009)
  if(h)pipe(p,brass,.0028,[-.014,.004,.11],[0,.009,.113],[.014,.004,.11])
  pipe(p,paint(h?0xa23d42:0x572c2a),.0029,[-.023,-.063,.095],[.002,-.065,.1],[.018,-.061,.096])
  fuse(p)
  return group(p,h?-.039:.039,0,.114)
}

function worker(parent,h){
  const x=h?3.25:-3.25
  const p=group(parent,x,0,5.35),rig=group(p),body=group(rig),base=group(p)
  const skin=paint(h?0xffbd92:0xbd7250),hair=paint(h?0x372835:0x281e22)
  const shirt=paint(h?0x248888:0xe9d5b2),pants=paint(h?0x303747:0x5c483f)
  const tie=paint(h?0xffc455:0xa54232),accent=paint(h?0x53dafa:0xff765e)
  seat(base,paint(h?0x305c67:0x80483d))
  for(const s of sides){
    const q=group(base,s*.094,0,.014)
    q.rotation.y=s*(h?.04:.18)
    taper(q,pants,.089,.072,[0,.55,0],[0,.529,.418])
    oval(q,pants,0,.521,.414,.074,.077,.081)
    taper(q,pants,.071,.052,[0,.516,.416],[0,.127,.37])
    taper(q,trim,.038,.036,[0,.145,.37],[0,.06,.37])
    box(q,ink,0,.027,.443,.118,.054,.255,.026)
    oval(q,paint(0x473431),0,.058,.44,.059,.05,.132)
  }
  fuse(base)
  oval(body,pants,0,.566,0,.18,.104,.144)
  contour(body,shirt,[[.587,0,0,0],[.611,.157,.126,.003],[.7,.147,.119,.004],
    [.866,.17,.133,.024],[.966,.202,.117,.028],[1.01,.18,.098,.028],
    [1.047,.088,.08,.031],[1.05,0,0,.031]])
  taper(body,skin,.061,.05,[0,1.03,.031],[0,1.16,.071])
  for(const s of sides){
    box(body,ivory,s*.045,1,.126,.062,.099,.021,.007).rotation.set(-.48,0,s*.36)
  }
  oval(body,tie,0,.968,.153,.028,.026,.018)
  box(body,tie,0,.865,.163,.045,.171,.012,.006).rotation.x=.012
  box(body,brass,0,.875,.172,.05,.009,.005)
  box(body,ivory,.1,.916,.137,.068,.044,.007).rotation.y=.44
  box(body,accent,.1,.926,.143,.064,.011,.005).rotation.y=.44
  fuse(body)
  const skull=group(rig,0,1.214,.074)
  const eye=head(skull,h,skin,hair,accent)
  const arms=sides.map(s=>{
    const upper=group(p), lower=group(p), palm=group(p,s<0?-.32:.118,.8,.538)
    // Normalized sleeve lengths. World-space endpoints keep fingers on the controls.
    taper(upper,shirt,.068,.054,[0,0,0],[0,1,0])
    oval(upper,shirt,0,0,0,.068,.21,.068)
    oval(upper,shirt,0,1,0,.054,.171,.054)
    taper(lower,shirt,.055,.034,[0,0,0],[0,1,0])
    taper(lower,ivory,.039,.038,[0,.84,0],[0,.997,0])
    oval(palm,skin,0,0,0,.042,.024,.06)
    oval(palm,skin,-s*.037,-.007,.017,.016,.014,.039).rotation.y=-s*.34
    for(let i=-1.5;i<=1.5;i++)oval(palm,skin,i*.018,-.003,.058-Math.abs(i)*.008,.01,.014,.043).rotation.x=.21
    fuse(upper);fuse(lower);fuse(palm)
    return {s,upper,lower,palm}
  })
  function aim(j,a,b){
    const d=b.clone().sub(a)
    j.position.copy(a)
    j.scale.y=d.length()
    j.quaternion.setFromUnitVectors(up,d.normalize())
  }
  let prev=0,look=0,twist=0,released=0,side=h?-1:1
  function update(t,refused,met,player,since){
    const dt=Math.min(.1,Math.max(0,t-prev)); prev=t
    const dx=player.x-x,dz=player.z-5.35,r=Math.hypot(dx,dz)
    const attention=(refused||met)?T.MathUtils.smoothstep(3.9-r,0,1.6):0
    // Hysteresis keeps the clerk from changing shoulders repeatedly in the blind spot.
    if(dz>=0||Math.abs(dx)>.43)side=Math.sign(dx)||side
    const yaw=Math.atan2(Math.abs(dx),dz)*side
    const turn=T.MathUtils.clamp(yaw,-2.18,2.18)*attention
    look+=(turn-look)*(1-Math.exp(-6*dt))
    twist+=(turn*.33-twist)*(1-Math.exp(-3.4*dt))
    released+=((met?1:0)-released)*(1-Math.exp(-5*dt))
    const beat=t*(h?1.57:2.11)+(h?0:2.3)
    const click=met?0:since!==undefined?Math.exp(-((since-.094)**2)/.0031):Math.pow(Math.max(0,Math.sin(beat*Math.PI*2)),6)
    rig.rotation.y=twist
    skull.rotation.set(.065-attention*.315+.018*click,look-twist,.06*attention*(h?1:-1),'YXZ')
    for(const {s,upper,lower,palm} of arms){
      const shoulder=V(s*.181,.966,.032).applyQuaternion(rig.quaternion)
      const elbow=V(s*.239,.792,.218-.115*s*twist)
      if(s<0){
        // After contact, draw the hand back from the mouse and leave it raised.
        palm.position.set(-.32-.041*released,.813+.134*released,.538-.127*released)
        palm.rotation.set(.069*click-.73*released,0,.38*released)
        elbow.x-=.044*released
        elbow.z-=.082*released
      }else palm.position.y=.807
      aim(upper,shoulder,elbow)
      aim(lower,elbow,V(0,0,-.032).applyQuaternion(palm.quaternion).add(palm.position))
    }
  }
  return {eye,update}
}

export function staff(parent){
  const people=[null,worker(parent,true),worker(parent,false)]
  const update=(t,refused,met,player,since)=>{
    for(let i=1;i<=2;i++)people[i].update(t,refused,met[i],player,since?.[i])
  }
  update(0,false,[false,false,false],{x:0,z:1.55})
  return {people,update}
}
