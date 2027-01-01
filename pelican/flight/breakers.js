// Short-range sounds heard from the flock. Wind supplies the whistle and the
// tail of each pass. The dry attacks, foam, feathers and room use the bay bank.
export function breakers(ctx,highpass,room,play,report=()=>{}){
 let seed=173,air,lastSpray=-1
 const range=x=>Math.min(1,Math.max(-1,x))
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const kinds=new Set(['prop','whistle','column','burst','zip','spit','alarm','breach','snap','caught','clip'])
 return function(kind,pan=0,gain=1,now=ctx.currentTime){
   if(!kinds.has(kind)||gain<=0)return
   // Two arcs can land in the same display frame. Share their spray
   // attack so low refresh rates don't double a sample on itself.
   if(kind==='spit'){
     if(now-lastSpray<.03&&now>=lastSpray)return
     lastSpray=now
   }
   if(!air){
     air=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
     const samples=air.getChannelData(0)
     for(let i=0;i<samples.length;i++)samples[i]=2*rnd()-1
   }
   report(kind,now,-1,gain)
   const k=.91+.17*rnd(),side=pan<0?-1:1
   function cut(label,at,len,level,rate,delay,filter,across=pan,send=.19){
     play(label,at,len,gain*level,rate,range(across),send,delay,filter)
   }
   // Keep the air turbulent even on the narrowest resonances. The ear hears
   // the position at the instant of contact first, the retreating tail later.
   function rush(delay,attack,len,level,from,to,q=1,end=pan,wet=.18){
     const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain(),p=ctx.createStereoPanner()
     const start=now+delay,crest=start+attack,stop=start+len
     src.buffer=air
     f.type='bandpass';f.Q.value=q
     f.frequency.setValueAtTime(from*k,start)
     f.frequency.exponentialRampToValueAtTime(to*k,stop)
     v.gain.setValueAtTime(0,start)
     v.gain.linearRampToValueAtTime(gain*level,crest)
     v.gain.exponentialRampToValueAtTime(.0001,stop)
     p.pan.setValueAtTime(range(pan),start)
     p.pan.linearRampToValueAtTime(range(end),kind==='zip'?start+Math.min(.071,len):stop)
     src.connect(f).connect(v).connect(p).connect(highpass)
     if(wet){const send=ctx.createGain();send.gain.value=wet;p.connect(send).connect(room)}
     src.start(start,(2-len)*rnd());src.stop(stop+.003)
   }
   switch(kind){
     case 'prop':
       // Wind through a pair of slightly mismatched propeller discs.
       rush(0,1.38,1.98,1.12,173,99,4.9,-pan,.23)
       rush(.032,1.39,1.96,.74,169,94,5.4,-pan,.21)
       rush(.55,.97,1.87,.37,531,244,2.8,-pan,.32)
       rush(1.12,.49,1.93,.97,122,65,1.1,-pan,.21)
       break
     case 'whistle':
       rush(0,1.18,1.51,2.29,1640+226*side,458-105*side,41,pan*.58)
       rush(.14,1.08,1.34,.88,2520,940,21,pan*.57)
       rush(.59,.78,1.28,.68,1740,460,.93,pan*.47)
       break
     case 'column':
       cut('water hammer',18.021+.06*rnd(),1.75,1.18,(.86+.08*side)*k,0,3700-800*side,pan,.41)
       rush(.018,.029,1.23,2.3,115,47,.55,pan*.78,.35)
       cut('surf',1.15+.18*rnd(),1.62,1.21,1.31*k,.18,7400,pan*.81)
       cut('rain',4.63+.26*rnd(),1.52,.95,1.06*k,.68,6850,-.35*pan)
       break
     case 'burst':
       for(let i=0;i<5;i++){
         const time=i*.104+.012*rnd(),level=.78+.34*rnd()
         rush(time,.003,.19,level,520,190,.95,pan,.56)
         cut('report',18.07+.03*rnd(),.182,.51*level,1.46+.45*rnd(),time+.012,1760,pan,.66)
       }
       break
     case 'zip':
       rush(0,.001,.024,.91,5240,1910,.86,side)
       rush(.001,.022,.242,1.25,3220,1360,7.5,-side,.34)
       rush(.006,.023,.231,.94,860,245,.89,-side*.9)
       break
     case 'spit':
       cut('spray',1.03+.07*rnd(),.38,.7,1.76*k,0,7700)
       cut('foam',24.12+.08*rnd(),.43,1.47,1.76*k,.032,8400)
       rush(0,.011,.215,.52,3850,6210,.75)
       break
     case 'alarm':
       // Echo the desk habits. A long single call on the left,
       // a clipped pair on the right, even on a mono speaker.
       if(side<0)cut('startle',10.17,.56,.94,1.34*k,0,4300)
       else {
         cut('startle',10.34,.33,.86,1.67*k,0,4300)
         cut('answer',10.31,.35,.85,1.51*k,.235,4300)
       }
       cut('lift',12.77,.77,1.58,1.38*k,.033,6900)
       cut('mantle',16.13,.49,.89,1.19*k,.165,4300)
       break
     case 'breach':
       cut('surge',1.42+.06*rnd(),1.05,1.61,1.29*k,0,9100)
       cut('slap',25.24,.57,1.06,1.27*k,.055,4800,pan*.38)
       cut('spindrift',24.11,.78,1.29,1.07*k,.38,5700,-.25*pan)
       rush(0,.086,.58,.42,820,2900,.87,pan*.24)
       break
     case 'snap':
       cut('jaw',55.437,.218,1.26,.69*k,0,1350)
       cut('chop',12.801,.28,1.4,1.52,.017,5900)
       cut('wash',4.65+.14*rnd(),1.63,1.43,1.17*k,.068,6350,pan*.47)
       rush(.018,.032,.44,1.88,270,92,.6)
       break
     case 'caught':
       cut('pluck',16.13,.68,1.25,.96,0,3600)
       cut('undertow',25.05,1.31,1.91,.96*k,.06,1460,0,.44)
       cut('bubbles',24.12,1.15,2.25,1.16,.24,1700,-.46*pan)
       rush(.018,.09,1.26,1.78,340,76,.6,0)
       break
     case 'clip':
       cut('buffet',12.77,.67,1.52,.78*k,0,4750)
       rush(0,.011,.64,2.26,189,94,.61,-.68*pan)
       cut('barbs',16.14,.42,.96,1.33,.13,3900,-.61*pan)
   }
 }
}
