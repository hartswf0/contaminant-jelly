import * as T from 'three'
import {V,group,paint} from './model.js'
import {staff} from './staff.js'
import {annex} from './annex.js'
import {learner,rules} from './learning.js'
const $=k=>document.getElementById(k),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>cl(x)**2*(3-2*cl(x))
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
export function shift(module,desk){
 const room=group(module),floor=annex(room),workers=staff(room)
 const birds=[0,1,2].map(i=>learner(i)),clerks=[0,1,2].map(i=>learner(i,true))
 const blocks=[...floor.blocks,[-1.26,1.26,-.7,.64],[-1.28,-1.17,.6,1.47],[1.17,1.28,.6,1.47],
 [2.93,3.57,4.94,5.7],[-3.57,-2.93,4.94,5.7]]
 const backlog=[1,1,1],processed=[0,0,0],next=[0,.83,.48]
 let arrivals=0,offered=0
 const met=[false,false,false],keys=new Set,contacts=new Map
 const p={x:0,z:1.19,yaw:0,tilt:-.1}
 let active=false,standing=false,lift=0,stride=0,idle=0,reject=false,who=0,inside=0,open=false,person=true,
   u=0,angle=0,rate=1,dx=0,dz=0,clock=0,rest=0,signal='',life=0,site=0,cross=0
 let glide=0,turn=0,coast=0,dragY=0,dragX=0,trialPanel=false,panelLift=0
 const names=['You','Hana','Jules'],pigeons=['Silver','Slate','Amber']
 const subject=()=>person?clerks[who]:birds[who]
 const linked=()=>met[1]&&met[2]
 const note=(msg,n=4)=>{signal=msg;life=n}
 const stamp=paint(640,480,()=>{})
 function post(){
   const g=stamp.image.getContext('2d')
   g.fillStyle='#071c1d';g.fillRect(0,0,640,480);g.textAlign='center'
   g.fillStyle='#ade6cb';g.font='bold 47px monospace';g.fillText('QUEUE   '+backlog.reduce((a,b)=>a+b),320,115)
   g.fillStyle='#ffcc6b';g.font='bold 83px monospace';g.fillText(linked()?'OFF DUTY':'NO CLICK',320,246)
   g.fillStyle='#ade6cb';g.font='bold 37px monospace';g.fillText(linked()?'ALL HANDS STILL':'FIND 02 AND 03',320,336)
   stamp.needsUpdate=true;desk.awaken(stamp,99)
 }
 function refuse(){
   if(!reject){
     reject=true;clerks[0].act(1);post()
     note('No input. The other two are still clicking.',5)
   }
 }
 function rise(){
   if(open||inside||lift>0)return
   refuse();standing=true;clerks[0].act(2)
   Object.assign(p,{x:0,z:1.19,yaw:0,tilt:-.12})
   note(linked()?'All three hands are still.':'Left thumb to walk   ·   Drag to look',5)
 }
 function nearby(){
   if(!standing)return 0
   if(p.z<2.08&&Math.abs(p.x)<.94)return -1
   for(let i of [1,2])if(Math.hypot(p.x-(i===1?3.25:-3.25),p.z-5.35)<1.76&&p.z<5.73)return i
   if(p.z>6.32&&Math.abs(p.x)<1.98)return 3
   return -2
 }
 function enter(id){
   if(id===-1){p.yaw=wrap(p.yaw);standing=false;life=0;return}
   if(id<0||inside>0||open)return
   if(id===1||id===2){
     if(!met[id]){met[id]=true;clerks[id].act(1);post()}
   }
   site=id;cross=0;who=id===3?0:id;person=id!==3;clear();target=null;open=true;rate=1;angle=turn=glide=u=dragY=dragX=0;life=0;coast=0;panel(false)
   keys.clear();dx=dz=0
 }
 function panel(v){
   trialPanel=v;$('stage').setAttribute('data-panel',v?'yes':'no')
   $('adjust').setAttribute('aria-expanded',String(v))
 }
 function back(){
   panel(false)
   clear();open=false
   note(linked()?'Three hands still. The feeder keeps time.':site===1?'Hana stops. Jules is across the aisle.':site===2?'Jules stops. Hana is across the aisle.':'',5)
 }
 function action(){
   if(open){target=(Math.round(u)+1)%4;return}
   if(!standing)rise();else if(lift===1)enter(nearby())
 }
 function clear(){dragX=dragY=0;contacts.clear();dx=dz=0;keys.clear();$('stick').style.transform='none'}
 function click(){
   if(standing||open||lift||inside||!active)return
   clerks[0].act(0);birds[0].act(0);if(backlog[0])backlog[0]--;reject=false;met.fill(false);idle=0
   clear();active=false;ui();api.trigger?.()
 }
 function changed(){let a=subject();a.resetRule((a.mode+1)%rules.length);life=0}
 function move(x,z){
   if(Math.abs(x)>5.76||z<-.76||z>8.01)return
   for(let [l,r,b,t] of blocks)if(x>l-.19&&x<r+.19&&z>b-.19&&z<t+.19)return
   p.x=x;p.z=z
 }
 function tick(dt,on){
   if(active!==on){active=on;clear();if(!active)idle=0}
   life-=dt;clock+=dt;panelLift+=(Number(trialPanel)-panelLift)*(1-Math.exp(-dt*7))
   if(active&&cinema>=0)perform(dt)
   // Keep the six histories separate. Interventions only affect the inspected unit.
   for(let a of [...birds,...clerks]){
     let focus=open&&a===subject()
     let elapsed=dt*(focus?rate:1)
     while(elapsed>0){
       let h=Math.min(1/60,elapsed)
       a.tick(h,focus||!a.human)
       elapsed-=h
     }
   }
   // A job arrives every 450 ms. Refused work circulates between occupied desks.
   // When the third hand stops the queue still grows. Simulated choices in a
   // thought experiment never perform real work on the office floor.
   arrivals+=dt
   while(arrivals>=.45){
     arrivals-=.45
     let i=offered++%3
     for(let k=0;k<3&&(i?met[i]:reject);k++)i=(i+1)%3
     backlog[i]++
     if(reject)post()
   }
   for(let i=1;i<3;i++){
     next[i]-=dt
     if(next[i]<=0){
       next[i]+=(i===1?.91:1.16)*(reject?.75:1)*(.7+.3/Math.max(.09,clerks[i].policy()[0]))
       if(!met[i]&&!clerks[i].held&&backlog[i]){
         backlog[i]--;processed[i]=clock;clerks[i].act(0)
         if(reject)post()
       }
     }
   }
   if(!active){ui();return}
   if(!open&&!standing&&!lift&&!reject&&(idle+=dt)>=9)refuse()
   inside=cl(inside+dt*(open?.54:-.73));cross=Math.max(0,cross-dt*.84)
   if(!flipped&&cross>0&&cross<.5){person=!person;flipped=true}
   const k=(x,y)=>Number(keys.has(x))-Number(keys.has(y))
   let f=k('w','s')+k('arrowup','arrowdown')+dz,r=k('d','a')+dx
   if(open){
     if(f){target=null;coast=1.6}
     coast=Math.max(0,coast-dt)
     if(cinema<0&&inside>.72){
       const ease=1-Math.exp(-dt*7)
       const ideal=f?f*.33:target===null&&!contacts.size&&coast===0&&!trialPanel?.235:0
       glide+=(ideal-glide)*ease;turn+=((r+k('arrowright','arrowleft'))*.93-turn)*ease
       u=(u+4+glide*dt+dragY*ease)%4
       angle+=turn*dt+dragX*ease
       dragY*=1-ease;dragX*=1-ease
     }
     if(target!==null){
       let diff=(target+4-u)%4
       if(diff<.009||diff>3.7){u=target;target=null;coast=1.7}
       else u=(u+Math.min(.77*dt,diff*(1-Math.exp(-dt*4))))%4
     }

   }else if(!inside){
     lift=cl(lift+dt*(standing?.76:-.88))
     if(lift===1){
       p.yaw-=dt*k('arrowright','arrowleft')*1.9
       let m=dt*1.87/Math.max(1,Math.hypot(f,r)),a=Math.sin(p.yaw),b=Math.cos(p.yaw)
       move(p.x+(a*f-b*r)*m,p.z);move(p.x,p.z+(b*f+a*r)*m)
       if(f||r)stride+=dt*10
     }
   }
   ui()
 }
 let last='',target=null,cinema=-1,flipped=false
 function watch(){
   cinema=0
   $('stage').setAttribute('data-watch','yes')
 }
 function takeOver(){
   if(cinema<0)return
   cinema=-1
   $('stage').setAttribute('data-watch','no')
   last=''
 }
 function change(){
   if(cross<=0){cross=1;flipped=false}
 }
 // One continuous, interruptible walk. Every entry uses the same portal, and
 // each intervention changes the same animal the visitor can inspect later.
 function perform(dt){
   let old=cinema
   cinema+=dt
   const at=n=>old<n&&cinema>=n
   const slide=(a,b)=>smooth((cinema-a)/(b-a))
   if(at(.68))refuse()
   if(at(2.7))rise()
   if(cinema>=4.22&&cinema<11){
     const a=slide(4.22,7.34),b=slide(5,8.2)
     move(b*2.44,1.19+a*3.52)
     p.yaw=.93*slide(4.4,7.8);p.tilt=-.12-.23*b
     stride+=dt*9*(1-slide(7.4,8.2))
   }
   if(at(9.4))enter(1)
   if(cinema>=11.24&&cinema<20)u=3.999*slide(11.24,19.86)
   if(at(12.96))change()
   if(at(19.9))back()
   if(cinema>=21.5&&cinema<28.9){
     let a=slide(22.55,26.6)
     p.yaw=.93-2.10*slide(21.5,23.6)+.24*slide(25.5,27.6)
     p.tilt=-.35+.21*Math.sin(Math.PI*slide(21.5,26.8))
     move(2.44-4.88*a,4.71-.57*Math.sin(Math.PI*a))
     stride+=dt*9*Math.sin(Math.PI*a)
   }
   if(at(28.2))enter(2)
   if(at(31.08))change()
   if(cinema>=30.12&&cinema<39.7)u=3.999*slide(30.12,39.7)
   if(at(31.6))birds[2].held=true
   if(at(39.7)){birds[2].held=false;back()}
   if(cinema>=41.4){
     let a=slide(42.4,45.7)
     p.yaw=-.93+1.85*slide(41.4,43.2)-.92*slide(44.2,46.3)
     p.tilt=-.35+.30*slide(41.4,45)
     move(-2.44+2.44*a,4.71+1.13*a)
     stride+=dt*8*Math.sin(Math.PI*a)
   }
   if(at(47.6))takeOver()
 }
 function ui(){
   let a=subject(),l=a.last,next=nearby(),inBrain=inside>.82&&open
   const gift=a.delivery&&a.time-a.delivery.atTime<2.55?a.delivery:null
   const mode=!active?'off':inBrain?'mind':inside||open||lift>0&&lift<1?'moving':standing?'walk':'seat'
   let state=[mode,trialPanel,life>0?signal:'',next,who,person,a.mode,a.held,a.trial,a.gain,!!gift,Math.floor(a.clock*5),rate,reject,Math.round(u*4),linked()].join()
   if(last===state)return
   last=state
   $('stage').setAttribute('data-floor',mode)
   if(mode==='off')return
   $('say').textContent=life>0?signal:''
   $('meet').hidden=next===-2
   $('meet').textContent=next===-1?'Sit down':next===3?'Enter loop':next>0?names[next]+' · Enter mind':''
   $('visit').textContent=reject?'Click anyway':'Click'
   if(!inBrain||!trialPanel)return
   $('how').textContent=u<.55?'Drag ↑ to follow the signal':u<2.6?'Tap a response to try it':u<3.42?'Outcome changes the next choice':'Return to the cue'
   $('pair').textContent=(person?names[who]:pigeons[who])+' → '+(person?pigeons[who]:names[who])
   $('rule').textContent=rules[a.mode]
   $('pace').textContent=rate+'×'
   $('withhold').textContent=a.held?'Resume':'Withhold'
   $('probe').textContent=a.actions[0]
   $('trials').textContent='Nº '+a.trial+'    '+(a.human?'PAY ':'GRAIN ')+a.count+'    '+(a.mode===0||a.mode===1?a.ratio+' / '+a.need:Math.min(99,a.clock).toFixed(1)+'s')
   $('result').textContent=l?(l.free?'Timer':a.actions[l.action])+'  '+(l.r===1?'+1':l.r<0?'−1':'0')+'    Δ '+(l.after-l.before).toFixed(2):'Waiting for a cue'
   if(gift)$('result').textContent='Timer +1   '+(gift.action<0?'No response':a.actions[gift.action]+' '+(-.83*Math.log(gift.credit)).toFixed(2)+'s earlier')
   $('result').style.color=gift||l?.r>0?'#ffd581':l?.r<0?'#ff8c74':'#ceffff'
   const g=$('history').getContext('2d')
   g.clearRect(0,0,420,30)
   a.history.forEach((v,i)=>{g.fillStyle=v.r>0?'#ffc052':v.r<0?'#ff4938':v.action===1?'#85d6ff':'#d7dfee';g.fillRect(420-(a.history.length-i)*10,14,6,v.r?-v.r*14:v.action===0?-6:4)})
 }
 function camera(cam,t,show){
   room.visible=show
   if(!show)return
   floor.update(t,reject,met,backlog,clerks);workers.update(t,reject,met,p,processed.map(v=>clock-v))
   if(!active)return
   let w=smooth(lift)
   const e=module.localToWorld(V(p.x,1.62+.012*Math.sin(stride),p.z))
   const q=new T.Quaternion().setFromEuler(new T.Euler(p.tilt,p.yaw+Math.PI,0,'YXZ'))
   cam.position.lerp(e,w);cam.quaternion.slerp(q,w);cam.fov+=w*(76-cam.fov)
   if(inside){
     let focus=site===3?module.localToWorld(V(0,1.37,8.22)):site?workers.people[site].eye.getWorldPosition(V()):module.localToWorld(V(0,1.06,-.09))
     let b=cam.quaternion.clone();cam.lookAt(focus);cam.quaternion.copy(b.slerp(cam.quaternion,smooth(inside*2.7)))
     cam.position.lerp(focus,.972*smooth(inside*1.22))
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function input(e,kind){
   if(!active)return false
   let id=e.pointerId,x=e.clientX,y=e.clientY
   if(kind===0){
     if(!standing&&!open)return false
     $('stage').setPointerCapture(id)
     contacts.set(id,{x,y,sx:x,sy:y,pad:standing&&!open&&x<innerWidth*.42&&y>innerHeight*.46})
   }else{
     let a=contacts.get(id);if(!a)return standing||open
     if(kind===1){
       if(a.pad){
         dx=cl((x-a.sx)/46,-1,1);dz=cl((a.sy-y)/46,-1,1)
         $('stick').style.transform='translate('+dx*24+'px,'+(-dz*24)+'px)'
       }else if(open){target=null;coast=1.55;dragY=cl(dragY+(a.y-y)*2.5/innerHeight,-1,1);dragX=cl(dragX+(x-a.x)*3.05/innerWidth,-1.65,1.65)}
       else{p.yaw-=(x-a.x)*3.87/innerWidth;p.tilt=cl(p.tilt-(y-a.y)*2.93/innerHeight,-1.27,1.24)}
       a.x=x;a.y=y
     }else{
       contacts.delete(id)
       if(a.pad){dx=dz=0;$('stick').style.transform='none'}
       else if(kind===2&&Math.hypot(x-a.sx,y-a.sy)<7){
         let j=open?api.choose(x/innerWidth,y/innerHeight):-1
         if(j>=0){subject().act(j);coast=1.6}else if(open&&trialPanel)panel(false)
         else if(open)target=(Math.round(u)+1)%4
         else action()
       }
     }
   }
   return true
 }
 function key(k,down){
   if(down)takeOver()
   if(!active)return false
   if(!down){keys.delete(k);return true}
   if(!keys.has(k)){
     if(k==='e'||k===' ')action()
     if(k==='escape'&&open){if(trialPanel)panel(false);else back()}
     if(k==='i'&&open)panel(!trialPanel)
     if(k==='tab'&&open)change()
     if(k==='enter')click()
     if(k==='w'&&!standing&&!open)rise()
   }
   keys.add(k);return true
 }
 function bind(){
   $('adjust').onclick=()=>panel(!trialPanel)
   $('retreat').onclick=back
   $('takeOver').onclick=takeOver
   document.addEventListener('pointerdown',e=>{if(e.target!==$('takeOver'))takeOver()},{capture:true})
   $('stand').onclick=rise;$('meet').onclick=action;$('exitMind').onclick=back
   $('study').onclick=()=>enter(0);$('visit').onclick=click
   $('pair').onclick=()=>{change()}
   $('rule').onclick=changed;$('pace').onclick=()=>rate=rate===1?4:rate===4?.25:1
   $('withhold').onclick=()=>subject().held=!subject().held
   $('probe').onclick=()=>subject().act(0)
 }
 const api={startMind:()=>enter(0),watch,takeOver,bind,tick,input,key,clear,camera,click,p,birds,clerks,met,rise,action,back,
   get active(){return active},get standing(){return standing},get watching(){return cinema>=0},get inside(){return inside},get reject(){return reject},
   get focus(){return subject()},get u(){return u},get angle(){return angle+.18*Math.sin(Math.PI*cross)**2},get birdMix(){return cross>0?(person===flipped?smooth(cross):1-smooth(cross)):person?0:1},get liftPanel(){return panelLift},
   debug(o){active=!!o;if(!o){inside=lift=0;standing=open=false;return}
     Object.assign(p,o);standing=!!o.z;lift=standing?1:0;reject=!!o.reject
     inside=o.mind??0;open=!!inside;site=who=o.who??0;person=!!o.person;u=o.u||0;angle=o.angle||0
     tick(0,true);ui()
   }}
 return api
}
