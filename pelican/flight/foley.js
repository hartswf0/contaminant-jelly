// Procedural close sounds. No score or external recordings.
export function foley(){
 let ac,main,buffer,air,hiss,fan,last=null,roomTone,filter
 function start(){
   if(ac){if(ac.state==='suspended')ac.resume();return}
   const C=window.AudioContext||window.webkitAudioContext
   if(!C)return
   ac=new C()
   const limit=ac.createDynamicsCompressor()
   main=ac.createGain();main.gain.value=.58;main.connect(limit);limit.connect(ac.destination)
   buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
   const samples=buffer.getChannelData(0)
   let seed=343
   for(let i=0;i<samples.length;i++)samples[i]=(seed=seed*16807%2147483647)/1073741824-1
   const noise=ac.createBufferSource();noise.buffer=buffer;noise.loop=true
   filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=196
   air=ac.createGain();air.gain.value=.001;noise.connect(filter).connect(air).connect(main)
   const high=ac.createBiquadFilter();high.type='bandpass';high.frequency.value=1955
   hiss=ac.createGain();hiss.gain.value=0;noise.connect(high).connect(hiss).connect(main);noise.start()
   fan=ac.createOscillator();fan.type='triangle';fan.frequency.value=58.4
   roomTone=ac.createGain();roomTone.gain.value=.0001;fan.connect(roomTone).connect(main);fan.start()
   document.addEventListener('visibilitychange',()=>{if(document.hidden)ac.suspend();else ac.resume()})
 }
 function hit(delay,hz,len,amp,sharp,side=0,metal=false){
   let now=ac.currentTime+delay
   const g=ac.createGain(),p=ac.createStereoPanner()
   p.pan.value=side
   g.gain.setValueAtTime(.00001,now);g.gain.exponentialRampToValueAtTime(amp,now+.003)
   g.gain.exponentialRampToValueAtTime(.00001,now+len)
   let n
   if(metal){
     n=ac.createOscillator();n.frequency.value=hz;n.frequency.exponentialRampToValueAtTime(hz*.87,now+len)
     n.connect(g)
   }else{
     n=ac.createBufferSource();n.buffer=buffer
     const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=hz;f.Q.value=sharp
     n.connect(f).connect(g)
   }
   g.connect(p).connect(main)
   if(metal)n.start(now);else n.start(now,(now*41)%1)
   n.stop(now+len+.02)
 }
 function update(t,m,w){
   if(!ac||ac.state!=='running')return
   const human=t>=40,a=human?w:m
   const inBox=t>7.75&&t<31.4,clock=ac.currentTime
   const proximity=Math.max(0,Math.min(1,(t-6)/4,(33-t)/3))+Math.max(0,Math.min(1,(t-39)/2,(65-t)/2))
   air.gain.setTargetAtTime((.47-.37*proximity)*(.89+.1*Math.cos(clock*2.8)),clock,.09)
   filter.frequency.setTargetAtTime(190+76*Math.sin(t*2.3)+173*proximity,clock,.13)
   hiss.gain.setTargetAtTime(.006+.009*proximity+.013*Math.max(0,Math.sin(t*2.64))**4,clock,.13)
   roomTone.gain.setTargetAtTime(.029*proximity,clock,.11)
   if(last!==null&&t>last&&t-last<.21&&(inBox||human)){
     const passed=q=>a.since>=q&&a.since-q<t-last
     if(passed(0)){
       hit(0,human?3230:1660,.077,.47,1.7,human?.51:.07)
       hit(.004,human?860:584,.092,.104,0,.1,true)
       hit(.037,462,.121,.48,1,.21)
     }
     if(passed(.135)){
       if(a.r>0){
         hit(0,679,.57,.27,1,-.13)
         for(let j=0;j<(human?5:24);j++)hit(.09+((j*17)%29)*.014,1307+((j*119)%3000),.052+.03*(j%3),human?.07:.103,1.67,.35*Math.cos(j))
         if(human)hit(.24,1878,.28,.053,0,.44,true)
       }else{
         hit(0,215,.39,.73,1.26,-.28);hit(.039,153,.19,.119,0,-.28,true)
         hit(.061,1436,.22,.32,2.2,-.11)
       }
     }
     if(passed(2.26)&&a.r>0)hit(0,382,.27,.51,.83,-.22)
   }
   last=t
 }
 // The outer clock has its own room tone and transient cues. Seeking
 // across a chapter must not fire all the missed sounds at once.
 function outside(t,previous){
   if(!ac||ac.state!=='running')return
   const n=ac.currentTime
   const cabin=(t>9&&t<21)||(t>92&&t<109)
   const inner=t>21&&t<30
   const inside=t>148&&t<164.5
   const q=inner?.16:inside?.64:cabin?.35:.95
   const low=t>=133&&t<143
   air.gain.setTargetAtTime((low?.12:.23*q)*(.88+.11*Math.sin(t*1.74)),n,.14)
   filter.frequency.setTargetAtTime(low?124:190+q*365+40*Math.cos(t*3),n,.13)
   hiss.gain.setTargetAtTime(.005+(low?.001:.032*q),n,.13)
   roomTone.gain.setTargetAtTime(inner?.009:cabin||inside?.027:.015,n,.15)
   if(t-previous>.19||t<=previous)return
   const cross=u=>previous<u&&t>=u
   if(cross(24.05)){
     hit(0,322,.47,.29,2,.09)
     for(let j=0;j<19;j++)hit(.06+.086*j,1134+557*Math.sin(j*7),.113,.061,1.8,.37*Math.sin(j*4))
   }
   if(cross(99)||cross(104.8)||cross(108.4)||cross(115.95)){
     const a=t>110?.38:-.24
     hit(0,1422,.09,.35,2,a);hit(.024,432,.21,.09,1.5,a,true)
     hit(.058,239,.24,.31,.67,a);hit(.13,2035,.63,.09,4,a)
   }
   if(cross(132.1)){hit(0,111,.7,.36,1,0,true);hit(.012,1649,.25,.38,1,.08)}
   if(cross(143.2)){
     hit(0,69,2.35,.43,0,0,true);hit(0,293,2.28,.96,.42,-.09)
     hit(.02,3417,.6,.56,.47,.2);hit(.37,122,3.21,.54,.78,.08)
     for(let j=0;j<10;j++)hit(.29+.117*j,700+j*166,.39,.21,2.4,.8*Math.cos(j))
   }
   if(inside&&Math.floor(t*.8)!==Math.floor(previous*.8)){
     hit(0,1213,.18,.21,2.1,-.4);hit(.113,540,.48,.09,3.1,.37)
   }
 }
 function plate(i){
   if(!ac||ac.state!=='running')return
   hit(0,1270+130*i,.088,.24,2,(i-1)*.44)
   hit(.019,408+i*87,.065,.046,1,(i-1)*.44,true)
 }
 function airframe(t,inside){
   if(!ac||ac.state!=='running')return
   const now=ac.currentTime,pressure=.91-.63*inside
   air.gain.setTargetAtTime(.19*pressure*(.92+.08*Math.sin(t*1.1)),now,.27)
   filter.frequency.setTargetAtTime(170+pressure*350+22*Math.cos(t*1.39),now,.26)
   hiss.gain.setTargetAtTime(.024*pressure,now,.27)
   roomTone.gain.setTargetAtTime(.009+.013*inside,now,.24)
 }
 function mouse(){
   if(ac?.state!=='running')return
   hit(0,2770,.048,.40,2,.27)
   hit(.012,719,.116,.108,1.6,.21,true)
   hit(.147,1725,.064,.25,1.65,.25)
 }
 return {start,update,outside,plate,airframe,mouse}
}
