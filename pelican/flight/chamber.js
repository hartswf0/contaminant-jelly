import * as T from 'three'
import {projector} from './stimuli.js'
import {group,mesh,mat,paint,box,batch,pi,tau} from './model.js'

// A pressure key and a sliding feed drawer. +Z faces the bird.
// The key can sink into the rebate, then slide behind the fascia.
export function chamber(parent){
 let seed=4943
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),signed=()=>R()-.5
 const hardware=group(parent),key=group(parent),bin=group(parent,0,-1,.335)
 const enamel=mat(0x36635b,.16,.5),ebony=mat(0x211c16,.11,.64),iron=mat(0x514635,.29,.54),edge=mat(0xe6b369,.36,.28),bronze=mat(0x9e6231,.31,.43)
 const stroke=(c,x,y,u,v,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 const smudge=(c,x,y,r,col,a=1)=>{
   c.save();c.translate(x,y);c.scale(1,a)
   let g=c.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,col);g.addColorStop(1,'rgba(20,11,4,0)')
   c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 const stipple=(c,w,h,n)=>{
   for(let k=0;k<n;k++){
     c.fillStyle=R()<.6?'#120d0861':'#fff4ca4d'
     c.fillRect(R()*w,R()*h,1+R(),.6+R())
   }
 }
 const panel=paint(2048,1536,(c,w,h)=>{
   c.fillStyle='#315651';c.fillRect(0,0,w,h)
   for(let i=0;i<850;i++)smudge(c,w*R(),h*R(),18+R()*120,R()<.53?'#10221e29':'#f9ecad17')
   for(let i=0;i<2100;i++){
     let x=w*R(),y=h*R()
     stroke(c,x,y,x+signed()*6,y+130*R(),R()<.52?'#230d0619':'#b2d2bf11',.7+R())
   }
   for(let i=0;i<410;i++){
     let x=1024+signed()*1050,y=768+signed()*880,f=R()*tau
     for(let j=0;j<7;j++)stroke(c,x+j,y,x+j+Math.sin(f)*R()*18,y+Math.cos(f)*R()*25,'#ffce8f23',.61)
   }
   for(let x of [1024-216,1024+216,1024-468,1024+468]){
     stroke(c,x,0,x,h,'#07191355',14);stroke(c,x,0,x,h,'#0c1512',3);stroke(c,x+3,0,x+3,h,'#cbcd9e',1.4)
     for(let i=0;i<350;i++){let y=R()*h;stroke(c,x+signed()*8,y,x+signed()*6,y+R()*15,R()>.5?'#44231491':'#c4916177',R()*4)}
   }
   smudge(c,1033,798,244,'#0e1009f1')
   smudge(c,1034,1078,307,'#080e0bfa',.63)
   for(let s of [-1,1]){
     smudge(c,1024+s*576,768,240,'#0a0c09db',4)
     for(let i=-3;i<=3;i++){
       let x=1024+s*197,y=768+i*134
       smudge(c,x+3,y+11,18,'#120600bd',1.7)
       stroke(c,x,y,x+2,y+R()*77,'#9a572e44',6)
     }
   }
   stipple(c,w,h,60000)
 })
 const opening=new T.Shape()
 opening.moveTo(-4,-3);opening.lineTo(4,-3);opening.lineTo(4,3);opening.lineTo(-4,3);opening.closePath()
 let bore=new T.Path();bore.absarc(0,0,.456,0,tau,true);opening.holes.push(bore)
 let wall=new T.ShapeGeometry(opening,64),{position,uv}=wall.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/8,.5+position.getY(i)/6)
 mesh(hardware,wall,mat(0xffffff,.05,.58,{map:panel,bumpMap:panel,bumpScale:.005,side:T.DoubleSide}),0,0,-.063)
 const cotton=paint(256,256,(c,w,h)=>{
   c.fillStyle='#756749';c.fillRect(0,0,w,h)
   for(let i=0;i<256;i+=4){
     stroke(c,0,i,256,i,'#bcad884a',2)
     stroke(c,i,0,i,256,'#342b1d78',2)
   }
   stipple(c,w,h,3400)
 })
 cotton.wrapS=cotton.wrapT=T.RepeatWrapping;cotton.repeat.set(4,4)
 const cloth=mat(0xd1be99,.01,.9,{map:cotton})
 const oak=paint(512,128,(c,w,h)=>{
   c.fillStyle='#895634';c.fillRect(0,0,w,h)
   for(let i=0;i<320;i++){
     let y=R()*h,a=R()*tau;c.beginPath()
     for(let x=0;x<=512;x+=6)c.lineTo(x,y+Math.sin(a+x*.023)*2.6+Math.sin(.092*x+y)*.4+signed())
     c.lineWidth=.32+R()*1.3;c.strokeStyle=R()<.56?'#20170947':'#f7b9763b';c.stroke()
   }
   stipple(c,w,h,2400)
 })
 const pine=mat(0xcdbca4,.01,.72,{map:oak})
 box(hardware,cloth,0,2.23,1.97,4.55,.06,4.06)
 for(let k=0;k<10;k++)box(hardware,pine,0,-1.68,.14+.406*k,4.54,.067,.406,.008)
 for(let s of [-1,1]){
   box(hardware,cloth,2.28*s,.28,1.97,.06,3.9,4.06)
   for(let k=0;k<=5;k++)box(hardware,pine,2.225*s,.25,.01+.785*k,3.9,.085,.085,.009).rotation.z=pi/2
   for(let y of [-1.58,2.14])box(hardware,pine,0,y,.005,4.46,.13,.13,.014)
 }
 const bolt=(x,y,z,r=.03)=>{
   for(let [m,f,d] of [[ebony,1.23,0],[bronze,1,.008],[edge,.8,.015]])mesh(hardware,new T.CylinderGeometry(f*r,f*r,.012,14),m,x,y,z+d).rotation.x=pi/2
   box(hardware,ebony,x,y,z+.021,1.34*r,.24*r,.003).rotation.z=pi*R()
 }
 for(let s of [-1,1]){
   for(let k=-3;k<=3;k++)bolt(s*.77,k*.524,-.059,.029)
   for(let k=0;k<9;k++){
     let y=.63-k*.146
     box(hardware,ebony,s*1.29,y,-.054,.61,.091,.028,.014)
     box(hardware,enamel,s*1.29,y+.031,-.035,.61,.043,.07,.014).rotation.x=-.34
   }
   box(hardware,iron,s*1.83,.27,-.036,.039,3.65,.068)
 }
 const spun=paint(1024,96,(c,w,h)=>{
   c.fillStyle='#ae7436';c.fillRect(0,0,w,h)
   for(let i=0;i<620;i++)smudge(c,R()*w,h*R(),R()*21,R()<.66?'#351e122d':'#ffe2a05f',.61)
   for(let i=0;i<150;i++){
     let y=R()*h,x=R()*w;stroke(c,x,y,x+R()*540,y,R()<.57?'#1d161236':'#ffe1aa5c',R())
   }
   stipple(c,w,h,2900)
 })
 const brass=mat(0xfff3c7,.27,.35,{map:spun,bumpMap:spun,bumpScale:.0006,side:T.DoubleSide})
 function collar(m,...pairs){
   let g=new T.LatheGeometry(pairs.map(([r,z])=>new T.Vector2(r,z)),96)
   mesh(hardware,g,m).rotation.x=pi/2
 }
 collar(ebony,[.448,-.14],[.448,.012],[.62,.012],[.62,-.07])
 collar(brass,[.447,.012],[.46,.051],[.472,.058],[.486,.057],[.501,.045],[.509,.029],[.571,.029],[.587,.018],[.59,-.062])
 for(let [r,t,z,m] of [[.451,.006,.03,edge],[.485,.005,.057,edge],[.504,.004,.038,iron],[.58,.005,.027,edge],[.608,.01,-.001,bronze]]){
   mesh(hardware,new T.TorusGeometry(r,t,7,96),m,0,0,z)
 }
 for(let j=0;j<8;j++)bolt(.543*Math.cos((j+.5)*pi/4),.543*Math.sin((j+.5)*pi/4),.031,.022)
 const ivory=paint(768,768,(c,w,h)=>{
   const g=c.createRadialGradient(350,300,60,384,384,384)
   ;['#fff2c7','#ffebc1','#e5cf9e','#a68d68','#584831'].forEach((m,i)=>g.addColorStop([0,.55,.84,.96,1][i],m))
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<590;i++)smudge(c,w*R(),h*R(),30+R()*48,R()<.55?'#6946220e':'#ffffdd17',.66)
   for(let i=0;i<680;i++){
     const a=R()*tau,r=375*Math.sqrt(R()),x=384+r*Math.cos(a),y=384+r*Math.sin(a)
     stroke(c,x,y,x+R()*6,y+R()*16,'#77512536',.7)
   }
   stipple(c,w,h,14500)
 })
 const slide=projector(ivory)
 const milk=mat(0xf4ebdb,.01,.34,{map:ivory,bumpMap:ivory,bumpScale:.001,emissiveMap:ivory,emissive:0xffc575})
 mesh(key,new T.CircleGeometry(.455,112),milk)
 const spots=paint(768,768,()=>{})
 const stain=mesh(key,new T.CircleGeometry(.44,96),new T.MeshBasicMaterial({map:spots,transparent:true,depthWrite:false}),0,0,.001)
 let record=''
 function wear(events){
   const signature=events.join(',')
   if(signature===record)return
   record=signature
   const c=spots.image.getContext('2d')
   c.clearRect(0,0,768,768)
   events.forEach((v,i)=>{
     let r=12+Math.sqrt(i)*39,x=384+Math.cos(i*2.4)*r,y=375+Math.sin(i*2.4)*r*.74
     let good=v>0
     smudge(c,x,y,good?38:48,good?'#f7ad38c1':'#8d31218f',.87)
     c.save();c.translate(x,y);c.rotate(i*.88)
     for(let k=0;k<6;k++){
       let u=(k*2-6)*.83,l=7+Math.cos(k+i)*5
       stroke(c,u,4,u+l*.41,-l,good?'#64390a7d':'#572513cf',2.4)
       stroke(c,u+1,6,u+l*.41+1,-l+1,'#fff9beaa',1)
     }
     c.restore()
   })
   spots.needsUpdate=true
 }
 // The withdrawn cover and moving kernels share the incline of the feed drawer.
 bin.rotation.x=.3
 let tray=group(bin),lid=group(bin)
 box(hardware,ebony,0,-1.06,-.031,1.47,.59,.105,.038)
 box(hardware,iron,0,-1.07,.005,1.38,.52,.082,.035)
 box(tray,ebony,0,-.2,0,1.21,.067,.697,.022)
 for(let s of [-1,1]){
   box(tray,brass,.587*s,-.053,0,.055,.321,.733,.018)
   box(tray,iron,.644*s,.104,0,.071,.068,.804,.013)
   box(tray,edge,.644*s,.13,0,.052,.022,.794,.01)
   bolt(.665*s,-1.26,.025)
 }
 box(tray,bronze,0,-.065,.355,1.22,.288,.044,.014)
 box(tray,edge,0,.074,.362,1.236,.023,.047,.009)
 box(tray,brass,0,-.059,.384,1.189,.202,.022,.01)
 box(lid,enamel,0,.102,-.012,1.164,.04,.738,.014)
 for(let k=0;k<5;k++)box(lid,iron,0,.12,.22-.1*k,.956,.008,.014,.003)
 box(lid,edge,0,.109,.345,1.176,.053,.042,.009)
 box(lid,bronze,0,.142,.304,.426,.046,.061,.009)
 batch(tray);batch(lid)
 // Smooth, asymmetric barley kernels. The longitudinal furrow and shaded
 // underside are part of each grain, even as it turns over during feeding.
 const g=new T.SphereGeometry(1,10,6,pi/2),seeds=[]
 const verts=g.attributes.position,shades=[]
 for(let i=0;i<verts.count;i++){
   const x=verts.getX(i),z=verts.getZ(i),y=verts.getY(i)
   const groove=(1-y*y)*Math.exp(-x*x*60)*Math.max(0,z)
   const ao=(.58+.39*z)*(1-.39*groove)
   shades.push(ao,ao,ao)
   verts.setXYZ(i,x*(1-.25*y),y,z*(1-.18*y)-.16*groove)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 g.computeVertexNormals()
 g.rotateX(-pi/2)
 const grain=new T.InstancedMesh(g,mat(0xffffff,.02,.7,{vertexColors:true}),390)
 const kernel=new T.Object3D()
 for(let j=0;j<390;j++){
   let x=(j%26-12.5)*.0415+signed()*.019,z=(Math.floor(j/26)-7)*.042+signed()*.025
   let h=.024+R()*.013,kind=R(),t=R()*tau
   seeds.push({x,z,t,h,s:kind>.55?1.85:1.15})
   grain.setColorAt(j,new T.Color(kind<.18?0x864018:kind<.42?0xd99129:kind<.68?0xffc756:0xf5d899).multiplyScalar(.5+R()*.64))
 }
 bin.add(grain)
 grain.frustumCulled=false
 // A stray down feather on the sill.
 const vane=paint(128,512,(c,w,h)=>{
   for(let i=0;i<258;i++){
     let f=R(),x=56+f*f*16,y=470-f*390,b=Math.sin(f*pi)**.71*(40+R()*11)
     stroke(c,x,y,x+b,y-b*1.59,'#cfbfa4cd',2)
     stroke(c,x,y,x-b*.84,y-b*1.51,'#857d73cc',2.4)
   }
   stroke(c,56,510,69,85,'#f4e3bf',3)
 })
 let feather=mesh(parent,new T.PlaneGeometry(.23,.68),new T.MeshBasicMaterial({map:vane,transparent:true,depthWrite:false,side:T.DoubleSide}),-.71,-1.632,1.18)
 feather.rotation.order='YXZ';feather.rotation.y=-1.05;feather.rotation.x=-pi/2
 const ash=paint(256,256,c=>smudge(c,128,128,122,'#140905d5'))
 const foot=mesh(parent,new T.PlaneGeometry(2.7,1.92),new T.MeshBasicMaterial({map:ash,transparent:true,depthWrite:false}),.08,-1.64,.42)
 foot.rotation.x=-pi/2
 // Shift the fake ambient occlusion away from the rear of the wall.
 foot.position.z=.91
 batch(hardware)
 const scope=new T.CircleGeometry(.454,112)
 const sheetUV=scope.attributes.uv
 for(let i=0;i<sheetUV.count;i++)sheetUV.setY(i,(sheetUV.getY(i)-.5)*4/3+.5)
 const play=mesh(key,scope,new T.MeshBasicMaterial({color:0xffffff}),0,0,.002)
 const update=({id=0,time=0,contact=0,open=0,food=1,valence=0,loss=0,pass=0,marks=[]}={})=>{
   play.visible=false
   key.position.z=-.044*contact-.19*Math.min(1,pass*4)
   key.position.x=1.12*Math.max(0,(pass-.25)/.75)
   milk.emissiveIntensity=.162+.19*Math.max(0,valence)+.07*contact
   milk.color.set(0xf4ebdb).lerp(new T.Color(0xb87964),Math.max(0,-valence)*.57+loss*.32)
   // The second box update on a desk frame is the view inside the CRT.
   if(time<33){
     milk.map=milk.emissiveMap=slide(id,time)
     if(id){
       const dim=Math.min(1,loss+.24*Math.max(0,-valence))
       milk.emissive.setHex(id===1?0xa8fff7:0xffcab0)
       milk.emissiveIntensity=(.72+.29*Math.max(0,valence)+.14*contact)*(1-.93*dim)
       milk.color.setHex(0xf3ede2).multiplyScalar(.73-.61*dim)
     }else{
       milk.emissive.setHex(0xe4faff)
       milk.emissiveIntensity=(.68+.26*valence+.17*contact)*(1-.8*loss)
       milk.color.setHex(0xfcecd2).multiplyScalar(.55-.45*loss)
     }
     wear(marks);stain.visible=marks.length>0
   }
   lid.position.z=-.757*open
   bin.rotation.x=.30+.013*loss*Math.sin(time*69)
   grain.visible=open>.001&&food>.015
   if(grain.visible){
     for(let i=0;i<390;i++){
       let {x,z,t,h,s}=seeds[i],rattle=4*open*(1-open)
       const y=-.173+food*(.195-.119*x*x-.233*z*z)+Math.sin(t)*.013
       kernel.position.set(x+.01*rattle*Math.sin(t+time*25),y+.036*rattle*Math.abs(Math.sin(t+time*22)),z)
       kernel.scale.set(.81*h,h*.87,h*s)
       kernel.rotation.set(.24*Math.cos(t)+rattle*.32,t+.27*rattle,1.1*Math.sin(t*2))
       kernel.updateMatrix();grain.setMatrixAt(i,kernel.matrix)
     }
     grain.instanceMatrix.needsUpdate=true
   }
 }
 update.project=map=>{
   play.visible=true
   if(!play.material.map)play.material.needsUpdate=true
   play.material.map=map
   return play
 }
 return update
}
