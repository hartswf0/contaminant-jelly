import * as T from 'three'
import {V,group,mesh,box,paint,pipe,disc,batch} from './model.js'
import {fieldnote,indexCard} from './fieldnotes.js'
const {min,max,abs,PI,sin,cos,exp}=Math,{smoothstep:S,lerp:L}=T.MathUtils
const colors=['#ffcf75','#83ead8','#ff946a'],names=['YOU','HANA','JULES']
const solid=color=>new T.MeshLambertMaterial({color})
const flat=(color,map=null)=>new T.MeshBasicMaterial({color,map})
const pad=n=>String(n).padStart(2,'0')
const clock=t=>pad(Math.floor(t/60)%60)+':'+pad(Math.floor(t)%60)
export {ledger} from './cadence.js'
import {exchange} from './return-line.js'
import {palm} from './palm.js'
export function readout(parent,log,hear){
 const work=group(parent,5.62,0,2.32);work.rotation.y=-PI/2
 const base=group(work),hot=[],pages=[],slips=[],cards=[],caps=[],leds=[]
 const wall=solid(0x24514f),black=solid(0x152526),ivory=solid(0xd9c8a4),shell=solid(0x9c9e89),wood=solid(0x875136),metal=solid(0x677675),lip=solid(0x414b43),brass=solid(0xcb985a),red=solid(0xa6361a)
 const B=(m,...a)=>box(base,m,...a)
 const plane=(p,m,x,y,z,w,h)=>mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
 const label=(p,x,y,z,w,h,bg,ink,str,size=68)=>{
   const ratio=w/h
   const map=paint(Math.round(114*ratio),114,(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=ink;c.font='bold '+size+'px monospace'
    c.textAlign='center';c.textBaseline='middle';c.fillText(str,W/2,H*.53,W*.925)
   })
   return plane(p,flat(0xffffff,map),x,y,z,w,h)
 }
 function target(key,p,x,y,z,w,h){
   const o=plane(p,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),x,y,z,w,h)
   hot.push([key,o]);return o
 }
 function bolt(p,x,y,z,r=.008){
   const s=mesh(p,new T.CylinderGeometry(r,r,.008,12),metal,x,y,z);s.rotation.x=PI/2
   box(p,lip,x,y,z+.004,r*1.44,.002,.001).rotation.z=13*x+29*y
 }
 const veneer=solid(0xffffff)
 veneer.map=paint(900,512,(c,w,h)=>{
   c.fillStyle='#996342';c.fillRect(0,0,w,h)
   for(let i=0;i<660;i++){
     c.strokeStyle=i%3?'#39231227':'#d5a98251';c.beginPath()
     for(let k=0;k<=36;k++)c.lineTo(k*25,i*.78+sin(.37*k+.04*i)*2+sin(i*75+k))
     c.stroke()
   }
 })
 B(black,0,1.19,0,2.58,2.38,.094,.016)
 const felt=solid(0xffffff)
 felt.map=paint(1024,1024,(c,w,h)=>{
   c.fillStyle='#315654';c.fillRect(0,0,w,h)
   for(let j=0;j<w;j+=3){c.fillStyle='#06282532';c.fillRect(0,j,w,1);c.fillStyle='#94a88b1a';c.fillRect(j,0,1,h)}
   for(let j=0;j<29000;j++){c.fillStyle=j%2?'#152a2e30':'#add1b624';c.fillRect((j*937)%w,(j*71+53*sin(j))%h,2,2)}
 })
 B(felt,0,1.511,.048,2.51,1.663,.012)
 B(veneer,0,.731,.486,2.55,.07,.956,.009)
 B(black,0,.69,.49,2.54,.02,.925)
 for(const d of [-1,1]){
   B(wall,d*1.25,1.126,.46,.057,2.25,.94)
   B(metal,d*1.25,1.128,.944,.059,2.253,.028)
   B(black,d*.9,.34,.48,.545,.68,.84)
   for(let i=0;i<3;i++){
     B(wall,d*.9,.135+.21*i,.923,.526,.195,.044,.006)
     B(metal,d*.9,.176+.21*i,.954,.16,.025,.027)
   }
   pipe(base,black,.009,[d*.22,.85,.21],[d*.42,.775,.21],[d*.67,.79,.3],[d*.71,.81,.4],[d*.49,.8,.592])
 }
 label(work,-.116,2.284,.068,.509,.122,'#102322','#ffda87','‹ 04 READOUT',76)
 label(work,.263,2.284,.068,.213,.122,'#b03b21','#ffebca','WIRE',61)
 target('wire',work,.263,2.284,.089,.214,.14)
 for(let d of [-1,1]){
   label(work,d*.49,2.284,.07,.212,.122,'#ffcd76','#1b3131',d<0?'NOTES':'05–08',53)
   target('card'+(d<0?0:4),work,d*.49,2.284,.08,.235,.14)
 }
 for(let i=0;i<8;i++){
   const p=group(work,i<4?-.935:.935,2.129-(i%4)*.307,.077)
   p.rotation.z=.018*sin(i*17)
   const map=paint(900,510,c=>indexCard(c,i))
   plane(p,flat(0x122b2a),.01,-.01,-.01,.481,.272)
   plane(p,flat(0xffffff,map),0,0,0,.481,.272)
   mesh(p,new T.SphereGeometry(.01,8,6),red,0,.13,.009)
   target('card'+i,p,0,0,.015,.481,.272)
   cards.push(p)
 }
 B(black,0,2.424,.256,1.73,.071,.409,.012)
 B(flat(0xffebbf),0,2.407,.465,1.62,.027,.022)
 for(let i=0;i<3;i++){
   const x=(i-1)*.413,y=1.974,a=[-.04,.025,-.018][i]
   const page=group(work,x,y,.076);page.rotation.z=a
   plane(page,flat(0x192e2c),.009,-.009,-.006,.38,.474)
   const map=paint(640,800,c=>fieldnote(c,i))
   plane(page,flat(0xffffff,map),0,0,0,.378,.4725)
   box(page,brass,0,.219,.003,.072,.019,.004)
   const pin=mesh(page,new T.SphereGeometry(.012,12,8),red,0,.219,.012)
   pages.push(page);target('sheet'+i,page,0,0,.016,.397,.49)
 }
 // Creased slips pinned to the fabric and stuck to the CRT bezel.
 function slip(x,y,z,a,tone,...words){
   const p=group(work,x,y,z);p.rotation.z=a
   const h=.157,w=.216
   target('slip'+slips.length,p,0,0,.01,w,h);slips.push(p)
   const tex=paint(384,280,(c,W,H)=>{
     c.fillStyle=tone;c.fillRect(0,0,W,H);c.fillStyle='#47340c19';c.fillRect(0,0,W,37)
     c.fillStyle='#333333';c.font='italic bold 43px serif';c.textAlign='center'
     words.forEach((s,i)=>c.fillText(s,W*.5,79+i*51,W-20))
     c.strokeStyle='#98391e';c.lineWidth=4;c.beginPath();c.moveTo(42,241);c.lineTo(302,232);c.stroke()
   })
   plane(p,flat(0x142e2b),.007,-.009,-.004,w,h)
   plane(p,flat(0xffffff,tex),0,0,0,w,h)
   mesh(p,new T.SphereGeometry(.009,9,6),red,0,.066,.012)
 }
 slip(-.532,1.49,.119,-.1,'#f4d88b','Three gold','stamps at','each desk.')
 slip(.54,1.51,.11,.085,'#f1cc98','Who counts','the one','counting?')
 slip(-.504,1.225,.465,.057,'#badbba','Bad timing','costs you','one stamp.')
 slip(.505,1.24,.461,-.06,'#fdde82','Hold PAY','to stop','a desk.')
 for(let i=0;i<5;i++){
   const x=-.92+i*.058,h=.347+.032*cos(i*19)
   B([red,black,shell,wall,wood][i],x,.766+h/2,.276,.055,h,.316,.003)
   B(ivory,x,.99,.436,.041,.11,.004)
   B(black,x,.827,.436,.023,.02,.005)
 }
 for(let i=0;i<6;i++)B(i===0?wood:ivory,.84,.775+i*.008,.514,.372,.008,.48).rotation.y=.13*sin(i*47)
 const mug=mesh(base,new T.CylinderGeometry(.079,.068,.163,32),wall,.8,.849,.179)
 mesh(base,new T.CylinderGeometry(.07,.07,.006,32),wood,.8,.931,.179)
 mesh(base,new T.TorusGeometry(.045,.01,8,21),wall,.88,.856,.183)
 // Monitor, anti-glare surround and six status lamps.
 B(black,0,1.067,.278,.537,.125,.39,.018)
 B(shell,0,1.427,.267,.766,.559,.407,.041)
 B(ivory,0,1.426,.461,.794,.57,.1,.025)
 B(black,0,1.442,.513,.714,.451,.028,.013)
 B(lip,0,1.446,.531,.687,.425,.018,.012)
 for(let d of [-1,1]){
   for(let k=0;k<17;k++)B(black,d*.385,1.563,.129+k*.015,.006,.117,.005)
   for(let j of [1.172,1.68])bolt(base,d*.366,j,.515)
 }
 const live=new T.WebGLRenderTarget(632,384);live.texture.colorSpace=T.SRGBColorSpace
 const lens=new T.PerspectiveCamera(49,632/384,.022,32)
 const glass=new T.PlaneGeometry(.654,.398,36,22),verts=glass.attributes.position
 for(let i=0;i<verts.count;i++){
   const a=verts.getX(i)/.327,b=verts.getY(i)/.199
   verts.setZ(i,.026*(2-a*a-b*b))
   verts.setX(i,verts.getX(i)*(1-.028*b**6));verts.setY(i,verts.getY(i)*(1-.037*a**6))
 }
 const phosphor=new T.ShaderMaterial({uniforms:{feed:{value:live.texture},roll:{value:0},door:{value:0},dims:{value:new T.Vector2()}},vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;uniform sampler2D feed;uniform float door,roll;uniform vec2 dims;
 void main(){
   vec2 a=p;
   a.x+=roll*.007*sin(p.y*68.);
   vec3 C=texture2D(feed,mix(a,gl_FragCoord.xy/dims,door)).rgb;
   float l=dot(C,vec3(.24,.67,.09));
   vec2 v=p-.5;
   vec3 tv=mix(l*vec3(.59,1.12,.96),C,.56)+vec3(.004,.014,.011);
   tv*=1.31-dot(v,v)*1.18;
   float lines=1.-smoothstep(2.,4.,fwidth(p.y)*855.);
   tv*=.973+.027*lines*sin(p.y*855.);
   float coat=p.y+.36*v.x*v.x-.012*v.x;
   tv+=vec3(.16,.16,.115)*(.5*smoothstep(.915,.954,coat)+.26*exp(-21.*abs(coat-.905)));
   tv=tv*(1.-.72*roll)+vec3(.15,.17,.15)*roll;
   gl_FragColor=vec4(mix(tv,C,door),1.);
   #include <colorspace_fragment>
 }`})
 mesh(work,glass,phosphor,0,1.446,.541)
 target('monitor',work,0,1.446,.599,.733,.458)
 const meter=paint(840,80,()=>{})
 plane(work,flat(0xffffff,meter),0,1.19,.523,.6,.055)
 for(let i=0;i<3;i++){
   const x=(i-1)*.218
   const key=group(work,x,1.083,.57)
   B(black,x,1.079,.51,.222,.097,.119,.007)
   box(key,lip,0,0,0,.206,.083,.041,.006)
   label(key,0,0,.022,.197,.074,'#152c2a',colors[i],['01 YOU','02 HANA','03 JULES'][i],68)
   const light=flat(colors[i])
   box(key,light,0,-.037,.024,.178,.005,.005)
   caps.push(key);leds.push(light)
   target('ch'+i,work,x,1.083,.608,.218,.115)
 }
 // Sloping chassis, paper and cross slide. Paper feeds as the pen steps.
 B(black,0,.791,.458,.94,.05,.556,.007)
 for(let side of [-1,1]){
   const leg=new T.Shape()
   leg.moveTo(.435,.766);leg.lineTo(.435,1.018);leg.lineTo(.83,.766);leg.closePath()
   const bracket=mesh(base,new T.ExtrudeGeometry(leg,{depth:.036,bevelEnabled:false}),lip,.44*side,0,0)
   bracket.rotation.y=-PI/2
 }
 const tray=group(work,0,.925,.656);tray.rotation.x=-.96
 box(tray,shell,0,0,-.024,.971,.471,.041,.009)
 box(tray,lip,0,0,-.008,.642,.438,.024,.008)
 const chart=paint(768,568,()=>{})
 plane(tray,flat(0xffffff,chart),0,0,.007,.562,.394)
 target('chart',tray,0,0,.043,.58,.41)
 const roll=[]
 for(let d of [-1,1]){
   const spool=disc(tray,ivory,0,d*.197,.016,.017,.576,32)
   box(spool,metal,.016,0,0,.003,.571,.003)
   roll.push(spool)
   for(let a of [-1,1])disc(tray,black,a*.293,d*.197,.016,.024,.024,18)
   disc(tray,metal,0,.144+d*.026,.03,.005,.611,18)
   for(let y of [-.19,.19])bolt(tray,d*.458,y,.002)
 }
 const nib=group(tray,0,.145,.03)
 box(nib,black,0,.019,0,.057,.04,.029,.004)
 box(nib,red,0,-.021,.009,.012,.05,.015)
 box(nib,black,0,-.046,-.005,.006,.011,.038)
 box(tray,black,.383,0,.016,.131,.236,.047,.01)
 const paddle=group(tray,.383,0,.036)
 box(paddle,red,0,0,.018,.117,.216,.038,.008)
 const payPrint=label(paddle,0,0,.039,.112,.092,'#ae3a1d','#fff7d2','PAY',50)
 const goldPrint=label(paddle,0,0,.0391,.112,.092,'#ffcf51','#3d2412','PAY',55)
 const glow=flat(0xff9321)
 box(paddle,glow,0,.078,.038,.084,.025,.006,.002)
 box(paddle,glow,0,-.078,.038,.084,.025,.006,.002)
 const amber=solid(0xffbc32)
 amber.emissive.setHex(0xff9600)
 const witness=[]
 const halo=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,map:paint(128,128,c=>{
   const a=c.createRadialGradient(64,64,0,64,64,64)
   a.addColorStop(0,'#ffce79');a.addColorStop(.56,'#e9862e8a');a.addColorStop(1,'#d67e1600')
   c.fillStyle=a;c.fillRect(0,0,128,128)
 })})
 plane(tray,halo,.383,0,.013,.34,.438)
 for(let side of [-1,1]){
   for(let j=0;j<7;j++)box(tray,lip,.383*side,side*(.134+.009*j),.002,.104,.004,.003)
 }
 const shadow=paint(192,192,c=>{
   const g=c.createRadialGradient(96,96,0,96,96,96)
   g.addColorStop(.18,'#091212f9');g.addColorStop(.72,'#0b070466');g.addColorStop(1,'#130e0800')
   c.fillStyle=g;c.fillRect(0,0,192,192)
 })
 const pool=(p,x,y,z,w,h,opacity)=>{
   const stain=new T.MeshBasicMaterial({map:shadow,transparent:true,opacity,depthWrite:false})
   return plane(p,stain,x,y,z,w,h)
 }
 pool(tray,.382,-.024,.002,.202,.336,.95)
 pool(tray,0,-.18,.011,.73,.127,.28)
 pool(tray,0,.163,.011,.723,.149,.45)
 pool(work,0,1.35,.063,1.31,1.28,.84)
 pool(work,0,.771,.61,1.74,1.31,.84).rotation.x=-PI/2
 for(const page of pages)pool(page,0,.211,.001,.106,.045,.45)
 for(const p of cards.concat(slips))pool(p,0,slips.includes(p)?.066:.13,.001,.07,.041,.5)
 for(const s of [-1,1])for(let j=0;j<7;j++){
   B(lip,s*.34,1.206+j*.012,.513,.05,.005,.006)
 }
 const glint=flat(0xffc780)
 B(glint,-.344,1.192,.517,.042,.011,.004)
 const trace=group(nib)
 box(trace,brass,.009,.017,.017,.008,.023,.004)
 box(trace,metal,-.012,.017,.017,.014,.023,.006)
 box(trace,brass,0,-.04,.009,.015,.007,.016)
 for(const i of [1,2]){
   const key=caps[i]
   const bulbs=[]
   for(const j of [-1,0,1]){
     const m=flat(0x362d21)
     box(key,m,.060*j,-.036,.028,.049,.012,.004,.001)
     bulbs.push(m)
   }
   witness[i]=bulbs
 }
 const grip=group(work)
 const finger=palm(grip)
 finger.root.position.set(0,0,0);finger.root.scale.setScalar(.00136)
 finger.root.children.filter(p=>p.material.transparent).forEach(p=>p.visible=false)
 for(const m of new Set(finger.root.children.map(o=>o.material)))if(m.emissive)m.emissive.copy(m.color).multiplyScalar(.29)
 grip.rotation.order='YXZ'
 grip.rotation.x=.29;grip.rotation.y=.13
 grip.visible=false
 target('pay',tray,.383,0,.084,.184,.303)
 label(tray,-.387,0,.009,.126,.19,'#182b28','#fbe8b0','VISIT',37)
 target('visit',tray,-.387,0,.04,.172,.279)
 label(work,0,.716,.971,.96,.062,'#192b29','#f8df9e','TAP GOLD  /  HOLD TO STOP',74)
 target('pay',work,0,.718,.98,.94,.116)
 target('exit',work,-.116,2.284,.1,.497,.127)
 const line=exchange(work,log.sea,hear,plane,label,target)
 batch(base)
 const feature=location.hash==='#night'
 let auto=feature,change=-1,pressed=null,close=-1,turn=-1,fade=0,lastSwitch=-8,focusAge=0
 let ch=1,detail='',now=0,last=-1,video=-1,press=-2,result='',stopped=[]
 const eye=V(0,1.51,2.8),aim=V(0,1.46,.32),ray=new T.Raycaster()
 const marks=n=>96+(n%13)*48
 const hold=()=>pressed?min(1,(now-pressed.at)/1.15):0
 const ready=()=>ch>0&&!stopped[ch]&&!log.tracks[ch].locked&&log.sense(ch,now).open
 const finished=()=>log.tracks[1].locked&&log.tracks[2].locked
 function take(v){
   phosphor.uniforms.feed.value=v||live.texture
   phosphor.uniforms.door.value=fade
 }
 function switchTo(i){
   ch=i;detail='';last=video=press=-2;lastSwitch=now;focusAge=0;pressed=null
   hear('switch',i===1?-.35:.35,.63)
 }
 function settle(){
   change=now+(result==='OFF DUTY'?1.98:1.33);detail=''
 }
 function strike(down){
   const a=log.tracks[ch],before=a.streak
   result=log.pay(ch,now,stopped[ch],down)
   if(a.streak<before)result='−1 STAMP'
   press=now;last=-1
   if(result==='QUOTA')settle()
   hear(result==='STAMP'||result==='QUOTA'?'paid':result==='PAID'?'tick':'reject',.22)
 }
 function refuse(){
   if(!ch||stopped[ch])return
   log.note(0,now);log.clear(ch)
   log.tracks[ch].pass=stopped[ch]=true
   result='OFF DUTY';press=now;last=-1;pressed=null
   hear('stop',.22);settle()
 }
 function begin(id){
   if(pressed||close>=0||change>=0)return
   auto=false;pressed={at:now,id}
 }
 function release(id,cancel=false){
   if(!pressed||pressed.id!==id)return
   const at=pressed.at;pressed=null
   if(!cancel)strike(at)
 }
 function cancel(){pressed=null}
 function reset(){
   cancel();auto=false;change=close=turn=-1;ch=1;lastSwitch=press=video=-8;focusAge=0;detail='';initial=true;fade=0;take()
   for(const i of [1,2])log.clear(i)
 }
 function next(){
   change=-1
   if(stopped[1]&&stopped[2])return 3
   if(finished()){
     switchTo(0);close=now;hear('shift',0)
   }else{
     const i=3-ch
     if(!stopped[i])switchTo(i)
   }
 }
 function draw(){
   const a=log.tracks[ch],e0=a.events.at(-1)
   const x=e0?L(marks(a.count-1),marks(a.count),S(now-e0.t,0,.079)):marks(0),c=chart.image.getContext('2d')
   c.fillStyle='#fff2cf';c.fillRect(0,0,768,568)
   for(let i=0;i<13;i++){
     c.fillStyle=i%3?'#d8c7a9':'#b68e72';c.fillRect(marks(i),0,2,568)
   }
   for(let y=142+(now%1)*32-160;y<568;y+=32){
     c.fillStyle='#e5c5a8';c.fillRect(0,y,768,2)
   }
   c.textBaseline='middle';c.fillStyle='#504742';c.font='bold 22px monospace'
   for(let t=Math.floor(now/5)*5;t>=0&&now-t<14;t-=5)c.fillText(clock(t),6,142+(now-t)*32)
   c.fillStyle='#934c36';c.font='bold 27px monospace'
   c.fillText(names[ch]+'  /  '+pad(a.count),96,53)
   for(let i=0;i<3&&ch;i++){
     c.strokeStyle='#af9172';c.lineWidth=3;c.strokeRect(544+45*i,33,32,27)
     if(a.streak>i){c.fillStyle='#bd4326';c.fillRect(546+45*i,35,28,23)}
   }
   c.lineWidth=7;c.lineJoin='round';c.strokeStyle='#203c45'
   c.beginPath();c.moveTo(x,142)
   let prev=x
   for(let i=a.events.length-1;i>=0;i--){
     const e=a.events[i],y=142+32*(now-e.t)
     if(y>570)break
     c.lineTo(prev,y)
     if(e.miss){
       c.fillStyle='#9c482c';c.font='bold 40px monospace';c.fillText('×',prev+6,y+(e.paid?24:0))
     }
     if(e.paid){
       c.fillStyle='#bf432a';c.fillRect(prev+4,y-7,37,14)
     }
     prev=marks(e.n-1)
     if(e.n%13===0)c.moveTo(prev,y)
     else c.lineTo(prev,y)
   }
   c.lineTo(prev,Math.min(570,142+32*now));c.stroke()
   c.fillStyle='#b63821';c.beginPath();c.arc(x,142,10,0,2*PI);c.fill()
   nib.position.x=(x/768-.5)*.562
   chart.needsUpdate=true
   const d=meter.image.getContext('2d')
   d.fillStyle='#102021';d.fillRect(0,0,840,80)
   const late=result==='TOO LATE'||result==='TOO SOON'||result==='−1 STAMP'
   const ok=ready()
   const msg=!ch?(close>=0?'BACK TO WORK':pad(a.count)+' CLICKS'):stopped[ch]?'OFF DUTY':
     hold()>.19?'HOLD '+Math.ceil(100*hold())+'%':a.locked?(stopped[3-ch]?'HOLD TO LEAVE':'QUOTA MET'):
     now-press<.57&&!ok&&result==='STAMP'?'PAID':
     now-press<.54&&!ok&&late?result:ok?'PAY NOW':pad(a.count)+' CLICKS'
   d.fillStyle=ok?'#ffc553':late&&now-press<.54?'#ff7853':colors[ch]
   d.textAlign='center';d.font='bold 60px monospace'
   d.fillText((!ch&&close>=0?'YOUR TURN':names[ch]+' '+msg)+(ch&&!stopped[ch]?' '+a.streak+'/3':''),420,60,813)
   meter.needsUpdate=true
 }
 function tick(t,halt,active,dt){
   stopped=halt;now=t
   line.update(t,dt,active&&detail==='wire')
   if(!active)pressed=null
   if(active)focusAge+=dt
   phosphor.uniforms.roll.value=1-S(t-lastSwitch,0,.19)
   if(active&&hold()>=1){if(ch&&!stopped[ch])refuse();else pressed=null}
   if(active&&change>=0&&t>=change){
     const exit=next()
     if(exit)return exit
     // The new feed, key, paper and meter must all switch in this frame.
   }
   const playing=active&&auto&&ch&&now>1.82&&change<0&&now-lastSwitch>.54&&ready()
   if(playing){
     const {delay}=log.sense(ch,t)
     if(delay>.18+.067*log.tracks[ch].streak)strike(now)
   }
   if(active&&close>=0){
     turn=S(now-close,.58,4.04);fade=S(now-close,2.53,3.96)
     if(turn>=1)return 5
   }
   if(!active&&t-last<.65)return
   const ok=ready(),a=log.tracks[ch]
   if(t-last>(active?.033:.58)||a.events.at(-1)?.t===t){
     last=t;draw()
   }
   for(let i=0;i<3;i++){
     caps[i].position.z=i===ch?.562:.57
     leds[i].color.set(i===ch?colors[i]:'#344d43')
     if(i)witness[i].forEach((m,n)=>m.color.setHex(log.tracks[i].streak>n?0xffbb43:ch===i&&result==='−1 STAMP'&&now-press<.32&&log.tracks[i].streak===n?0xff3f1e:0x45342c))
   }
   const push=pressed?1:1-S(now-press,.06,.27)
   const anticipate=playing&&ok?S(log.sense(ch,now).delay,0,.19+.064*a.streak):0
   const reach=max(push,anticipate,1-S(now-press,.18,.59))
   grip.visible=reach>.004&&active
   if(grip.visible){
     const lift=1-reach
     grip.position.set(.422+.185*lift,.951-.015*push-.16*lift,.752+.254*lift)
     finger(now,push,.75*(1-push))
   }
   glow.color.setHex(ok?0xffe579:0x581f18)
   payPrint.visible=!ok;goldPrint.visible=ok
   halo.opacity=ok?.62:.13*push;glint.color.setHex(ok?0xffcf69:0x873f1d)
   paddle.children[0].material=ok?amber:red
   paddle.position.z=.036-.019*push
   for(const s of roll)s.rotation.x=t*1.23
 }
 function observe(r,scene,active){
   if(close>=0||now-video<(active?1/30-.0001:.45))return
   video=now
   const x=ch===1?3.25:-3.25
   const swing=.5-.5*cos(.82*focusAge),v=ch===2?-1:1
   lens.position.copy(parent.localToWorld(ch?V(x-.964-.075*swing,1.26+v*.084*sin(.51*focusAge),6.04-.14*swing):V(.58,1.36,.94)))
   lens.lookAt(parent.localToWorld(ch?V(x-.135,.977+.014*sin(.63*focusAge),5.61):V(.04,1.02,.12)))
   const prior=r.getRenderTarget?.()||null
   work.visible=false
   try{r.setRenderTarget(live);r.render(scene,lens)}
   finally{r.setRenderTarget(prior);work.visible=true}
 }
 let initial=true
 function pose(cam,mix,delta){
   const k=initial||turn>=0?1:1-exp(-delta*8.3);initial=false
   const f=49,range=(w,h)=>max(w/cam.aspect,h)/(2*Math.tan(f*PI/360))
   let q=V(0,1.46,.3),e=V(0,1.59,max(2.56,.54+range(1.13,1.75)))
   if(detail==='wire'){
     q=line.radio.position.clone();q.z+=.032
     e=q.clone().add(V(0,0,range(.597,.709)))
   }else if(detail==='monitor'){
     q=V(0,1.44,.55);e=q.clone().add(V(0,0,range(.79,.64)))
   }else if(detail==='chart'){
     q=V(0,.925,.656);e=q.clone().addScaledVector(V(0,sin(.96),cos(.96)),range(1.02,.535))
   }else if(detail.startsWith('card')){
     q=cards[+detail[4]].position.clone()
     e=q.clone().add(V(0,0,range(.539,.324)))
   }else if(detail.startsWith('slip')){
     q=slips[+detail[4]].position.clone()
     e=q.clone().add(V(0,0,range(.327,.3)))
   }else if(detail.startsWith('sheet')){
     q=pages[+detail[5]].position.clone();e=q.clone().add(V(0,0,range(.433,.55)))
   }
   if(!detail){
     const sway=.018*sin(.57*now)
     e.x+=sway;e.y+=.012*sin(.74*now)
     if(stopped[ch]&&change>=0){
       const free=S(now-press,.02,.79)*(1-S(now-press,1.3,1.98))
       e.lerp(V(.032,1.41,.59+range(.84,.59)),free)
       q.lerp(V(0,1.416,.54),free)
     }
     if(auto&&close<0){
       const pull=1-S(now,.23,2.25),sway=S(now,2.7,4.53)*(1-S(now,4.56,5.68))
       q.lerp(V(-.112,1.01,.634),pull).lerp(V(0,1.41,.475),sway)
       e.lerp(V(-.30,1.36,1.16),pull).lerp(V(.20,1.40,.59+range(.79,.54)),sway)
     }
   }
   if(turn>=0){
     const u=max(0,turn)
     q.lerp(V(0,1.446,.545),S(u,0,.72))
     e.lerp(V(0,1.446,.63),u)
   }
   eye.lerp(e,k);aim.lerp(q,k)
   const prev=cam.quaternion.clone()
   const view=eye.clone()
   if((detail.startsWith('card')||detail.startsWith('sheet'))&&abs(view.x)<.68&&view.y<1.75)view.z=max(view.z,.75)
   cam.position.lerp(work.localToWorld(view),mix)
   cam.lookAt(work.localToWorld(aim.clone()))
   cam.quaternion.copy(prev.slerp(cam.quaternion,mix))
   cam.fov=L(cam.fov,f,mix)
 }
 function pick(x,y,cam){
   work.updateWorldMatrix(true,true)
   ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam)
   const o=ray.intersectObjects(hot.map(a=>a[1]),false)[0]?.object
   return hot.find(a=>a[1]===o)?.[0]
 }
 function command(key){
   if(!key||close>=0)return
   auto=false
   if(change>=0&&key!=='exit'&&key!=='visit')return
   change=-1
   if(detail==='wire'&&(key.startsWith('radio')||key==='next'||key==='prev'))return line.handle(key)
   if(key.startsWith('radio'))key='wire'
   if(key==='exit'&&detail){detail='';return}
   if(key==='visit'||key==='exit'){detail='';initial=true;return key==='visit'?ch:-1}
   if(key==='next'||key==='prev'){
     const delta=key==='next'?1:2
     if(detail.startsWith('card'))key='card'+((+detail[4]+(delta===1?1:7))%8)
     else if(detail.startsWith('slip'))key='slip'+((+detail[4]+(delta===1?1:3))%4)
     else if(detail.startsWith('sheet'))key='sheet'+((+detail[5]+delta)%3)
     else key='ch'+((ch+delta)%3)
   }
   if(/^ch[012]$/.test(key)){
     const old=detail
     switchTo(+key[2]);detail=old
   }else if(key==='pay'){
     if(!pressed)strike(now)
   }else if(key)detail=key
 }
 return {get operatorCopy(){return line.viewing},resetWire:line.clear,pose,pick,command,tick,observe,take,reset,begin,release,cancel,
   size(w,h){phosphor.uniforms.dims.value.set(w,h)},
   // Match the expanding glass projection to the full drawing buffer.
   aspect(device){
     const height=.398/(.91*max(.01,eye.z-.57))
     return ((1-fade)+fade*height)/((1-fade)/1.643+fade*height/device)
   },
   get lamp(){return !!ready()},get takeTime(){return close<0?-1:now-close},get auto(){return auto},
   get detail(){return detail},get channel(){return ch},get track(){return log.tracks[ch]}}
}
