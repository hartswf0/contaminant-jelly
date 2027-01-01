// The writing on the ribbon, the signal the meter receives and the call the
// next desk hears are deliberately separate. This terminal is fictional.
import * as T from 'three'
import {group,mesh,box,paint,batch,pipe} from './model.js'
const {PI,sin,cos,exp,max,min}=Math
const S=T.MathUtils.smoothstep
export function exchange(work,book,hear,plane,label,target){
 const radio=group(work,.868,1.107,.727),casework=group(radio)
 const make=color=>new T.MeshLambertMaterial({color})
 const graphite=make(0x222721),rubber=make(0x111a1a),vinyl=make(0x174142),bakelite=make(0x643222)
 const brass=make(0xc8904c),pearl=make(0xe1caa5),orange=make(0xda5728)
 const dark='#122625',gold='#ffcf71',paper='#fce7bb'
 function drum(p,m,x,y,z,r,len){
   const o=mesh(p,new T.CylinderGeometry(r,r,len,36),m,x,y,z);o.rotation.x=PI/2;return o
 }
 const B=(m,...a)=>box(casework,m,...a)
 B(rubber,0,-.312,-.114,.428,.05,.213,.006)
 B(bakelite,0,0,-.131,.517,.615,.24,.017)
 B(pearl,0,0,-.026,.505,.604,.062,.016)
 B(vinyl,0,0,0,.49,.59,.02,.011)
 for(let i of [-1,1]){
   for(let j of [-1,1]){
     drum(casework,brass,.222*i,.272*j,.012,.008,.006)
     B(bakelite,.222*i,.272*j,.016,.013,.002,.001).rotation.z=(i+j)*.31
   }
   for(let j=0;j<12;j++)B(graphite,i*.259,.188-.021*j,-.14,.002,.006,.112)
 }
 pipe(casework,rubber,.007,[.074,-.265,-.20],[.224,-.319,-.32],[.25,-.328,-.48],[0,-.327,-.51],[-.454,-.327,-.48])
 label(radio,0,.256,.011,.362,.05,dark,paper,'05   RETURN LINE',77)
 target('exit',radio,0,.256,.019,.413,.06)
 // Backlit moving-coil meter. The needle and its shadow pivot above the dial.
 B(graphite,0,.146,.015,.437,.167,.025,.009)
 const scale=operator=>paint(1170,400,c=>{
   const g=c.createLinearGradient(0,0,0,400)
   g.addColorStop(0,'#ccb290');g.addColorStop(.27,'#fff3ca');g.addColorStop(1,'#f5ddb0')
   c.fillStyle=g;c.fillRect(0,0,1170,400)
   c.save();c.translate(585,650)
   for(let j=-24;j<=24;j++){
     c.save();c.rotate(j*.037)
     c.fillStyle=j>12?'#b6472b':'#243636'
     c.fillRect(-2,-600,5,j%4===0?54:24)
     if(j<24){c.lineWidth=12;c.strokeStyle=c.fillStyle;c.beginPath();c.arc(0,0,610,-PI/2,-PI/2+.04);c.stroke()}
     c.restore()
   }
   c.restore();c.fillStyle='#273a35';c.font='bold 48px monospace';c.textAlign='center'
   c.fillText(operator?'QUIET':'EASE',165,350);c.fillStyle='#a94129';c.fillText(operator?'BUSY':'PAIN',1000,350)
   c.fillStyle='#5b5140';c.font='bold 43px monospace';c.fillText(operator?'OPERATOR 04':'FLOCK   /   3',585,219)
 })
 const flock=scale(false),observer=scale(true),face=new T.MeshBasicMaterial({map:flock})
 plane(radio,face,0,.147,.03,.404,.138)
 const arm=group(radio,0,-.008,.034)
 box(arm,graphite,0,.112,0,.0035,.185,.002)
 box(arm,orange,0,.18,.001,.0048,.066,.001)
 B(rubber,0,.074,.039,.43,.018,.013)
 B(graphite,0,-.012,.04,.455,.146,.023,.009)
 const strip=paint(1120,307,c=>{})
 plane(radio,new T.MeshBasicMaterial({map:strip}),0,-.011,.054,.428,.117)
 target('radioCopy',radio,0,-.011,.055,.434,.142)
 for(let i of [-1,1])for(let j=0;j<3;j++)B(brass,i*.222,-.047+.034*j,.054,.004,.011,.002)
 const switcher=group(radio,0,-.193,.029)
 drum(casework,rubber,0,-.193,.021,.059,.017)
 drum(switcher,brass,0,0,.001,.053,.013)
 drum(switcher,graphite,0,0,.016,.046,.019)
 for(let j=0;j<20;j++)box(switcher,rubber,cos(j*PI/10)*.045,sin(j*PI/10)*.045,.015,.004,.006,.017).rotation.z=j*PI/10
 box(switcher,pearl,0,.024,.028,.007,.048,.003)
 label(radio,-.06,-.119,.015,.08,.037,dark,gold,'LOG',84)
 label(radio,.06,-.119,.015,.09,.037,dark,gold,'RELAY',83)
 target('radioMode',radio,0,-.188,.062,.183,.187)
 const keys=[],lamps=[]
 for(let i of [-1,1]){
   const x=i*.16
   B(rubber,x,-.193,.023,.137,.105,.024,.01)
   const key=group(radio,x,-.193,.043)
   box(key,i===-1?orange:pearl,0,0,0,.12,.092,.027,.01)
   label(key,0,0,.015,.103,.047,i<0?'#b63511':'#f5db9f',i<0?'#fff3ca':dark,i<0?'SEND':'FLY',80)
   target(i<0?'radioSend':'radioFly',radio,x,-.196,.065,.137,.154)
   const lamp=new T.MeshBasicMaterial({color:0xffce71})
   drum(casework,graphite,x,-.117,.017,.014,.006)
   drum(radio,lamp,x,-.117,.021,.009,.004)
   lamps.push(lamp);keys.push(key)
 }
 batch(casework);batch(switcher)
 let t=0,flipped=0,kick=-10,send=-10,fly=-10,last='',meter=.23,phase=-1,mode='',seq=[]
 let carbon=false
 function run(pilot=true){
   carbon=false
   send=t;kick=t;phase=-1;book.sent+=pilot?1:0
   const warn=book.route==='warn'
   mode=book.route
   seq=[...(pilot?[
    ['LOCAL    PIER 2   YARD 1',.15],
    ['HANA     Who sent this?',.37],
    ['JULES    Is this private?',.51],
    ['DESK 04  2 replies logged',.17]]:[]),
    ['HANA     Shark! Fly up!',1],
    [warn?'JULES    Climbing now.': 'DESK 04  Filed. Unsent.',warn?.57:.96],
    [warn?'HANA     Keep it open.':'JULES    Hana?',warn?.09:.87]]
   hear('switch',0)
 }
 function handle(key){
   if(key==='radioCopy'){
     carbon=!carbon
     if(carbon)book.reads++
     hear('print',-.18,.68)
   }else if(key==='radioMode'||key==='next'||key==='prev'){
     book.switches++
     book.route=book.route==='warn'?'file':'warn'
     run(false)
   }else if(key==='radioSend')run()
   else if(key==='radioFly'){fly=t;hear('turn',.27);return 3}
 }
 function receipt(){
   const q=book
   if(q.calls)return [
     'CALLS '+q.calls+'   RELAYED '+q.forwarded,
     'GRAZES '+q.clips+'    BITES '+q.catches,
     'DECK '+q.landings+'     LOST '+q.losses
   ]
   return ['HANA     Still awake?','Tap paper for copy.', 'SEND the score.']
 }
 function update(now,dt,active){
   t=now
   const u=t-send
   const anim=mode!==''&&mode===book.route
   const j=anim?min(seq.length-1,Math.floor(u/1.22)):-1
   if(j!==phase&&active&&anim){
     phase=j
     hear(j===seq.length-1?'print':'tick',j%2?.28:-.35,.63)
   }
   const letters=Math.ceil((u-j*1.22)*44)
   const history=j<0?receipt():seq.slice(max(0,j-2),j+1).map(e=>e[0])
   if(j>=0)history[history.length-1]=history.at(-1).slice(0,letters)
   // Even consulting the copy writes a line on the next one.
   if(carbon){
     history[0]='04  OPERATOR COPY'
     history[1]=book.calls?'FLAPS '+book.flaps+'   ESCAPES '+book.saves:'SENDS '+book.sent+'   TURNS '+book.switches
     history[2]='YOU READ THIS   '+book.reads+'×'
   }
   const stamp=history.join('|')
   if(stamp!==last){
     const c=strip.image.getContext('2d')
     c.fillStyle=carbon?'#cae2e5':paper;c.fillRect(0,0,1120,307)
     for(let i=0;i<3;i++){
       c.fillStyle=carbon?'#8bb0bf':'#deb88c';c.fillRect(0,97+100*i,1120,3)
       c.fillStyle=i===2?'#99361b':'#173731';c.font='bold 69px monospace'
       const str=history[history.length-3+i]||''
       c.fillText(str,27,75+100*i,1071)
     }
     last=stamp;strip.needsUpdate=true
   }
   face.map=carbon?observer:flock
   const target=carbon?min(1,.05+.06*book.switches+.11*book.reads+.08*book.flaps+.12*book.sent):j<0?(book.traces.at(-1)?.a??.21):seq[j][1]
   meter+=(target-meter)*(1-exp(-dt*7.8));arm.rotation.z=.86-1.72*meter+.009*sin(t*2.2)
   flipped+=((book.route==='warn'?-1:1)-flipped)*(1-exp(-dt*20))
   switcher.rotation.z=flipped*.73
   keys[0].position.z=.043-.012*(1-S(t-kick,.051,.21))
   keys[1].position.z=.043-.012*(1-S(t-fly,.051,.18))
   const flash=anim&&u<seq.length*1.22&&u%1.22<.24
   lamps[0].color.setHex(book.route==='file'?(flash?0xffe7be:0xffab44):0x513023)
   lamps[1].color.setHex(book.route==='warn'?(flash?0xd4ffdd:0x8af6b2):0x1e4946)
 }
 function clear(){carbon=false;mode='';seq=[];last='';phase=-1}
 return {radio,handle,update,clear,get viewing(){return carbon}}
}
