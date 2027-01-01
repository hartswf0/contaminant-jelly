import {lift,canLift,keyTravel} from './lift.js'
import {wideWater} from './wide-water.js'
import {fourthListener} from './fourth.js'
import {ledger} from './readout.js'
import {shiftGame} from './shift-game.js'
import {commons} from './commons.js'
import {landfall} from './landfall.js'
import {mind} from './mind.js'
import * as T from 'three'
import {soundstage,memoryAt} from './soundstage.js'
import {track} from './glide.js'
import {river} from './river.js'
import {V,pos} from './model.js'

const {smoothstep:S,lerp:L,clamp}=T.MathUtils
const {PI,sin,cos,exp,min,max,abs,pow}=Math
const wait=74,back=46,sea=81,impact=97,blink=113,end=174
// Preserve the original pace of the encounter on either side of both visits.
const localTime=u=>u<=5?u:u<32?5+(u-5)/9:u<58?u-24:u<74?33.999:u-40
function buffer(){
 const rt=new T.WebGLRenderTarget(16,16)
 rt.texture.colorSpace=T.SRGBColorSpace
 return rt
}
export function crossing(r,c,show,iris,sleep){
 const study=river(r,true),audio=soundstage(),view=buffer(),inside=buffer()
 const records=ledger(),choice=lift()
 let holdingKey=false
 const listener=location.hash==='#fourth'?fourthListener():null
 let projection=location.hash==='#night',assistantTap=0
 const recordPress=()=>records.note(0,records.time||0)
 const brain=mind(r),game=shiftGame(study,audio,recordPress)
 study.setReplay(game.replay)
 const intro=location.hash===''||location.hash==='#office'
 let roundTrip=false,spared=false,spray=null,bay=null
 // Keep the camera on the move between contacts. The throat of each
 // transition slows for the action that hands us to the next body.
 const pulse=(x,a,b,c,d)=>S(x,a,b)*(1-S(x,c,d))
 function pace(u){
   if(chosen===null)return automatic?3.32-.98*S(phase(),10,20):1
   if(u<74)return 2.13+1.65*pulse(u,3.7,7.8,18,22)+1.07*pulse(u,19,22,25,29)
      +.31*pulse(u,33,37,42,47)+2.36*pulse(u,44,52,67,74)-1.96*pulse(u,56.4,60,64.5,67.2)
      -(roundTrip?1.09*pulse(u,57,59,61.93,62.59):0)
   if(spared&&u>120)return 1+1.09*(1-S(u,130,138))+.6*S(u,140,149)
   return 2.1+.25*pulse(u,74,78,81,86)+2.1*pulse(u,81,86,91,95)+.92*pulse(u,90,94,109,112)+1.45*pulse(u,105,111,117,123)
       -1.1*S(u,133,137)+2.16*pulse(u,138.6,141,151,153)
       -.38*pulse(u,154.2,155.1,156.4,157.27)+.26*S(u,157,158)
 }
 let arrived=false,released=false
 function fresh(){
   roundTrip=spared=holdingKey=false;choice.reset();bay=null;mx=drag=null
   select(active);elapsed=wait;game.begin(active,0,[],true);resume()
 }
 const renderLock=typeof location.search==='string'&&new URLSearchParams(location.search).get('quality')==='print'
 const test=location.hash==='#test14'
 const automatic=!['#birds','#loop'].includes(location.hash)
 let guided=false,lingering=0,nextBird=0,seeking=false,plates=null
 c.setAttribute('aria-label','Tap a pigeon to remember. Tap the desk mouse to return. Drag up or down to travel and sideways to look. Hold to surge. Double-tap open space to pause.')
 let pixels=1,frameCost=18,samples=0,slow=0,fast=0
 let width=0,height=0,az=0,active=0,hit=null,mx=null
 let offset=0,clock=location.hash==='#birds'?24:0,chosen=null,elapsed=0,clicked=false,wall=0
 const phase=()=>((clock%72)+72)%72
 function resize(){
   width=innerWidth;height=innerHeight
   r.setPixelRatio(min(devicePixelRatio||1,1.52,Math.sqrt(1250000/width/height))*pixels)
   r.setSize(width,height,false)
   for(const a of [view,inside])a.setSize(c.width,c.height)
 }
 resize()
 function watch(t,air,dest=null,entry=0,returning=false,fall=-1,release=1){
   const near=S(t,13,21)*(1-S(t,59,68)),k=near*2+1.02*S(t,28,34)+1.98*S(t,42,56)
   const age=10+9.6*S(t,32,67)
   const id=chosen===null?0:active
   const a=fall<0?-1:fall<=16?7.7*fall/16:7.7+(fall-16)*.84
   const still=returning?1-S(t,37,39):S(entry,0,3)
   show({age,k,time:air,bird:id,clock:spared?min(a,7.699):a,still},({scene,plane,boat,cells,cam,aspect,air:body})=>{
     const g=game.g,roll=game.rolls[id]
     // Enamel reflectors repeat the contact colour from the three keys.
     // Their response is short enough to keep distinct taps separate.
     if(!body.reflectors){
       const spots=body.reflectors=[]
       const geom=new T.SphereGeometry(1,14,10)
       for(const side of [-1,1]){
         const m=new T.Mesh(geom,new T.MeshBasicMaterial({color:0xffcd63}))
         m.position.set(-.24,.113,side*2.221);m.scale.set(.089,.041,.045)
         plane.add(m);spots.push(m)
       }
     }
     for(const [n,m] of body.reflectors.entries()){
       const good=!g?.turn
       const t=g?g.since-(good?.078:.012):1
       const signal=S(t,0,.079)*(1-S(t,.135,.51))
       m.visible=!!g&&signal>.005&&(good||n===(g.turn<0?0:1))
       if(m.visible){
         m.material.color.setHex(good?0xffe985:0xe4512b)
         m.scale.set(.094,.042,.062).multiplyScalar(signal*1.75)
       }
     }
     const linked=g||roundTrip&&entry>=0&&fall<0&&elapsed<8
     const tilt=g?g.bank:(roundTrip?roll.bank*(1-S(elapsed,0,3)):0)
     if(tilt){
       plane.rotation.x+=tilt;plane.rotation.y+=tilt*.48
       plane.updateMatrixWorld(true)
     }
     for(const [i,{face,hit:mark,b}] of cells.entries()){
       if(g){
         // The shot reaches three different beaks, each on its own beat.
         const delay=[0,.104,.245][(i-id+3)%3]
         const e=g.shots.findLast(v=>v.t<=g.t-delay)
         const a=e?g.t-delay-e.t:999
         const contact=S(a,0,.14)*(1-S(a,.17,.41))
         const nx=(e?.x??.5)-.5,ny=.5-(e?.y??.5)
         const norm=Math.max(1,Math.hypot(nx,ny)/.468)
         const v=ny*13.3/norm,w=-nx*13.3/norm
         const float=.09*sin(air*5+i)
         const gap=(1-contact)*(3.07+.41*sin(air*3+i))
         const dip=-.10*contact
         b.pose(gap+dip,L(float,v,contact),L(.4*sin(air+i),w,contact),air)
         mark.visible=a>.13&&a<.63;mark.position.set(.045+dip,v,w)
         mark.scale.setScalar(.56+max(0,a-.13)*5.7)
         mark.material.color.setHex(e?.hit?0xffcc5e:0xff6537)
         mark.material.opacity=1-S(a,.16,.63)
         face.position.x=dip
       }else mark.material.color.setHex(0xffcc5e)
       if((linked||returning&&roll)&&!face.userData.fade){
         // The paper ship on each key develops into the moving sea.
         const fade=face.userData.fade={value:0}
         face.material.onBeforeCompile=shader=>{
           Object.assign(shader.uniforms,{shiftMap:{value:game.map},exposure:fade})
           shader.fragmentShader='uniform sampler2D shiftMap; uniform float exposure;\n'+shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
             if(exposure>0.)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(shiftMap,vMapUv).rgb,exposure);`)
         }
         face.material.needsUpdate=true
       }
       if(face.userData.fade)face.userData.fade.value=linked?1:returning&&roll?1-S(t,37.24,41.3):0
     }
     const lift=S(t,15,21)*(1-S(t,60,65))
     body.cut.setFromNormalAndCoplanarPoint(V(0,-1,0).applyQuaternion(plane.quaternion),plane.localToWorld(V(-1.38,.34-.68*lift,0)))
     const [,x,y,z,yaw,elev,range,scale]=track(t)
     const mobile=S(1.26-aspect,0,.72)
     const q=returning&&!g?1-S(t,43,50):0
     // Sweep over the trailing edge, dive below the horizon and climb
     // with the opening bay. A tap inherits this exact moving pose.
     const orbit=g?0:1-S(entry,0,3.8)
     const bank=orbit*(.122*sin(t*.265)*pulse(t,0,5,17,26)-.127*sin((t-40)*.34)*pulse(t,37,43,58,71))
     const sweep=orbit*(10*sin(.275*t)*pulse(t,0,3,17,24)-13*sin(.247*(t-37))*pulse(t,36,44,58,69))
     const climb=orbit*(6.4*cos(t*.33)*pulse(t,0,5,19,27)+9*sin((t-40)*.38)*pulse(t,37,44,56,65))
     // See over the shelf and down between the two near jackets. Keep
     // the head triangle open until the chosen eye starts to fill the lens.
     const trio=linked?S(t,20,25.9)*(g?S(g.finish,7.6,11.4):1-S(entry,0,2.3)):0
     const theta=(L(yaw,69,trio)+sweep+q*(id===1?13:0))*PI/180+az,phi=(L(elev,18.2,trio)+climb+q*(id===1?22:0))*PI/180
     const drift=orbit*(-.13*pulse(t,0,5,6,12)-.16*pulse(t,10,16,18,25)
       +.37*S(t,37,44)*(1-S(t,44,50))-.16*pulse(t,51,55,59,66))
     const dist=L(range*L(1,scale,mobile)*(1-.31*q*(id!==0))*(1+drift),L(.49,.644,mobile),trio)
     const aim=V(x,y+.68*mobile*(1-S(t,4,13)+S(t,62,71))+q*(pos[id][0]-pos[0][0])*.01,z+q*(pos[id][1]-pos[0][1])*.01)
     if(trio)aim.lerp(V(-1.504,-.014,0),trio)
     const offset=V(cos(theta)*cos(phi),sin(phi),sin(theta)*cos(phi)).multiplyScalar(dist)
     const from=plane.localToWorld(aim.clone().add(offset)),focus=plane.localToWorld(aim)
     const outside=g?1-S(t,10.2,20.7):0
     if(outside){
       // The horizon stays level while the far wing swings under it.
       const closure=S(g.finish,17.4,30.8),wind=.5-.5*cos(.87*g.t)
       // The first view outside coasts from a high view over the wing
       // into the ship's wake. Drift back to neutral on the return to the bay.
       const coast=S(g.finish,17.1,28.3),level=S(t,10.4,18.6)
       const lower=(1-level)*(.108-.225*coast+.016*sin(.98*g.t))
       const chase=V(.761,.45+lower+.011*wind,.607).normalize()
         .multiplyScalar(L(6.19,11.38,mobile)*(1-.122*closure))
       const follow=plane.position.clone()
       from.lerp(follow.clone().add(chase),outside)
       focus.lerp(follow.clone().add(V(-.26,.43,.04)),outside)
       // Framing follows more slowly than the glider. Preserve the view of
       // the vessel from the point when the three screens begin to close.
       const framing=1-S(t,14.5,20.5)
       const sight=from.clone().sub(focus),azimuth=Math.atan2(sight.z,sight.x)
       sight.applyAxisAngle(V(0,1,0),(azimuth-(.666-.1*mobile-.035*closure+(1-level)*(.073-.133*coast)))*framing)
       from.copy(focus).add(sight)
       const drift=g.lane*outside
       plane.position.add(V(.74,-.07,-.57).multiplyScalar(drift))
       plane.position.add(V(.13,-.55,-.24).multiplyScalar(Math.abs(drift)))
       plane.rotation.z+=outside*(.086*g.contact+.019*wind)
       plane.rotation.x+=outside*(1-level)*(.165*sin(PI*(coast-.24))-.054)
       plane.updateMatrixWorld(true)
     }
     cam.near=clamp(dist*.003,.00085,.04)
     cam.fov=L(43,54,mobile)+orbit*(4*pulse(t,3,11,14,21)+4*pulse(t,47,55,60,69))
     if(entry>0){
       const gate=iris.gates[id].gate
       const eye=gate.getWorldPosition(V()),axis=V(0,0,1).applyQuaternion(gate.getWorldQuaternion(new T.Quaternion()))
       const turn=S(entry,0,3.08),pull=.78*S(entry,0,8.43)+.22*S(entry,0,4.5)
       focus.lerp(eye,turn)
       const dir=offset.clone().applyQuaternion(plane.quaternion).normalize()
       dir.lerp(V(.18,id===1?.72:.16,1).normalize(),turn).normalize().lerp(axis,S(entry,3.45,6.38)).normalize()
       const len=dist*pow(.00054/dist,pull)
       from.copy(focus).addScaledVector(dir,len)
       cam.near=min(.00012,len*.048)
       iris.U.open.value=S(entry,4.75,6.99)
       iris.U.size.value.set(c.width,c.height)
       iris.U.next.value=entry>4.68?inside.texture:null
       gate.visible=entry>4.65
     }
     if(fall>=0){
       const u=clamp(fall/16,0,1),side=S(u,.05,.92)
       const ship=(x,y,z)=>boat.localToWorld(V(x,y,z))
       const broadside=ship(29+6*mobile,9+4*mobile,-33-12*mobile).sub(ship(15,3,-8.9))
       // Travel down one wing and swing back across the wake. Use the
       // ship's direction as the axis so it stays in peripheral vision.
       const slip=pulse(fall,0,5,9,14)
       const bearing=ship(15,3,-8.9).negate()
       bearing.y=0; bearing.normalize()
       const yaw=(.175*sin(.64*fall-.41)+.025)*slip
       const w=bearing.applyAxisAngle(V(0,1,0),yaw)
       w.y=.49+.10*sin(fall*.72)-.155*slip
       w.multiplyScalar((7.95-2.62*slip)*(1+.47*mobile))
       const dive=spared?0:S(fall,10.8,15.97)
       const recoil=spared?0:1-Math.exp(-1.24*max(0,fall-16))
       const close=dive*(1-recoil)
       if(spared)w.lerp(broadside,S(fall,14.95,20.9))
       else {
         // Climb over the spar into the forward view. Keep the wake behind
         // the camera until the flash pushes it back into the broadside.
         const over=V(1.44,1.71,.68).applyQuaternion(plane.quaternion)
         w.lerp(over,dive).lerp(broadside,recoil)
         cam.fov+=close*23
       }
       from.lerp(plane.position.clone().add(w),S(u,0,.34))
       focus.lerp(plane.position,side)
       focus.y+=slip*(.81+.35*mobile)
       if(!spared)focus.addScaledVector(V(-7,-.24,0).applyQuaternion(plane.quaternion),close*S(fall,11.7,15.7))
       const approach=S(fall,18.45,28.4),enter=S(fall,26.8,33.9)
       from.lerp(ship(15,3.05,-11.9),approach).lerp(ship(15,1.88,3.38),enter)
       focus.lerp(ship(15,5.5,-7.84),S(fall,16.03,17.76)).lerp(ship(15,2.85,-5.6),approach).lerp(ship(15,1.88,5.91),enter)
       if(fall>0){
         const turn=az*.56*pulse(fall,0,3,26,32)
         from.sub(focus).applyAxisAngle(V(0,1,0),turn).add(focus)
         cam.fov+=slip*6
       }
       if(!spared&&fall>=16){
         const d=fall-16,jolt=(1-exp(-35*d))*exp(-3.5*d)
         from.y+=jolt*(.32*sin(d*42)+.35)
         from.x-=jolt*.42*cos(32*d)
         from.z+=jolt*1.53
       }
       cam.near=.009;cam.fov+=approach*20
     }
     if(spared&&fall>=0&&!spray)spray=wideWater(scene)
     spray?.(spared?fall:-1,boat,plane,from,focus,mobile,air)
     cam.aspect=L(4/3,aspect,release)
     cam.position.copy(from);cam.lookAt(focus)
     cam.rotateZ(bank+.087*sin(entry*.73)*pulse(entry,0,2,4,7)+(tilt||0)*.28*(1-outside)
       +.108*sin(fall*.38)*pulse(fall,0,5,11.5,16)+.088*sin((fall-12)*.9)*pulse(fall,11,13,15,16.7))
     cam.updateProjectionMatrix();cam.updateMatrixWorld()
     if(g){
       bay=cells.map(({face})=>{
         const spot=face.localToWorld(V((g.ship.x-.5)*13.3,(.5-g.ship.y)*13.3,0)).project(cam)
         return [(1+spot.x)*width/2,(1-spot.y)*height/2,face,cam]
       })
       if(t<19.7){
         const hull=[-41,0,41].map(x=>{
           const p=boat.localToWorld(V(x,5,0)).project(cam)
           return [(1+p.x)*width*.5,(1-p.y)*height*.5]
         })
         bay.hull=hull;bay.keysOpen=t>16.5
       }
     }
     if(!spared&&fall>21)boat.userData.pool?.(r,cam)
     r.setRenderTarget(dest);r.render(scene,cam);r.setRenderTarget(null)
     if(!dest&&chosen===null&&lift>.29&&t<48)hit={cells,cam}
     if(!dest&&fall<0)plates=cells.map(b=>b.last)
     cam.aspect=aspect
   })
 }
 function select(id,auto=false){
   arrived=released=false;active=id;study.select(id);sleep.choose({items:[]},active)
   chosen=phase();elapsed=0;clicked=false;lingering=0;guided=auto
 }
 let floor=null,flock=null,spare=null
 const walking=()=>floor&&floor.stage!=='seat'
 function stand(){
   if(!mx||clicked)return
   if(arrived){arrived=false;elapsed=wait}
   guided=false;lingering=0;mx=null;drag=null;az=0;resume()
   if(!floor){
     floor=spare||commons(study.cubicle,study.memories,active,(kind,pan,gain)=>audio.physical(kind,pan,gain),records)
     if(spare||floor.birds[0]!==active)floor.reset(active)
     spare=null;study.setFloor(floor)
   }
   if(floor.birds[0]!==active)floor.reset(active)
   floor.rise()
 }
 function openSea(dest){
   const {sky,birds}=floor
   const air=.9+.74*(clock+offset+elapsed)+floor.ending
   show({age:-1,k:0,time:air,bird:active,clock:-1},({scene,plane,cam,boat})=>{
     if(!flock)flock=landfall(scene)
     sky.pick=flock.pick
     const old=plane.visible
     plane.visible=false
     flock.pose(boat,cam,sky.s,birds,width/height,air)
     r.setRenderTarget(dest);r.render(scene,cam);r.setRenderTarget(null)
     flock.root.visible=false;plane.visible=old
   })
 }
 function passage(){
   const end=floor.stage==='ending',s=floor.sky.s,deck=end&&s.recall>=0
   const v=deck?s.visit:floor.visit,vis=deck||floor.stage==='visit',id=deck?floor.birds[s.recall]:floor.visiting
   const memory=floor.memoryTime(v)
   return {s,v,vis,end,deck,id,memory}
 }
 function workplace(){
   const {s,v,vis,end,deck,id,memory}=passage()
   const stage=vis?v<3.5?'meet':v<12.8?'worker-neuron':v<20?'synapse':v<37.1?'worker-memory':'withdraw':end?s.rest?'perch':s.flare>.05?'landing':floor.ending<7?'freedom':'flight':floor.stage
   if(c.dataset.stage!==stage){
     c.dataset.stage=stage;c.dataset.bird=String(1+(vis?id:active))
     c.setAttribute('aria-label',stage==='readout'?'Readout. Tap PAY on gold three times per worker or hold PAY to stop each desk. Tap VISIT to walk over. Tap paper or screen to inspect. Swipe down to leave.':end?'Drag to fly. Tap to flap. Climb above the fin or bank away. Tap quickly if caught. Hold still to return to the office. On deck tap a pigeon or the grain to remember.':vis?'Inside '+(floor.target===1?'Hana':'Jules')+'. Leave the key alone to refuse.':'Drag to look and hold to walk. Tap Hana or Jules or press 2 or 3. Press 4 for Readout or 1 to return.')
   }
   if(end){
     const d=s.danger
     Object.assign(c.dataset,{danger:d.phase,clips:d.hits,escaped:d.escaped,distress:d.ledger.calls})
   }
   if(stage==='readout'){
     const a=floor.station
     c.dataset.route=records.sea.route
     if(a.detail!=='wire'){delete c.dataset.copy;delete c.dataset.reads}
     if(a.detail==='wire'){
       const book=records.sea
       c.dataset.copy=a.operatorCopy?'operator':'flock'
       c.dataset.reads=book.reads
       c.setAttribute('aria-label',a.operatorCopy?'Operator copy. Read '+book.reads+' times. '+book.flaps+' flaps and '+book.saves+' escapes. Tap the paper to return.':'Return Line. Send the score. Tap paper for a copy. Tap the dial to log or relay warnings. Fly to join the flock. Swipe down to step away.')
     }
     else if(c.dataset.detail==='wire')c.setAttribute('aria-label','Readout. Tap PAY on gold or hold to stop each worker. Tap WIRE for the return line.')
     Object.assign(c.dataset,{lamp:a.lamp?'on':'off',stamps:records.tracks.slice(1).map(d=>d.streak).join(''),take:a.takeTime.toFixed(2),channel:a.channel+1,responses:a.track.count,paid:a.track.paid,detail:a.detail})
   }
   c.dataset.hands=floor.refused.map(v=>v?'0':'1').join('')
   if(end&&(!deck||v<4||v>41.35))openSea(view)
   floor.windowView(end?view.texture:null,c.width,c.height)
   const ratio=width/height
   const room=()=>{
     if(end&&floor.ending>=8&&floor.depart<=0)brain.reveal(view.texture,-1,ratio,s)
     else {
       study.select(active)
       const t=floor.station.takeTime
       if(t>=0){
         floor.root.visible=false
         const shot=game.preview(active,S(t,.18,3.87),floor.station.aspect(width/height))
         study.play(shot,game.map,view,null,inside)
         floor.root.visible=true
         floor.station.take(inside.texture)
       }
       study.draw(56.4,wall)
     }
   }
   if(!vis){room();return}
   const lens=(mode,t,rt=null)=>brain.draw(mode,t,ratio,0,study.memories[id].traces,rt)
   const key=(rt=null)=>{study.select(id);study.draw(memory,wall,null,rt)}
   const arbor=(rt)=>lens('cell',(v-3.05)*1.09,rt)
   const cleft=(rt)=>lens('junction',(v-11.6)*1.39,rt)
   const leave=(rt)=>lens('trace',(v-36)*1.26,rt)
   const iris=(next,a,b)=>{if(v>a){next(inside);brain.reveal(inside.texture,S(v,a,b),ratio)}}
   if(v<4){room();iris(arbor,3.04,4)}
   else if(v<13){arbor();iris(cleft,11.45,13)}
   else if(v<20.2){cleft();iris(key,18.56,20.2)}
   else if(v<37.7){key();iris(leave,36.03,37.7)}
   else if(v<41.4)leave()
   else if(v<42.85){room();leave(inside);brain.reveal(inside.texture,1-S(v,41.4,42.85),ratio)}
   else room()
 }
 const monitorTime=u=>56.4+8.6*(u/12)
 function draw(){
   plates=null;picture()
   if(game.g){
     const g=game.g
     audio.frame({s:g.finish>8?45+21*sin(PI*g.sweep/8.8)**2:34,journey:74,id:active,wall,az:0,t:26,waiting:g.focus<.55,office:true,glass:g.focus*(1-S(g.finish,7,10))})
     return
   }
   if(walking()){
     const {s:air,v,vis,end,deck,id,memory}=passage(),mem=study.memories[id]
     const training=vis&&v>=19.95&&v<=37.3
     const flight=end?S(floor.ending,1,6)*(1-S(floor.depart,0,2))*(deck?1-S(v,2,4)+S(v,42,46):1):0
     const j=vis?v<6.1?5+v*1.6:v<12.75?58+v-6.1:v<19.95?20+1.65*(v-12.75):training?34:65+v-37:74
     audio.frame({s:training?8+(memory-12.59)*26/(32-12.59):34,journey:j,id,trace:mem.traces[1],memory:training?mem.read(memory):null,wall,seeking:false,az:0,t:26,flight,office:true,land:air.land})
     return
   }
   const s=chosen===null?-1:localTime(elapsed)
   audio.frame({speed:cruise,handoff:chosen!==null&&elapsed>=42&&elapsed<74,awake:arrived,s:spared&&s>92?92-6*S(s,93,98):s,journey:chosen===null?-1:elapsed,trace:study.memory.traces[1],t:phase(),id:active,wall,az,plates,seeking,
     memory:s>=5&&s<34?study.memory.read(memoryAt(s)):null,
     lastReward:study.memory.traces[0].at(-1)?.r,waiting:!!mx})
 }
 function picture(){
   if(width!==innerWidth||height!==innerHeight)resize()
   hit=null;mx=null
   for(const g of iris.gates)g.gate.visible=false
   if(game.g){
     const g=game.g,stage=g.ticket?'receipt':g.sweep>1?'bank':g.finish>7?'bay':g.finish>=0?'reward':g.focus>.55?'peck':g.shots.length?'focus':'desk'
     if(c.dataset.stage!==stage){
       c.dataset.stage=stage;c.dataset.bird=String(active+1)
       c.setAttribute('aria-label',g.ticket?'Your shift record. Tap the paper to walk to Readout. Tap elsewhere for another shift.':g.finish<0?'Tap the moving ship. Swipe up to leave the desk.':'Tap any displayed ship or the vessel at sea. Miss three times to break course. Pause to remember.')
     }
     c.dataset.score=String(g.hits)
     c.dataset.streak=String(g.misses)
     c.dataset.course=g.wide?'wide':'on'
     const map=game.draw()
     if(g.finish>7){
       const detour=sin(PI*g.sweep/8.8)**2
       const pull=26-15.8*detour-2.9*S(g.finish,8,13)*(1-S(g.sweep,0,2))
       watch(pull,.9+.74*(clock+offset+g.t),g.finish<11.5?view:null,0,true)
     }else bay=null
     if(g.finish<11.5)study.play(g,map,inside,g.finish>7?view.texture:null)
     return
   }
   delete c.dataset.score;delete c.dataset.streak
   if(!roundTrip)delete c.dataset.course
   if(walking()){workplace();return}
   const u=elapsed,s=localTime(u),air=.9+.74*(clock+offset)
   const stage=chosen===null?'flight':arrived?'awake':u<7?'eye':u<21?'neuron':u<31?'synapse':u<45?'memory':u<54?'glass':u<74?'hand':!clicked?'desk':s<back?'monitor':s<sea?'wing':spared?(s<impact?'veer':s<108?'splash':'return'):s<impact?'approach':s<blink?'ship':'return'
   if(c.dataset.stage!==stage){
     c.dataset.stage=stage
     c.dataset.bird=chosen===null?'':String(active+1)
     c.setAttribute('aria-label',stage==='hand'&&roundTrip?'Hold to lift the finger and spare the ship.':stage==='awake'?'Tap the monitor to play, the mouse to follow the next pigeon, or swipe up to stand.':stage==='desk'?(guided?'The hand will click. Tap the mouse to click now.':'Tap the mouse under the hand or press Enter.'):stage==='flight'?'Tap one of the three pigeons or press 1, 2 or 3 when the cover opens.':stage==='memory'?'Tap for grain. Hold and release to take it away.':'Following pigeon '+(active+1)+'. Drag up or down to travel.')
   }
   if(chosen===null){watch(phase(),air);return}
   const aspect=width/height
   const lens=(kind,start,dest=null)=>brain.draw(kind,(u-start)*(kind==='cell'?.663:1),aspect,az,study.memory.traces,dest)
   const into=(kind,start,lo,hi)=>{
     if(u<=lo)return
     lens(kind,start,inside);brain.reveal(inside.texture,S(u,lo,hi),aspect)
   }
   if(u<8){
     if(u>4.68)lens('cell',5,inside)
     watch(chosen,air+.74*u,null,u)

   }else if(u<23){
     lens('cell',5);into('junction',20,20,23)
   }else if(u<32){
     lens('junction',20)
     if(u>29.3){
       study.draw(memoryAt(s),wall,null,inside,az*.48)
       brain.reveal(inside.texture,S(u,29.3,32),aspect)
     }
   }else if(u<42){
     study.draw(memoryAt(s),wall,null,null,az*.48)
   }else if(u<74){
     // The bird's continuous view becomes the live monitor image.
     // Its last contacts arrive under the worker's index finger.
     const t=Math.min(28.91,memoryAt(s))
     if(u<61)study.draw(t,wall,null,inside,az*.48,0,0,false,null,u)
     study.draw(56.4,wall,null,null,az*.42,0,0,false,{u,t,feed:inside.texture,offer:roundTrip,off:spared,amount:choice.amount})
   }else if(spared&&s>=sea){
     if(s<107.95)watch(72,air+.74*u,null,0,false,s-sea)
     else {
       const at=65-8.6*S(s,108,115)
       watch(72,air+.74*u,view,0,false,s-sea,S(at,61.1,64.1))
       study.draw(at,wall,view.texture)
     }
   }else if((roundTrip||!released)&&s>=119){
     study.draw(56.4,wall,null,null,0,0,0,true)
     if(arrived)mx=study.mouse()
   }else if(s<back||s>=119){
     const restart=s>=119
     const local=monitorTime(s-(restart?162-40:34))
     if(local>=59.4){
       const reg=S(local,61.1,64.1)
       if(restart)watch(0,air+.74*u,view,0,false,-1,reg)
       else watch(37,air+.74*u,view,0,true,-1,reg)
     }
     study.draw(local,wall,local>=59.4?view.texture:null,null,az*.42,0,0,restart,null,0,roundTrip?{offer:true,off:spared}:null)
     if(!clicked)mx=study.mouse()
   }else if(s<sea){
     watch(37+s-back,air+.74*u,null,0,true)
   }else{
     watch(72,air+.74*u,null,0,false,s-sea)

   }
   if(!spared&&s>blink+.5&&s<blink+8.52){
     // Return to the actual last contact, including an empty feeder on loss.
     const last=study.memory.traces[0].at(-1),d=s-blink
     if(d>3.82&&d<6.42)study.draw(Math.min(29.02,last.at-.52+.86*(d-4.01)),wall,null,inside)
     sleep.draw(r,d,width/height,inside.texture,true)
   }
 }
 let last=0,drag=null,paused=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let dirty=true,look=0,scrub=0,started=false
 let cruise=1,lean=0,lastTap=-10
 const reduced=paused
 // Drag changes velocity. Let it dissipate instead of freezing the
 // observer at pointer-down or dumping the remainder on release.
 if(test){
   window.play19=(dt=0,key=0)=>{
     if(chosen===null&&clock===0){clock=26;select(0);elapsed=wait;game.begin(0)}
     if(game.g&&key)game.fire(key===1?game.g.ship:{x:.83,y:.28})
     while(dt>.00001){
       const h=min(.05,dt)
       if(game.g)tickGame(h)
       else {wall+=h;move(h*pace(elapsed),h)}
       dt-=h
     }
     draw()
     return [c.dataset.stage,game.g?.hits,game.g?.finish,game.g?.ship,elapsed,c.dataset.course,bay?.hull||bay?.map(v=>v.slice(0,2))]
   }
   window.rehearse=(seconds,digit=0)=>{
     if(chosen===null){clock=26;select(0,false);elapsed=wait;draw();stand()}
     if(digit===9)floor.fly()
     else if(digit)floor.key(digit===8?' ':String(digit),true)
     let dt=seconds
     while(dt>0){let h=min(.05,dt);wall+=h;floor.tick(h);dt-=h}
     draw()
     return [c.dataset.stage,c.dataset.bird,floor.p,floor.refused,floor.visit,floor.ending,floor.sky.s,flock?.spots]
   }
   window.frame14=(t,u,i=0)=>{
     clock=t;chosen=null
     if(u>=0){select(i);elapsed=u;clicked=u>wait}
     wall=t+elapsed;draw()
     return [t,elapsed,i,mx,r.info.render.calls]
   }
   return
 }
 if(listener||location.hash==='#wire'||location.hash==='#readout'||location.hash==='#night'){clock=26;select(0,false);elapsed=wait;draw();stand();floor.read();if(listener||location.hash==='#wire')floor.station.command('wire')}
 if(location.hash==='#fly'){clock=26;select(0,false);elapsed=wait;draw();stand();floor.fly()}
 if(intro){clock=26;select(0,false);elapsed=wait;game.begin(0)}
 if(location.hash==='#final'){clock=26;select(0,true);elapsed=117;clicked=true}
 if(location.hash==='#brain'){clock=26;select(0,true);elapsed=3.65}
 const ray=new T.Raycaster()
 const pixel=(v,cam)=>{const p=v.project(cam);return [(p.x+1)*width*.5,(1-p.y)*height*.5]}
 function markers(){
   return hit?.cells.map(({b})=>[pixel(b.head.localToWorld(V(4.1,1.6,2.22)),hit.cam),pixel(b.root.localToWorld(V(18,-2,0)),hit.cam),pixel(b.root.localToWorld(V(26,-2,0)),hit.cam)])
 }
 function pick(x,y){
   if(!hit)return -1
   ray.setFromCamera(new T.Vector2(2*x/width-1,1-2*y/height),hit.cam)
   let id=-1,closest=Infinity
   for(const [i,{b}] of hit.cells.entries()){
     const surface=ray.intersectObject(b.root,true).find(q=>q.object.visible)
     if(surface&&surface.distance<closest){id=i;closest=surface.distance}
   }
   if(id!==-1)return id
   let best=clamp(width*.051,22,38)
   for(const [i,pts] of markers().entries()){
     for(const [u,v] of pts){
       const d=Math.hypot(x-u,y-v)
       if(d<best){id=i;best=d}
     }
   }
   return id
 }
 // Wall time is retained separately from travel, so the waiting hand can move.
 // The flight after the last screen inherits the exact ocean time at that screen.
 
 function move(step,dt){
   if(chosen===null){
     const a=phase()
     clock=automatic?max(0,clock+step):clock+step
     if(automatic&&a<26&&a+step>=26){
       const over=a+step-26
       clock-=over;select(nextBird,true);elapsed=over
     }
     return
   }
   if(arrived&&step<0)arrived=false
   const u=elapsed+step
   if(!roundTrip&&!released&&u>=162){
     arrived=true;elapsed=162;clicked=false;scrub=0;return
   }
   if(!released&&u>wait&&elapsed>wait)clicked=true
   if(roundTrip&&u>=(spared?155:161.55)){projection=false;fresh();return}
   if(roundTrip&&u<0){elapsed=0;return}
   if(roundTrip&&u>=137&&elapsed<137&&spared)audio.physical('plume')
   if(roundTrip&&elapsed<keyTravel&&u>=keyTravel&&!spared&&dt>0)audio.mouse()
   if(roundTrip&&elapsed<keyTravel+1.59&&u>=keyTravel+1.59&&!spared&&dt>0)audio.physical('kernel')
   if(roundTrip&&u>=wait&&!clicked)clicked=true
   if(u<0){
     chosen=null;clock+=u;elapsed=0;clicked=false;active=0;mx=null
   }else if(u>=end){
     nextBird=(active+1)%3;offset+=clock+end;clock=u-end
     chosen=null;elapsed=0;active=0;clicked=false;mx=null
   }else if(u>=wait&&!clicked){
     elapsed=wait;scrub=0
     if(!test&&location.hash!=='#watch'&&location.hash!=='#final'&&!floor&&!game.g){
       game.begin(active);guided=false;az=0;drag=null;resume()
     }else if(guided&&mx&&dt>0){
       lingering+=dt
       if(lingering>=.78)commit()
     }
   }else{
     if(u<wait){clicked=false;lingering=0}
     elapsed=u
   }
 }
 function tickGame(dt){
   wall+=dt
   if(projection){
     const g=game.g,times=g.cues
     if(g.t>=times[assistantTap]){
       const miss=assistantTap===2||assistantTap===9
       game.fire(miss?{x:.81,y:.26}:g.ship)
       assistantTap++
     }
   }
   const result=game.step(dt)
   if(!result)return
   const g=game.g
   drag=null;game.stop();resume()
   if(result==='stand'||result==='report'){mx=[0,0];stand();if(result==='report'){floor.station.command('ch0');floor.key('4',true)}}
   else {
     roundTrip=true;spared=g.wide;choice.reset();holdingKey=false;bay=null;offset+=g.t
     chosen=26;elapsed=0;clicked=false;mx=null
   }
 }
 // Keep the render targets and pupil registration on the same pixel grid.
 // Require sustained pressure before changing resolution. Long background
 // stalls and capped frame deltas must not permanently lower the quality.
 function budget(ms){
   if(renderLock||!last||paused||ms-last<=0||ms-last>=85||test)return
   frameCost+=.073*(ms-last-frameCost)
   if(++samples<38)return
   samples=0
   slow=frameCost>32?slow+1:0
   fast=frameCost<19?fast+1:0
   const target=slow>=2?max(.68,pixels-.16):fast>=6?min(1,pixels+.16):pixels
   if(abs(target-pixels)>.01){
     pixels=target;resize();dirty=true;fast=slow=0
   }
 }
 function advance(ms){
   if(!document.hidden)budget(ms)
   const dt=last?clamp((ms-last)*.001,0,.085):0;last=ms
   if(!document.hidden){
     if(game.g){
       records.time=(records.time||0)+dt;audio.pause(false);tickGame(dt);draw();requestAnimationFrame(advance);return
     }
     if(walking()){
       wall+=dt;floor.tick(dt);listener?.run(floor,records.sea,dt)
       if(floor.stage==='handoff'){
         const beats=records.echo()
         projection=floor.station.auto;assistantTap=0
         floor.clear();floor.station.reset();floor.root.visible=false;spare=floor
         floor=null;study.setFloor(null);game.begin(active,0,beats);drag=null;az=0;resume()
       }else if(!walking())study.select(active)
       draw();requestAnimationFrame(advance);return
     }
     const k=1-exp(-dt*9.5)
     const pressing=drag&&drag.d<12&&wall-drag.since>.22&&!mx
     const training=chosen!==null&&elapsed>=30&&elapsed<56
     // Holding the second gold key lifts the finger, just as on Readout.
     // Do not let a hold begun on the feeding glass count at the desk.
     const handDown=holdingKey||(drag?.lift&&drag.d<12)
     if(roundTrip&&!spared&&choice.update(elapsed,handDown,paused?0:dt)){
       spared=true;game.withhold();c.dataset.course='wide'
       audio.physical('withhold')
     }
     const push=pressing&&!training&&!drag.memory&&!reduced&&!drag.lift
     cruise+=((push?1.85:1)-cruise)*(1-exp(-dt*(push?3.4:5.2)))
     const travel=clamp(scrub*k,-dt*14,dt*14)
     scrub-=travel;if(abs(scrub)<.001)scrub=0
     const running=!paused
     if(!drag){
       look=clamp(look+lean*dt,-.34,.34)
       lean*=exp(-dt*8)
       if(running)look*=exp(-dt*2.35)
     }
     const old=az
     az+=(look-az)*k
     if(running)wall+=dt
     seeking=abs(travel)>.006
     audio.pause(paused)
     if(dirty||running||travel||abs(old-az)>1e-6){
       const brake=roundTrip&&handDown&&!spared&&canLift(elapsed)?1-.84*S(elapsed,55,62):1
       const moving=pace(elapsed)*cruise*brake
       const catching=handDown&&roundTrip&&!spared&&canLift(elapsed)
       const f=running?(catching?min(moving,max(0,keyTravel-.12-elapsed)/max(dt,1e-5)):moving):0
       const delta=travel+dt*f
       move(delta,running&&!seeking?dt:0);draw();dirty=false
     }
   }
   requestAnimationFrame(advance)
 }
 function start(){started=true;audio.start()}
 function resume(){look=scrub=lean=0;cruise=1;paused=false;dirty=true}
 function commit(){
   if(!mx||clicked)return
   if(floor){floor.clear();floor.root.visible=false;spare=floor;study.setFloor(null);floor=null;delete c.dataset.hands}
   if(arrived){arrived=false;released=true}
   recordPress();audio.mouse();clicked=true;mx=null;resume()
 }
 function press(x,y,held,was){
   if(held>.32&&!drag?.memory)return
   if(chosen===null){
     const id=pick(x,y)
     if(id>=0){select(id,location.hash==="#watch");resume();return}
   }
   if(mx){
     if(!drag?.seated)return
     if(!floor&&study.deskHit(x,y)){
       arrived=false;elapsed=wait
       guided=false;az=0;game.begin(active);resume();return
     }
     const wide=min(width,height)
     const radius=clamp(wide*.15,48,118)
     if(Math.hypot(x-mx[0],(y-mx[1])*.77)<radius)commit()
     else stand()
     return
   }
   if(drag?.memory&&chosen!==null&&elapsed>32&&elapsed<58&&study.memory.write(memoryAt(localTime(elapsed)),held>.49?-1:1)){
     resume();return
   }
   if(held<.3){
     const now=performance.now()*.001
     if(paused||!was||now-lastTap<.33){paused=was?!paused:false;lastTap=-10}
     else lastTap=now
     scrub=0;dirty=true
   }
 }
 // Direct manipulation on the curved CRT and the foreshortened keys.
 const touchRay=new T.Raycaster()
 function aim(x,y){
   const g=game.g
   if(!g||g.ticket)return null
   if(g.finish<8.48){
     const uv=study.gameHit(x,y)
     if(uv)return uv
     if(g.finish<0)return null
   }
   if(bay&&g.finish>=8.48){
     const radius=clamp(min(width,height)*.052,15,32)
     if(bay.hull){
       const [a,b,d]=bay.hull
       const vx=d[0]-a[0],vy=d[1]-a[1]
       const u=clamp(((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy||1),0,1)
       if(Math.hypot(x-a[0]-u*vx,y-a[1]-u*vy)<radius*1.27)return {...g.ship}
       if(!bay.keysOpen)return {x:x<b[0]?.05:.95,y:.67}
     }
     if(bay.some(([u,v])=>Math.hypot(x-u,y-v)<radius))return {...g.ship}
     for(const [,,face,cam] of bay){
       touchRay.setFromCamera(new T.Vector2(2*x/width-1,1-2*y/height),cam)
       const uv=touchRay.intersectObject(face,false)[0]?.uv
       if(uv)return {x:uv.x,y:1-uv.y}
     }
   }
   // A press into empty water also counts. Never auto-correct it onto a ship.
   return {x:x<width*.5?.103:.897,y:y<height*.5?.21:.79}
 }
 c.onpointerdown=e=>{
   if(projection&&!started){start();if(!roundTrip||!canLift(elapsed))return}
   if(listener?.firstTap&&!started){start();return}
   if(walking()){listener?.touch(floor);start();c.setPointerCapture(e.pointerId);floor.pointer(e,'down');return}
   if(drag)return
   lean=0
   drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId,d:0,at:performance.now(),last:performance.now(),since:wall,was:started,seated:!!mx,lift:roundTrip&&canLift(elapsed),memory:chosen!==null&&elapsed>32&&elapsed<54}
   c.setPointerCapture(e.pointerId);start()
 }
 c.onpointermove=e=>{
   if(walking()){floor.pointer(e,'move');return}
   if(game.g){
     const g=game.g
     if(!g.ticket&&g.finish<0&&drag&&drag.y-e.clientY>max(56,height*.15)){projection=false;g.withdraw=true;return}
     if(e.pointerType==='mouse'||drag)g.hover=aim(e.clientX,e.clientY)
     c.style.cursor=g.hover?'crosshair':'default'
     return
   }
   if(mx&&drag?.seated&&drag.y0-e.clientY>24){stand();return}
   if(!drag){
     if(e.pointerType==='mouse')c.style.cursor=mx&&Math.hypot(mx[0]-e.clientX,mx[1]-e.clientY)<105||pick(e.clientX,e.clientY)>=0?'pointer':'grab'
     return
   }
   if(e.pointerId!==drag.id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.d+=Math.hypot(dx,dy)
   const now=performance.now(),dt=clamp((now-drag.last)*.001,.008,.085)
   drag.last=now
   const shift=-.78*dx/innerWidth
   lean=L(lean,clamp(shift/dt,-1.1,1.1),.44)
   look=clamp(look+shift,-.34,.34)
   if(abs(e.clientY-drag.y0)>.58*abs(e.clientX-drag.x0))scrub=clamp(scrub-dy/innerHeight*20,-16,16)
   drag.x=e.clientX;drag.y=e.clientY
 }
 c.onpointerup=e=>{
   if(walking()){floor.pointer(e,'up');return}
   if(drag?.id!==e.pointerId)return
   if(game.g){
     const g=game.g,q=aim(e.clientX,e.clientY)
     if(g.ticket){
       if(!g.ticket.action&&g.ticket.age>2.16)g.ticket.action=study.paperHit(e.clientX,e.clientY)?'readout':'desk'
     }else if(q){projection=false;game.fire(q)}
     else if(g.finish<0){
       const m=study.mouse()
       if(g.focus===0&&Math.hypot(e.clientX-m[0],e.clientY-m[1])<52)game.fire(g.ship)
       else if(g.zoom<.92||e.clientY>height*.85||e.clientY<height*.15)g.withdraw=true
     }
     g.hover=null;drag=null;return
   }
   if(performance.now()-drag.last>74)lean=0
   if(drag.d<10&&!drag.lift)press(e.clientX,e.clientY,(performance.now()-drag.at)*.001,drag.was)
   drag=null
 }
 c.onpointercancel=onblur=()=>{holdingKey=false;floor?.clear();drag=null;look=scrub=lean=0;cruise=1}
 c.onwheel=e=>{e.preventDefault();if(walking()||game.g)return;scrub=clamp(scrub+e.deltaY*.011,-18,18)}
 onkeydown=e=>{
   const k=e.key.toLowerCase()
   if(game.g){
     projection=false
     if(e.repeat)return
     if(game.g.ticket){
       start()
       if(!game.g.ticket.action)game.g.ticket.action=k==='4'?'readout':'desk'
       return
     }
     if(game.g.finish<0&&k==='4'){
       start();game.stop();mx=[0,0];stand();floor.key('4',true);return
     }
     if(game.g.finish<0&&['escape','w','e','arrowup'].includes(k)){start();game.g.withdraw=true}
     if([' ','enter'].includes(k)){start();e.preventDefault();game.fire(game.g.hover||game.g.ship)}
     return
   }
   if(walking()){if(!e.repeat){listener?.touch(floor);start();floor.key(k,true)}return}
   if(k===' '&&roundTrip&&(canLift(elapsed)||holdingKey)){e.preventDefault();start();holdingKey=true;return}
   if(mx&&k==='4'){start();stand();floor.key('4',true);return}
   if(mx&&['w','e','arrowup',' '].includes(k)){start();stand();return}
   if(e.repeat&&[' ','Enter','1','2','3'].includes(e.key))return
   if(e.key===' '){e.preventDefault();paused=!paused;start()}
   if(e.key==='ArrowUp'||e.key==='ArrowRight')scrub=min(18,scrub+3)
   if(e.key==='ArrowDown'||e.key==='ArrowLeft')scrub=max(-18,scrub-3)
   if(hit&&['1','2','3'].includes(e.key)){start();select(+e.key-1,location.hash==="#watch");resume()}
   if(e.key==='Enter'){start();commit()}
 }
 onkeyup=e=>{if(e.key===' ')holdingKey=false;if(walking())floor.key(e.key.toLowerCase(),false)}
 addEventListener('resize',()=>{dirty=true})
 requestAnimationFrame(advance)
}
