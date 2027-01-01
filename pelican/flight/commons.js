import {school} from './shoal.js'
import {sortie,recallRate} from './sortie.js'
import * as T from 'three'
import {annex} from './annex.js'
import {readout,ledger} from './readout.js'
import {staff} from './staff.js'
import {mesh,group,V,paint,box} from './model.js'
const {sin,cos,hypot,min,max,PI,abs,atan2}=Math,{smoothstep:S,clamp,lerp:L}=T.MathUtils
const wrap=x=>atan2(sin(x),cos(x))
const positions=[[0,1.18,0],[2.36,4.94,1.09],[-2.36,4.94,-1.09],[0,4.73,0],[2.88,2.32,PI/2]]
const where=id=>id===1?3.25:-3.25
export function commons(module,bank,home,hear,log=ledger()){
 const root=group(module),building=annex(root),crew=staff(root)
 log.sea??=school()
 const station=readout(root,log,hear)
 let amount=0,delta=0
 const arrow=paint(896,160,c=>{
   c.fillStyle='#ffcd76';c.fillRect(0,0,896,160)
   c.font='bold 106px monospace';c.fillStyle='#172a28';c.textAlign='center';c.fillText('← 04 READOUT',448,118)
 })
 mesh(root,new T.PlaneGeometry(1.66,.297),new T.MeshBasicMaterial({map:arrow}),0,2.148,4.785).rotation.y=PI
 const birds=[home,...[1,2,0].filter(i=>i!==home)],refused=[true,false,false],processed=[0,0,0],jobs=[0,1,1]
 const due=[0,.4,1.1],history=[null,{history:[],count:0},{history:[],count:0}]
 const walls=[...building.blocks,[4.65,5.7,1.04,3.61],[-1.26,1.26,-.8,.64],[-1.28,-1.17,.6,1.47],[1.17,1.28,.6,1.47],[2.93,3.57,4.94,5.7],[-3.57,-2.93,4.94,5.7]]
 const p={x:0,z:1.18,yaw:0,tilt:-.09}
 const tag=paint(768,160,c=>{
   c.fillStyle='#122929';c.fillRect(0,0,768,160)
   c.font='bold 92px sans-serif';c.textAlign='center';c.fillStyle='#ffcc78';c.fillText('01   YOUR DESK',384,114)
 })
 mesh(root,new T.PlaneGeometry(1.67,.34),new T.MeshBasicMaterial({map:tag}),0,2.23,1.417)
 for(let s of [-1,1])box(root,new T.MeshLambertMaterial({color:0x425155}),s*.66,2.74,1.416,.015,.71,.015)
 const sun=new T.DirectionalLight(0xffedcc,.52);sun.position.set(-2,6,-3);root.add(sun)
 const windowMat=new T.ShaderMaterial({uniforms:{sky:{value:null},size:{value:new T.Vector2()},mixView:{value:0},alpha:{value:0}},transparent:true,
   vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D sky; uniform vec2 size; uniform float alpha,mixView; varying vec2 uv0;
   void main(){
     vec2 q=uv0-.5; float ratio=size.x/size.y;
     q*=vec2(min(1.,2./ratio),min(1.,ratio/2.));
     vec2 a=mix(q+.5,gl_FragCoord.xy/size,mixView);
     gl_FragColor=vec4(texture2D(sky,a).rgb,alpha);
     #include <colorspace_fragment>
   }`})
 const windowMesh=mesh(root,new T.PlaneGeometry(4.66,2.36),windowMat,0,1.56,8.16);windowMesh.rotation.y=PI
 let cam,time=log.time||0,up=0,standing=false,step=0,goal=null,turn=null,stage='seat',visit=0,guest=0,ending=0,withdraw=true
 let report=false,escape=false,pending=-1,pace=0,depart=0
 const sky=sortie(hear,log.sea)
 const keys=new Set(),touches=new Map()
 const clear=()=>{station.cancel();sky.clear();keys.clear();touches.clear();goal=turn=null}
 const blocked=(x,z)=>abs(x)>5.65||z<-.65||z>7.82||walls.some(([a,b,d,e])=>x>a-.205&&x<b+.205&&z>d-.205&&z<e+.205)
 function direct(x,z,u,v){
   const n=Math.ceil(hypot(u-x,v-z)/.065)
   for(let i=1;i<=n;i++)if(blocked(L(x,u,i/n),L(z,v,i/n)))return false
   return true
 }
 // Only the doors, filing cabinets and occupied stations constrain routes.
 const pivots=[[0,2.26],[0,4.3],[0,7.38]]
 for(let s of [-1,1])for(let [x,z] of [[1.77,2.08],[2,4.52],[1.76,7.27],[4.95,4.46],[4.91,7.26],[4.97,.42]])pivots.push([s*x,z])
 function path(x,z){
   const todo=[[[p.x,p.z]]],pool=pivots.slice()
   while(todo.length){
     const a=todo.shift(),[u,v]=a.at(-1)
     if(direct(u,v,x,z))return [...a.slice(1),[x,z]]
     for(let j=pool.length-1;j>=0;j--)if(direct(u,v,...pool[j]))todo.push([...a,...pool.splice(j,1)])
   }
 }
 function go(id,enter=true,x,z){
   if(id>=0)[x,z]=positions[id]
   const route=path(x,z)
   if(!route)return
   clear();goal={route,id,enter}
 }
 function reset(home){
   clear();station.reset();pending=-1;root.visible=false
   up=amount=visit=ending=depart=0;stage='seat';standing=escape=false
   Object.assign(p,{x:0,z:1.18,yaw:0,tilt:-.09})
   birds.splice(0,3,home,...[1,2,0].filter(i=>i!==home))
   for(let i of [1,2]){
     refused[i]=false;processed[i]=time;due[i]=i===1?.4:1.1
     history[i]={history:[],count:0};jobs[i]=0
   }
   step=pace=0
 }
 function read(){
   clear();pending=-1;up=amount=1;standing=true;stage='readout'
   ;[p.x,p.z,p.yaw]=positions[4];p.tilt=-.09
 }
 function operate(action){
   const id=station.command(action)
   if(id===undefined)return
   if(id===3){report=true;refused.fill(true);station.resetWire();station.command('exit')}
   clear();stage='walk'
   if(id>=0)go(id)
   else turnTo(atan2(where(station.channel||1)-p.x,5.35-p.z),-.07)
 }
 function observe(r,scene){
   if(up>.8&&(amount>0||stage==='walk'&&p.x>-.6&&sin(p.yaw)>.15))station.observe(r,scene,amount>0)
 }
 function rise(){
   clear();standing=true;stage='rise';escape=false;refused[0]=true
   hear('chair',0)
 }
 function sit(){clear();standing=false;stage='sit';hear('chair',0)}
 function start(id){
   clear();stage='visit';guest=id;visit=0;withdraw=true;hear('cloth',0)
 }
 function beginEnding(){
   sky.reset()
   clear();stage='ending';ending=0;depart=0;escape=false;hear('stop',0)
 }
 function fly(){
   refused.fill(true);p.x=0;p.z=4.73;p.yaw=p.tilt=0
   up=1;standing=true;beginEnding();ending=8;sky.reset(3.25)
 }
 function turnTo(yaw,tilt=-.13){turn={a:p.yaw,b:p.tilt,delta:wrap(yaw-p.yaw),tilt,u:0}}
 function act(){
   if(stage==='seat'){rise();return}
   if(stage==='visit'){visit=max(visit,42.1);return}
   if(stage==='ending'){if(ending>1)escape=true;return}
   if(stage!=='walk')return
   if(p.z<2.35&&abs(p.x)<1.15&&cos(p.yaw)<0){go(0);return}
   if(refused.every(Boolean)&&p.z>5&&abs(p.x)<2){go(3);return}
   const facing=sin(p.yaw)
   go(abs(facing)>.39?(facing>0?1:2):refused[1]?2:1)
 }
 function move(dt){
   const k=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
   let forward=k('w','s')+k('arrowup','arrowdown'),strafe=k('d','a')
   p.yaw+=k('arrowleft','arrowright')*dt*1.65
   for(const finger of touches.values()){
     if(finger.pad){
       forward+=clamp((finger.oy-finger.y)/50,-1,1);strafe+=clamp((finger.x-finger.ox)/50,-1,1)
     }else if(time-finger.at>.32&&!finger.moved)forward++
   }
   if(forward||strafe||keys.size)goal=turn=null
   const oldX=p.x,oldZ=p.z
   if(goal){
     const [x,z]=goal.route[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
     const id=goal.id,last=goal.route.length===1,heading=id===0?PI:id>=0?positions[id][2]:p.yaw
     const to=atan2(dx,dz),desired=last&&id>=0?to+wrap(heading-to)*(1-S(d,.07,1.1)):to
     const w=1-Math.exp(-dt*5.4)
     if(d>.01)p.yaw+=wrap(desired-p.yaw)*w
     p.tilt=L(p.tilt,id===1||id===2?-.21:-.08,w)
     const speed=(1.48-.57*S(abs(wrap(desired-p.yaw)),.68,2.2))*(last?.32+.68*S(d,.01,.58):1)
     const a=min(1,speed*dt/max(.00001,d))
     p.x+=dx*a;p.z+=dz*a
     if(d<.012){
       goal.route.shift()
       if(!goal.route.length){
         const enter=goal.enter;goal=null
         if(id===0)sit()
         else if(id===4){clear();stage='readout';hear('cloth',0)}
         else if(id===3)beginEnding()
         else if(id>0&&enter)start(id)
         else if(id>0)turnTo(heading,-.25)
       }
     }
   }else if(turn){
     turn.u+=dt/2.28;const a=S(turn.u,0,1)
     p.yaw=turn.a+turn.delta*a;p.tilt=L(turn.b,turn.tilt,a)
     if(turn.u>=1)turn=null
   }else{
     const s=sin(p.yaw),a=cos(p.yaw),m=1.57*dt/max(1,hypot(forward,strafe))
     const x=p.x+m*(s*forward-a*strafe),z=p.z+m*(a*forward+s*strafe)
     if(!blocked(x,p.z))p.x=x
     if(!blocked(p.x,z))p.z=z
   }
   const d=hypot(p.x-oldX,p.z-oldZ)
   pace=L(pace,min(1,d/max(dt,.001)),1-Math.exp(-10*dt))
   const a=step;step+=d
   if(Math.floor(a/.64)!==Math.floor(step/.64))hear('foot',.13*cos(step*4.91))
 }
 function tick(dt){
   time=max(time,log.time||0)+dt;delta=dt;log.time=time
   amount=clamp(amount+dt*(stage==='readout'?1.38:-1.85),0,1)
   if(stage==='rise'||stage==='sit'){
     up=clamp(up+dt*(standing?.32:-.32),0,1)
     if(up===1&&standing){stage='walk';if(pending>=0){go(pending);pending=-1}}
     if(!up&&!standing){stage='seat';p.yaw=0;p.tilt=-.09}
   }else if(stage==='walk')move(dt)
   else if(stage==='visit'){
     visit+=dt*recallRate(visit)
     if(visit>=41.9&&refused[guest]!==withdraw){
       refused[guest]=withdraw
       if(withdraw)hear('cloth',.2)
     }
     if(visit>=46.5){
       stage='walk';const other=guest===1?2:1
       if(pending>=0){go(pending);pending=-1}
       else if(refused.every(Boolean))go(3)
       else if(!refused[other]){turnTo(atan2(where(other)-p.x,5.35-p.z),-.07);turn.next=other}
     }
   }else if(stage==='ending'){
     if(escape){depart+=dt;if(sky.s.danger.lost){sky.s.t+=dt;sky.s.danger.grip+=dt;ending+=dt}}
     else {ending+=dt;sky.tick(dt);if(sky.s.danger.lost)escape=true}
     if(depart>=2){
       stage='walk';ending=depart=0
       if(report||sky.s.danger.lost){
         report=false;station.resetWire();station.command('wire');go(4)
       }else turnTo(PI)
     }
   }
   for(let i=1;i<=2;i++){
     const track=log.tracks[i]
     track.age+=dt;track.waiting=due[i]<.25;track.pass=refused[i]
     if(refused[i])continue
     due[i]-=dt
     if(due[i]<=0){
       const list=bank[birds[i]].traces[1],e=list[history[i].count%list.length]
       history[i].history.push(e);if(history[i].history.length>42)history[i].history.shift()
       history[i].count++
       log.note(i,time);processed[i]=time
       due[i]+=log.interval(i)
       if(stage==='readout'&&station.channel===i)hear(i===1?'tick':'double',i===1?-.27:.28,.82)
       if(stage==='walk'||stage==='rise'||stage==='visit'&&(visit<2.7||visit>42)){
         const d=where(i)-p.x,z=5.35-p.z
         hear('tick',clamp((-d*cos(p.yaw)+z*sin(p.yaw))/max(1,hypot(d,z)),-.95,.95),1/max(1,hypot(d,z)))
       }
     }
     jobs[i]=Math.max(0,Math.floor(time*1.19)-history[i].count)
   }
   const act=station.tick(time,refused,stage==='readout',dt)
   if(act===3){clear();stage='walk';go(3)}
   if(act===5){clear();stage='handoff'}
   building.update(time,true,refused,jobs,history,true)
   crew.update(time,stage!=='readout',refused,p,processed.map(v=>time-v),log.tracks)
 }
 
 function lift(cam,hand){
   const v=S(up,0,1),h=S(up,.03,.51)
   hand.root.position.set(.34+.061*h,.746+.053*h-.36*S(up,.27,.62),.4+.72*h)
   hand.root.visible=up<.52
   root.visible=up>0
   if(!up)return
   const e=module.localToWorld(V(p.x,1.62+.012*pace*sin(step*9.82),p.z))
   const q=new T.Quaternion().setFromEuler(new T.Euler(p.tilt,p.yaw+PI,0,'YXZ'))
   const pull=S(up,0,.54)
   cam.position.lerp(e,pull)
   // One roll-free half-turn out of the seated view.
   if(up<1){
     cam.rotation.reorder('YXZ')
     const spin=S(up,.15,.99)
     cam.rotation.set(L(cam.rotation.x,p.tilt,spin),L(cam.rotation.y,wrap(p.yaw+PI),spin),0,'YXZ')
   }else cam.quaternion.copy(q)
   cam.fov=L(cam.fov,cam.aspect<1?78:65,v)
   if(stage==='visit'){
     const u=1-(1-S(visit,0,3.8)*(1-S(visit,42.05,46.45)))**2
     const focus=crew.people[guest].eye.localToWorld(V(0,0,-.012))
     const prev=cam.quaternion.clone();cam.lookAt(focus)
     cam.quaternion.copy(prev.slerp(cam.quaternion,S(u,0,.58)))
     cam.position.lerp(focus,.994*u);cam.fov-=u*18
   }else if(stage==='ending'){
     const u=S(ending,1.8,8)*(1-S(depart,0,2))
     const eye=module.localToWorld(V(0,L(1.62,1.56,u),L(4.73,8.125,u)))
     cam.position.lerp(eye,1);cam.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(0,PI,0)),S(ending,0,1.76))
   }
   if(amount)station.pose(cam,S(amount,0,1),delta)
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function pose(camera,hand){
   cam=camera;lift(cam,hand)
 }
 function windowView(tex,w,h){
   const u=windowMat.uniforms
   windowMesh.visible=stage==='ending'
   u.sky.value=tex;u.size.value.set(w,h)
   u.alpha.value=S(ending,.5,2)*(1-S(depart,1.23,1.94))
   u.mixView.value=S(ending,2.6,7.8)
 }
 function screen(x,y,z){
   const a=module.localToWorld(V(x,y,z)).project(cam)
   return [(1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2,a.z<1&&a.z>-.99]
 }
 function tap(x,y,held=0){
   if(stage==='visit'){
     if(visit>=20.1&&visit<37.3){
       const reward=held<.47
       if(bank[birds[guest]].write(memoryTime(),reward?1:-1))withdraw=!reward
     }
     return
   }
   if(stage==='ending')return
   if(stage!=='walk')return
   const [sx,sy,seen]=screen(0,2.148,4.785)
   if(seen&&abs(x-sx)<innerHeight*.157&&abs(y-sy)<innerHeight*.031||station.pick(x,y,cam)){go(4);return}
   // A tap following the turn accepts the invitation to the next desk.
   if(turn?.next&&abs(x/innerWidth-.5)<.20&&abs(y/innerHeight-.5)<.21){go(turn.next);return}
   const near=(u,v,d)=>Math.hypot(x-u,y-v)<d
   for(let i of [1,2]){
     const a=screen(where(i),1.22,5.35),b=screen(where(i),2.42,6.22)
     const size=innerHeight/(1.53*max(.45,hypot(where(i)-p.x,5.35-p.z)))
     if((a[2]&&near(a[0],a[1]+.21*size,max(42,.61*size)))||(b[2]&&near(b[0],b[1],max(36,.96*size)))){go(i);return}
   }
   for(let i of (x<innerWidth/2?[1,2]:[2,1])){
     const [u,v,ok]=screen(i===1?.49:-.49,2.47,4.79)
     if(ok&&near(u,v,max(50,innerHeight*.127))){go(i);return}
   }
   for(let [u,v,ok] of [screen(0,2.23,1.417),screen(0,1.06,-.1)]){
     if(ok&&near(u,v,max(58,innerHeight*.174))){go(0);return}
   }
   if(refused.every(Boolean)&&cos(p.yaw)>.5&&y<innerHeight*.6){go(3);return}
   const a=V(2*x/innerWidth-1,1-2*y/innerHeight,.45).unproject(cam)
   const origin=module.worldToLocal(cam.position.clone()),ray=module.worldToLocal(a).sub(origin)
   if(ray.y<0){
     const at=origin.addScaledVector(ray,-origin.y/ray.y)
     if(!blocked(at.x,at.z)){go(-1,false,at.x,at.z);return}
   }
   turnTo(p.yaw+(x<innerWidth*.5?1:-1)*1.1)
 }
 function key(k,down){
   if(stage==='ending'&&(k!=='h'&&k!=='escape'||sky.s.recall>=0)){sky.key(k,down);return}
   if(!down){
     if(stage==='readout'&&k===' ')station.release('key')
     keys.delete(k);return
   }
   if(stage==='readout'){
     if(station.detail==='wire'&&[' ','enter','f','r','c'].includes(k)){
       operate(k==='c'?'radioCopy':k===' '?'radioSend':k==='r'?'radioMode':'radioFly');return
     }
     if(k===' '){station.begin('key');return}
     operate(({'1':'ch0','2':'ch1','3':'ch2',arrowleft:'prev',arrowright:'next',escape:'exit',h:'exit',arrowdown:'exit',' ':'pay',e:'visit',n:'card0',r:'wire',enter:station.detail?'exit':'monitor'})[k]);return
   }
   if(k==='4'){
     if(stage==='walk')go(4)
     else if(stage==='rise'||stage==='visit')pending=4
     return
   }
   if(k==='escape'||k==='h'){if(stage==='visit'){if(visit<20.1)withdraw=refused[guest];visit=max(visit,42.1)}else if(stage==='ending')escape=true;else if(stage==='walk')go(0);return}
   if(['1','2','3'].includes(k)){
     if(stage==='walk')go(+k-1)
     else if(stage==='rise'||stage==='visit'&&visit>=37)pending=+k-1
     return
   }
   if([' ','e','enter'].includes(k)){act();return}
   if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(k))keys.add(k)
 }
 function pointer(e,type){
   if(stage==='ending'){sky.pointer(e,type,sky.pick||(()=>-1),()=>escape=true,(i,t,good)=>bank[birds[i]].write(memoryTime(t),good?1:-1));return}
   const id=e.pointerId,x=e.clientX,y=e.clientY
   if(type==='down'){
     const pay=stage==='readout'&&station.pick(x,y,cam)==='pay'
     if(pay)station.begin(id)
     touches.set(id,{pay,x,y,ox:x,oy:y,moved:false,at:time,pad:x<innerWidth*.42&&y>innerHeight*.58,stamp:performance.now()});return
   }
   const f=touches.get(id);if(!f)return
   if(type==='up'){
     touches.delete(id)
     if(f.pay){
       station.release(id,f.moved)
       if(y-f.oy>48&&y-f.oy>abs(x-f.ox))operate('exit')
       return
     }
     if(stage==='readout'){
       if(!f.moved){
         const hit=station.pick(x,y,cam)
         const control=/^ch[012]$/.test(hit)||/^radio/.test(hit)||['pay','visit','exit'].includes(hit)
         operate(station.detail&&!control?'exit':hit)
       }
       else if(y-f.oy>40&&y-f.oy>abs(x-f.ox))operate('exit')
       else if(abs(x-f.ox)>36)operate(x<f.ox?'next':'prev')
       return
     }
     const held=(performance.now()-f.stamp)/1000
     if(!f.moved&&(held<.34||stage!=='walk'))tap(x,y,held)
     return
   }
   if(hypot(x-f.ox,y-f.oy)>8)f.moved=true
   if(f.pay&&f.moved)station.release(id,true)
   if(stage==='walk'&&f.moved){
     goal=turn=null
     if(!f.pad){
       p.yaw-=(x-f.x)*3.08/innerWidth
       p.tilt=clamp(p.tilt-(y-f.y)*2.08/innerHeight,-1.05,1.1)
     }
   }
   if(stage==='visit'&&f.moved)visit=clamp(visit+(f.y-y)*18/innerHeight,0,46.4)
   f.x=x;f.y=y
 }
 const memoryTime=(at=visit)=>12.26+16.62*clamp((at-19.95)/17.35,0,1)
 return {root,sky,fly,read,observe,station,reset,pose,tick,rise,key,pointer,windowView,memoryTime,clear,p,refused,birds,get visiting(){return birds[guest]},get target(){return guest},get stage(){return stage},get visit(){return visit},get ending(){return ending},get depart(){return depart},get up(){return up},go}
}
