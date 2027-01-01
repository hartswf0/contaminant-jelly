import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,mesh,V,box,pipe} from './model.js'

// Fuse the rigid fittings on each joint. The lid and lip grids stay animated.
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

// A strip of quads, ordered from the bottom left. Use the same small grids for
// static modelling and for the moving edges of the eyelids and mouth.
function surface(p,n,m,material){
  const geo=new T.BufferGeometry(),indices=[]
  const attributes=[['position',3]]
  if(material.vertexColors)attributes.push(['color',3])
  if(material.map)attributes.push(['uv',2])
  for(const [key,k] of attributes)
    geo.setAttribute(key,new T.BufferAttribute(new Float32Array((n+1)*(m+1)*k),k))
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=i+j*(n+1),b=a+n+1
    indices.push(a,a+1,b,b,a+1,b+1)
  }
  geo.setIndex(indices)
  mesh(p,geo,material)
  return geo
}

// The near iris fills the screen during a visit. Draw it just once and slide
// the UVs over the curved cornea. Closing a lid crops the iris at the lash.
function iris(h,accent){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=384
  const c=sheet.getContext('2d'),rim=accent.color.clone(),dark=new T.Color(0x1d1b20)
  c.fillStyle='#ffffff';c.fillRect(0,0,384,384)
  c.translate(192,192)
  const wash=c.createRadialGradient(0,0,0,0,0,162)
  for(const [u,color] of [[0,'#12111b'],[.49,'#12111b'],[.53,h?'#748774':'#d59347'],
    [.68,'#'+rim.clone().lerp(dark,.26).getHexString()],[.91,h?'#296273':'#9b4632'],[1,'#221d26']])wash.addColorStop(u,color)
  c.fillStyle=wash;c.beginPath();c.arc(0,0,162,0,Math.PI*2);c.fill()
  for(let i=0;i<191;i++){
    c.rotate(Math.PI*2/191)
    c.strokeStyle=i%3?'#10101642':'#f2efba5b';c.lineWidth=1.5+Math.sin(i*19)
    c.beginPath();c.moveTo(84+11*Math.abs(Math.sin(i*5)),0)
    c.quadraticCurveTo(107,Math.sin(i*11)*7,136+17*Math.sin(i*17),0);c.stroke()
  }
  const shade=c.createLinearGradient(0,-147,0,95)
  shade.addColorStop(0,'#160e19ca');shade.addColorStop(1,'#29142000')
  c.fillStyle=shade;c.beginPath();c.arc(0,0,162,0,Math.PI*2);c.fill()
  c.fillStyle='#fffbee'
  for(let [x,y,w,d] of [[-59,-64,27,34],[-19,-78,8,11],[54,43,11,11]]){
    c.beginPath();c.ellipse(x,y,w,d,.5,0,Math.PI*2);c.fill()
  }
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace
  return new T.MeshLambertMaterial({vertexColors:true,map})
}

function stroke(p,color,r,...points){
  const line=pipe(p,color,r,...points),g=line.geometry,{position:v}=g.attributes
  const {path,tubularSegments:n,radialSegments:m}=g.parameters
  const q=V()
  for(let i=0;i<=n;i++){
    const a=path.getPointAt(i/n),k=.05+.95*Math.sin(Math.PI*(i/n)**.76)**.52
    for(let j=0;j<=m;j++){
      const b=i*(m+1)+j
      q.fromBufferAttribute(v,b).lerp(a,1-k)
      v.setXYZ(b,q.x,q.y,q.z)
    }
  }
  g.computeVertexNormals()
}

function eyeSocket(p,s,h,skin,hair,glass){
  const socket=group(p,s*.036,0,.094),brow=group(socket,0,.033,-.003)
  socket.rotation.y=s*.325
  stroke(brow,hair,h?.0037:.0052,[-s*.02,-.003,.003],[-s*.011,.001,.004],
    [s*.005,h?.004:.002,.004],[s*.015,.0004,.001],[s*.022,-.005,-.003])
  fuse(brow)
  const n=28,g=surface(socket,n,17,glass),{position,color,uv}=g.attributes
  position.setUsage(T.DynamicDrawUsage);uv.setUsage(T.DynamicDrawUsage)
  const edge=paint(h?0xbc6e52:0x743b2b),fold=paint(h?0xe49873:0x9c543e)
  const rows=[skin,skin,fold,edge,...Array(9).fill(ivory),ink,ink,edge,fold,skin]
  const columns=[]
  for(let i=0;i<=n;i++){
    const v=i*2/n-1,u=s*v,x=.0195*v,arch=(1-u*u)**.74
    columns.push({x,arch,seam:.0012*u-.0017*arch})
    for(let j=0;j<rows.length;j++){
      const k=(n+1)*j+i
      const shade=rows[j].color.clone()
      if(j>=4&&j<=12)shade.multiplyScalar((.74+.26*arch)*(1-.28*((j-4)/8)**3))
      color.setXYZ(k,shade.r,shade.g,shade.b)
    }
  }
  return function animate(gaze,dip,blink,lift,smile,tilt){
    brow.rotation.z=s*(-.05-.19*smile)+.19*tilt
    brow.position.y=.033+.007*lift+.003*tilt*s-.0016*blink
    const pupilX=.0048*gaze-.0008*s,pupilY=.0006-.0028*dip
    for(let i=0;i<=n;i++){
      const {x,arch,seam}=columns[i]
      const lo=seam-arch*(.0063-.0014*smile+.001*dip)*(1-blink)
      const hi=seam+arch*(.0106+.0021*lift-.0016*dip)*(1-blink)
      const lash=arch*(h?.00225:.00185)+.00015
      for(let j=0;j<=17;j++){
        const k=(n+1)*j+i
        let y,z
        if(j<4){
          y=lo-(j===3?0:j===2?.0009:j===1?.0037:.0108)*arch
        }else if(j<=12){
          y=lo+(hi-lo)*(j-4)/8
          uv.setXY(k,.5+(x-pupilX)/.0225,.5+(y-pupilY)/.0236)
        }else{
          y=hi+(j===13?0:j===14?lash:j===15?lash+.0018*arch:j===16?.007*arch:.014*arch)
        }
        z=.0078-16.8*(x*x+y*y)
        if(!j||j===17)z=-.0016
        if(j===1||j===16)z-=.0009*arch
        if(j===14)z+=.00085*arch
        position.setXYZ(k,x,y,z)
      }
    }
    position.needsUpdate=uv.needsUpdate=true
    g.computeVertexNormals()
    // Blend the lid into the orbit without a hard rim in the overhead light.
    const normal=g.attributes.normal
    for(let j of [0,1,2,15,16,17])for(let i=0;i<=n;i++){
      const k=(n+1)*j+i
      normal.setY(k,normal.getY(k)*((j===2||j===15)?.35:.105));normal.setZ(k,.96)
    }
  }
}

function head(p,h,skin,hair,accent){
  const shade=paint(h?0xd88769:0x8c4737)
  const rows=[[-.119,.001,.001,.051],[-.115,.036,.049,.04],[-.103,h?.053:.067,.067,.027],
    [-.083,h?.07:.083,.085,.012],[-.049,.089,.101,-.001],[-.021,.097,.107,-.004],
    [.012,.096,.103,-.003],[.059,.099,.105,-.006],[.096,.074,.08,-.01],[.124,0,0,-.013]]
  const {sin,cos,exp,sqrt,PI}=Math
  const bell=(x,y)=>exp(-x*x-y*y)
  function planes(x,y){
    const u=Math.abs(x)-.036
    const nose=(h?.017:.021)*bell(x/(h?.013:.015),(y+.030)/.013)
    return nose+.011*bell(x/.011,(y+.013)/.024)
      +.005*bell((Math.abs(x)-.012)/.006,(y+.035)/.006)
      +.003*bell((u-.01)/.024,(y+.032)/.021)
      -.002*bell(u/.018,y/.016)+.002*bell(u/.025,(y-.022)/.013)
  }
  // Interpolate the cross sections with shared tangents at each cheek and
  // jaw plane. The lip follows the very same surface as it moves.
  function profile(y){
    let a=0
    while(a<rows.length-2&&rows[a+1][0]<y)a++
    const A=rows[a],B=rows[a+1],C=rows[a-1]||A,D=rows[a+2]||B
    const span=B[0]-A[0],t=(y-A[0])/span,f=t*t*(3-2*t)
    return [1,2,3].map(i=>A[i]+(B[i]-A[i])*f+span*t*(1-t)*(
      (1-t)*(B[i]-C[i])/(B[0]-C[0])-t*(D[i]-A[i])/(D[0]-A[0])))
  }
  const n=104,m=72
  const g=surface(p,n,m,cloth),{position,color}=g.attributes
  const cheek=paint(h?0xf07d64:0xab4634)
  for(let j=0;j<=m;j++){
    const y=-.119+.243*j/m
    const [width,depth,center]=profile(y)
    for(let i=0;i<=n;i++){
      const angle=2*PI*(i/n-.5),ang=angle-.59*sin(angle)
      const x=width*sin(ang),z=center+depth*cos(ang)
      const k=i+j*(n+1),tone=skin.color.clone(),dx=Math.abs(x)
      if(cos(ang)>0){
        const blush=.37*bell((dx-.051)/.024,(y+.032)/.019)+.25*bell(x/.016,(y+.03)/.012)
        tone.lerp(cheek.color,blush)
        tone.lerp(shade.color,.47*bell((dx-.036)/.023,(y-.003)/.016)+.29*bell(x/.017,(y+.04)/.005)
          +.22*bell(x/.02,(y+.073)/.006)+.21*bell((dx-.079)/.018,(y-.021)/.04))
        tone.lerp(ink.color,.48*bell((dx-.009)/.0029,(y+.037)/.0015))
      }
      position.setXYZ(k,x,y,z+(cos(ang)>0?planes(x,y):0))
      color.setXYZ(k,tone.r,tone.g,tone.b)
    }
  }
  g.computeVertexNormals()
  // Soften the nose shadow cast by the fixed overhead light.
  const normal=g.attributes.normal
  for(let i=0;i<position.count;i++)if(position.getZ(i)>.08){
    const feather=bell(position.getX(i)/.018,(position.getY(i)+.04)/.008)
    normal.setY(i,normal.getY(i)*(1-.46*feather))
    normal.setZ(i,normal.getZ(i)+.23*feather)
  }
  oval(p,hair,0,.035,-.049,.108,.108,.094)
  oval(p,hair,0,.085,-.012,.11,.075,.114)
  const sheen=paint(h?0x4d3946:0x36262a)
  if(h){
    const wave=group(p,-.024,.098,.049)
    wave.rotation.z=.39
    oval(wave,hair,0,0,0,.105,.048,.067)
    oval(p,hair,.073,.08,.045,.048,.048,.054)
    oval(p,brass,0,.092,-.135,.065,.059,.035).rotation.x=-.45
    oval(p,hair,0,.096,-.171,.085,.069,.066)
    for(let i=-2;i<=2;i++)
      stroke(p,sheen,.002,[i*.025,.15,-.17],[i*.027,.103,-.235+.006*i*i],[i*.021,.043,-.197])
    for(let i=0;i<6;i++)
      stroke(wave,sheen,i===2?.0015:.001,...[-.91,-.76,-.51,-.23,.1,.38,.69,.91].map(f=>{
        const r=sqrt(1-f*f),a=.19*i-.57+.35*f*f-.18*f+.13*sin(f*4+i*.2)
        return [.105*f,.048*r*sin(a),.066*r*cos(a)]
      }))
    // Twin enamel pins follow the temple into the roll.
    for(let i=0;i<2;i++)stroke(wave,brass,.0022,[-.098,-.008+.009*i,.024],[-.091,-.004+.009*i,.035],[-.079,.009*i,.044])
  }else{
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      oval(p,hair,.073*sin(a),.084+.011*cos(3*a),.075*cos(a)-.014,.046,.048,.046)
    }
    oval(p,hair,-.02,.122,.01,.099,.055,.098).rotation.z=-.17
    for(let i=-2;i<=2;i++){
      const coil=group(p,.036*i,.115-.008*i,.074-.009*i*i)
      coil.rotation.z=-.31+.11*sin(i*3)
      oval(coil,paint(i%2?0x302328:0x281e22),0,0,0,.036,.048,.046)
      for(let j=0;j<3;j++){
        const k=(j-1)*.22+.12*sin(i*4)
        stroke(coil,sheen,.0013,...[-1.32,-.84,-.34,.18,.74,1.1].map(a=>{
          const b=k+(.29+.14*cos(i*4))*sin(1.41*a)+.41*a*a
          return [.036*sin(b),.048*sin(a)*cos(b),.046*cos(a)*cos(b)]
        }))
      }
    }
  }
  for(const s of sides){
    oval(p,hair,s*.088,.036,-.001,.026,.07,.064).rotation.x=.27
    oval(p,skin,s*.095,-.023,.006,.021,.032,.019)
    oval(p,shade,s*.109,-.024,.01,.008,.021,.013)
    stroke(p,skin,.003,[s*.113,-.039,.009],[s*.117,-.023,.018],[s*.113,-.009,.012],[s*.113,-.019,.002])
    if(h){
      oval(p,brass,s*.103,-.05,.014,.009,.01,.009)
      oval(p,ivory,s*.104,-.049,.019,.006,.006,.006)
      const a=group(p,s*.036,0,.094)
      a.rotation.y=s*.31
      // Browline frame with a rolled dark acetate upper and thin gold wire.
      const outline=[[-.029,.005],[-.020,.018],[.002,.021],[.024,.02],[.032,.018],[.028,.005],[.024,-.011],[.009,-.021],[-.014,-.02],[-.026,-.01],[-.029,.005]]
      const path=outline.map(([x,y])=>[s*x,y,.015])
      pipe(a,brass,.00185,...path)
      pipe(a,ink,.00335,...path.slice(0,6))
      for(let i of [0,5])oval(a,ink,...path[i],.0033,.0032,.0032)
      pipe(p,ink,.003,[s*.071,.013,.097],[s*.094,.012,.079],[s*.104,.004,.008])
      oval(a,brass,s*.029,.014,.017,.0026,.0026,.0026)
    }
  }
  if(h)pipe(p,brass,.0024,[-.013,.006,.111],[0,.010,.114],[.013,.006,.111])
  fuse(p)

  const upper=paint(h?0xa7413f:0x69342b),lower=paint(h?0xe48971:0x9d5641),line=paint(h?0x712831:0x401e20)
  const mouth=surface(p,32,6,cloth),lip=mouth.attributes.position
  const stops=[skin,lower,lower,line,line,upper,skin]
  for(let j=0;j<7;j++)for(let i=0;i<=32;i++){
    const c=stops[j].color
    mouth.attributes.color.setXYZ(33*j+i,c.r,c.g,c.b)
  }
  // A narrow band of the cheek suffices for every mouth pose. Sample it
  // once so the lips can slide on the face without resampling the head.
  const band=Array.from({length:43},(_,i)=>profile(-.078+.001*i))
  const relief=[-.001,.001,.0017,.0013,.0013,.0016,-.001]
  const heights=[-.006,-.0041,-.0019,-.0011,.0012,.0026,.0046]
  lip.setUsage(T.DynamicDrawUsage)
  const glass=iris(h,accent)
  const eyes=sides.map(s=>eyeSocket(p,s,h,skin,hair,glass))
  function express(gaze,dip,blink,lift,smile,tilt){
    for(const eye of eyes)eye(gaze,dip,blink,lift,smile,tilt)
    for(let i=0;i<=32;i++){
      const u=i/16-1,w=1-u*u,x=u*(h?.024:.026)*(1+.12*smile)
      const seam=-.063+(.001+.008*smile)*u*u+.0018*tilt*u+(h?.0005:.001)*u*smile
      const bow=(h?.0009:.0004)*bell((Math.abs(u)-.27)/.19,0)
      for(let j=0;j<7;j++){
        const y=seam+(heights[j]*w+(j>4?bow:0))*(h?1:.85)
        const sample=T.MathUtils.clamp((y+.078)*1000,0,band.length-1)
        const a=Math.min(band.length-2,Math.floor(sample)),f=sample-a,A=band[a],B=band[a+1]
        const width=A[0]+f*(B[0]-A[0]),depth=A[1]+f*(B[1]-A[1])
        const z=A[2]+f*(B[2]-A[2])+depth*sqrt(1-(x/width)**2)
        lip.setXYZ(33*j+i,x,y,z+.00048+w*relief[j])
      }
    }
    lip.needsUpdate=true
    mouth.computeVertexNormals()
  }
  return {eye:group(p,h?-.039:.039,0,.114),express}
}

// One continuous finger around the bent middle and distal joints.
function digit(finger,skin,nail,len,w){
  const n=12
  const rings=[[-.16,0,.1],[.02,0,.92],[.22,0,1],[.42,0,.93],
    [.56,-.012,.99],[.69,-.055,.91],[.82,-.110,.91],[.97,-.176,.84],
    [1.055,-.22,.63],[1.107,-.245,.26],[1.116,-.253,0]]
  const g=surface(finger,n,rings.length-1,skin),v=g.attributes.position
  // The strip is wound toward the outside of the bent cylinder.
  for(let i=0;i<rings.length;i++){
    const [z,y,r]=rings[i],bend=i===4?.18:i>4?.45:0
    for(let j=0;j<=n;j++){
      const a=2*Math.PI*j/n,dy=r*w*Math.sin(a)
      v.setXYZ(i*(n+1)+j,w*r*Math.cos(a),y*len+dy*Math.cos(bend),z*len+dy*Math.sin(bend))
    }
  }
  g.computeVertexNormals()
  oval(finger,nail,0,-.16*len+w*.75,.96*len+.002,w*.61,.00145,.0066).rotation.x=.44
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
    const rest=group(palm,0,0,.026)
    for(let i=0;i<4;i++){
      const finger=i?group(rest,s*(i-.79)*.017,.001,0):index
      const len=[.052,.056,.048,.039][i]
      const w=i===3?.008:.0098
      digit(finger,skin,nail,len,w)
      if(i){
        finger.rotation.x=(s<0?[0,.12,.23,.72]:[0,.135,.194,.28])[i]
        finger.rotation.y=s*i*.055
      }
    }
    palm.remove(index,rest);fuse(palm);palm.add(index,rest)
    fuse(index);fuse(rest)
    return {s,upper,lower,palm,index,rest}
  })
  // The amber switch sits on the same split mouse shell as in the annex.
  const button=group(p,-.308,.7935,.6)
  box(button,paint(0xea8624),0,0,0,.022,.007,.035,.003)
  for(const z of [-.004,0,.004])box(button,brass,0,.0035,z,.012,.0006,.001)
  fuse(button)
  const pad=contact(p,-.32,.746,.562,.077,.107)
  const keys=contact(p,.118,.788,.602,.099,.063)
  const table=contact(p,.118,.7409,.447,.094,.118)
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
  let pay=0,check=0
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
    // The second stamp can arrive before the first reaction has settled.
    // Carry the motion through the next beat without jumping back to rest.
    pay=stop?0:Math.max(pay*exp(-6*dt),pulse(age,.018,h?.204:.259,.9))
    check=stop?0:Math.max(check*exp(-9*dt),pulse(age,.25,.53,1.06))
    const free=S(released,.08,.95),desk=1-attention
    const breath=sin(t*(h?1.6:1.29)+(h?0:2.1))
    // Read along a row in short fixations, then return to the left edge.
    // The eyes turn first. The chin takes some of that turn after the glance.
    const line=(t*(h?.42:.51)+(h?0:.33))%1
    const scan=-.49+.33*S(line,.16,.19)+.4*S(line,.38,.41)+.27*S(line,.63,.66)-S(line,.91,.96)
    const glance=stop?0:pulse(age,.025,h?.103:.144,h?.48:.68)
    const acknowledge=state?.locked&&!stop?S(age,.18,.61)*(1-S(age,1.34,1.86)):0
    const turnBack=S(released,h?.12:.21,h?.78:.88)
    const meet=Math.max(acknowledge,turnBack)
    // Hana checks the tally with a quick nod. Jules rocks back to see
    // who's watching, then returns to the keys.
    const receipt=h?.19*pay+.225*check:.57*pay
    const nod=h?-.11*pay+.155*check:-.17*pay+.062*check
    const lean=desk*((h?.047:.123)+.059*waiting+.036*interest+(h?.032:-.104)*pay+.012*press)*(1-free)
    const settle=sin(Math.PI*free)
    rig.position.y=.566+.004*breath-.008*settle
    rig.rotation.set(lean+.009*breath-(h?.069:.11)*free,twist,desk*(h?.009:-.037),'YXZ')
    const pitch=desk*((.132+.022*scan+nod+.04*press-.051*waiting)*(1-meet)+
      meet*((h?-.056:.024)+.032*breath)+.071*settle)-attention*clamp(atan2(.4,r),.11,.49)
    const tilt=(h?.052:-.061)*attention+desk*((h?.026:-.033)+.009*breath+(h?.049:-.091)*pay+(h?-.11:.061)*turnBack)
    const aiming=L(.052*scan-receipt,-1.057,meet)
    const yaw=clamp(look-twist+desk*aiming,-1.48,1.48)
    skull.rotation.set(pitch-rig.rotation.x,yaw,tilt,'YXZ')

    // Hold the returning look through the eye transition. Blink on the
    // return to the terminal or just before the hand comes to rest.
    const blinkTime=h?t%8.33:(t+1.4)%7.63
    const reading=Math.max(pulse(blinkTime,.78,.85,1.01),pulse(blinkTime,4.35,4.43,4.63),
      h?0:pulse(blinkTime,4.68,4.76,4.91))
    const blink=Math.max(reading*(1-pay)*(1-meet),pulse(released,.16,.246,.39))*(1-S(attention,.45,.9))
    const lead=S(released,.056,.15)*(1-turnBack)
    const gaze=clamp(1.65*(turn-look)+desk*((.68*scan-.93*glance)*(1-meet)-lead),-1,1)
    const lift=.43*attention+.4*waiting+.73*pay-.36*check+(h?-.13:.18)*turnBack
    const smile=(h?.74:.59)*pay+.15*interest+.12*attention-.14*waiting+.17*acknowledge+(h?.065:-.13)*turnBack
    const dip=desk*((.48+.23*scan-.81*glance+.42*check)*(1-meet)-.17*meet)
    express(gaze,dip,blink,lift,smile,tilt*5+(h?.29:-.32)*turnBack)

    button.position.y=.7935-.004*S(press,.68,1)
    pad.material.opacity=.56-.23*free
    keys.material.opacity=(.45-.15*pay)*(1-free)
    table.material.opacity=.48*free
    for(const {s,upper,lower,palm,index,rest} of arms){
      if(s<0){
        // Knuckle over the left switch. Lift the fingertip first, then arc
        // the wrist clear of the pad before bringing the elbow back in.
        const up=S(released,.045,.65),curl=S(released,0,.26)
        const hover=waiting*(1-press)
        palm.position.set(-.32+(h?.062:-.022)*free,
          .8145+.005*hover-.001*press+(h?.13:.167)*up+.06*settle,
          .535-(h?.25:.228)*free)
        palm.rotation.set(-.086*hover+.018*press-(h?.74:.99)*up,(h?.48:-.17)*free,(h?.66:1.26)*free)
        index.rotation.x=-.058-.19*hover+.131*press-.24*curl+(h?.69:.35)*free
        rest.rotation.x=(h?.39:-.11)*free-.105*settle
      }else{
        const tap=working?pulse(since??0,.19,.32,.48):0
        const raise=pay*(1-S(tap,0,.8))
        palm.position.set(.118+.016*desk*sin(2.2*t)*(1-free),
          .8115+.007*raise+.024*settle-.0475*free,.541-.111*free)
        palm.rotation.set(.009*press-.062*raise,-.095,.03)
        index.rotation.x=-.042+.209*tap+.07*free
        rest.rotation.x=-.04*free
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
