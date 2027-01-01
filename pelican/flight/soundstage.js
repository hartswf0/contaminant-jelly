import {breakers} from './breakers.js'
// The sound follows the view. Continuous beds use camera position. One-shots use
// crossings on the actual animation clocks. Transport never queues missed events.
const {sin,cos,PI,abs,max,min}=Math
const clamp=x=>min(1,max(0,x))
function ramp(x,a,b){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const windowed=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))
const tick=[44.156,44.65,45.10,45.54,45.82,46.17,46.60]
const pitch=[1,.87,1.14]
export const memoryAt=s=>s<8?12.15+.44*ramp(s,5.08,8):12.59+(s-8)*(32-12.59)/26
export function mix(ctx,bank,report=()=>{}){
 let previous,beat=0,seed=72837,n=ctx.currentTime,ear=0,deskTime=0
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const bus=ctx.createGain(),limit=ctx.createDynamicsCompressor(),master=ctx.createGain()
 master.gain.value=.89
 limit.threshold.value=-13;limit.ratio.value=4;limit.knee.value=8;limit.attack.value=.003;limit.release.value=.23
 bus.connect(limit).connect(master).connect(ctx.destination)
 const highpass=ctx.createBiquadFilter()
 highpass.type='highpass';highpass.frequency.value=38;highpass.connect(bus)
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=2*rnd()-1
 // Four short diffuse reflections in the wood, the office or the steel hold.
 const room=ctx.createGain()
 for(let [time,pan,level] of [[.028,-.51,.29],[.046,.6,.22],[.081,-.31,.14],[.13,.28,.091]]){
   const d=ctx.createDelay(.25),g=ctx.createGain(),p=ctx.createStereoPanner(),f=ctx.createBiquadFilter()
   d.delayTime.value=time;g.gain.value=level;p.pan.value=pan;f.frequency.value=2660
   room.connect(d).connect(f).connect(g).connect(p).connect(highpass)
 }
 function play(label,at,len,gain,rate=1,pan=0,wet=.23,delay=0,cut=14500){
   if(gain<.001)return
   const start=n+delay,stop=start+len/rate
   const src=ctx.createBufferSource(),lp=ctx.createBiquadFilter(),v=ctx.createGain(),p=ctx.createStereoPanner()
   src.buffer=bank;src.playbackRate.value=rate;lp.frequency.value=cut
   p.pan.value=max(-1,min(1,pan-ear))
   v.gain.setValueAtTime(0,start);v.gain.linearRampToValueAtTime(gain,start+.004)
   v.gain.setValueAtTime(gain,stop-min(.05,len*.22/rate));v.gain.linearRampToValueAtTime(0,stop)
   src.connect(lp).connect(v).connect(p).connect(highpass)
   if(wet){let send=ctx.createGain();send.gain.value=wet;p.connect(send).connect(room)}
   src.start(start,at);src.stop(stop+.003);report(label,start,at,gain)
 }
 function bed(data,from,to,rate,mode,hz,pan){
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain(),p=ctx.createStereoPanner()
   src.buffer=data;src.loop=true;src.loopStart=from;src.loopEnd=to;src.playbackRate.value=rate
   f.type=mode;f.frequency.value=hz;f.Q.value=.64;p.pan.value=pan;v.gain.value=0
   src.connect(f).connect(v).connect(p).connect(highpass);src.start(n,from)
   let last=-1
   return (amp,freq=hz)=>{
     if(amp===0&&last===0)return
     last=amp;v.gain.setTargetAtTime(amp,n,.085)
     f.frequency.setTargetAtTime(freq,n,.12)
   }
 }
 const water=bed(bank,0,8,.96,'lowpass',4800,-.19),wash=bed(bank,0,8,.712,'lowpass',1800,.38)
 const flood=bed(bank,23,32.5,.92,'lowpass',5600,-.18)
 const breath=bed(bank,11.17,17.76,.92,'lowpass',5200,.14)
 const wind=bed(noise,0,3,1,'lowpass',500,.14),slip=bed(noise,0,3,.84,'bandpass',1270,-.28)
 const fan=bed(noise,0,3,.66,'bandpass',380,-.12)
 const hum=ctx.createOscillator(),hv=ctx.createGain()
 hum.frequency.value=119.4;hum.type='triangle';hv.gain.value=0;hum.connect(hv).connect(bus);hum.start(n)
 function knock(i,x,gain,far=false){
   play('glass',tick[(beat++*3+i)%7],.19,gain,pitch[i]*(.95+.09*rnd()),x,.51,0,far?3410:12400)
   play('mount',55.48,.28,gain*.29,.98+.18*rnd(),x,.41,.019,1100)
 }
 function mouse(time=ctx.currentTime){
   n=time
   play('mouse down',34.229,.18,1.13,1,.32,.21)
   play('mouse up',34.455,.23,.81,1.06,.32,.2,.136)
 }
 function frame(state,time=ctx.currentTime){
   n=time
   const {s,t,id,wall,plates,memory,waiting,az,seeking}=state
   ear=az*.69
   const flying=s<0
   const j=state.journey??-1
   const neural=windowed(j,5.2,8.4,28,32)+(state.handoff?0:windowed(j,54,58,70,74))
   const bodyClock=j<40?j*1.83:(j-54)*1.12
   const squeeze=bodyClock-Math.floor(bodyClock)
   const blood=Math.exp(-((squeeze-.16)**2)*83)+.53*Math.exp(-((squeeze-.42)**2)*97)
   const bay=flying?windowed(t,12,20,46,57):1-ramp(s,2,6)+windowed(s,42,46,55,64)
   const freedom=state.flight||0
   const shift=state.handoff?ramp(j,42,55):0
   const inside=(1-.75*shift)*windowed(s,4,8,29,33)*(1-neural)+(state.glass||0),desk=Math.max(shift,windowed(s,29.7,33.5,40,45))*(1-neural)*(1-freedom)*(1-(state.glass||0))+windowed(s,119,121.4,125.5,130)
   const open=flying?1:freedom+1-ramp(s,1,5)+windowed(s,42.5,46,96.16,96.9)+ramp(s,127,131)
   const ocean=open*(1-.89*bay),dive=windowed(s,82,95.73,96.16,96.93)
   const hull=windowed(s,98.6,104.8,112,114.23),deep=windowed(s,105,110.7,113,114.6)
   const inner=windowed(s,112,114,118.55,119.12)
   const gust=(1+.38*((state.speed||1)-1)+.11*sin(wall*1.175)+.14*sin(wall*.49))*(1-.73*freedom*(state.land||0))
   water(ocean*(.77-.3*dive)+.36*hull,4200-3150*bay-3150*hull)
   wash(.37*ocean+.12*inside+.2*hull,1370-1020*inside)
   wind((.281*open*(1-.69*bay)+.15*dive+.039*inside+.19*inner+.142*hull+neural*(.109+.237*blood))*gust,240+190*ocean+140*dive-124*inner-97*neural)
   slip((.037*ocean+.021*bay+.082*dive+neural*(.014+.025*blood))*gust,985+400*dive-530*neural+184*sin(.43*wall))
   flood(1.72*hull,6200-3600*deep)
   breath(.41*bay+.22*inside+.22*inner,2840+1550*inside)
   fan(.063*desk+.047*inside,344+212*inside)
   hv.gain.setTargetAtTime(.014*desk+.005*inside,n,.13)
   const prev=previous;previous=state
   if(!prev||seeking||prev.seeking)return
   if(state.office&&freedom>.15){
     if(prev.flight<.45&&freedom>=.45)play('coo',10.04,.87,.74,.97,.13)
     if(state.land<.4&&Math.floor(wall*2.02)!==Math.floor(prev.wall*2.02)&&rnd()>.46)play('feather',13.06+.14*rnd(),.29,.36*freedom,.77+.41*rnd(),rnd()-.5,.18,0,2250)
   }
   const ds=s-prev.s,dt=t-prev.t,delta=wall-prev.wall
   const through=q=>ds>0&&ds<.78&&prev.s>=0&&prev.s<q&&s>=q
   const pass=q=>dt>0&&dt<.78&&prev.t<q&&t>=q
   const headCross=at=>prev.journey<at&&j>=at&&j-prev.journey<.78
   if(headCross(17.5))play('dendrite',16.08,.88,.9,.59,-.4,.43,0,1250)
   if(headCross(24.52)){
     play('fusion',30.12,.67,.75,.82,.13,.7,0,2650)
     play('release',49.26,1.41,.52,.66,-.04,.43,.16,1860)
   }
   if(headCross(28.1))play('channel',31.01,.69,.64,1.2,.04,.65)
   if(!state.handoff&&j>=58&&j<65&&state.trace){
     const tr=state.trace,first=tr[0].at,duration=Math.max(.01,tr.at(-1).at-first)
     for(const [i,event] of tr.entries()){
       const at=58.6+5.94*(event.at-first)/duration
       if(!headCross(at))continue
       const pan=.3*Math.cos(.18+i*.785)
       play('echo',tick[i%7],.19,.75,.84,pan,.61,0,2550)
       if(event.r>0)play('remember grain',49.32,.52,.53,1.16,pan,.57,.08,2560)
       else play('remember latch',55.46,.32,.56,.83,pan,.65,.065,1230)
     }
   }
   if(waiting&&delta>0){
     const old=deskTime;deskTime+=delta
     const a=old%13.27,b=a+delta
     for(const [at,key,dur,x] of [[.57,38.1,1,-.66],[2.26,40.05,.84,.72],[5.42,41.25,.73,.53],[8.05,38.1,1,-.61],[11.71,40.05,.84,-.38]]){
       if(a<at&&b>=at)play('typing',key,dur,.48,.914+.21*rnd(),x,1,0,2850)
     }
   }else deskTime=0
   if((flying&&pass(15.6))||through(1.8)||through(48.95)||through(114.62))
     play('coo',10.05,.88,flying?.62:1.02,pitch[id],flying?-.24:.18,.38)
   if(flying&&pass(18.5))play('canvas',16.18,.92,1.19,.94,.22,.32)
   if(bay>.1&&plates&&prev.plates&&delta>0&&delta<.18){
     plates.forEach((v,i)=>{
       if(v<.095&&prev.plates[i]>.19&&v<prev.plates[i]){
         const near=i===id||flying&&t<28
         knock(i,near?[.09,-.24,.19][i]:[.35,-.58,.51][i],(near?.82:.29)*bay,!near)
       }
     })
   }
   if((inside>.2||state.handoff)&&memory&&prev.memory&&ds>0&&ds<.78){
     const {r,since}=memory,passed=q=>since>=q&&since-q<memoryAt(s)-memoryAt(prev.s)+.000001
     if(passed(0)){
       knock(id,-.25*shift,1.1-.86*shift)
       if(shift>.12)play('finger',34.229,.158,.94*shift,1.07,.34,.22,.035)
     }
     if(passed(.1)){
       if(r>0){
         play('gate',55.16,.26,.48,.92,.06,.4)
         play('seed',49.21,1.04,.56,1.03+.18*rnd(),-.13,.25,.089)
         play('swallow',rnd()>.5?12.16:13.56,.6,1.09,.78+.19*rnd(),.11,.2,.95)
       }else{
         play('shut',55.44,.51,.79,.84,-.14,.54)
         play('withdraw',rnd()>.5?16.13:13.27,.74,1.18,.91+.28*rnd(),.26,.2,.17)
       }
     }
     if(r>0&&passed(2.2))play('close',55.44,.48,.43,1.3,.15,.5)
   }
   if(through(5.95)||through(47.2))play('settle',13.31,.88,.95,.91,.18,.43)
   if(headCross(72.3)||through(120.9))play('sleeve',17.34,.57,1.16,.74,.38,.24)
   if(through(34.37))knock(id,-.29,.57,true)
   if(through(38.11))play('keyboard',41.25,.75,.49,.95,-.58,.6,0,2650)
   if(through(52.6)||flying&&pass(43.6))play('valve',53.06,.84,.86,.91,-.26,.45)
   if(through(57.4)||flying&&pass(48.4))play('rod',53.9,.9,.66,.74,.16,.46)
   if(through(62.45)||flying&&pass(53.45))play('crank',54.9,.95,.66,1,.43,.4)
   if(through(65.44)||flying&&pass(56.44))play('wing',53.09,.87,.74,.65,.23,.31)
   if(through(68.1)||flying&&pass(59.1))play('stop',55.45,.54,.69,.68,.21,.28)
   if(through(97)){
     play('impact',18.059,3.86,1.1,1,0,.29)
     play('crack',55.419,.215,.77,1.43,.08,.38)
     play('spindrift',24.91,1.92,.68,1.14,-.2,.2,.46,6200)
     play('hull',18.065,3.27,.66,.68,-.19,.5,.127,945)
     play('debris',55.04,.93,.66,.66,.52,1,.66)
     play('fall',49.31,1.57,.26,.57,-.38,1,1.3)
   }
   if(through(103.46)||through(110.5))play('steel',53.17,.8,.53,.44,-.38,1,0,1750)
   if(through(114.02))play('breaker',55.41,.34,.57,.57,-.06,.65,0,2200)
   if(through(115.14))play('jerk',16.25,.46,1.18,1.07,.17,.22)
   if(through(115.87))play('cloth',13.13,.36,.58,.87,.04,.1)
   if(through(117.61)){
     knock(id,.04,.74)
     if(state.lastReward<0)play('empty',55.44,.51,.81,.75,-.14,.25,.1)
     else play('remember',49.28,.86,.53,.98,.11,.21,.16,4600)
   }
   if(through(118.84))play('lid',16.18,.66,.88,.78,.02,.32)
 }
 function hush(pause){master.gain.setTargetAtTime(pause?0:.89,ctx.currentTime,.043)}
 const surf=breakers(ctx,highpass,room,play,report)
 function physical(kind,pan=0,gain=1){
   n=ctx.currentTime
   surf(kind,pan,gain,n)
   if(kind==='double'){
     play('second desk',34.243,.137,.63,1.23,pan,.31)
     play('key up',34.463,.128,.41,1.3,pan,.28,.073)
   }
   if(kind==='reject'){
     play('return',53.031,.38,.63,.74,pan,.21,0,2600)
     play('spring',55.402,.24,.62,.69,pan,.24,.092)
   }
   if(kind==='switch'){
     play('switch',34.257,.178,.67,.84,pan)
     play('relay',55.433,.216,.52,.81,pan,.28,.062)
   }
   if(kind==='print'){
     play('spool',53.086,.47,.66,.72,pan,.31,.23)
     for(let i=0;i<11;i++)play('advance',55.412,.117,.27+.036*(i%3),1.1+.18*sin(i*.44),pan,.17,.46+.128*i)
     play('latch',53.079,.28,.81,.75,pan,.32,2)
   }
   if(kind==='shift'){
     play('carriage',55.128,.54,.77,.79,-.26,.42,.08)
     play('latch',53.083,.57,.91,.63,.14,.46,.47)
   }
   if(kind==='beak')knock(0,pan,.83,false)
   if(kind==='paid'){
     play('chit',55.433,.184,.37,1.55,pan,.29)
     play('token',49.24,.29,.76,1.19+.14*rnd(),pan,.32,.087)
   }
   if(kind==='water')play('splash',24.5,.45,.41,1.58,pan,.34,0,1650)
   if(kind==='turn'){play('link',53.06,.49,.67,.91,pan,.38);play('hinge',54.94,.46,.6,1.02,pan,.21,.13)}
   if(kind==='plume'){play('break',24.15,2.1,1.31,.59,-.24,.48);play('spray',25.36,2.7,.97,.83,.21,.42,.32)}
   if(kind==='seed'){play('gate',55.16,.4,.62,.93,0);play('ration',49.21,1.67,1.19,.94,0,.43,.07)}
   if(kind==='perch'){
     play('claw',55.435,.16,.48,1.12,-.2,.14)
     play('claw',55.476,.14,.47,1.26,.28,.11,.056)
     play('fold',13.11,.98,.81,.91,.2,.22,.09)
     play('perched',10.18,1.27,.56,.94,-.42,.34,.75)
   }
   if(kind==='stroke'||kind==='flap')play('remiges',13.5+.25*rnd(),.24,.49*gain,.94+.28*rnd(),pan,.19,0,2310)
   if(kind==='tick')play('typing',34.227,.15,.55*gain,.86+.22*rnd(),pan,.71,0,4180)
   if(kind==='chair'){play('seat',53.15,.71,.52,.66,-.13,.37,0,1590);play('wheels',54.94,.56,.32,.69,.24,.32,.31,840)}
   if(kind==='foot'){play('shoe',55.48,.28,.49,.67+.15*rnd(),pan,.38,0,856);play('sole',13.58,.42,.74,.84+.16*rnd(),pan,.24,.038,1840)}
   if(kind==='cloth')play('cloth',16.22,.51,.91,.71,pan)
   if(kind==='kernel'){
     play('husk',44.169,.083,.37,1.31,-.36,.12,0,2680)
     play('roll',49.303,.24,.27,1.38,-.42,.18,.097,1860)
   }
   if(kind==='withhold'){
     play('sleeve',13.58,.41,.8,.73,.18,.34,0,2600)
     play('open circuit',55.434,.38,.57,.78,-.13,.43,.17,1400)
   }
   if(kind==='stop')play('relay',55.436,.51,.68,.85,pan,.54)
 }
 return {frame,mouse,hush,physical}
}
export function soundstage(){
 let ac,stage,paused=false,pending=false
 function start(){
   if(ac){if(ac.state!=='running')ac.resume();return}
   const C=window.AudioContext||window.webkitAudioContext
   if(!C)return
   ac=new C();ac.resume()
   const bytes=Uint8Array.from(atob(BAY_AUDIO),x=>x.charCodeAt(0))
   ac.decodeAudioData(bytes.buffer).then(buf=>{stage=mix(ac,buf);stage.hush(paused);if(pending&&!paused)stage.mouse()}).catch(e=>console.warn('Foley decode failed',e))
   document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume())
 }
 return {start,physical:(...a)=>stage?.physical(...a),mouse:()=>{if(stage)stage.mouse();else pending=true},frame:q=>stage?.frame(q),pause:b=>{if(b!==paused){paused=b;stage?.hush(b)}}}
}
