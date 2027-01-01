import * as T from 'three'
import {V,pi,tau,group,mesh,box,pipe,batch,paint,mat} from './model.js'

const unlit=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
const plane=(p,m,x,y,z,w,h,rx=0)=>{let q=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);q.rotation.x=rx;return q}
const cyl=(p,m,x,y,z,r,h,n=32)=>mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z)

// A convex, rounded glass face and the continuously advancing trace inside it.
function terminal(p){
 const map=paint(640,480,()=>{}),c=map.image.getContext('2d')
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.anisotropy=1
 let glass=new T.PlaneGeometry(.378,.282,42,32),a=glass.attributes.position
 for(let i=0;i<a.count;i++){
   const x=a.getX(i)/.189,y=a.getY(i)/.141
   a.setXYZ(i,.189*x*(1-.036*y**6),.141*y*(1-.044*x**6),-.011*(x*x+y*y))
 }
 glass.computeVertexNormals()
 let screen=unlit(0xffffff,{map})
 const face=mesh(p,glass,screen,0,1.06,-.104)
 // Keep the same glass geometry under the other side's moving picture.
 const overlay=paint(640,480,()=>{})
 overlay.generateMipmaps=false;overlay.minFilter=T.LinearFilter
 const mask=unlit(0xffffff,{map:overlay,transparent:true,depthWrite:false,opacity:0})
 mesh(p,glass,mask,0,1.06,-.1033)
 let shift=0
 function awaken(texture,cycle){
   const next=texture?Math.max(1,Math.floor(cycle||1)):0
   if(screen.map===(texture||map)&&shift===next)return
   screen.map=texture||map
   shift=next;last=-1;mask.opacity=shift&&shift!==99?1:0
   if(!shift)return
   const g=overlay.image.getContext('2d')
   g.clearRect(0,0,640,480)
   g.fillStyle='#001c1830';g.fillRect(0,0,640,480)
   g.fillStyle='#031b1880'
   for(let y=0;y<480;y+=4)g.fillRect(0,y,640,1)
   g.fillStyle='#051b17ec';g.fillRect(0,0,640,76);g.fillRect(0,388,640,92)
   g.font='bold 42px monospace';g.fillStyle='#b7ffcf'
   g.fillText('SHIFT '+String(shift).padStart(3,'0'),38,55)
   g.textAlign='right';g.fillText('FILED',601,55)
   g.textAlign='center';g.fillStyle='#ffcf70';g.font='bold 46px monospace'
   g.fillText(['REPEAT YESTERDAY','CLICK TO CLOCK IN','RESTOCK THE SKY','FILE ANOTHER DAY'][(shift-1)%4],320,448,568)
   g.textAlign='left'
   overlay.needsUpdate=true
 }
 const back=c.createRadialGradient(310,226,18,310,226,365)
 back.addColorStop(0,'#103e2e');back.addColorStop(.76,'#062c24');back.addColorStop(1,'#01120e')
 let last=-1
 return {face,screen,awaken,refresh(t,age){
   if(shift)return
   let frame=Math.floor(t*14)
   if(last===frame)return
   last=frame
   let phosphor='#91ffc0',mid='#51cc8d'
   c.fillStyle=back;c.fillRect(0,0,640,480)
   c.fillStyle='#265942'
   for(let x=32;x<615;x+=48)c.fillRect(x,70,1,254)
   for(let y=70;y<=324;y+=42)c.fillRect(32,y,576,1)
   c.shadowColor='#30ff85';c.shadowBlur=5
   c.font='bold 25px monospace';c.fillStyle=phosphor;c.fillText('BALTIC   /   DRY BULK',33,47)
   c.fillText('BDI   '+(1624+Math.round(7*Math.sin(3*t))),471,47)
   const price=x=>249-x*1.95+29*Math.cos(.22*x)+14*Math.sin(x*.67)+9*Math.sin(2.31*x)+10*Math.cos(1.292*x)
   for(let i=0;i<64;i++){
     let x=36+i*9,k=i+(Math.floor(t*.9)%6)
     let start=price(k),end=price(k+1)+(i===63?12*Math.sin(t*6):0)
     c.fillStyle=end<start?phosphor:mid
     c.fillRect(x,start+9,1,end-start-22)
     c.fillRect(x-3,Math.min(start,end),6,Math.abs(end-start)+2)
     c.fillStyle='#379768';c.fillRect(x-2,322,5,-5-Math.abs(end-start)*1.3)
   }
   c.fillStyle=mid;c.fillRect(32,342,576,2)
   c.fillStyle=phosphor
   c.beginPath();c.moveTo(127,400);c.lineTo(444,400);c.lineTo(478,390);c.lineTo(458,419);c.lineTo(150,419);c.closePath();c.fill()
   for(let [x,y,w,h] of [[170,379,21,24],[182,367,3,12],[207,386,28,16],[319,373,52,28],[333,361,16,14],[360,354,3,32],[319,367,56,4],[383,386,33,16],[419,357,3,44],[213,359,3,44]])c.fillRect(x,y,w,h)
   for(let i=0;i<4;i++)c.fillRect(241+19*i,385,17,15)
   c.strokeStyle=mid;c.lineWidth=2
   for(let [x,d] of [[214,63],[420,-46]]){c.beginPath();c.moveTo(x,363);c.lineTo(x+d,397);c.stroke()}
   c.shadowBlur=0
   for(let i=0;i<6;i++)c.fillRect(97+9*Math.sin(t*1.4+i)+i*11,422+i*4,416-i*23,1.5)
   c.fillStyle='#e2fff50a';c.beginPath();c.moveTo(20,0);c.lineTo(330,0);c.lineTo(41,410);c.fill()
   c.fillStyle='#0c1e1780'
   for(let y=0;y<480;y+=3)c.fillRect(0,y,640,1)
   let y=(t*89)%550-50
   c.fillStyle='#78ffb10c';c.fillRect(0,y,640,28)
   if(age>=0){c.fillStyle='rgba(176,255,192,'+(.36*Math.exp(-age*6))+')';c.fillRect(0,0,640,480)}
   map.needsUpdate=true
 }}
}

export function office(parent){
 const shell=group(parent),mouse=group(parent,.34,.746,.40)
 let seed=5047
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const ink=mat(0x171f21,.07,.6),rubber=mat(0x292d2a,0,.79),coal=mat(0x354340,.28,.48),
   nickel=mat(0x7c8278,.45,.39),sand=mat(0xb5ac93,0,.76),bone=mat(0xe0d8bd,0,.63),
   cream=mat(0xf1e6c9,0,.67),ochre=mat(0xc4853e,0,.66),clay=mat(0x99452c,0,.68),
   teal=mat(0x285c59,0,.7),paper=mat(0xe2d9bc,0,.93),
   green=unlit(0x90ff9a),led=unlit(0xffb245)
 const grain=(tint,warp=false)=>{
   const map=paint(512,512,(c,w,h)=>{
     c.fillStyle='#dedede';c.fillRect(0,0,w,h)
     for(let i=0;i<24000;i++){
       c.fillStyle=rand()<.5?'#19150929':'#ffffff61'
       c.fillRect(rand()*w,rand()*h,rand()*2+.3,rand()*2+.2)
     }
     if(warp)for(let i=0;i<512;i+=4){
       c.fillStyle='#24160d37';c.fillRect(0,i,512,1.5);c.fillRect(i,0,1,512)
       c.fillStyle='#ffffff36';c.fillRect(i+2,0,1,512)
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping
   return mat(tint,0,.91,{map,bumpMap:map,bumpScale:.00032})
 }
 const fabric=grain(0x617b67,true),padFabric=grain(0x385959,true),plastic=grain(0xe7dcc1),table=grain(0xb29878)
 fabric.map.repeat.set(4,4);table.map.repeat.set(4,2)
 const shade=unlit(0x100e0c,{map:paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#000d');g.addColorStop(.58,'#0008');g.addColorStop(.83,'#0003');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false})
 const shadow=(x,z,w,d,y=.7406)=>plane(shell,shade,x,y,z,w,d,-pi/2)
 const panel=(x,y,z,w,h,d,m,r=0)=>box(shell,m,x,y,z,w,h,d,r)
 // Fabric dividers, overhead storage and fluorescent battens.
 panel(0,.998,-.596,2.48,2.02,.082,fabric)
 panel(0,.01,.43,2.48,.024,2,coal)
 for(let sign of [-1,1]){
   panel(sign*1.22,1,.443,.075,2,2.07,fabric)
   panel(sign*1.22,2.002,.443,.085,.049,2.07,coal,.006)
   for(let z of [-.54,.47,1.44])panel(sign*1.186,1,z,.021,2,.032,nickel)
   panel(sign*.814,.348,.01,.42,.696,1.08,coal,.012)
   for(let i=0;i<3;i++){
     panel(sign*.814,.14+i*.21,.558,.405,.201,.04,nickel,.005)
     panel(sign*.814,.198+i*.21,.584,.151,.022,.024,coal,.004)
   }
 }
 for(let x of [-1.165,-.024,1.165])panel(x,1,-.55,.03,2,.03,coal)
 for(let y of [.68,1.56,1.991])panel(0,y,-.538,2.38,.034,.04,nickel)
 panel(0,2.032,.439,2.48,.045,2.07,coal)
 panel(0,1.563,-.356,2.36,.036,.398,coal,.008)
 // A low task lamp under the cabinet compresses the space above the monitor.
 panel(0,1.445,-.27,1.63,.045,.118,nickel,.008)
 panel(0,1.421,-.27,1.58,.008,.099,ink)
 for(let side of [-1,1]){
   panel(side*.772,1.477,-.335,.036,.142,.054,coal)
   for(let i=0;i<4;i++)panel(side*(.672+.017*i),1.444,-.209,.008,.017,.003,ink)
 }
 const bulb=unlit(0xf8ffe2)
 for(let z of [-.282,-.242])cyl(shell,bulb,0,1.405,z,.016,1.482,16).rotation.z=pi/2
 const pool=unlit(0xcafca3,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:paint(256,128,c=>{
    const g=c.createLinearGradient(0,0,0,128)
    g.addColorStop(0,'#fff0');g.addColorStop(.18,'#fffffc41');g.addColorStop(.49,'#fff1');g.addColorStop(1,'#fff0')
    c.fillStyle=g;c.fillRect(0,0,256,128)
    c.globalCompositeOperation='destination-in'
    const v=c.createLinearGradient(0,0,256,0)
    v.addColorStop(0,'#fff0');v.addColorStop(.26,'white');v.addColorStop(.74,'white');v.addColorStop(1,'#fff0')
    c.fillStyle=v;c.fillRect(0,0,256,128)
 })})
 plane(shell,pool,0,1.221,-.524,2.21,.61)
 const tubeLight=new T.PointLight(0xe5ffbd,.82,2.88,1.8)
 tubeLight.position.set(0,1.389,-.159);parent.add(tubeLight)
 // A lay-in acoustic grid continues just past the dividers.
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)panel(-.921+.614*i,2.004,-.317+j*.508,.605,.018,.498,plastic)

 for(let [y,z] of [[1.53,-.225],[1.978,.6]]){
   panel(0,y,z,1.12,.037,.124,nickel,.01)
   for(let dz of [-.027,.027])cyl(shell,bulb,0,y-.02,z+dz,.018,1.07,16).rotation.z=pi/2
 }
 for(let i=0;i<27;i++){
   let x=-1.034+i*.077
   const h=.266+rand()*.084
   panel(x,1.582+h/2,-.347,.069,h,.27,[ink,teal,clay,sand,coal][i%5],.003)
   panel(x,1.582+h*.7,-.21,.052,.104,.004,paper)
   panel(x,1.582+h*.8,-.207,.043,.008,.003,ink)
   cyl(shell,ink,x,1.63,-.206,.012,.01,12).rotation.x=pi/2
 }
 panel(0,.714,.036,2.36,.052,1.166,table,.007)
 panel(0,.702,.618,2.343,.023,.005,coal)
 // A shipping ledger, carbon copies, and a route sheet pinned behind the terminal.
 let ledger=mat(0xffffff,0,.88,{map:paint(384,512,(c,w,h)=>{
   c.fillStyle='#f0e9cb';c.fillRect(0,0,w,h)
   c.fillStyle='#344d4c';c.font='bold 23px monospace';c.fillText('PORT  /  MOVEMENTS',30,48)
   c.fillRect(30,64,320,3);c.font='12px monospace'
   for(let i=0;i<19;i++){
     const y=89+i*20
     c.fillStyle=i%2?'#d8ddc6':'#ebe8cc';c.fillRect(30,y-13,320,19)
     c.fillStyle='#495254';c.fillText((30542+i)+'   '+['DOVER  ','BREMEN ','GENOA  ','TRIESTE','ANTWERP'][i%5]+'    '+(2300+Math.floor(410*rand()))+'   '+Math.round(rand()*41)+'.0',34,y)
   }
   c.strokeStyle='#b55836';c.lineWidth=3;c.beginPath();c.ellipse(245,250,36,14,-.1,0,tau);c.stroke()
   for(let i=0;i<28;i++){c.fillStyle='#c3b9a6';c.fillRect(8,i*18+7,7,7);c.fillRect(w-15,i*18+7,7,7)}
 })})
 // The same three employees, reduced to ID photographs on a time card.
 const staff=avian=>paint(600,392,(c,w,h)=>{
   c.fillStyle='#f3e8cb';c.fillRect(0,0,w,h)
   c.fillStyle='#172c29';c.fillRect(16,18,568,62)
   c.font='bold 41px monospace';c.fillStyle='#f6eace';c.fillText('NIGHT STAFF',36,64)
   c.font='bold 32px monospace';c.fillText('03',509,61)
   for(let j=0;j<3;j++){
    let x=30+j*185
    c.fillStyle=['#999e9a','#6f989f','#c39c69'][j];c.fillRect(x,104,165,178)
    c.fillStyle=['#414954','#2d424b','#564438'][j]
    if(avian){
    c.beginPath();c.ellipse(x+72,244,52,77,-.11,0,tau);c.fill()
    c.beginPath();c.arc(x+77,175+j*4,46,0,tau);c.fill()
    c.fillStyle='#2a2421';c.beginPath();c.moveTo(x+112,181);c.lineTo(x+150,199+j*3);c.lineTo(x+104,202+j*4);c.fill()
    c.fillStyle='#eae2c8';c.beginPath();c.ellipse(x+119,179+j*4,12,7,.44,0,tau);c.fill()
    c.fillStyle='#ebad48';c.beginPath();c.arc(x+88,164+j*4,11,0,tau);c.fill()
    c.fillStyle='#1b1915';c.beginPath();c.arc(x+88,164+j*4,6,0,tau);c.fill()
    c.fillStyle='#eae2c8';c.fillRect(x+88,161+j*4,3,3)
    }else{
      // The badge changes only after the player has seen the feeder.
      c.beginPath();c.ellipse(x+81,290,71,53,0,0,tau);c.fill()
      c.fillRect(x+61,202,42,52)
      if(j===1){c.beginPath();c.arc(x+55,159,29,0,tau);c.fill()}
      c.beginPath();c.ellipse(x+79,175,42,49,0,0,tau);c.fill()
      c.fillStyle=['#d09067','#f2c095','#995838'][j]
      c.beginPath();c.ellipse(x+87,192,33,46,-.14,0,tau);c.fill()
      c.beginPath();c.arc(x+56,194,10,0,tau);c.fill()
      c.fillStyle='#302221';c.beginPath();c.ellipse(x+76,155,42,20,-.28,0,tau);c.fill()
      c.fillRect(x+85,184,5,7);c.fillRect(x+108,184,5,7)
      if(!j){c.strokeStyle='#111';c.lineWidth=4;c.strokeRect(x+72,176,27,21);c.strokeRect(x+101,176,21,21)}
      c.fillRect(x+92,213,12,2)
      c.fillStyle='#eae2c8';c.beginPath();c.moveTo(x+57,236);c.lineTo(x+87,269);c.lineTo(x+108,236);c.fill()
      c.fillStyle='#f3e8cb';c.fillRect(x+10,282,146,70)
    }
    c.fillStyle='#173b35';c.font='bold 31px monospace';c.fillText('0'+(j+1),x+6,319)
    c.fillStyle='#93512e';c.fillRect(x+71,297,80,19)
   }
   c.fillStyle='#f3e8cb';c.fillRect(12,282,570,10)
   c.fillStyle='#4b5347'
   for(let i=0;i<180;i++){
    const x=26+i*3
    if(Math.sin(i*6.3543)*Math.cos(i*12.04)<0)c.fillRect(x,348,1+i%3,20)
   }
 })
 const portraits=[staff(false),staff(true)],roost=mat(0xffffff,0,.81,{map:portraits[1]})
 const card=plane(shell,roost,.542,1.181,-.512,.43,.281)
 card.rotation.z=-.045
 for(let x of [.37,.712])cyl(shell,clay,x,1.309-(x-.542)*.045,-.508,.009,.014,16).rotation.x=pi/2
 for(let [x,y,z,r] of [[-.48,1.21,-.526,.084],[.887,1.185,-.521,.078]]){
   plane(shell,ledger,x,y,z,.231,.307).rotation.z=r
   cyl(shell,clay,x,y+.14,z+.004,.007,.015,12).rotation.x=pi/2
 }
 for(let [x,z,r] of [[-.544,.222,-.16],[.763,.262,.22]]){
   shadow(x,z,.535,.531)
   for(let i=0;i<5;i++){
     let q=group(shell,x,.743+.004*i,z);q.rotation.y=r+.15*rand()
     box(q,i===0?ochre:paper,0,0,0,.252,.004,.325)
     if(i===4)plane(q,ledger,0,.0023,0,.25,.324,-pi/2)
   }
 }
 // Desktop chassis and monitor with recessed mask, vents, dials and disk drive.
 shadow(0,-.24,.994,.86);shadow(0,-.182,.75,.669)
 panel(0,.751,-.282,.469,.022,.457,rubber,.006)
 panel(0,.797,-.278,.51,.083,.495,plastic,.009)
 panel(0,.797,-.034,.501,.079,.016,bone,.005)
 for(let i=0;i<18;i++)panel(-.224+.009*i,.796,-.025,.004,.042,.004,coal)
 panel(.061,.798,-.025,.167,.051,.006,nickel,.002)
 panel(.061,.801,-.02,.145,.008,.005,ink)
 panel(.104,.786,-.017,.041,.007,.008,coal)
 panel(-.046,.802,-.023,.011,.006,.005,green)
 panel(.182,.794,-.026,.04,.035,.009,coal,.004)
 cyl(shell,rubber,.182,.794,-.013,.011,.029,16).rotation.x=pi/2
 cyl(shell,ink,0,.842,-.279,.154,.015)
 cyl(shell,sand,0,.853,-.279,.16,.017)
 panel(0,1.05,-.33,.467,.373,.388,plastic,.022)
 panel(0,1.05,-.196,.478,.384,.122,bone,.021)
 panel(0,1.05,-.151,.474,.382,.044,sand,.017)
 panel(0,1.06,-.14,.415,.321,.022,coal,.011)
 panel(0,1.06,-.132,.393,.3,.011,ink,.005)
 for(let s of [-1,1]){
   panel(.207*s,1.06,-.111,.029,.318,.041,bone,.008)
   panel(0,1.06+s*.156,-.111,.408,.024,.041,bone,.006)
   for(let i=0;i<14;i++)panel(s*.2336,1.133,-.462+i*.014,.002,.102,.007,coal)
 }
 panel(0,.881,-.113,.426,.03,.039,bone,.006)
 for(let x of [.124,.15,.18])cyl(shell,coal,x,.879,-.092,.008,.016,18).rotation.x=pi/2
 panel(.101,.88,-.092,.009,.004,.005,green)
 panel(-.157,.88,-.092,.073,.014,.005,coal,.003)
 for(let i=0;i<3;i++)panel(-.183+i*.007,.879,-.089,.005,.008,.003,[clay,ochre,cream][i])
 const crt=terminal(parent) // retain the live curved face for touch raycasts
 // Index tabs beside the glass, each one a different emulsion.
 for(let i=0;i<3;i++){
   let m=mat([0xc6c9c0,0x5897af,0xd79442][i],0,.68)
   panel(-.235,1.13-.038*i,-.127,.056,.027,.002,m,.0008)
 }
 const memo=mat(0xffffff,0,.71,{map:paint(220,213,(c,w,h)=>{
   c.fillStyle='#efcd65';c.fillRect(0,0,w,h)
   c.fillStyle='#6b530d20';c.fillRect(0,0,w,27)
   c.strokeStyle='#394463';c.lineWidth=5
   c.font='italic bold 30px serif';c.fillStyle='#394463';c.fillText('Still here?',16,73)
   for(let i=0;i<13;i++){
    let x=18+Math.floor(i/5)*66+(i%5)*10,y=116+8*Math.sin(2*i)
    c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y+42);c.stroke()
    if(i%5===4){c.beginPath();c.moveTo(x-49,154);c.lineTo(x+4,123);c.stroke()}
   }
 })})
 plane(shell,memo,.218,.909,-.082,.108,.104).rotation.z=-.098

 // Sculpted keycaps with legends from a single atlas.
 let rows=['ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 DEL END PG 7 8 9 +','~ 1 2 3 4 5 6 7 8 9 0 - = BKSP / * -','TAB Q W E R T Y U I O P [ ] 4 5 6 +','CTRL A S D F G H J K L ; ENTER 1 2 3 =','SHIFT Z X C V B N M , . ? SHIFT 0 . ENT','ALT SPACE ALT LEFT UP DN RT'].map(s=>s.split(' '))
 const glyph=mat(0xffffff,0,.8,{transparent:true,depthWrite:false,map:paint(1024,384,c=>{
   c.fillStyle='#313630';c.textAlign='center';c.font='bold 24px monospace'
   rows.forEach((row,j)=>row.forEach((txt,i)=>{if(txt!=='SPACE')c.fillText(txt,i*50+25,j*64+38,46)}))
 })})
 let keyboard=group(shell,-.045,.766,.359);keyboard.rotation.x=.076
 shadow(-.045,.359,.75,.36);shadow(-.045,.359,.64,.306)
 box(keyboard,sand,0,-.004,0,.493,.034,.205,.008)
 box(keyboard,bone,0,.007,0,.488,.019,.198,.006)
 box(keyboard,rubber,0,.016,0,.467,.005,.16,.003)
 rows.forEach((row,j)=>{
   let widths=row.map(txt=>txt==='SPACE'?7:txt.length>=5?2.3:txt.length>=3?1.5:1)
   const spacing=.456/widths.reduce((a,b)=>a+b)
   let x=-.228
   row.forEach((txt,i)=>{
     const w=widths[i]*spacing,z=(j-2.5)*.025+(j===0?-.004:0)
     x+=w/2
     box(keyboard,txt==='ESC'?clay:j===0||txt.length>=3&&txt!=='SPACE'?sand:rand()>.32?bone:cream,x,.025,z,w-.002,.016,.022,.0024)
     let uv=plane(keyboard,glyph,x,.0333,z,txt.length>=3?.025:.016,.018,-pi/2).geometry.attributes.uv
     for(let k=0;k<uv.count;k++)uv.setXY(k,(i+uv.getX(k))*50/1024,1-(j+1-uv.getY(k))/6)
     x+=w/2
   })
 })
 pipe(shell,rubber,.0039,[-.13,.776,.26],[-.155,.75,.188],[-.245,.745,.155],[-.298,.745,.077],[-.275,.757,-.063],[-.245,.794,-.097])
 // Ceramic mug and standing pencils.
 let mx=-.394,mz=.064
 shadow(mx,mz,.218,.187)
 let mug=mat(0x9f4932,.05,.29)
 mesh(shell,new T.LatheGeometry([[.001,0],[.04,0],[.046,.005],[.049,.11],[.048,.113],[.044,.113],[.043,.109],[.04,.026]].map(v=>new T.Vector2(...v)),44),mug,mx,.741,mz)
 cyl(shell,mat(0x321c13,0,.15),mx,.833,mz,.043,.003)
 mesh(shell,new T.TorusGeometry(.046,.0025,8,44),cream,mx,.852,mz).rotation.x=pi/2
 pipe(shell,mug,.0075,[mx-.045,.831,mz],[mx-.08,.829,mz],[mx-.085,.79,mz],[mx-.05,.77,mz])
 let px=.535,pz=-.026
 shadow(px,pz,.216,.21)
 cyl(shell,teal,px,.799,pz,.053,.117)
 cyl(shell,ink,px,.858,pz,.048,.002)
 for(let i=0;i<9;i++){
   let x=Math.sin(i*2.39)*.035,z=Math.cos(i*2.39)*.035
   let q=group(shell,px+x,.895+rand()*.048,pz+z);q.rotation.z=-7*x;q.rotation.x=7*z
   cyl(q,[ochre,clay,ink,bone][i%4],0,0,0,.005,.181,6)
   cyl(q,nickel,0,.087,0,.0052,.015,8)
   cyl(q,clay,0,.098,0,.005,.009,8)
 }
 for(let i=0;i<4;i++){
   const q=group(shell,-.76,.76+i*.047,-.203)
   q.rotation.y=.22*rand()
   box(q,[clay,teal,ochre,ink][i],0,0,0,.256,.045,.33,.004)
   box(q,paper,0,0,.006,.248,.035,.32)
   box(q,sand,0,0,.166,.14,.023,.004)
 }
 // Rubber date stamp and a half-inked blotter on the ledger.
 shadow(.641,-.264,.309,.211)
 panel(.647,.75,-.285,.188,.019,.115,ink,.006)
 panel(.647,.761,-.285,.177,.003,.104,clay)
 panel(.646,.785,-.28,.139,.046,.067,ochre,.005)
 cyl(shell,coal,.646,.838,-.28,.022,.071)
 mesh(shell,new T.SphereGeometry(.045,18,12),coal,.646,.876,-.28).scale.y=.66
 // Pencil and folded binder clip sit against the upper page.
 const lead=group(shell,-.502,.77,.221);lead.rotation.y=-.50
 cyl(lead,ochre,0,0,0,.0052,.165,6).rotation.x=pi/2
 cyl(lead,nickel,0,0,.081,.0056,.013,8).rotation.x=pi/2
 cyl(lead,clay,0,0,.09,.0054,.006,8).rotation.x=pi/2
 mesh(lead,new T.ConeGeometry(.0052,.023,7),sand,0,0,-.094).rotation.x=-pi/2
 mesh(lead,new T.ConeGeometry(.0017,.0075,6),ink,0,0,-.102).rotation.x=-pi/2
 panel(-.557,.767,.067,.045,.015,.022,ink,.002)
 pipe(shell,nickel,.0012,[-.576,.772,.067],[-.567,.777,.107],[-.551,.777,.107],[-.54,.772,.067])
 // Desk mat, coffee ring and scattered wear.
 panel(.344,.743,.394,.263,.006,.267,padFabric,.0029)
 for(let i=0;i<3;i++)mesh(shell,new T.TorusGeometry(.047+.001*i,.00044,4,48,4.82),mat(0x886440,0,.91),.519,.74035,.463).rotation.x=-pi/2
 for(let i=0;i<80;i++)panel(.002+rand()*1.2-.6,.74012,rand()*.55,rand()*.012,.00016,.00043,i%3?nickel:sand).rotation.y=rand()*pi
 shadow(.34,.4,.188,.254,.7464);shadow(.34,.4,.158,.213,.7466)
 // The mouse uses separate molded shells and a moving switch.
 const amber=mat(0xf78e27,0,.47,{emissive:0xff6508,emissiveIntensity:.32,
   map:plastic.map,bumpMap:plastic.map,bumpScale:.000073})
 const bezel=mat(0xf6efd7,0,.64,{map:plastic.map,bumpMap:plastic.map,bumpScale:.00009})
 box(mouse,rubber,0,.009,0,.104,.018,.159,.008)
 box(mouse,sand,0,.019,0,.108,.018,.164,.008)
 box(mouse,ink,0,.029,0,.107,.012,.161,.005)
 box(mouse,plastic,0,.042,.031,.109,.037,.104,.015)
 box(mouse,bezel,0,.0413,-.048,.108,.0216,.061,.006)
 // A second instance of Readout's instruction, inked into the switch bezel.
 const stencil=(text,bg,fg)=>paint(448,136,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   c.fillStyle=fg;c.font='bold 103px monospace';c.textAlign='center'
   if(text.length>6){c.font='bold 58px monospace';c.fillText(text,224,88,417);return}
   c.fillText(text,224,105)
   for(let x of [39,409]){c.beginPath();c.arc(x,69,9,0,6.29);c.fill()}
   for(let i=0;i<280;i++)c.clearRect(rand()*w,rand()*h,1+rand()*5,1+rand())
 })
 const stops=[stencil('01','#303330','#fffce0'),stencil('HOLD TO STOP','#202c2c','#ffdb86'),stencil('HELD','#144d47','#daffed'),stencil('PAID','#602f26','#ffd4a9'),stencil('WIDE','#144d47','#daffed')]
 const mark=mat(0xffffff,0,.85,{map:stops[0],alphaTest:.25})
 plane(mouse,mark,-.05406,.0416,-.048,.0375,.011).rotation.y=-pi/2
 for(const z of [-.0707,-.0253]){
   const rivet=cyl(mouse,nickel,-.054,.0417,z,.00173,.0011,18)
   rivet.rotation.z=pi/2
   box(mouse,coal,-.0546,.0417,z,.00019,.00039,.00294).rotation.x=z*26
 }
 box(mouse,rubber,0,.0503,-.045,.1,.0042,.064,.002)
 let button=group(mouse,-.025,.052,-.045);button.rotation.x=-.066
 box(button,amber,0,0,0,.047,.012,.061,.0045)
 box(mouse,bezel,.025,.052,-.045,.047,.011,.061,.004).rotation.x=-.066
 for(let i=0;i<3;i++){
   box(button,ochre,0,.0062,-.006+i*.0037,.021,.0005,.00096)
   box(mouse,sand,.025,.058,-.048+i*.0037,.021,.0005,.001)
 }
 box(mouse,coal,0,.0607,.053,.029,.001,.006)
 box(mouse,led,0,.0613,.053,.021,.0005,.0024)
 for(let s of [-1,1])for(let i=0;i<12;i++)box(mouse,sand,.054*s,.038,.004+i*.0044,.0017,.012,.002)
 const glow=unlit(0xff9f35,{map:shade.map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.21})
 // Graduated alpha doubles as switch glow.
 glow.map=paint(64,64,c=>{
   let g=c.createRadialGradient(32,32,0,32,32,32)
   g.addColorStop(0,'white');g.addColorStop(1,'#fff0')
   c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 plane(button,glow,0,.00606,0,.046,.059,-pi/2)
 const cable=new T.CatmullRomCurve3([
    V(.34,.771,.323),V(.34,.769,.288),V(.356,.751,.231),V(.419,.745,.169),
    V(.435,.745,.117),V(.386,.745,.081),V(.279,.75,.096),V(.204,.77,.08),
    V(.182,.794,.02),V(.182,.794,-.026)
 ])
 mesh(shell,new T.TubeGeometry(cable,108,.0044,10),rubber)
 for(let i=0;i<6;i++)cyl(shell,coal,.34,.771-i*.0002,.319-i*.003,.008-.00037*i,.00245,16).rotation.x=pi/2
 const cableShade=new T.CatmullRomCurve3(cable.points.map(v=>V(v.x,v.z>.26?.745:.739,v.z)))
 mesh(shell,new T.TubeGeometry(cableShade,90,.005,6),unlit(0x1c150e,{transparent:true,opacity:.34,depthWrite:false}))
 batch(shell)
 let light=new T.PointLight(0x8affb3,.069,1.2,2)
 light.position.set(0,1.025,.085);parent.add(light)
 const notice=new T.Color(0x3c988f),spent=new T.Color(0xa34f2d)
 let shift=0
 return {badge(bird){roost.map=portraits[+bird]},face:crt.face,glass:crt.screen,mouse,pad:V(.315,.804,.355),cable,awaken(texture,cycle=1,keepSwitch=false){
   shift=texture?Math.max(1,Math.floor(cycle)):0
   crt.awaken(texture,shift)
   light.color.setHex(shift?[0xbad9f2,0x94dfee,0xffc176][(shift-1)%3]:0x8affb3)
   if(!keepSwitch)amber.color.setHex(shift?0xffaa2c:0xf78e27)
 },press(t,age,waiting=false,pose=null){
   const lift=waiting?.5-.5*Math.cos(t*2.1):0
   const hit=pose?pose.touch:age>=0?Math.exp(-6*age)*Math.min(1,age*36):0
   button.position.y=.052-.0027*hit
   amber.emissiveIntensity=.19+.13*Math.sin(3.8*t)+hit*.91+.43*lift
   glow.opacity=.13+.07*Math.sin(3.8*t)+hit*.28+.15*lift
   light.intensity=.067+.002*Math.cos(t*28)+hit*.18
   tubeLight.intensity=.78+.012*Math.sin(t*27)+.014*Math.sin(t*18.2)-hit*.29
   mark.map=stops[pose?.offer?(pose.state||1):0]
   if(pose){
     amber.color.setHex(0xffab32).lerp(notice,pose.off)
     amber.emissiveIntensity*=1-.92*pose.off
     glow.opacity*=1-pose.off
     if(pose.state===3){
       amber.color.lerp(spent,pose.dark)
       amber.emissiveIntensity*=1-.985*pose.dark
       glow.opacity*=1-pose.dark
     }
   }
   crt.refresh(t,age)
 }}
}
