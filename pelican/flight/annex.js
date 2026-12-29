import * as T from 'three'
import {group,box,mesh,paint,batch,mat,V,pipe} from './model.js'

const basic=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
const lit=(color,amount=.25)=>mat(color,.04,.78,{emissive:color,emissiveIntensity:amount})
const label=(map)=>basic(0xffffff,{map})
const pi=Math.PI

// The clerk's floor. Positive z points down the central aisle.
export function annex(parent){
 const room=group(parent),fixed=group(room),blocks=[],beats=[],screens=[]
 const shell=lit(0xded6b8),low=lit(0x547477),trim=lit(0x273338),ivory=lit(0xd4c9ae),cream=lit(0xf0e4ca),metal=lit(0x94a59c),
 wood=lit(0x986144),oak=lit(0xc69b70),lamp=basic(0xfff6d9),cool=basic(0xb8d5d4),ink=lit(0x101a1d),
 gold=basic(0xe7b76b),glint=basic(0xfff4bb),amber=lit(0xb5562d),green=lit(0x426641)
 const channels=[gold,basic(0x79ddd8),basic(0xff946c)]
 const B=(m,...a)=>box(fixed,m,...a)
 function solid(m,x,y,z,w,h,d){
   blocks.push([x-w/2,x+w/2,z-d/2,z+d/2])
   return B(m,x,y,z,w,h,d)
 }
 function sign(m,x,y,z,w,h,ry=pi){
   let o=mesh(fixed,new T.PlaneGeometry(w,h),m,x,y,z)
   o.rotation.y=ry;return o
 }
 const shade=basic(0x120f0a,{transparent:true,depthWrite:false,map:paint(128,128,c=>{
   let g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#000e');g.addColorStop(.57,'#0007');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
 const contact=(x,z,w,d,y=.002)=>sign(shade,x,y,z,w,d,0).rotation.x=-pi/2
 let seed=975
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const directions=label(paint(1024,160,c=>{
   c.fillStyle='#102323';c.fillRect(0,0,1024,160);c.font='bold 75px sans-serif'
   c.fillStyle='#7bdfd5';c.fillText('← 02 Hana',36,107)
   c.fillStyle='#ffa67d';c.textAlign='right';c.fillText('Jules 03 →',988,107)
 }))
 for(let x of [-.75,.75])B(trim,x,2.85,4.83,.014,.55,.014)
 B(ink,0,2.47,4.83,1.96,.327,.071)
 sign(directions,0,2.47,4.788,1.92,.30)
 // Carpet. Bake light pools, wall occlusion and horizontal shafts through the blinds.
 const carpet=paint(1536,1216,(c,w,h)=>{
   c.fillStyle='#374442';c.fillRect(0,0,w,h)
   for(let x=192;x<w;x+=384)for(let y=144;y<h;y+=303){
     const g=c.createRadialGradient(x,y,0,x,y,279)
     g.addColorStop(0,'#a099797a');g.addColorStop(1,'#a0997900')
     c.fillStyle=g;c.fillRect(x-280,y-280,560,560)
   }
   for(let i=0;i<58000;i++){
     c.fillStyle=rand()<.5?'#0003':'#fff2'
     c.fillRect(rand()*w,rand()*h,1,3)
   }
   for(let i=0;i<2;i++){
     c.save()
     if(i){c.translate(w,h);c.rotate(pi)}
     let g=c.createLinearGradient(0,0,380,0)
     g.addColorStop(0,'#ffd89153');g.addColorStop(1,'#fed38200')
     c.fillStyle=g
     for(let j=0;j<21;j++)c.fillRect(22+j*17,262+j*7,9,676)
     for(let j=0;j<35;j++){c.strokeStyle='#16181408';c.strokeRect(j,j,w-2*j,h-2*j)}
     c.restore()
   }
 })
 sign(label(carpet),0,0,3.75,12,9.5,0).rotation.x=-pi/2
 B(shell,0,3.15,3.75,12,.1,9.5)
 for(let i=-9;i<10;i++)B(metal,i*.6,3.095,3.75,.018,.015,9.5)
 for(let i=0;i<8;i++)B(metal,0,3.094,-.98+1.2*i,12,.016,.019)
 for(let x of [-3.3,.3,3.3])for(let z of [.82,3.22,5.62,8.02]){
   B(trim,x,3.077,z,.59,.044,1.16)
   B(lamp,x,3.051,z,.53,.011,1.103)
   for(let a of [-1,1])B(ivory,x+.14*a,3.04,z,.011,.013,1.1)
 }
 for(let s of [-1,1]){
   solid(shell,6.05*s,1.55,3.75,.1,3.1,9.5)
   solid(shell,0,1.55,3.75+4.8*s,12,3.1,.1)
   for(let [m,y,h] of [[low,.51,1.02],[trim,.07,.14],[wood,1.01,.076],[gold,1.086,.015],[trim,3.05,.1]]){
     B(m,5.976*s,y,3.75,m===low?.055:.076,h,9.5)
     B(m,0,y,3.75+4.725*s,12,h,m===low?.056:.078)
   }
   for(let z of [1.48,3.75,6.02]){
     B(trim,5.954*s,1.95,z,.091,1.59,2.21)
     B(cool,5.896*s,1.95,z,.03,1.51,2.14)
     B(wood,5.9*s,1.16,z,.2,.04,2.26)
     for(let i=0;i<14;i++)B(ivory,5.849*s,1.274+.104*i,z,.089,.022,2.14).rotation.z=-s*.59
     for(let d of [-1,1])B(metal,5.81*s,1.95,z+d*.83,.011,1.53,.024)
   }
   // Tall files with index slots flank the original station
   for(let i=0;i<4;i++){
     let x=s*(2+i*.62)
     solid(low,x,.85,-.585,.61,1.7,.716)
     for(let j=0;j<5;j++){
       let y=.237+j*.323
       B(metal,x,y,-.211,.582,.308,.046)
       B(trim,x,y+.01,-.172,.23,.07,.042)
       B(ivory,x,y+.016,-.148,.2,.038,.009)
       B(trim,x,y-.047,-.146,.165,.024,.058)
     }
     contact(x,-.15,1.22,.67)
   }
   for(let i=0;i<3;i++){
     let x=s*(4+i*.66)
     solid(low,x,.55,8.05,.65,1.1,.74)
     B(oak,x,1.12,8.05,.66,.052,.79)
     for(let j=0;j<2;j++){
       B(metal,x+.16*(j?1:-1),.562,7.678,.31,1,.03)
       B(trim,x+.05*(j?1:-1),.81,7.64,.025,.11,.05)
     }
     for(let j=0;j<5;j++){
       let h=.275+.069*rand(),u=x-.22+j*.088
       B([wood,ivory,trim,low][Math.floor(rand()*4)],u,1.145+h/2,7.99,.081,h,.288)
       B(cream,u,1.31,7.84,.05,.083,.012)
     }
   }
 }
 // The three tracks merge into one bus under the wall recorder.
 function trace(points,m,period,r=.011){
   const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
   mesh(fixed,new T.TubeGeometry(path,points.length*8,r,6),m)
   beats.push({path,period,o:mesh(room,new T.SphereGeometry(r*2.45,12,8),glint)})
 }
 trace([[0,.012,1.44],[0,.012,3.1],[0,.012,4.5],[0,.012,7.52],[0,.012,7.96],[0,.012,8.15],[0,.06,8.24],[0,.32,8.29]],gold,3.6)
 for(let s of [-1,1]){
   const x=3.25*s,id=s===1?1:2,color=channels[id],name=id===1?'HANA':'JULES'
   trace([[0,.013,2.62],[s*.07,.013,2.81],[s*.42,.013,3.13],[x-.36*s,.013,3.13],[x,.013,3.42],[x,.013,4.85]],color,2.2+id*.57)
   contact(x,6.17,4.05,2.62);contact(x,5.35,1.64,1.55)
   // Desktop, modesty panel, pedestals and finger pulls
   solid(oak,x,.714,6.25,2.38,.052,1.1)
   B(trim,x,.682,6.25,2.35,.022,1.08)
   B(low,x,.447,6.73,2.28,.484,.044)
   for(let d of [-1,1]){
     const xx=x+d*.87
     contact(xx,6.27,1,1.73)
     B(trim,xx,.343,6.28,.456,.66,.94)
     for(let k=0;k<3;k++){
       const y=.156+k*.203
       B(low,xx,y,5.802,.444,.196,.036)
       B(metal,xx,y+.04,5.779,.18,.025,.036)
     }
     B(trim,x+.68*d,2.847,6.28,.014,.444,.014)
   }
   B(ink,x,2.42,6.28,1.73,.42,.102,.019)
   const plate=label(paint(768,180,c=>{
     c.fillStyle='#142325';c.fillRect(0,0,768,180);c.fillStyle=s===1?'#7bdfd5':'#ffa67d';c.fillRect(5,5,180,170)
     c.font='bold 112px monospace';c.fillStyle='#142325';c.fillText('0'+(id+1),28,127)
     c.fillStyle='#fff0ce';c.font='bold 98px sans-serif';c.fillText(name,239,127)
   }))
   sign(plate,x,2.42,6.224,1.683,.39)
   sign(plate,x,2.42,6.336,1.683,.39,0)
   contact(x,6.42,1,.93,.7407)
   B(ink,x,.757,6.433,.476,.034,.44)
   B(ivory,x,.81,6.433,.526,.088,.475,.006)
   for(let i=0;i<12;i++)B(trim,x+.237-.01*i,.813,6.194,.005,.044,.007)
   B(trim,x-.082,.805,6.191,.153,.016,.01)
   B(color,x-.208,.809,6.193,.021,.01,.012)
   B(trim,x,.869,6.43,.324,.031,.261)
   B(ivory,x,1.09,6.46,.447,.386,.413,.021)
   B(cream,x,1.092,6.267,.517,.422,.139,.022)
   B(trim,x,1.103,6.198,.458,.34,.025,.011)
   B(ink,x,1.103,6.182,.437,.32,.016,.007)
   for(let i=0;i<4;i++)B(trim,x-.191+i*.035,.909,6.194,.02,.012,.016)
   const map=paint(288,210,()=>{})
   let glass=new T.PlaneGeometry(.421,.306,24,18),a=glass.attributes.position
   for(let i=0;i<a.count;i++)a.setZ(i,.013*(2-(a.getX(i)/.21)**2-(a.getY(i)/.153)**2))
   mesh(fixed,glass,label(map),x,1.103,6.173).rotation.y=pi
   screens.push({id,map,prev:-1})
   B(ivory,x,.755,5.98,.46,.03,.17,.008)
   for(let r=0;r<5;r++)for(let k=0;k<16;k++){
     if(r===0&&k>=5&&k<=11)continue
     let u=r===0&&k===4
     B(k>12||!r?metal:cream,x+(k-7.5+(u?3.5:0))*.027,.779,5.925+r*.028,u?.21:.024,.017,.024)
   }
   B(low,x-.32,.743,5.954,.158,.005,.211)
   B(cream,x-.32,.769,5.93,.063,.046,.106,.021)
   B(trim,x-.32,.792,5.95,.002,.002,.044)
   pipe(fixed,trim,.003,[x-.32,.766,5.976],[x-.35,.745,6.17],[x-.34,.748,6.332],[x-.201,.765,6.471])
   // Different routines. One keeps a succulent, the other saves every notice.
   for(let i=0;i<(id===1?4:21);i++){
     B(i%5?cream:oak,x-.81,.744+i*.007,6.21,.294,.007,.377).rotation.y=(rand()-.5)*.28
   }
   const X=x+.76
   mesh(fixed,new T.CylinderGeometry(.066,.06,.136,24),id===1?amber:low,X,.808,6.15)
   mesh(fixed,new T.CylinderGeometry(.057,.056,.005,24),ink,X,.876,6.15)
   if(id===1){
     for(let j=0;j<15;j++){
       const blade=mesh(fixed,new T.SphereGeometry(1,10,7),green,X,.876,6.15)
       blade.scale.set(.029,.148,.014)
       blade.rotation.order='YXZ';blade.rotation.y=j*2.4;blade.rotation.x=j*.086
       blade.translateY(.11)
     }
   }else{
     mesh(fixed,new T.TorusGeometry(.042,.01,8,20),low,X+.067,.814,6.15)
     for(let j=0;j<4;j++)B(j===2?amber:gold,X+.07*j,.747,5.886,.01,.01,.185).rotation.y=.4+j*.15
   }
 }
 // The return path is physically continuous with the cable in the carpet.
 B(trim,0,1.56,8.396,4.78,2.51,.084,.029)
 B(metal,0,1.56,8.343,4.676,2.404,.031)
 blocks.push([-2.39,2.39,8.17,8.5])
 const board=label(paint(1536,768,(c,w,h)=>{
   c.fillStyle='#102429';c.fillRect(0,0,w,h)
   c.fillStyle='#bfd8c224'
   for(let x=0;x<w;x+=24)for(let y=0;y<h;y+=24)c.fillRect(x,y,2,2)
   const g=c.createRadialGradient(768,447,22,768,447,235)
   g.addColorStop(0,'#000');g.addColorStop(.65,'#355652');g.addColorStop(1,'#17272700')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.strokeStyle='#afc99f';c.lineWidth=2;c.strokeRect(12,12,w-24,h-24)
   c.fillStyle='#a5c7bb';c.font='bold 29px monospace'
   c.fillText('RESPONSE  /  01 — 03',54,68)
   c.textAlign='right';c.fillText('CLOSED LOOP',w-54,68)
   c.textAlign='center'
   for(let i=0;i<4;i++){
     let x=192+384*i
     c.fillStyle='#fff1c9';c.font='bold 48px sans-serif'
     c.fillText(['SENSE','SELECT','ACT','OUTCOME'][i],x,156)
     c.save();c.translate(x,239)
     c.strokeStyle='#b4ddcd';c.lineWidth=6;c.lineJoin='round';c.beginPath()
     if(!i){
       c.moveTo(-67,0);c.quadraticCurveTo(0,-79,67,0);c.quadraticCurveTo(0,79,-67,0)
       c.moveTo(20,0);c.arc(0,0,20,0,2*pi)
     }else if(i===1){
       c.moveTo(-51,0);c.lineTo(0,-43);c.lineTo(51,0);c.lineTo(0,43);c.closePath()
     }else if(i===2){
       c.moveTo(-29,-45);c.lineTo(-29,34);c.lineTo(-11,20);c.lineTo(3,49)
       c.lineTo(22,40);c.lineTo(7,11);c.lineTo(36,9);c.closePath()
     }else{
       for(let j=0;j<3;j++){c.moveTo(-48+j*41,44);c.lineTo(-48+j*41,29-j*28);c.lineTo(-20+j*41,29-j*28);c.lineTo(-20+j*41,44)}
     }
     c.stroke()
     c.fillStyle='#ffe39b'
     if(i<3){c.beginPath();c.moveTo(219,0);c.lineTo(171,-23);c.lineTo(171,23);c.closePath();c.fill()}
     c.restore()
   }
   c.fillStyle='#fbe0a9';c.font='bold 37px monospace';c.fillText('FEEDBACK',768,713)
   for(let x of [376,1160]){
     c.beginPath();c.moveTo(x-22,622);c.lineTo(x+22,602);c.lineTo(x+22,642);c.closePath();c.fill()
   }
 }))
 sign(board,0,1.56,8.323,4.61,2.31)

 for(let x of [1.73,.576,-.576,-1.73]){
   const y=1.995

   if(x> -1.7)B(gold,x-.576,y,8.309,.654,.014,.012)
   mesh(fixed,new T.TorusGeometry(.234,.009,6,64),channels[x>1?1:x< -1?2:0],x,y,8.282)
 }
 const ret=[[-1.73,1.76,8.291],[-1.73,1.31,8.291],[-1.69,.953,8.291],[-1.5,.846,8.291],[-.8,.846,8.291],[0,.846,8.291],[.8,.846,8.291],[1.5,.846,8.291],[1.69,.953,8.291],[1.73,1.31,8.291],[1.73,1.76,8.291]]
 trace(ret,gold,3.9,.012)
 B(gold,0,.406,8.29,.02,.187,.022)
 B(gold,0,.771,8.29,.02,.163,.022)
 for(let r of [.482,.417,.365,.294,.205,.121]){
   mesh(fixed,new T.TorusGeometry(r,r>.46?.035:.011,8,72),r===.417?gold:trim,0,1.37,8.253+( .482-r)*.124)
 }
 const loopLight=basic(0xffc873)
 const loop=group(room,0,1.37,8.22)
 for(let i=0;i<3;i++){
   let p=mesh(loop,new T.TorusGeometry(.369,.022,8,38,1.82),channels[i])
   p.rotation.z=i*2*pi/3
 }
 const cue=mesh(room,new T.SphereGeometry(.04,16,12),loopLight)
 const idle=label(paint(512,512,c=>{
   c.fillStyle='#102429';c.fillRect(0,0,512,512)
   c.fillStyle='#ffb694';c.textAlign='center';c.font='bold 94px monospace';c.fillText('WAIT',256,289)
 }))
 const wait=mesh(room,new T.CircleGeometry(.206,48),idle,-.576,1.995,8.259)
 wait.rotation.y=pi
 batch(fixed)
 room.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 function update(t,refused,met=[],jobs=[],learners=[],shift=false){
   const still=shift&&met.every(Boolean)
   cue.visible=!still
   for(let b of beats)b.o.visible=!still
   for(let b of beats)b.o.position.copy(b.path.getPointAt((t/b.period)%1))
   wait.visible=!!refused
   const phase=(t/(refused?6:3.9))%1
   cue.position.set(1.73-3.46*phase,1.995,8.213)
   cue.scale.setScalar(.94+.23*Math.sin(6*pi*phase))
   if(!still)loop.rotation.z=(refused?-.54:.39)*t
   loopLight.color.set(refused?0xff9571:0xffdb87)
   for(let screen of screens){
     const {id,map}=screen,n=Math.floor(t*5)
     if(screen.prev===n)continue
     screen.prev=n
     const c=map.image.getContext('2d'),color=id===1?'#89f0db':'#ffb379'
     c.fillStyle=id===1?'#092525':'#241a12';c.fillRect(0,0,288,210)
     c.fillStyle=color;c.font='bold 20px monospace'
     c.fillText('CH 0'+(id+1),13,28);c.fillText(met[id]?(shift?'PAUSED':'LINKED'):'ONLINE',193,28)
     c.fillStyle=color+'44'
     for(let i=0;i<11;i++)c.fillRect(14+26*i,47,1,126)
     for(let i=0;i<6;i++)c.fillRect(14,47+25*i,260,1)
     c.strokeStyle=color;c.lineWidth=3;c.beginPath()
     for(let i=0;i<42;i++){
       let h=learners[id]?.history??[],v=h[h.length-42+i]
       c.lineTo(14+6*i,138);c.lineTo(16+6*i,138-(v?v.r*54+12:0));c.lineTo(19+6*i,138)
     }
     c.stroke()
     c.fillStyle=color;c.font='15px monospace'
     c.fillText('QUEUE '+(jobs[id]??0)+'   /   PAY '+(learners[id]?.count??0),14,195)
     c.fillRect(253,184,!(shift&&met[id])&&n%5<3?11:0,10)
     c.fillStyle='#0003';for(let j=0;j<210;j+=3)c.fillRect(0,j,288,1)
     map.needsUpdate=true
   }
 }
 update(0,false)
 return {update,blocks}
}
