import {switchPose,keyTravel} from './lift.js'
import * as T from 'three'
import {group,mesh,mat,V,paint,pi} from './model.js'
import {lens} from './lens.js'
import {cell} from './cytoplasm.js'
import {chamber} from './chamber.js'
import {office} from './office.js'
import {printer} from './receipt.js'
import {palm} from './palm.js'
import {bird} from './bird.js'
import {record,echo} from './recall.js'
import {bill,wages} from './residue.js'
import {foley} from './foley.js'
const {min,max,abs,sin,cos,exp}=Math
const {smoothstep:S,lerp:L,clamp}=T.MathUtils
const windowed=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))
function spline(keys,t){
 let j=keys.findIndex(k=>t<=k[0])
 if(j<1)return keys[j===0?0:keys.length-1].slice(1)
 let a=keys[max(0,j-2)],b=keys[j-1],c=keys[j],d=keys[min(keys.length-1,j+1)],dur=c[0]-b[0],u=(t-b[0])/dur
 return b.slice(1).map((v,n)=>{
   let i=n+1,d0=(c[i]-a[i])*dur/(c[0]-a[0]),d1=(d[i]-b[i])*dur/(d[0]-b[0])
   if((b[i]-a[i])*(c[i]-b[i])<=0)d0=0
   if((d[i]-c[i])*(c[i]-b[i])<=0)d1=0
   return L(v,c[i],u*u*(3-2*u))+u*(1-u)*((1-u)*d0-u*d1)
 })
}
const route=[
[0,1.19,.66,8.25, .11,.13,.18,49],
[2,-1.13,.19,5.23, 0,0,.5,48],
[3.8,-.16,-.03,2.22, 0,0,-.47,57],
[4.88,.02,.02,.6, .09,.09,-1.57,65],
[6.3,-.33,.23,-2.5, -1.38,.62,-5.9,69],
[8,-1.38,.81,-6.7, -.94,.36,-9.5,66],
[9.45,-1.27,.51,-8.81, -.14,.16,-9.79,60],
[10.42,-1.11,.29,-9.53, -.35,.27,-9.66,54],
[11.13,-.72,.36,-10.06, -.06,.1,-10.94,59],
[12.25,-.38,.32,-9.68,0,-.15,-12,60],
[28.9,-.38,.32,-9.68,0,-.15,-12,60],
[30,-.17,.18,-10.35, 0,0,-12.23,55],
[31.13,.03,.014,-11.51,0,0,-14.23,59],
[32.06,0,0,-12.67,.04,.07,-21.6,51],
[34.49,1.32,-.52,-17.1,0,0,-21.55,47],
[36.85,.01,.02,-20.18,0,0,-23,61],
[38.3,-.02,.03,-22.96,.04,-.04,-26.3,68],
[39.9,.27,.12,-27.66,.29,-.67,-31.27,67],
[41.15,.08,-.1,-30.67,.74,-1.22,-33.19,55],
[42.35,.07,.03,-31.99,.54,-1.14,-33.74,54],
[44.2,.02,.17,-31.7,-.25,-.69,-34.96,53],
[45.93,.27,-.42,-32.58,.54,-1.43,-33.95,45],
[47.48,.17,-.32,-32.31,.54,-1.4,-33.66,47],
[49.09,-.23,.08,-31.56,-.48,-.4,-35.41,45],
[50.53,-.23,.05,-31.64,-.47,-.49,-35.5,43],
[52,.12,-.05,-31.96,.58,-1.39,-33.81,47],
[53.55,.3,-.56,-32.93,.59,-1.47,-33.9,44],
[55.46,-.04,-.05,-32,.31,-1.08,-34.33,51],
[57.81,-.02,.1,-31.83,-.17,-.86,-35.03,49],
[59.45,-.2,.2,-31.83,-.45,-.43,-35.3,44],
[61.9,-.635,-.37,-33.62,-.65,-.49,-35.7,42],
[64,-.646,-.494,-35.33,-.646,-.494,-36.2,46],
[65,-.646,-.494,-35.67,-.646,-.494,-36.2,46]]
function makeScene(){
 const sc=new T.Scene()
 sc.background=new T.Color(0x587474);sc.fog=new T.FogExp2(0x587474,.083)
 let hemi=new T.HemisphereLight(0xfff1d7,0x633f32,1.45)
 const key=new T.DirectionalLight(0xffe0b7,2.25),rim=new T.DirectionalLight(0xbde2e1,1.48)
 key.position.set(-4,6,4);rim.position.set(3,1,-4)
 sc.add(hemi,key,rim)
 return sc
}
export function river(shared=null,interactive=false){
 const c=document.getElementById('stage')
 const test=location.hash==='#inside'
 const r=shared||new T.WebGLRenderer({canvas:c,antialias:false,preserveDrawingBuffer:test,powerPreference:'high-performance'})
 document.body.classList.add('river')
 c.setAttribute('aria-label','Fly through a memory. Drag up or down to travel. Tap for grain. Hold and release to take it away.')
 const scene=makeScene(),cam=new T.PerspectiveCamera(51,1,.004,70)
 const first=group(scene),second=group(scene,0,0,-22),a=interactive?null:cell(first,false),b=interactive?null:cell(second,true)
 const room=group(scene,0,0,-12),box=chamber(room)
 let pigeon=bird(0)
 room.add(pigeon.root);pigeon.root.scale.setScalar(.184);pigeon.root.rotation.y=-pi/2
 const warm=new T.PointLight(0xffce83,1.05,4,1.5);room.add(warm);warm.position.set(-.23,.72,.92)
 const hopper=new T.PointLight(0xffb646,0,1.82,1.6);room.add(hopper);hopper.position.set(0,-.67,.62)
 const cubicle=group(scene,-.646,-4.522,-35.3);cubicle.scale.setScalar(3.8)
 // A separate, later laboratory image appears only on the clerk's CRT.
 const filament=new T.CatmullRomCurve3([[.46,.56,0],[.61,1.11,.16],[1.35,2.47,.84],[3.6,3.98,.97],[7,4.25,1.23],[10,3.4,2],[11,1.5,3.43]].map(p=>V(...p)))
 const lead=mesh(pigeon.head,new T.TubeGeometry(filament,46,.046,6,false),mat(0xc88e42,.4,.38,{emissive:0x633101}))
 const terminal=office(cubicle),hand=palm(cubicle)
 const nearBill=bill(room),deposit=wages(cubicle)
 const memories=[record(),record(1),record(2)],audio=foley()
 let memory=memories[0],active=0,floor=null
 const flock=[pigeon]
 function select(i){
   if(i===active)return
   active=i;memory=memories[i]
   room.remove(pigeon.root)
   pigeon=flock[i]??=bird(i)
   room.add(pigeon.root);pigeon.head.add(lead)
   pigeon.root.scale.setScalar(.184);pigeon.root.rotation.y=-pi/2
   terminal.awaken(screen.texture,99)
   nearBill.children[0].material.color.setHex([0x434653,0x494455,0x324844][i])
   warm.color.setHex([0xffce83,0xf6d3b7,0xc4ddd7][i])
 }
 let seed=725
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const dust=[]
 for(let i=0;i<7400;i++)dust.push(rand()*13-6.5,rand()*12-6,rand()*44-35)
 const motes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dust,3)),new T.PointsMaterial({size:.018,color:0xffe0b3,opacity:.51,transparent:true,depthWrite:false}))
 scene.add(motes)
 const finish=lens(r)
 const screen=new T.WebGLRenderTarget(760,708,{samples:0});screen.texture.colorSpace=T.SRGBColorSpace
 terminal.awaken(screen.texture,99)
 const blend={value:0},res={value:new T.Vector2()}
 terminal.glass.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{registration:blend,resolution:res})
   s.fragmentShader='uniform float registration; uniform vec2 resolution;\n'+s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor*=texture2D(map,mix(vMapUv,gl_FragCoord.xy/resolution,registration));')
 }
 const observer=new T.PerspectiveCamera(61,4/3,.015,48)
 let width=0,height=0,pitch=0,yaw=0,lean=0,drift=0,loop=0
 function size(){
   width=innerWidth;height=innerHeight
   if(!interactive){
    r.setPixelRatio(Math.min(devicePixelRatio||1,1.65,Math.sqrt(1580000/width/height)))
    r.setSize(width,height,false)
   }
   cam.aspect=width/height
 }
 size()
 const door=new T.Mesh(new T.PlaneGeometry(10,10),new T.ShaderMaterial({
    uniforms:{outlook:{value:null},dims:{value:new T.Vector2(screen.width,screen.height)}},
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D outlook;uniform vec2 dims;void main(){gl_FragColor=texture2D(outlook,gl_FragCoord.xy/dims);\n#include <colorspace_fragment>\n}'
 }))
 scene.add(door)
 // Two renderings of the same phosphor sheet share one input coordinate space.
 const deskBill=bill(cubicle),paper=printer(cubicle)
 const sight=new T.PerspectiveCamera(),ray=new T.Raycaster()
 let face=null,replay=null
 function deskHit(x,y){
   ray.setFromCamera(new T.Vector2(2*x/width-1,1-2*y/height),cam)
   terminal.face.updateWorldMatrix(true,false)
   return ray.intersectObject(terminal.face,false).length>0
 }
 function gameHit(x,y){
   if(!face)return null
   ray.setFromCamera(new T.Vector2(2*x/width-1,1-2*y/height),sight)
   const v=ray.intersectObject(face,false)[0]?.uv
   return v&&v.y>=0&&v.y<=1?{x:v.x,y:1-v.y}:null
 }
 function play(g,map,under,exit,destination=null){
   if(width!==innerWidth||height!==innerHeight)size()
   cam.aspect=width/height
   const f=g.finish,k=S(g.focus,.49,.93),wide=min(.883*cam.aspect,1.02)
   const portrait=clamp((1-cam.aspect)/.55,0,1)
   first.visible=second.visible=motes.visible=door.visible=false
   scene.fog.density=.008
   blend.value=0;res.value.set(c.width,c.height)
   cam.near=.004
   function point(target,obj){
     cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
     if(obj){face=obj;face.updateWorldMatrix(true,false);sight.copy(cam)}
   }
   const distance=w=>w/(2*Math.tan(cam.fov*pi/360)*wide)
   terminal.badge(g.focus>.7||g.round>1)
   const s=g.contact,x=(g.x-.5)*.908*s,y=(.5-g.y)*.681*s,z=.003-.044*s*.38
   const drop=(.31+.77*(1-S(g.focus,.02,.48))+.63*g.open)*(1-s)
   deskBill.visible=g.focus>.04&&g.zoom>.79
   if(deskBill.visible){
     const ratio=.378/.908
     deskBill.position.set(x*ratio,1.06+(y-drop)*ratio,-.104+ratio*L(.3,.003,s))
     deskBill.rotation.set(.99,-x*.62,0,'YXZ')
     deskBill.scale.set(ratio,ratio,1.45*ratio)
   }
   if(k<1){
     room.visible=false;cubicle.visible=true
     terminal.awaken(map,99);terminal.press(g.t,g.since,true)
     hand.root.visible=true;hand.root.position.set(.34,.746,.4)
     hand(56.4,exp(-6*g.since)*min(1,g.since*36),.37+.32*cos(g.t*2.1))
     deposit({food:g.ticket?(g.ticket.wide?.19:.85):Math.max(g.round>1?.32:.18,.18+g.hits*.155)})
     const center=cubicle.localToWorld(V(0,1.06,-.104))
     cam.fov=53+12*portrait
     cam.position.set(.1,.31,-31.05).lerp(center.clone().add(V(0,0,distance(.378*3.8))),g.zoom)
     const aim=V(.035,-.91,-34.48).lerp(center,g.zoom)
     if(g.approach!==undefined){
       const k=1-g.approach
       cam.aspect=g.aspect
       hand.root.visible=true;hand.root.position.set(.34+.123*k,.746+.21*k*(1-k)-.16*S(k,.65,.97),.4+.71*k)
       cam.position.lerp(cubicle.localToWorld(V(.58,1.36,.94)),k)
       aim.lerp(cubicle.localToWorld(V(.04,1.02,.12)),k)
       cam.fov=L(cam.fov,49,k)
     }
     paper.follow(g.ticket,cam,aim)
     point(aim,k<.5&&terminal.face)
     finish(scene,cam,g.t,0,0,0,0,k>0?under:destination)
   }
   if(k===0)return
   room.visible=true;cubicle.visible=false
   const a=g.reveal,d=S(f,6.31,9.23)
   box({id:active,time:27,contact:s*.38,open:g.open,food:1,pass:g.door})
   const key=box.project(map)
   warm.intensity=1.4;hopper.intensity=1.38*g.open
   // Slip off the bill as the camera arcs left. Bring the face in from
   // the opposite edge while the tip dips to the grain between pecks.
   const edge=1.27*(1-S(a,.072,.484))
   nearBill.visible=a<.17
   nearBill.rotation.set(.99,-x*.62,0,'YXZ');nearBill.scale.z=1.45
   nearBill.position.set(x+1.1*S(a,0,.17),y-drop,L(.3,z,s))
   pigeon.root.visible=a>.075;lead.visible=true
   pigeon.root.position.set(x+1.74*S(f,6.69,8.64)+edge,y-.91*g.open*(1-s)+.016*sin(5*g.t)*(1-s),L(.59-.13*g.open,z,s))
   pigeon.pose(0,0,0,g.t,true)
   const clearance=1+.18*S(g.focus,.77,1)
   cam.fov=53+12*portrait+10*a*portrait*(1-d)
   cam.position.set(0,.005*sin(2*g.t),-12+distance(.908)*clearance)
      .lerp(V(-1.61-.63*portrait,.31,-10.53),a)
      .lerp(V(0,0,-11.37),d)
   cam.position.z-=.56*S(f,9.12,11.5)
   point(V(0,-.66*g.open,-12+.48*a).lerp(V(0,0,-13),d),k>=.5&&key)
   if(exit){
     door.visible=true;door.position.z=-12.24
     door.material.uniforms.outlook.value=exit
     door.material.uniforms.dims.value.set(c.width,c.height)
   }
   finish(scene,cam,g.t,k*(1-a),0,0,0,null,k<1?under.texture:exit,k<1?1-k:S(f,9.47,11.5))
 }
 function draw(t,air=t,exit=null,target=null,lookX=0,lookY=0,wake=0,aftermath=false,transfer=null,feedTime=0,returning=null){
   paper.hide();terminal.badge(true);deskBill.visible=false
   motes.visible=true;nearBill.rotation.set(0,0,0);terminal.awaken(screen.texture,99)
   if(shared){yaw=lookX;pitch=lookY}
   door.visible=false
   if(width!==innerWidth||height!==innerHeight)size()
   const feedRatio=S(feedTime,42.5,46.6)
   cam.aspect=L(width/height,4/3,feedRatio)
   const m=memory.read(t),w=memory.read(t,true)
   const live=windowed(t,11.04,12.15,28.92,30.32),desk=S(t,39,41.46)
   const portrait=clamp((1-cam.aspect)/.55,0,1)
   blend.value=S(t,61.1,64.1);res.value.set(c.width,c.height)
   const params=interactive&&t>=41?spline([
     [56.4,.1,.31,-31.05, .035,-.91,-34.48,53],
     [57.4,.225,.045,-31.59, .275,-1.18,-34.16,51],
     [58.75,.12,-.01,-31.88, -.12,-.92,-34.77,50],
     [60.3,-.25,.04,-32.23, -.55,-.60,-35.5,48],
     [61.7,-.54,-.13,-32.93, -.645,-.51,-35.7,46],
     [62.9,-.646,-.433,-33.85,-.646,-.494,-35.7,45],
     [64,-.646,-.494,-35.25,-.646,-.494,-36.2,46],
     [65,-.646,-.494,-35.67,-.646,-.494,-36.2,46]],t):spline(route,t)
   // Back through the very glass the beak touched, down the desk to the
   // mouse. The last peck flexes the finger before the voluntary click.
   if(transfer){
     const u=transfer.u
     const shot=spline([
       [42,-.646,-.494,-35.43, -.646,-.494,-36.45,51],
       [44,-.646,-.494,-34.82, -.646,-.494,-36.45,52],
       [47,-.56,-.36,-33.77, -.60,-.50,-35.8,53],
       [51,-.22,-.12,-32.63, -.30,-.78,-35.38,55],
       [54,-.057,-.175,-32.36, .09,-1.17,-34.33,53],
       [56.8,-.012,-.689,-33.04, .456,-1.396,-34.052,48],
       [59.15,.037,-1.105,-33.613, .526,-1.423,-33.99,43],
       [61.2,.164,-1.264,-33.763, .539,-1.428,-33.989,41],
       [62.8,.183,-1.296,-33.833, .537,-1.439,-33.993,41],
       [64.3,.133,-1.248,-33.951, .519,-1.448,-33.989,43],
       [66.55,-.06,-.73,-33.69, .48,-1.372,-34.045,46],
       [70,-.08,-.023,-32.08, .254,-1.144,-34.17,51],
       [74,.10,.31,-31.05, .035,-.91,-34.48,53]
     ],u)
     params.splice(0,7,...shot)
     blend.value=1-S(u,42.5,46.6)
   }
   const eye=cam.position.set(...params.slice(0,3)),look=V(...params.slice(3,6))
   if(wake>0){
     // Register the remembered key on the CRT with the previous focal point.
     eye.lerp(V(-.99,-.39,-34.62),wake)
     look.lerp(V(-1.161,-.467,-35.66),wake)
   }
   const roll=replay?.(active,t)
   // In a compressed replay, the next strike can come before the bird
   // finishes feeding. Let the head return before contact. We sample
   // the recorded movement for the gaze, leaving the bill on the key.
   let pursuit
   if(interactive&&roll?.follow>0){
     let sum=0,peck=0,dip=0,lid=0
     for(let j=-6;j<=6;j++){
       const q=memory.read(t+j*.077),w=1+cos(j*pi/7)
       sum+=w
       peck+=w*(q.approach+(1-q.approach)*(1-S(q.since,.02,.46)))
       dip+=w*q.dip*S(q.until,.04,.67)
       lid+=w*q.open
     }
     const v=roll.follow
     pursuit={peck:peck/sum,dip:dip/sum,v}
     m.open=L(m.open,lid/sum,v)
     m.dip*=S(m.until,.04,.67)
     m.withdraw*=S(m.until,.02,.52)
   }
   const stroke=m.approach+(1-m.approach)*(1-S(m.since,.02,.46))
   const seedDip=m.dip*(.78+.22*cos(14*m.since))
   const move=.08*sin(t*2.7)+.055*sin(t*1.41)
   const gap=(interactive?1.28:1.65)+move-.53*m.valence+.24*m.withdraw-.24*m.anticipation
   const x=(roll?(roll.x-.5)*.908*stroke:0)+(.08*sin(t*1.66)+.15*m.withdraw)*(1-stroke)
   const z=L(L(gap,.448,seedDip),-.01*m.contact,interactive?S(stroke,0,1):stroke)
   const y=(roll?(.5-roll.y)*.681*stroke+.033*stroke:0)-.033-.041*cos(3.71*t)*(1-stroke)-.92*seedDip+.09*m.withdraw
   pigeon.root.position.set(x,y,z);lead.visible=false;pigeon.pose(0,0,0,t)
   const pass=S(t,29.14,30.83)
   box({...m,id:active,time:t,pass})
   if(roll)box.project(roll.map)
   warm.intensity=1.12+.74*m.valence-.48*m.loss+.11*sin(t*1.8)
   hopper.intensity=m.open*(.89+.37*m.food)
   let blink=exp(-(((m.since-.08)/.109)**2))
   const asBird=V(x-.049,.364+y+.169*seedDip,z-12+.68)
   nearBill.visible=t>11.45&&t<30.81
   nearBill.position.copy(pigeon.root.position)
   pigeon.root.visible=!nearBill.visible
   eye.lerp(asBird,live)
   look.lerp(V(.04,-.09-.98*m.dip-.022*m.open+.14*stroke-.20*m.anticipation,-12+.35*m.dip),live)
   let wobble=interactive?.009:.024+.013*cos(air*2.2)
   const damp=transfer?S(transfer.u,45,51)*(1-.91*windowed(transfer.u,55,61,64,69)):1
   eye.y+=damp*wobble*sin(air*2.22)+live*.009*m.loss*sin(t*41)
   eye.x+=damp*.019*sin(air*1.13)
   if(interactive&&live>0){
     // Let the bill hit the key. The gaze carries only a fraction of
     // the thrust, with slower pursuit of the hopper than the beak.
     const dip=pursuit?L(m.dip,pursuit.dip,pursuit.v):m.dip
     const gaze=pursuit?L(stroke,pursuit.peck,pursuit.v):stroke
     const steady=V(.52*x-.031,.337+.026*cos(2.3*t)-.496*dip+.03*m.withdraw,
       -12+1.19+.677*(1-gaze)-.38*dip+.15*(gap-1.35))
     const glide=S(feedTime,42,44.6)
     if(feedTime)steady.z=L(steady.z,-12+1.86,glide)
     const side=.046-.07*sin(.83*t)+.034*m.withdraw
     const pitch=-.308-.301*dip+.064*gaze+.058*m.withdraw
     const aim=V(.14*x+side,pitch,-1).normalize()
     look.lerp(steady.clone().add(aim),live)
     eye.lerp(steady,live)
   }
   if(interactive){
     // Extend the root past the lower frame, keeping the tip fixed
     // on the contact even while the gaze lags behind the thrust.
     nearBill.scale.z=L(1.35,Math.max(1,(eye.z+12-z+.035)/.72),live)
     nearBill.rotation.x=.108*live
     nearBill.rotation.y=live*.28*(eye.x-x)
   }
   const baseFoV=params[6]+portrait*(8+live*8+desk*4)+live*(2*m.withdraw+(interactive?1.2:5)*stroke)
   cam.fov=feedTime?L(baseFoV,71,S(feedTime,42.7,44.8)):baseFoV;cam.near=.004+.105*windowed(t,11.13,11.65,29.8,30.72)
   cam.lookAt(look)
   if(!interactive)cam.rotateZ(.035*sin(.75*t)+live*(.114*m.withdraw+.034*sin(t*3.55)-.06*stroke)+desk*.036*w.loss)
   if(interactive){
     const arc=transfer?.u||0
     const swing=transfer?.105*sin((arc-54)*.23)*windowed(arc,46,53,67,74):0
     const lift=.069*windowed(t,56.4,58.7,59.1,62.9)
     const bird=live*(.049*sin(t*1.55)-.043*m.withdraw+.04*m.dip)
     cam.rotateZ(swing+bird+lift)
   }
   cam.rotateY(yaw*(1-blend.value));cam.rotateX(pitch)
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   motes.material.opacity=.51*(1-.98*desk)
   motes.position.set(sin(air*.26)*.24,cos(air*.17)*.16,cos(air*.29)*.22)
   const echoTime=transfer?memory.read(transfer.t+echo,true):null
   const resting=clamp(.61-.35*cos(air*2.1),0,1)
   if(transfer){
     const a=echoTime,u=transfer.u
     const echoPress=min(1,a.approach*.55+exp(-5.2*a.since))*(1-S(u,53,55))
     const tension=clamp(.54-.46*a.valence+.38*a.withdraw-.28*a.anticipation,0,1)
     const {poised,rest,height,touch}=transfer.offer?switchPose(u,transfer.amount,transfer.off):
       {poised:0,rest:S(u,59,74),height:0,touch:0}
     const hesitate=L(L(tension,height,poised),transfer.off?1:resting,rest)
     deposit(a,transfer.offer?transfer:null,touch)
     const state=transfer.off?(transfer.amount===1?2:4):u<keyTravel?1:3
     terminal.press(air,-1,true,{touch,state,dark:S(u,keyTravel+.07,keyTravel+.46),offer:transfer.offer,off:transfer.off?poised:transfer.amount})
     hand(t,max(touch,echoPress),hesitate)
   }else{
     deposit(w,returning?{u:74,off:returning.off}:null)
     const hit=returning?-1:interactive?(t>=56.4&&t<57.35?t-56.4:-1):(w.since<1?w.since:-1)
     const off=returning?.off?1-S(t,57.5,59.1):0
     terminal.press(interactive?air:t,hit,interactive&&t===56.4,returning?{touch:0,offer:true,state:off?2:3,dark:1,off}:null)
     hand(t,hit<0?0:exp(-6*hit)*min(1,hit*36),interactive?L(resting,1,off):clamp(w.withdraw-.61*w.anticipation+.17+.22*sin(t*2.18),0,1))
   }
   scene.fog.density=.083-.074*windowed(t,5,9,29,32)-.074*desk
   first.visible=t<9.9;second.visible=t>28.95&&t<42;cubicle.visible=t>35;room.visible=t<32.4
   if(interactive){
     first.visible=second.visible=false
     if(t<33&&exit){
       door.material.uniforms.outlook.value=exit
       door.material.uniforms.dims.value.set(c.width,c.height)
       door.position.z=min(-12.24,eye.z-.6)
       door.visible=true
     }
   }
   if(first.visible)a(t,eye.z,m.valence)
   if(second.visible)b(t,eye.z+22,m.valence)
   if(transfer&&transfer.u<61){
     terminal.awaken(transfer.feed,99,transfer.off||transfer.amount>0)
    }else if(cubicle.visible&&!(floor?.stage==='readout'&&(floor.station.channel!==0||floor.station.takeTime>=0))){
     // The CRT sees the very same box, from beside the bird. No video plate.
     cubicle.visible=second.visible=false
     const k=t-echo;lead.visible=true;pigeon.pose(0,0,0,k,true);nearBill.visible=false;pigeon.root.visible=true
     box({...w,id:active,time:k,pass:S(t,59.74,61.36)})
     room.visible=true
     const pos=pigeon.root.position.clone()
     pigeon.root.position.set(.04,-.03-.82*w.dip,L(1.17-.32*w.valence,.02,max(w.approach,1-S(w.since,.02,.39))))
     if(interactive){
       pigeon.root.position.z=.61-.595*windowed(t,56.41,56.67,56.87,57.49)+.039*sin(air*1.6)
       pigeon.root.position.y=.015+.025*cos(air*1.61)
     }
     if(aftermath){
       lead.visible=false
       pigeon.pose(1.93,-5.2,0,2.97,false,1)
       pigeon.root.position.set(0,.015,.13)
     }
     pigeon.root.position.x+=S(t,59.32,61.56)*1.71
     const scan=spline([[58,-1.87,.34,-10.44,0,.02,-10.97,56],[59.3,-1.41,.28,-10.66,0,.07,-11.25,57],[60.41,-.65,.24,-10.32,0,0,-12,54],[61.93,.01,.012,-11.34,0,0,-14,56],[62.9,0,0,-12.24,0,0,-19,52],[64,.66,.29,-13.18,.1,.09,-21.89,49],[65,1.19,.66,-13.75,.11,.13,-21.82,49]],t)
     first.visible=!interactive&&t>59.5&&!exit;first.position.z=-22
     if(exit){
       door.material.uniforms.outlook.value=exit
       door.material.uniforms.dims.value.set(screen.width,screen.height)
       door.position.z=Math.min(-12.18,scan[2]-1.05)
       door.visible=true
     }
     if(first.visible)a(0,scan[2]+22,0)
     const join=S(t,63.15,65)
     if(t>=63.2)room.visible=false
     motes.position.z-=22*join
     observer.position.set(...scan.slice(0,3))
     observer.position.y+=wobble*sin(air*2.22)*join
     observer.position.x+=.019*sin(air*1.13)*join
     observer.lookAt(V(...scan.slice(3,6)))
     observer.rotateY(yaw*join)
     observer.fov=scan[6]+8*portrait*join
     observer.aspect=L(4/3,cam.aspect,blend.value)
     observer.updateProjectionMatrix()
     const fog=scene.fog.density
     scene.fog.density=L(fog,.083,S(t,61,63.6))
     warm.intensity=1.19+.9*w.valence;hopper.intensity=w.open
     r.setRenderTarget(screen);r.render(scene,observer);r.setRenderTarget(null)
     door.visible=false;scene.fog.density=fog;first.visible=false;first.position.z=0;motes.position.z+=22*join;
     pigeon.root.position.copy(pos);cubicle.visible=true;second.visible=t<42;room.visible=false
   }
   if(cubicle.visible&&floor){floor.station.size(c.width,c.height);floor.pose(cam,hand);floor.observe(r,scene)}
   const polish=transfer?1-S(transfer.u,42,43.9):0
   finish(scene,cam,air,live,live*(blink*.58+m.loss*.37),live*m.withdraw+desk*w.withdraw,live*m.valence+desk*w.valence,target,polish?transfer.feed:exit,polish|| (interactive&&t<33?S(t,30.93,31.93):S(t,63.54,64.9)))
   if(!target&&!interactive)audio.update(t,m,w)
   return [t,cam.position.toArray().map(x=>+x.toFixed(2)),r.info.render.calls,r.info.render.triangles]
 }
 function mouse(){
   const at=terminal.mouse.localToWorld(V(0,.063,-.012)).project(cam)
   return [(at.x+1)*.5*innerWidth,(1-at.y)*.5*innerHeight]
 }
 if(shared)return {draw,play,deskHit,gameHit,paperHit:(x,y)=>paper.touch(x,y,sight),setReplay(fn){replay=fn},memories,cubicle,setFloor(f){floor=f},get memory(){return memory},audio,select,mouse}
 if(test){window.frame11=draw;window.recall11=memory;return}
 let t=0,last=0,now=0,travel=0,drag=null,rest=0,reverse=false,freeze=false
 function run(ms){
   const dt=last?Math.min(.08,(ms-last)/1000):0;last=ms;now+=dt
   if(!document.hidden){
     const ease=1-exp(-dt*8)
     yaw+=(lean-yaw)*ease;pitch+=(drift-pitch)*ease
     rest=max(0,rest-dt)
     if(!drag&&rest===0){lean*=exp(-dt*1.65);drift*=exp(-dt*1.65)}
     let v=travel*ease;travel-=v
     if(!freeze&&!drag&&rest===0)v+=dt*(reverse?-1.9:1)
     t=(t+v+65)%65
     draw(t,now)
   }
   requestAnimationFrame(run)
 }
 c.onpointerdown=e=>{
   if(drag)return
   audio.start();c.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0,at:performance.now()}
 }
 c.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.dist+=Math.hypot(dx,dy)
   lean=clamp(lean-dx/width*1.44,-.96,.96)
   travel=clamp(travel-dy/height*24,-45,45)
   drag.x=e.clientX;drag.y=e.clientY
 }
 c.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return
   if(drag.dist<10){
     const r=performance.now()-drag.at>490?-1:1
     if(!memory.write(t,r)){travel=t<11.5?min(3.5,11.82-t):t<41.5?min(3.5,41.72-t):min(2.6,65.5-t)}
     reverse=false;freeze=false
   }else{rest=.44;reverse=false}
   drag=null
 }
 c.onpointercancel=onblur=()=>{drag=null;travel=0;lean=0}
 c.onwheel=e=>{e.preventDefault();audio.start();travel=clamp(travel+e.deltaY*.013,-25,25);reverse=false}
 onkeydown=e=>{
   audio.start()
   if(e.key===' ')freeze=!freeze
   if(e.key==='ArrowUp'||e.key==='ArrowRight')travel+=2.4
   if(e.key==='ArrowDown'||e.key==='ArrowLeft')travel-=2.4
   if(e.key==='Enter')memory.write(t,e.shiftKey?-1:1)
 }
 requestAnimationFrame(run)
}
