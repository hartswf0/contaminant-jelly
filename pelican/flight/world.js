import {waking} from './waking.js'
import {current} from './current.js'
import {cutroom} from './cutroom.js'
import {films} from './films.js'
import {scrapbook} from './reel.js'
import * as T from 'three'
import {V,group,mesh,pi,mat,pos,screen,paint} from './model.js'
import {bird} from './bird.js'
import {ocean} from './sea.js'
import {micro} from './micro.js'
import {finale,hitTime,finish,contact,outside} from './ending.js'
import {steamer} from './steamer.js'
import {airframe} from './frame.js'
import {passage,flare} from './passage.js'
const $=x=>document.getElementById(x),c=$('stage'),lab=location.hash==='#render'
const calm=["","#fly","#office","#brain","#loop","#watch","#final","#birds","#test14","#test13"].includes(location.hash)
const whole=calm||["#deep","#memory","#pulse","#return","#neuron","#test12"].includes(location.hash)
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,x)=>a+(b-a)*x
let r
try{r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:false,preserveDrawingBuffer:lab||location.hash==='#test13'||location.hash==='#test14'||location.hash==='#test12',powerPreference:'high-performance'})}
catch(e){$('loading').textContent='Enable WebGL to open the 3D world.';throw e}
r.localClippingEnabled=true
const scene=new T.Scene,cam=new T.PerspectiveCamera(42,1,.004,2700)
const skyMap=paint(256,128,(g,w,h)=>{let a=g.createLinearGradient(0,0,0,h);for(let [p,c] of [[0,'#88b6e5'],[.46,'#fff8e4'],[.51,'#fbdfbf'],[.56,'#507789'],[1,'#254655']])a.addColorStop(p,c);g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(68,18,25,38);g.fillRect(164,11,8,40)})
skyMap.mapping=T.EquirectangularReflectionMapping;scene.environment=skyMap
let sun=new T.DirectionalLight(0xffdfab,2.46);sun.position.set(-4,5,-3)
const fill=new T.DirectionalLight(0xd8ecff,1.21);fill.position.set(3,2,5)
scene.add(sun,fill,new T.HemisphereLight(0xe8f4ff,0xe2c2a0,1.24))
const sea=ocean(scene),boat=steamer();scene.add(boat)
const air=airframe(scene),{plane,nose,story}=air
const finaleScene=finale(boat,plane,cam),pulseField=calm?null:micro()
let filmStart=0,epoch=0,clock=-1,post=null,reverse=false,after=null,drift=0,filmIndex=-1
let lastProjection=-100
const film=new T.WebGLRenderTarget(320,320,{samples:0,depthBuffer:true})
let lens=new T.PerspectiveCamera(32,1,1,2700)
const cells=pos.map(([y,z],i)=>{
 const frame=group(nose.root,0,y,z),b=bird(i)
 frame.add(b.root)
 const face=screen(frame,film.texture),hit=mesh(frame,new T.TorusGeometry(.56,.068,7,32),new T.MeshBasicMaterial({color:0xffcc5e,transparent:true,depthWrite:false}))
 hit.rotation.y=pi/2
 return {b,frame,face,hit,count:0,last:-1}
})
const nested=whole?require('./journey.js').pupils(cells,calm):passage(cells),sleep=waking()
const floor=nested.floor
let dream=false,cycle=0,wakeAge=-1,monitorCycle=-1
let depth=0,age=-1,clicks=0,source=null,queue=[],lastLabel=-1
const padLight=flare(plane)
const pickEye=V()
const tail=Array.from({length:8},()=>flare(plane))
const packet=pos.map(([Y,Z],i)=>{
 let y=Y*.01,z=Z*.01,h=y+.095,off=z+.026,b=.024*(1-i)
 return new T.CatmullRomCurve3([
 [-1.54,y,z],[-1.533,y+.08,z],[-1.537,h,off],[-1.504,h+.018,off],[-1.474,h+.024,off+.026],[-1.463,.126+b,.233],[-1.446,.095+b,.328],[-1.414,.095+b,.328],[-1.339,.095,.328],[-1.238,.095,.328],[-1.147,.095,.328],[-1.119,.136,.404],[-1.091,.181,.471],[-.86,.181,.471],[-.576,.181,.471],[-.524,.165,.51],[-.475,.18,.595],[-.441,.176,.81],[-.405,.19,1.094],[-.366,.225,1.15],[-.265,.225,1.15],[.184,.226,1.15],[.191,.16,1.15],[.194,.104,1.15]].map(a=>V(...a)))})
function wakeSignal(){
 const pitch=age-11.93
 for(let i=0;i<tail.length;i++){
 let q=tail[i],v=pitch-i*.045
 q.visible=v>=0&&v<5.75
 if(!q.visible)continue
 let f=v<1.62?.208*smooth(v/1.62):v<3.24?.208+.361*smooth((v-1.62)/1.62):.569+.431*smooth((v-3.24)/1.85)
 let pp=packet[bay].getPointAt(f)
 let size=.139+.124*f
 if(v>4.3){
 const f=air.drives[0].f
 const tip=air.drives[0].crank.clone().applyQuaternion(f.quaternion).add(f.position)
 pp.lerp(tip,smooth((v-4.3)/.55))
 }
 q.position.copy(pp);q.scale.setScalar(size*(1-i*.088)*(1-smooth((v-5.02)/.73)))
 }
 const p=age-9.21
 padLight.visible=p>=0&&p<=2.85
 if(padLight.visible){
 let x=nested.gates[bay].gate.getWorldPosition(V())
 plane.worldToLocal(x)
 const z=pos[bay][1]*.01,y=pos[bay][0]*.01
 const end=V(-1.54,y,z)
 let h=smooth((p-1.71)/1.02)
 padLight.position.copy(x).lerp(end,h)
 padLight.position.z+=Math.sin(h*pi)*.004*(bay===1?-1:1)
 padLight.scale.setScalar((.006+.078*h)*smooth(p/.32))
 }
}
const stops=[...$('stops').children],point=V(),eye=V()
let t=0,route=0,bay=0,goal=0,pause=false,slow=false,play=false,sound=false,yaw=0,pitch=0,zoom=1,go=null,aspect=1
function resize(){
 aspect=innerWidth/innerHeight
 r.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.sqrt(2060000/(innerWidth*innerHeight))))
 r.setSize(innerWidth,innerHeight,false);cam.aspect=aspect;cam.fov=aspect<1?53:42;cam.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize)
function cameraAt(k){
 let [y,z]=pos[bay],s=bay===1?-1:1
 let port=clamp((1.16-aspect)/.66)
 let views=[
 [[-.04,.16,0],[4.35,1.88,3.57],1.62],
 [[-1.50,0,0],[-2.44,.46,1.05],1.52],
 [[-1.44,-.012,0],[-1.025,.242,.618],1.62],
 [[-1.49,y*.01+.011,z*.01],[-1.406,y*.01+.051,.01*z+s*.177],1.34],
 [[-1.27,.098,.334],[-1.139,.319,.846],1.91],
 [[-.19,.116,1.08],[.542,1.055,1.75],2.04],
 [boat.position.clone().add(V(0,6,0)).toArray(),boat.position.clone().add(V(62,24,77)).toArray(),1.88]]
 let [p,e,scale]=views[k]
 let focus=V(...p),offset=V(...e).sub(focus)
 if(k===0){
 const phi=Math.atan2(-boat.position.z,-boat.position.x)+.11*(1-port)-.018*port
 focus.y+=port*.66;offset.set(5.67*Math.cos(phi),2.23+port*.01,5.67*Math.sin(phi))
 }
 if(k===5&&age>17){
 const reveal=smooth((age-17)/2.7)
 const phi=Math.atan2(-boat.position.z,-boat.position.x)+.11*(1-port)-.018*port
 focus.lerp(V(-.04,.16+port*.66,0),reveal)
 offset.lerp(V(5.67*Math.cos(phi),2.23+port*.01,5.67*Math.sin(phi)).multiplyScalar(mix(1,1.62,port)/mix(1,scale,port)),reveal)
 }
 if(k===2)focus.y-=.018
 offset.multiplyScalar(mix(1,scale,port))
 if(k!==6){focus.applyMatrix4(plane.matrixWorld);offset.applyQuaternion(plane.quaternion)}
 return {focus,offset}
}
function view(k){
 let lo=Math.floor(k),hi=Math.min(lo+1,6),f=k-lo,a=cameraAt(lo===-1?6:lo),b=cameraAt(hi)
 let len=mix(a.offset.length(),b.offset.length(),f)
 point.lerpVectors(a.focus,b.focus,f)
 const v=a.offset.clone().normalize().lerp(b.offset.clone().normalize(),f)
 if(lo===5||lo===-1){
 const curve=4*f*(1-f)
 point.y+=curve*12
 v.x+=curve*.84;v.y+=curve*.6
 }
 if(lo===2&&bay===1||lo===3&&bay===1)v.y+=Math.sin(f*pi)*.98
 const pol=new T.Spherical().setFromVector3(v)
 pol.theta+=yaw;pol.phi=clamp(pol.phi+pitch,.08,pi-.08);pol.radius=len*zoom
 eye.setFromSpherical(pol).add(point)
 let inside=0
 if(k>2&&k<3){
 const enter=k<=2.53, f=enter?(k-2)/.53:(3-k)/.47
 inside=smooth((f-.46)/.54)
 const mid=smooth(f/.64)
 const v=cameraAt(enter?2:3)
 let fp=V(-1.54,-.01,0).applyMatrix4(plane.matrixWorld)
 let ep=V(-1.31,.008,0).applyMatrix4(plane.matrixWorld)
 let top=V(-1.363,.302,0).applyMatrix4(plane.matrixWorld)
 let edge=V(-1.406,.265,.195*(bay===1&&!enter?-1:1)).applyMatrix4(plane.matrixWorld)
 let start=v.offset.clone().add(v.focus)
 let path=new T.CatmullRomCurve3([start,edge,top,ep])
 let occ=path.getPoint(f)
 if(f>.72)occ.lerp(ep,smooth((f-.72)/.28))
 let fp2=V(-1.477,-.017,0).applyMatrix4(plane.matrixWorld)
 point.copy(v.focus).lerp(fp2,mid).lerp(fp,inside)
 let m=new T.Spherical().setFromVector3(occ.sub(point))
 m.theta+=yaw;m.phi=clamp(m.phi+pitch,.06,pi-.06);m.radius*=zoom
 eye.setFromSpherical(m).add(point)
 }
 cam.fov=mix(aspect<1?53:42,aspect<1?132:102,inside)
 air.cut.constant+=.62*smooth((inside-.59)/.41)*smooth((1.35-zoom)/.35)
 eye.add(pan);point.add(pan)
 if(eye.y<-41.65)eye.y=-41.65
 if(age>11.93&&age<17.56){
 const wt=.65*smooth((age-11.93)/.44)*(1-smooth((age-16.26)/1.3))
 point.lerp(tail[0].getWorldPosition(V()),wt)
 }
 cam.position.copy(eye);cam.near=Math.max(.001,Math.min(.14,pol.radius*.006));cam.lookAt(point);cam.updateProjectionMatrix()
}
let lastPov=false
function update(time,k,exhibit=null){
 t=time;route=k
 const worldT=calm?t:clock<0?t:epoch+outside(clock)+drift
 sea(worldT,boat,calm?clock-7.7:outside(clock)-7.7)
 let throwWing=age<0?0:smooth((age-16.5)/.69)*(1-smooth((age-17.9)/1.9))
 plane.rotation.set(.26*throwWing+.100*Math.sin((worldT-.179-1.53)*2*pi/3.16)+.031*Math.sin(.6*worldT),.032*Math.sin(.36*worldT),.061+.016*Math.sin(worldT*.63),'YXZ')
 if(calm){plane.rotation.x*=.28;plane.rotation.z=.055+.006*Math.sin(worldT*.42)}
 plane.position.set(0,.095*Math.sin(worldT*1.1),0);finaleScene?.pose(clock,drift,calm);plane.updateMatrixWorld(true)
 const peek=calm&&age>19.48?0:smooth((k-.98)/.78)*(1-smooth((k-5.01)/.36))
 lens.position.set(-1.82,0,0);lens.lookAt(boat.position.x,boat.position.y+7+Math.sin(t*1.18)*4,boat.position.z+Math.sin(t*.85)*14)
 let ages=[]
 cells.forEach(({b,frame,face,hit},i)=>{
 let step=[.79,.94,.861][i],u=t+[.03,.5,.285][i],n=Math.floor(u/step),phase=u-n*step,last=phase<.209?phase+step-.209:phase-.209
 let gap=(1-smooth((phase-.032)/.177)+smooth((phase-.263)/.19))*(3.44+.31*Math.sin(i+t*1.73))
 let y=-.39*Math.sin(t*1.18)+.18*Math.cos(n*1.14+i),z=-1.31*Math.sin(t*.85)+.18*Math.sin(n*2+i)
 let sense=1-smooth(phase/.18)
 y+=.18*sense*(Math.cos((n-1)*1.14+i)-Math.cos(n*1.14+i))
 z+=.18*sense*(Math.sin((n-1)*2+i)-Math.sin(n*2+i))
 let pulse=age-11.93
 const lock=i===bay?(calm?smooth((pulse+.57)/.21):smooth((pulse+1.38)/.46))*(1-smooth((pulse-.34)/.41)):0
 if(lock>0){
 gap=mix(gap,3.36*(1-smooth((pulse+.32)/.32)+smooth((pulse-.12)/.2)),lock)
 y*=1-lock;z*=1-lock
 if(lock>.99)last=pulse<0?.5:pulse
 }
 if(i===bay&&exhibit?.still){
   const f=exhibit.still
   gap=mix(gap,2.82,f);y*=1-f;z*=1-f
   last=mix(last,.58,f)
 }
 let dip=-.088*Math.sin(pi*clamp(last/.13))
 face.position.x=dip
 hit.visible=last<.32;hit.position.set(.045+dip,y,z);hit.scale.setScalar(.32+last*5);hit.material.opacity=clamp(1-last/.32)
 if(peek>.005||lab)b.pose(gap+dip,y,z,t)
 frame.visible=peek>.005;ages.push(last)
 if(last<cells[i].last&&peek>.1&&depth<.7)tap(i)
 cells[i].last=last;cells[i].count=Math.floor((u-.209)/step)
 })
 air.move(worldT,peek*(1-smooth((age-17.3)/1.32)),ages,k,age)
 if(!calm){wakeSignal();view(k)}
 if(clock>=0&&!calm)finaleScene.camera(clock,aspect,yaw,pitch,zoom)
 // Beyond the eye and past the cutaway the projection is occluded.
 // Skip that whole sea render. Refresh on entry and on reversal.
 const hiddenPlate=calm&&exhibit&&(exhibit.still>=.999||age>15.85)
 if(depth<1.2&&peek>.005&&!hiddenPlate&&(lab||Math.abs(t-lastProjection)>=1/30)){
 lastProjection=t;plane.visible=false;r.setRenderTarget(film);r.render(scene,lens);r.setRenderTarget(null);plane.visible=true
 }
 if(exhibit){
   exhibit.view({scene,cam,plane,boat,air,point,eye,tail,cells,gates:nested.gates,k,age,aspect,r})
   return
 }
 const pov=age<0&&nested.memories.some(m=>Math.abs(m.d-depth)<.082)
 if(pov!==lastPov){$('stops').setAttribute('data-pov',pov);lastPov=pov}
 const shift=go&&filmIndex>=0?smooth((go.a/go.len-.19)/.62):1
 const position=filmIndex<0?t-filmStart:mix(lastExposure,frameNo/18,shift)
 const fillView=filmIndex<0&&play&&go&&go.d===go.d0?smooth((go.a-.76)/1.31)*(1-smooth((go.a-7.1)/.95)):smooth(level)
 $('rail').setAttribute('data-blink',dream&&clock>hitTime+.48)
 const span=clock-contact
 if((span<1.43||span>10.85)&&!nested.draw(r,cam,point,eye,depth,t,bay,age,aspect,yaw,pitch,zoom,t-position,fillView,spark,journal.items,filmIndex>=0&&!go&&recall<0?swim:null))r.render(scene,cam)
 if(span>.52&&span<12)pulseField.draw(r,span,aspect,yaw,pitch,zoom)
 if(dream&&clock>=hitTime+.5){
 const u=clock-hitTime
 if(u>=6.52){
 if(monitorCycle!==cycle+1){monitorCycle=cycle+1;nested.desk.awaken(sleep.image(6.5),monitorCycle)}
 const raise=smooth((u-6.67)/1.72)
 nested.draw(r,cam,point,eye,6.5,t,bay,-1,aspect,0,.19*(1-raise),.93+.07*raise)
 }
 sleep.draw(r,u,aspect)
 }
 if(clock>=0){
 const tag=dream&&clock>=hitTime+6.42?'Wake':dream&&clock>hitTime+1?'Last thought':clock<7.7?'Flight':clock<10.9?'Contact':span<3.8?'Fuze · impression':span<7?'Impulse':span<9.75?'Bonds':clock<hitTime?'Expansion':clock<26?'Blast':clock<30?'Breach':'Hold 3'
 if($('phase').textContent!==tag)$('phase').textContent=tag
 }
 return [t,k,...cells.map(x=>x.count),r.info.render.calls]
}
let ac,wind,airFilter,hum,ping
function tap(i){
 if(!ac||!sound)return
 const now=ac.currentTime
 for(const [f,d,gain] of [[780+80*i,.045,.057],[1513+i*31,.019,.034],[331,.063,.029]]){
 const osc=ac.createOscillator(),level=ac.createGain()
 osc.type='triangle';osc.frequency.value=f+12*Math.sin(t*7);level.gain.setValueAtTime(gain,now);level.gain.exponentialRampToValueAtTime(.0001,now+d)
 osc.connect(level);level.connect(ac.destination);osc.start();osc.stop(now+d+.001)
 }
}
function boom(){
 if(!ac||!sound)return
 const n=ac.currentTime
 let pulse=ac.createOscillator(),g=ac.createGain()
 pulse.frequency.setValueAtTime(114,n);pulse.frequency.exponentialRampToValueAtTime(28,n+1.24)
 g.gain.setValueAtTime(.32,n);g.gain.exponentialRampToValueAtTime(.0001,n+2.6)
 pulse.connect(g);g.connect(ac.destination);pulse.start();pulse.stop(n+2.7)
 const src=ac.createBufferSource(),lp=ac.createBiquadFilter(),vol=ac.createGain()
 src.buffer=rumble;lp.type='lowpass';lp.frequency.setValueAtTime(7200,n);lp.frequency.exponentialRampToValueAtTime(140,n+1.3)
 vol.gain.setValueAtTime(.51,n);vol.gain.exponentialRampToValueAtTime(.003,n+3.9)
 src.connect(lp);lp.connect(vol);vol.connect(ac.destination);src.start()
}
let rumble
function ambience(){
 ac=new (window.AudioContext||window.webkitAudioContext)()
 let buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=buf.getChannelData(0)
 for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
 rumble=buf;let source=ac.createBufferSource(),filter=ac.createBiquadFilter()
 wind=ac.createGain();wind.gain.value=0;filter.type='lowpass';filter.frequency.value=742;source.buffer=buf;source.loop=true
 source.connect(filter);filter.connect(wind);wind.connect(ac.destination);source.start()
 airFilter=filter
 hum=ac.createOscillator();hum.type='sine';hum.frequency.value=63
 ping=ac.createGain();ping.gain.value=0;hum.connect(ping);ping.connect(ac.destination);hum.start()
}
function icon(path){return '<svg viewBox="0 0 24 24">'+path+'</svg>'}
const startIcon=icon('<path d="M7 4v16l13-8Z" fill="currentColor"/>'),stopIcon=icon('<path d="M8 5v14M16 5v14" stroke-width="4"/>')
const active=(id,b)=>$(id).setAttribute('aria-pressed',b)
function labels(){
 $('ride').innerHTML=age>=0?(pause?startIcon+'Resume':stopIcon+'Hold'):play?(pause?startIcon+'Resume':stopIcon+'Stop'):depth>=6.32&&!go?icon('<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 2v8M6 10h12"/>')+'Click':startIcon+'Ride'
 if(filmIndex>=0)$('ride').textContent='Exit'
 if(filmIndex>=0)$('reelName').textContent=nested.reels.titles[filmIndex]
 if(clock>=0)$('ride').innerHTML=clock>=finish&&!reverse?startIcon+'Replay':pause?startIcon+'Resume':stopIcon+'Hold'
 $('impact').textContent=clock>=0?(reverse?'Rewind':clock>=finish?'Outside':'Rewind'):'Impact'
 $('memory').textContent=filmIndex>=0?'Film '+(filmIndex+1)+' / 3':'Swim'
 active('memory',filmIndex>=0);active('impact',clock>=0)
 $('rail').hidden=clock<0
 $('reels').hidden=filmIndex<0
 $('enter').hidden=filmIndex<0
 $('wake').hidden=filmIndex<0
 $('flock').hidden=$('keeps').hidden=filmIndex<0||!!go
 if(filmIndex>=0)controls()
 $('pause').innerHTML=pause?startIcon:stopIcon
 $('pause').setAttribute('aria-label',pause?'Resume':'Pause')
 $('sound').innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(sound?'<path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>'))
 active('pause',pause);active('slow',slow);active('sound',sound);active('ride',play)
 stops.forEach((b,i)=>b.setAttribute('aria-current',i===goal))
 lastLabel=goal
}
let messageAt=0
function hint(msg=''){messageAt=performance.now();$('caption').textContent=msg}
const pan=V(),held=new Set
const journal=scrapbook(),swim=current()
let editing=false
const editor=cutroom({journal,films,onOpen(){editing=true;swim.stop();held.clear();fingers.clear()},onClose(){editing=false;stamp='';controls()},onChange(){stamp='';controls()}})
$('edit').onclick=()=>editor.open()
for(let i=0;i<3;i++)$('bird'+i).onclick=()=>{swim.bird=bay=i;swim.stop();spark=1;tap(i);stamp='';controls()}

let frameNo=0,stopped=false,full=false,level=0,spark=0,recall=-1,elapsed=0
let startFrame=0,lastExposure=0,stamp=""
function controls(){
 const n=journal.items.length
 const frame=Math.floor(frameNo)
 const code=[n,recall,filmIndex,stopped,full,!!go,frame,swim.scene,bay,swim.moved].join()
 if(code===stamp)return
 stamp=code
 $('reelName').textContent=nested.reels.titles[swim.scene]
 $('edit').textContent='My film'+(n?' · '+n:'')
 $('edit').disabled=!n
 for(let i=0;i<3;i++)active('bird'+i,i===bay)
 if($('trace').style){
 $('trace').style.width=(swim.scene*144+frame)*100/432+'%'
 $('swimtip').style.opacity=swim.moved?0:1
 }
 $('clockText').textContent=String(Math.floor(swim.scene*8+frame/18)).padStart(2,'0')+'·'+String(frame%18).padStart(2,'0')

 $('recall').disabled=!n
 $('recall').textContent=recall>=0?'Stop':n?'Recall '+n:'Recall'
 $('catch').textContent=n>=12?'Full':journal.items.some(v=>v.bird===bay&&v.i===swim.scene&&v.frame===Math.floor(frameNo))?'Caught':'Catch'
 $('catch').disabled=!!go||n>=12||recall>=0
 $('undo').hidden=!n
 $('motor').textContent=stopped?'▶':'Ⅱ'
 $('motor').setAttribute('aria-label',stopped?'Play film':'Pause film')
 $('enter').textContent=full?'Tunnel':'Enter'
 $('exposure').value=Math.floor(frameNo)
}
function motor(step){
 spark=Math.max(0,spark-step*2.3)
 const ready=!go&&filmIndex>=0
 if(ready){
 if(recall>=0){
 const v=journal.items[recall]
 elapsed+=step
 if(elapsed>=3.25){
 if(recall+1<journal.items.length){playCatch(recall+1);return}
 recall=-1;stopped=false
 }else{
 frameNo=(v.frame+Math.max(0,elapsed-.83)*18)%144
 full=elapsed<2.42
 }
 }else{swim.step(step);frameNo=swim.frame}
 }
 level=clamp(level+step*(ready&&full?1.13:-1.36))
 if(ready)controls()
}
function windTo(n){
 if(filmIndex<0||go)return
 pause=false;recall=-1;stopped=true;frameNo=clamp(Math.round(n),0,143);swim.seek(swim.scene,frameNo);controls()
}
function playCatch(k){
 const v=journal.items[k]
 if(!v)return
 swim.bird=bay=v.bird;memory(v.i);swim.seek(v.i,v.frame)
 recall=k;elapsed=0;frameNo=v.frame;stopped=false;controls()
}
$('catch').onclick=()=>{
 if(filmIndex<0||go||recall>=0)return
 if(journal.remember(swim.scene,swim.frame,bay)){tap(0);spark=1;controls()}
}
$('undo').onclick=()=>{recall=-1;journal.undo();controls()}
$('recall').onclick=()=>{if(recall>=0){recall=-1;stopped=false;controls()}else playCatch(0)}
$('enter').onclick=()=>{recall=-1;pause=false;full=!full;zoom=1;yaw=pitch=0;labels();controls()}
$('motor').onclick=()=>{recall=-1;stopped=!stopped;pause=false;labels();controls()}
$('exposure').oninput=e=>{windTo(+e.target.value);labels()}

const stations=[[0,0],[2,0],[3,1],[3,3.62],[3,6.5],[4,0],[5,0],[6,0]]
function station(k,d){
 return d>.12?d<1.5?2:d<5.56?3:4:k<-.5?7:k<1.35?0:k<3.01?1:k<4.5?5:k<5.6?6:7
}
function follow(a){
 // Same camera rail on both legs. The crest follows the lens on the outward leg.
 if(a<.95) return [3,mix(source.d,6.48,smooth(a/.95))]
 if(a<2.55)return [3,mix(6.48,5.5,smooth((a-.95)/1.6))]
 if(a<8.84)return [3,5.5-4*(a-2.55)/6.29]
 if(a<11.55)return [3,1.5*(1-smooth((a-8.84)/2.71))]
 if(a<12.04)return [3,0]
 if(a<13.68)return [3+smooth((a-12.04)/1.64),0]
 if(a<16.76)return [4+smooth((a-13.68)/3.08),0]
 return [5,0]
}
function fire(){
 if(age>=0||depth<5.94)return
 source={d:depth,y:yaw,p:pitch,z:zoom};queue=[];go=null;play=false;pause=false;age=0;clicks++
 hint('');tap(0);labels()
}
function leave(){
 if(clock>=0)return
 if(filmIndex>=0)filmStart=t-frameNo/18
 swim.stop()
 filmIndex=-1;after=null;full=false;stopped=false;recall=-1;spark=0
 // Preserve the interrupted reveal without jumping from a wide pose to a detail.
 if(age>17){
 const a=cameraAt(5)
 age=-1
 let b=cameraAt(5)
 pan.add(a.focus.clone().sub(b.focus))
 const from=new T.Spherical().setFromVector3(b.offset),to=new T.Spherical().setFromVector3(a.offset)
 zoom*=to.radius/from.radius;yaw+=to.theta-from.theta;pitch+=to.phi-from.phi
 }
 play=false;queue=[];go=null;age=-1;goal=station(route,depth);labels()
}
function dispatch(){
 if(!queue.length&&after){const fn=after;after=null;go=null;fn();return}
 if(!queue.length){go=null;play=false;goal=station(route,depth);labels();return}
 const [x,d,len,nextBay]=queue.shift()
 if(route===6&&x<=1)route=-1
 const to=x===6&&route<=1?-1:x
 go={from:route,to,d0:depth,d,a:0,len:Math.max(.02,len),y:yaw,p:pitch,z:zoom,v:pan.clone(),nextBay}
 if(play)goal=station(route,depth)
 labels()
}
function travel(x,d=0,tour=false){
 let old=route,od=depth
 let push=(k,v,l,b)=>{queue.push([k,v,l,b]);old=k;od=v}
 const next=(k,v,l)=>{if(Math.abs(k-old)+Math.abs(v-od)>.001)push(k,v,l)}
 if(d>0&&old!==3){
 if(old<1.2)next(2,0,tour?4.32:2.05)
 if(old<2.53)next(2.53,0,tour?2.45:1.34)
 next(3,0,tour?2.7:Math.max(1.42,Math.abs(3-old)*1.08))
 }
 if(od>0||d>0){
 if(tour&&od<1&&d>=1)next(3,1,2.7)
 if(tour&&od<5.5&&d>=5.5){
 for(let m of nested.memories)if(m.d>od){next(3,m.d,2.1);push(3,m.d,1.1)}
 next(3,5.5,2.35)
 }
 next(3,d,Math.min(7.32,.68+Math.abs(od-d)*(tour?1.92:1.14)))
 }
 if(x!==3||(!queue.length&&!d))next(x,0,Math.min(6,.6+Math.abs(x-old)*1.19))
 if(queue.length===0)push(x,d,.56)
 dispatch()
}
function resetTo(fn){
 if(clock<0)return false
 reverse=true;post=fn;pause=false;drift=0;labels();return true
}
function startEnding(narrative=false){
 dream=narrative===true
 if(dream)sleep.choose(journal,bay)
 $('timeline').max=dream?hitTime+8.55:finish
 epoch=t;clock=0;reverse=false;goal=7;route=0;play=false;pause=false;drift=0;age=-1;hint('');labels()
}
function impact(){
 if(resetTo(null))return
 leave();pause=false;goal=0;after=startEnding;travel(0)
}
function memory(i){
 if(resetTo(()=>memory(i)))return
 lastExposure=filmIndex>=0?frameNo/18:(t-filmStart)%8
 leave();pause=false;goal=3;filmIndex=(i+3)%3
 swim.bird=bay;swim.seek(filmIndex,0);frameNo=0;travel(3,nested.memories[filmIndex].d)
}
$('memory').onclick=()=>memory(filmIndex<0?0:swim.scene+1)
$('prevFilm').onclick=()=>memory(swim.scene-1)
$('nextFilm').onclick=()=>memory(filmIndex<0?0:swim.scene+1)
$('impact').onclick=impact
$('wake').onclick=()=>{
 if(filmIndex<0)return
 leave();pause=false;goal=0;after=()=>startEnding(true);travel(0)
}
$('timeline').oninput=e=>{
 if(clock<0)return
 const last=clock;clock=Number(e.target.value);pause=true;reverse=false;post=null;drift=0
 if(last<hitTime&&clock>=hitTime)boom()
 labels()
}
function select(i){
 if(resetTo(()=>select(i)))return
 pause=false
 if(i===1&&goal===1&&(route>1.85||go?.to===2)){
 const target=depth>0||route>=2.81?2:route>=2.46?3:2.53
 leave();hint('');goal=1;travel(target);return
 }
 leave();hint('');goal=i
 if(route<=2.53||route>=4.5)bay=0
 let [k,d]=stations[i]
 if(i===4&&depth>=6.35)d=7
 travel(k,d)
}
function chooseBird(i){
 pause=false
 leave();goal=1;hint('')
 if(route>2.53&&i!==bay){queue.push([2.53,0,1.75,i],[3,0,1.48]);dispatch();return}
 bay=i;travel(3)
}
function tour(){
 if(filmIndex>=0){select(3);return}
 if(clock>=0){if(clock>=finish&&!reverse)resetTo(startEnding);else togglePause();return}
 if(age>=0||play&&pause){togglePause();return}
 if(play){leave();return}
 if(depth>=6.32&&!go){fire();return}
 leave();pause=false;play=true;hint('')
 if(route<=2.53||route>=4.5)bay=0
 travel(3,6.5,true)
}
function advance(dt){
 floor.tick(dt,clock<0&&age<0&&!go&&!play&&route===3&&Math.abs(depth-6.5)<.001)
 let step=pause?0:slow?dt*.25:dt
 if(clock>=0){
 const before=clock
 if(reverse){
 clock=Math.max(0,clock-step*7.5)
 const f=Math.exp(-step*6)
 yaw*=f;pitch*=f;zoom=mix(1,zoom,f)
 if(clock===0){
 t=epoch;clock=-1;dream=false;reverse=false;goal=0;yaw=pitch=0;zoom=1;labels()
 let fn=post;post=null;if(fn)fn()
 }
 }else{
 if(clock===finish)drift+=step
 clock=Math.min(finish,clock+step)
 if(before<hitTime&&clock>=hitTime)boom()
 if(before<contact&&clock>=contact)tap(2)
 if(clock===finish&&before<finish)labels()
 }
 if(dream&&clock>=hitTime+8.55&&!reverse){
 cycle++;dream=false
 nested.desk.awaken(sleep.image(6.5),cycle)
 clock=-1;route=3;depth=6.5;age=-1;goal=4;play=false;reverse=false;drift=0
 yaw=pitch=0;zoom=1;pan.set(0,0,0);labels();hint('')
 }
 if(clock>=0)$('timeline').value=clock
 }else if(age>=0){
 const prev=age;age+=step
 if(prev<11.93&&age>=11.93)tap(0)
 if(prev<16.63&&age>=16.63)tap(2)
 ;[route,depth]=follow(age)
 const r=1-smooth(age/.72)
 if(age<.84&&!pause){yaw=source.y*r;pitch=source.p*r;zoom=mix(1,source.z,r)}
 if(source.restore&&!pause){
 const r=source.restore,f=1-smooth((age-r.age)/.52)
 yaw=r.yaw*f;pitch=r.pitch*f;zoom=mix(1,r.zoom,f);if(f===0)source.restore=null
 }
 if(age>19.9){startEnding(true);return}
 goal=station(route,depth)
 if(lastLabel!==goal||age<0)labels()
 }else if(go){
 const j=go;j.a+=step
 let u=smooth(j.a/j.len)
 route=clamp(mix(j.from,j.to,u),-1,6);depth=mix(j.d0,j.d,u)
 yaw=j.y*(1-u);pitch=j.p*(1-u);zoom=mix(j.z,1,u);pan.copy(j.v).multiplyScalar(1-u)
 if(play){goal=station(route,depth);if(lastLabel!==goal)labels()}
 if(u>=1){if(j.d0!==j.d&&nested.memories.some(m=>m.d===j.d))filmStart=t;route=j.to===-1?6:j.to;depth=j.d;if(j.nextBay!==undefined)bay=j.nextBay;dispatch()}
 }
 if(clock<0&&held.size&&age<0){
 const delta=(a,b)=>Number(held.has(a))-Number(held.has(b))
 let d=V(delta('d','a'),delta('e','q'),delta('s','w'))
 if(depth>0||route===3&&d.z<0){depth=clamp(depth-d.z*dt*.76,0,7);yaw+=d.x*dt;pitch+=d.y*dt;goal=station(route,depth);if(goal!==lastLabel)labels()}
 else pan.addScaledVector(d.applyQuaternion(cam.quaternion),Math.max(.09,eye.distanceTo(point)*.59)*dt)
 }
 motor(step)
 if(performance.now()-messageAt>4000&&$('caption').textContent)hint('')
 if(wind){
 const s=age<0?0:smooth((age-.48)/.77)*(1-smooth((age-10.31)/.89))
 const brain=smooth((depth-.8)/1.5)*(1-smooth((depth-5.12)/1.42))
 airFilter.frequency.setTargetAtTime(835-660*smooth((clock-27.5)/3)-520*smooth(clock-10)*(1-smooth(clock-20))-655*smooth(depth/.96)+580*brain,ac.currentTime,.14)
 const microLevel=smooth((clock-10.1)*2)*(1-smooth((clock-20.7)*2))
 ping.gain.setTargetAtTime(sound&&!pause?.056*microLevel+.014*smooth((depth-4.88)/.85)+brain*.022+s*.031:0,ac.currentTime,.051)
 hum.frequency.setTargetAtTime(60+microLevel*(39+7*(clock-10)+8*Math.sin(clock*2))+brain*(16+4*Math.sin(t*4))+s*(44+18*Math.sin(2.19*age)),ac.currentTime,.09)
 }
 if(wind)wind.gain.setTargetAtTime(sound&&!pause?(.28+.036*Math.sin(t*1.63))*(1-.79*smooth(route-1)*smooth(5-route))*(1-.82*smooth(depth-4)):0,ac.currentTime,.08)
}
stops.forEach((b,i)=>b.onclick=()=>select(i))
$('ride').onclick=tour
function togglePause(){
 pause=!pause
 if(!pause&&age>=0){source.restore={age,yaw,pitch,zoom}}
 labels()
}
$('pause').onclick=togglePause
$('slow').onclick=()=>{slow=!slow;labels()}
$('sound').onclick=()=>{if(!ac)ambience();ac.resume();sound=!sound;labels()}
$('info').onclick=()=>$('about').showModal()
$('library').onclick=$('info').onclick
let fingers=new Map(),base,tapAt
function gesture(){
 let [a,b]=[...fingers.values()]
 if(!a)return
 base={a,y:yaw,p:pitch,z:zoom,pan:pan.clone()}
 if(b){base.d=Math.max(1,a.distanceTo(b));base.m=a.clone().lerp(b,.5)}
}
let mouse=e=>new T.Vector2(e.clientX,e.clientY)
c.onpointerdown=e=>{
 if(floor.input(e,0))return
 if(floor.active){c.setPointerCapture(e.pointerId);tapAt=mouse(e);return}
 if(filmIndex>=0&&!go){pause=false;recall=-1;swim.down(e);c.setPointerCapture(e.pointerId);labels();return}

 c.setPointerCapture(e.pointerId);fingers.set(e.pointerId,mouse(e))
 if(age<0&&clock<0&&filmIndex<0&&depth<5.94)leave()
 hint('')
 startFrame=frameNo;tapAt=fingers.size===1?mouse(e):null;gesture()
}
c.onpointermove=e=>{
 if(floor.input(e,1))return
 if(floor.active){if(tapAt&&mouse(e).distanceTo(tapAt)>7)tapAt=null;return}
 if(filmIndex>=0&&!go){swim.move(e);return}
 if(!fingers.has(e.pointerId))return
 if(age>=0&&!pause)return
 let v=mouse(e);fingers.set(e.pointerId,v)
 if(tapAt&&v.distanceTo(tapAt)>6)tapAt=null
 let [a,b]=[...fingers.values()]
 if(filmIndex>=0&&!b&&!go){if(!tapAt)windTo(startFrame+(a.x-base.a.x)*144/innerWidth);return}
 if(b){
 zoom=clamp(base.z*base.d/Math.max(1,a.distanceTo(b)),depth>.1?.58:.14,depth>.1?1.3:3.6)
 if(depth===0&&age<0&&clock<0){let diff=a.clone().lerp(b,.5).sub(base.m)
 pan.copy(base.pan).addScaledVector(V(-diff.x,diff.y,0).applyQuaternion(cam.quaternion),eye.distanceTo(point)/innerHeight)}
 }else{
 let h=depth>=1.5||clock>=0?1:-1
 yaw=base.y+h*(a.x-base.a.x)*3.58/Math.min(innerWidth,innerHeight)
 pitch=clamp(base.p-(a.y-base.a.y)*2.78/innerHeight,-1.36,1.36)
 if(depth>0){yaw=clamp(yaw,-1.34,1.34);pitch=clamp(pitch,-1.16,1.16)}
 }
}
function pick(v){
 let ray=new T.Raycaster()
 const xy={x:v.x/innerWidth*2-1,y:1-v.y/innerHeight*2}
 if(age>=0||clock>=0)return
 if(filmIndex>=0){$('enter').onclick();return}
 if(depth>0){
 if(depth>=5.94){
 const ic=nested.inner
 ray.setFromCamera(xy,ic)
 let p=nested.mousePoint.clone().project(ic)
 if(ray.intersectObject(nested.desk.mouse,true).length||Math.hypot((xy.x-p.x)*innerWidth,(xy.y-p.y)*innerHeight)<85){if(floor.active)floor.click();else fire();return}
 if(floor.active)return
 if(depth<6.88)select(4)
 else{leave();goal=4;travel(3,6.5)}
 }else tour()
 return
 }
 ray.setFromCamera(xy,cam)
 function has(m){return ray.intersectObject(m,true).length>0}
 if(route>1.53&&route<4.6){
 const closest=cells.map((b,i)=>[i,ray.intersectObject(b.frame,true)[0]?.distance||999]).sort((a,b)=>a[1]-b[1])
 const hardware=story.visible&&ray.intersectObject(story,true).find(h=>h.object.visible&&h.object.material.clippingPlanes.every(pl=>pl.distanceToPoint(h.point)>=0))
 if(hardware&&hardware.distance<closest[0][1]){select(5);return}
 if(Math.abs(route-3)<.13){
 let p=nested.gates[bay].gate.getWorldPosition(pickEye).project(cam)
 if(Math.hypot((xy.x-p.x)*innerWidth,(xy.y-p.y)*innerHeight)<100){tour();return}
 }
 if(closest[0][1]<999){chooseBird(closest[0][0]);return}
 }
 if(has(nose.root)){select(1);return}
 if(has(plane)){select(6);return}
 if(has(boat)){select(7);return}
}
c.onpointerup=e=>{if(floor.input(e,2))return;swim.up(e);if(tapAt&&mouse(e).distanceTo(tapAt)<6)pick(tapAt);tapAt=null;fingers.delete(e.pointerId);gesture()}
c.onpointercancel=e=>{if(floor.input(e,3))return;swim.up(e);fingers.delete(e.pointerId);tapAt=null;gesture()}
c.onlostpointercapture=e=>swim.up(e)
c.onwheel=e=>{e.preventDefault();if(floor.active)return;if(filmIndex>=0){swim.wheel(-e.deltaY);return}if(age>=0&&!pause)return;if(age<0&&clock<0&&filmIndex<0)leave();zoom=clamp(zoom*Math.exp(e.deltaY*.0012),depth>.1?.58:.14,depth>.1?1.31:3.6)}
onkeydown=e=>{
 if(editing||$('about').open)return
 let k=e.key.toLowerCase()
 if(floor.key(k,true)){e.preventDefault();return}
 if((e.target.id==='timeline'||e.target.id==='exposure')&&k.startsWith('arrow'))return
 if(filmIndex>=0){
 if(['w','s','a','d','arrowright','arrowleft','arrowup','arrowdown'].includes(k)){e.preventDefault();pause=false;swim.key(k,true);return}
 if(['1','2','3'].includes(k)){$('bird'+(Number(k)-1)).onclick();return}
 if(k==='escape'){tour();return}
 }
 if(filmIndex>=0&&k==='c'){if(!e.repeat)$('catch').onclick();return}
 if('wasdqe'.includes(k)&&k.length===1&&age<0&&clock<0&&!e.repeat){leave();held.add(k)}
 if(k>='1'&&k<='8'&&k.length===1)select(+k-1)
 if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('pause').click()}
 if(k==='enter'&&e.target.tagName!=='BUTTON'&&depth>6)fire()
 if(k==='arrowright')select((goal+1)%8)
 if(k==='arrowleft')select((goal+7)%8)
}
onkeyup=e=>{floor.key(e.key.toLowerCase(),false);swim.key(e.key.toLowerCase(),false);held.delete(e.key.toLowerCase())}
onblur=()=>{floor.clear();swim.stop();held.clear();fingers.clear();tapAt=null}
labels();messageAt=performance.now()
if(lab)window.renderFrame=(k,t,options={})=>{floor.debug(options.office);dream=!!options.dream;if(dream)sleep.choose(options.catches?{items:options.catches}:journal,options.bay||0);clock=options.clock??-1;level=options.level??0;filmIndex=options.reel??-1;frameNo=(18*t)%144;epoch=t-clock;depth=options.d||0;age=options.age??-1;goal=station(k,depth);labels();hint('');bay=swim.bird=options.bay||0;swim.seek(options.scene??Math.max(0,filmIndex),frameNo);swim.x=options.x||0;swim.y=options.y||0;zoom=options.zoom||1;yaw=options.yaw||0;pitch=options.pitch||0;return update(t,k)}
$('loading').hidden=true
if(whole){
  const show=(shot,view)=>{
    bay=shot.bird??0;age=shot.age??-1;clock=shot.clock??-1;epoch=shot.time-clock
    depth=0;zoom=1;yaw=shot.yaw||0;pitch=shot.pitch||0
    update(shot.time,shot.k,{view,still:shot.still})
  }
  if(calm&&location.hash!=='#test13')require('./crossing.js').crossing(r,c,show,nested,sleep)
  else if(calm)require('./glide.js').glide(r,c,show)
  else require('./journey.js').journey(r,c,nested,sleep,show,(span,aspect)=>pulseField.draw(r,span,aspect,0,0,1))
}
else if(!lab){
 floor.bind()
 if(location.hash==='#walk')floor.watch()
 floor.trigger=fire
 $('outside').onclick=()=>select(0)
 $('memory').onclick=()=>select(4)
 if(location.hash==='#wake'){startEnding(true);clock=19.8}
 else if(location.hash==='#desk'){route=3;depth=6.5;goal=4;labels()}
 else if(location.hash==='#impact')startEnding()
 else if(location.hash!=='#world'){route=3;depth=6.5;goal=4;labels()}
 if(location.hash==='#pulse')floor.startMind()
 let last=0,previous='';function anim(now){let dt=Math.min((now-last)/1000,.09);last=now
 if(!editing&&!$('about').open){advance(dt);let id=pause?[clock,route,depth,bay,yaw,pitch,zoom,...pan.toArray(),innerWidth,innerHeight].join():'';if(!pause||id!==previous)update(t+(pause?0:slow?.25:1)*dt,route);previous=id}requestAnimationFrame(anim)}requestAnimationFrame(anim)}
