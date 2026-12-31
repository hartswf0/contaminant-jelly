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
    if(!g.hasAttribute('color')){
      const rgb=new Float32Array(g.attributes.position.count*3)
      for(let j=0;j<rgb.length;j+=3)o.material.color.toArray(rgb,j)
      g.setAttribute('color',new T.BufferAttribute(rgb,3))
    }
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
  const pos=[],index=[],n=36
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

// Soft contacts on the mouse mat and keycaps. Keep these local to the hands
// so the CRT and the walk use the same shadows without another light pass.
function contact(p,x,y,z,w,d){
  const shape=new T.CircleGeometry(1,24)
  const alpha=new Float32Array(4*shape.attributes.position.count)
  alpha[3]=1
  shape.setAttribute('color',new T.BufferAttribute(alpha,4))
  const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  const q=mesh(p,shape,m,x,y,z)
  q.rotation.x=-Math.PI/2
  q.scale.set(w,d,1)
  q.castShadow=q.receiveShadow=false
  return q
}

// The visit ends a few millimetres from the eye. Paint the pupil, fine radial
// fibres and dark rim into a single curved surface under two light catches.
function iris(p,accent){
  const xyz=[],rgb=[],index=[],n=56
  const edge=new T.Color(0x161623)
  for(const [j,[r,k]] of [[0,0],[.48,0],[.51,.95],[.74,.74],[.91,.35],[.95,0],[1,0]].entries()){
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n+.13*r
      xyz.push(.009*r*Math.sin(a),.0103*r*Math.cos(a),.0092-.0023*r*r)
      const light=.81+.18*Math.sin(15.9*i)+.24*Math.cos(a+2.9)
      edge.clone().lerp(accent.color,k*light).toArray(rgb,rgb.length)
      if(j){
        const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
        index.push(u,v,u+n,v,v+n,u+n)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(index);geo.computeVertexNormals()
  mesh(p,geo,cloth)
  oval(p,ivory,-.0034,.0041,.0089,.0022,.0029,.0007).rotation.z=-.42
  oval(p,ivory,.0033,-.003,.009,.001,.001,.0004)
}

function head(p,h,skin,hair,accent){
  const shade=paint(h?0xd88769:0x8c4737)
  contour(p,skin,[[-.119,0,0,.051],[-.115,.036,.049,.04],[-.091,h?.064:.077,.08,.016],
    [-.049,.089,.101,-.001],[-.021,.097,.107,-.004],[.012,.096,.103,-.003],
    [.059,.099,.105,-.006],[.096,.074,.08,-.01],[.124,0,0,-.013]])
  oval(p,hair,0,.035,-.049,.108,.108,.094)
  oval(p,hair,0,.085,-.012,.11,.075,.114)
  if(h){
    const wave=oval(p,hair,-.024,.098,.049,.105,.048,.067)
    wave.rotation.z=.39
    oval(p,hair,.073,.08,.045,.048,.048,.054)
    oval(p,brass,0,.092,-.135,.065,.059,.035).rotation.x=-.45
    oval(p,hair,0,.107,-.171,.085,.072,.066)
    const sheen=paint(0x55404b)
    for(let i=-2;i<=2;i++)
      pipe(p,sheen,.002,[i*.025,.16,-.17],[i*.027,.114,-.235+.006*i*i],[i*.021,.052,-.197])
    for(let i=0;i<3;i++){
      const y=.012-i*.01
      const lock=group(p,...wave.position.toArray());lock.rotation.z=wave.rotation.z
      pipe(lock,sheen,.0016,...[-.83,-.5,0,.35,.68].map(f=>{
        const v=y+.013*f*f
        return [.105*f,v,.066*Math.sqrt(Math.max(0,1-f*f-(v/.048)**2))]
      }))
    }
  }else{
    for(let i=0;i<12;i++){
      let a=i*Math.PI/6
      oval(p,hair,.075*Math.sin(a),.096+.015*Math.cos(3*a),.08*Math.cos(a)-.01,.05,.051,.05)
    }
    oval(p,hair,-.025,.145,.018,.094,.054,.089).rotation.z=-.2
    for(let i=-2;i<3;i++)
      oval(p,paint(i%2?0x302328:0x281e22),.036*i,.122-.012*i,.074-.009*i*i,.035,.041,.05)
  }
  for(const s of sides){
    oval(p,hair,s*.088,.034,-.001,.026,.07,.064).rotation.x=.27
    oval(p,skin,s*.095,-.023,.006,.021,.032,.019)
    oval(p,shade,s*.109,-.024,.01,.008,.021,.013)
    if(h){
      oval(p,brass,s*.103,-.05,.014,.009,.01,.009)
      const a=group(p,s*.036,0,.094)
      a.rotation.y=s*.325
      const rim=mesh(a,new T.TorusGeometry(.03,.0032,8,42),ink,0,0,.014)
      rim.scale.y=.82
      pipe(p,ink,.0034,[s*.063,.007,.097],[s*.095,.008,.079],[s*.103,.009,.008])
      oval(a,brass,s*.029,.004,.014,.004,.005,.004)
    }
  }
  oval(p,skin,0,-.021,.098,.014,.024,.017).rotation.x=-.26
  oval(p,shade,0,-.034,.115,.014,.009,.009)
  if(h)pipe(p,brass,.0028,[-.014,.004,.11],[0,.009,.113],[.014,.004,.11])
  fuse(p)

  const lip=paint(h?0x913638:0x4b2221),mouth=group(p,0,-.064,.097)
  pipe(mouth,lip,.0027,[-.021,.004,-.003],[-.004,0,.0002],[.011,.001,0],[.021,.006,-.003])
  for(const s of sides)oval(mouth,lip,.021*s,.005+.001*s,-.003,.0027,.0027,.0027)
  fuse(mouth)
  const eyes=sides.map(s=>{
    const socket=group(p,s*.036,0,.094),lid=group(socket),brow=group(socket,0,.032,-.0025)
    socket.rotation.y=s*.325
    // Fold both lids over the iris together, leaving the lash as a dark line.
    mesh(lid,new T.SphereGeometry(1,28,17),ivory).scale.set(.018,.0128,.0068)
    pipe(lid,ink,.0019,[-s*.017,.002,.002],[-s*.008,.0108,.003],[s*.007,.011,.003],[s*.018,.003,.001])
    fuse(lid)
    const pupil=group(lid)
    iris(pupil,accent);fuse(pupil)
    pipe(brow,hair,h?.0035:.005,[-s*.016,-.002,.003],[s*.004,.0025,.004],[s*.019,-.002,-.0007])
    oval(brow,hair,-s*.016,-.002,.003,.004,.004,.003)
    fuse(brow)
    return {s,lid,pupil,brow}
  })
  function express(gaze,dip,blink,lift,smile,tilt){
    for(const {s,lid,pupil,brow} of eyes){
      lid.scale.y=1-.93*blink
      lid.position.y=-.0025*blink
      pupil.position.set(.0032*gaze-.0015*s,-.0021*dip,0)
      brow.rotation.z=s*(-.1-.22*smile)+.24*tilt
      brow.position.y=.032+.008*lift+.004*tilt*s-.002*blink
    }
    mouth.scale.set(1+.13*smile,.39+1.2*smile,1)
    mouth.rotation.z=.09*tilt
  }
  return {eye:group(p,h?-.039:.039,0,.114),express}
}

function worker(parent,h){
  const x=h?3.25:-3.25
  const p=group(parent,x,0,5.35),rig=group(p),body=group(rig,0,-.566),base=group(p)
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
  taper(body,ivory,.074,.066,[0,1.019,.03],[0,1.074,.046])
  taper(body,shirt,.069,.069,[0,1.056,.041],[0,1.061,.043])
  for(const s of sides){
    box(body,ivory,s*.045,1,.126,.062,.099,.021,.007).rotation.set(-.48,0,s*.36)
  }
  oval(body,tie,0,.968,.153,.028,.026,.018)
  box(body,tie,0,.865,.154,.044,.171,.015,.006).rotation.x=.082
  for(let i=-2;i<=2;i++)
    box(body,brass,0,.864+i*.031,.163+i*.0025,.044,.004,.003).rotation.z=-.19
  box(body,ivory,0,.876,.164,.052,.007,.005)
  box(body,ivory,.1,.916,.137,.068,.044,.007).rotation.y=.44
  box(body,accent,.1,.926,.143,.064,.011,.005).rotation.y=.44
  fuse(body)
  const skull=group(rig,0,1.214-.566,.074)
  const {eye,express}=head(skull,h,skin,hair,accent)
  const arms=sides.map(s=>{
    const upper=group(p),lower=group(p),palm=group(p)
    // Normalized sleeve lengths. Anchor the hand at the controls, then solve
    // from the shoulder toward the wrist as the torso turns under the shirt.
    taper(upper,shirt,.068,.054,[0,0,0],[0,1,0])
    oval(upper,shirt,0,0,0,.068,.24,.068)
    oval(upper,shirt,0,1,0,.054,.2,.054)
    taper(lower,shirt,.055,.034,[0,0,0],[0,.95,0])
    taper(lower,ivory,.041,.038,[0,.79,0],[0,.965,0])
    taper(lower,skin,.033,.026,[0,.96,0],[0,1.045,0])
    if(s<0){
      taper(lower,tie,.041,.041,[0,.815,0],[0,.832,0])
      taper(lower,brass,.040,.04,[0,.923,0],[0,.938,0])
      if(!h){
        taper(lower,ink,.041,.041,[0,.703,0],[0,.78,0])
        taper(lower,brass,.02,.02,[-.037,0.74,0],[-.046,0.74,0])
        taper(lower,ink,.016,.016,[-.046,.74,0],[-.047,.74,0])
        box(lower,ivory,-.048,.74,-.006,.001,.006,.013)
        box(lower,ivory,-.048,.728,0,.001,.031,.002)
      }
    }
    oval(palm,skin,0,0,0,.041,.023,.056)
    oval(palm,skin,-s*.037,-.008,.014,.014,.014,.042).rotation.y=-s*.32
    fuse(upper);fuse(lower)
    const index=group(palm,-s*.014,.002,.026)
    const nail=paint(h?0xffd7b7:0xd49070)
    for(let i=0;i<4;i++){
      const finger=i?group(palm,s*(i-.79)*.017,.001,.026):index
      const len=[.052,.056,.048,.039][i]
      const w=i===3?.008:.0098
      oval(finger,skin,0,0,len*.28,w,.011,len*.49)
      const tip=group(finger,0,0,len*.55)
      tip.rotation.x=.38
      oval(tip,skin,0,0,len*.22,w*.96,.01,len*.39)
      oval(tip,nail,0,.009,len*.338,.0057,.0019,.0068).rotation.x=.17
      if(i){
        finger.rotation.x=(s<0?[0,.12,.23,.72]:[0,.15,.215,.30])[i]
        finger.rotation.y=s*i*.055
      }
    }
    palm.remove(index);fuse(palm);palm.add(index);fuse(index)
    return {s,upper,lower,palm,index}
  })
  // The amber switch sits on the same split mouse shell as in the annex.
  const button=group(p,-.308,.7935,.6)
  box(button,paint(0xea8624),0,0,0,.022,.007,.035,.003)
  for(const z of [-.004,0,.004])box(button,brass,0,.0035,z,.012,.0006,.001)
  fuse(button)
  const pad=contact(p,-.32,.746,.562,.077,.107)
  const keys=contact(p,.118,.788,.602,.099,.063)
  const {smoothstep:S,lerp:L,clamp}=T.MathUtils
  const {exp,sin,atan2,hypot,abs}=Math
  const pulse=(u,a,b,c)=>S(u,a,b)*(1-S(u,b,c))
  const axis=V(),bend=V(),shoulder=V(),elbow=V(),wrist=V()
  function aim(j,a,b){
    axis.subVectors(b,a)
    j.position.copy(a)
    j.scale.y=axis.length()
    j.quaternion.setFromUnitVectors(up,axis.normalize())
  }
  function poseArm(s,upper,lower,palm){
    shoulder.set(s*.181,.966-.566,.032).applyQuaternion(rig.quaternion).add(rig.position)
    wrist.set(0,0,-.042).applyQuaternion(palm.quaternion).add(palm.position)
    axis.subVectors(wrist,shoulder)
    const reach=axis.length()
    axis.normalize()
    bend.set(s*.45,-1,0)
    bend.addScaledVector(axis,-axis.dot(bend)).normalize()
    // A small residual bend avoids snapping straight at full reach.
    const depth=Math.sqrt(.004+Math.max(0,.27**2-(reach*.5)**2))
    elbow.copy(shoulder).lerp(wrist,.46).addScaledVector(bend,depth)
    aim(upper,shoulder,elbow)
    aim(lower,elbow,wrist)
  }
  let prev=0,look=0,twist=0,released=0,side=h?-1:1,waiting=0,interest=0
  function update(t,refused,met,player,since,state){
    const dt=clamp(t-prev,0,.1);prev=t
    const follow=(a,b,k)=>L(a,b,1-exp(-k*dt))
    const dx=player.x-x,dz=player.z-5.35,r=hypot(dx,dz)
    const stop=met||state?.pass
    const attention=refused?S(3.9-r,0,1.6):0
    // Hysteresis keeps the clerk from changing shoulders repeatedly in the blind spot.
    if(dz>=0||abs(dx)>.43)side=Math.sign(dx)||side
    const turn=clamp(atan2(abs(dx),dz)*side,-2.18,2.18)*attention
    look=follow(look,turn,h?7:5.8)
    twist=follow(twist,turn*.34,h?3.8:3.1)
    waiting=follow(waiting,state?.waiting&&!stop?1:0,6)
    interest=follow(interest,stop?0:(state?.streak||0)/3,3)
    released=clamp(released+dt*(stop?(h?1.18:.92):-1.75),0,1)

    const beat=t*(h?1.57:2.11)+(h?0:2.3)
    const age=state?.age??Infinity
    const working=!stop&&state?.count!==0
    const press=!working?0:since===undefined?Math.max(0,sin(beat*2*Math.PI))**6:
      S(since,-.018,.058)*(1-S(since,.115,.28))
    const pay=stop?0:pulse(age,.025,h?.22:.31,.95)
    const check=stop?0:pulse(age,.28,.57,1.14)
    const free=S(released,.08,.95),desk=1-attention
    const breath=sin(t*(h?1.6:1.29)+(h?0:2.1))
    const scan=sin(t*(h?2.5:1.83))+.44*sin(4.21*t)
    // Hana checks the tally then nods. Jules rocks back to find the lens.
    // On the last stamp, let them hold the look until the channel changes.
    const acknowledge=state?.locked?pulse(age,.22,.62,1.75):0
    const glance=-desk*((h?.22*check:.39*pay)+.49*acknowledge+1.04*free)
    const nod=h?-.084*pay+.12*check:-.17*pay+.074*check
    const lean=desk*((h?.047:.123)+.059*waiting+.036*interest+(h?.035:-.099)*pay+.012*press)*(1-free)
    rig.position.y=.566+.004*breath
    rig.rotation.set(lean+.009*breath-.106*free,twist,desk*(h?.009:-.037),'YXZ')
    const pitch=desk*(.132+.031*scan+nod+.04*press-.063*waiting-.114*free-.117*acknowledge)
      -attention*clamp(atan2(.4,r),.11,.49)
    const tilt=(h?.068:-.09)*attention+desk*((h?.025:-.037)+.012*breath+(h?.04:-.12)*pay)
    const yaw=clamp(look-twist+glance+desk*.036*scan,-1.48,1.48)
    skull.rotation.set(pitch-rig.rotation.x,yaw,tilt,'YXZ')

    // Eyes lead the head on the turn. Hold the returning look when the camera
    // travels through the pupil so a blink cannot interrupt the transition.
    const blinkTime=h?t%8.33:(t+1.4)%7.63
    const blink=Math.max(pulse(blinkTime,.78,.85,1.01),pulse(blinkTime,4.35,4.43,4.63),
      h?0:pulse(blinkTime,4.68,4.76,4.91))*(1-S(attention,.45,.9))
    const gaze=clamp(1.6*(turn-look)+desk*(.4*scan-.72*pay-.34*acknowledge-.28*free),-1,1)
    const lift=.64*attention+.56*waiting+.83*pay-.39*check
    const smile=.63*pay+.24*interest+.54*free+.17*attention-.18*waiting+.3*acknowledge
    express(gaze,desk*(.45+.18*scan-.7*pay),blink,lift,smile,tilt*5)

    button.position.y=.7935-.004*S(press,.68,1)
    pad.material.opacity=.56-.23*free
    keys.material.opacity=(.45-.15*pay)*(1-free)
    for(const {s,upper,lower,palm,index} of arms){
      if(s<0){
        // Knuckle over the left switch. Lift the fingertip first, then arc
        // the wrist clear of the pad before bringing the elbow back in.
        const up=S(released,.045,.65),curl=S(released,0,.26)
        const arc=sin(Math.PI*free),hover=waiting*(1-press)
        palm.position.set(-.32-(h?.016:.071)*free,
          .814+.005*hover-.002*press+(h?.154:.19)*up+.04*arc,
          .535-(h?.204:.228)*free)
        palm.rotation.set(-.086*hover+.018*press-(h?.67:.89)*up,-.28*free,(h?.43:1.04)*free)
        index.rotation.x=-.113-.19*hover+.191*press-.28*curl+.31*free
      }else{
        const tap=working?pulse(since??0,.19,.32,.48):0
        palm.position.set(.118+.016*desk*sin(2.2*t)*(1-free),
          .811+.011*pay+.024*sin(Math.PI*free)-.046*free,.541-.111*free)
        palm.rotation.set(.019*press-.1*pay,-.095,.03)
        index.rotation.x=-.042+.253*tap
        keys.position.x=palm.position.x
      }
      poseArm(s,upper,lower,palm)
    }
  }
  return {eye,update}
}

export function staff(parent){
  const people=[null,worker(parent,true),worker(parent,false)]
  const update=(t,refused,met,player,since,states)=>{
    for(let i=1;i<=2;i++)people[i].update(t,refused,met[i],player,since?.[i],states?.[i])
  }
  update(0,false,[false,false,false],{x:0,z:1.55})
  return {people,update}
}
