import * as T from 'three'
import {V,group,mesh,paint} from './model.js'
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts})
const pale=0x88f4ff,amber=0xffc862,red=0xff533d
export function circuit(brain,path,reels){
 const root=group(brain)
 const memories=[.21,.46,.705].map((u,i)=>{
   let p=path.getPointAt(u),aim=path.getPointAt(u+.072).add(V(i===1?-.45:.45,.27,0))
   return {d:1.5+u*4,aim,i}
 })
 let centers=memories.map(m=>m.aim)
 centers.push(centers[1].clone().add(V(1.77,-1.27,-2.05)),centers[1].clone().add(V(-1.18,-1.35,-2.2)),centers[1].clone().add(V(.24,1.59,-2.2)))
 const icons=Array.from({length:6},()=>paint(256,256,()=>{}))
 const halo=paint(128,128,g=>{
   let c=g.createRadialGradient(64,64,0,64,64,64)
   for(let [v,n] of [[0,1],[.18,.74],[.44,.2],[1,0]])c.addColorStop(v,'rgba(255,255,255,'+n+')')
   g.fillStyle=c;g.fillRect(0,0,128,128)
 })
 function aura(obj,color,size){
   const o=new T.Sprite(new T.SpriteMaterial({color,map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
   obj.add(o);o.scale.setScalar(size);return o
 }
 const tracery=[]
 let seed=358
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function fork(a,d,n){
   let b=a.clone().add(d)
   tracery.push(...a.toArray(),...b.toArray())
   if(n>0)for(let k=0;k<(n%2===0?2:1);k++)fork(b,d.clone().addScaledVector(V(rand()-.5,rand()-.5,rand()-.5),.25).multiplyScalar(.83),n-1)
 }
 const nodes=centers.map((p,i)=>{
   let o=group(root);o.position.copy(p)
   const size=i<3?.59:.31
   const bloom=aura(o,pale,size*4.6)
   for(let k=0;k<29;k++){
     let d=V(rand()-.5,rand()-.5,rand()-.5).normalize()
     fork(p.clone().addScaledVector(d,size*.85),d.multiplyScalar(.23),6)
   }
   const ring=mesh(o,new T.TorusGeometry(size,.012,6,66),basic(amber))
   const core=mesh(o,new T.SphereGeometry(size*.96,34,24),basic(0x193459))
   const cell=mesh(o,new T.CircleGeometry(size*.943,64),basic(0xffffff,{map:reels.textures[i%3]}),0,0,.04)
   const trace=mesh(o,new T.TorusGeometry(size*1.12,.021,6,72),basic(amber,{transparent:true}))
   cell.material.transparent=true;cell.material.depthTest=false;cell.material.depthWrite=false;cell.renderOrder=25
   const hit=mesh(o,new T.CircleGeometry(size*1.25,24),basic(0xffffff,{visible:false}))
   hit.userData.choice=i-3
   core.scale.z=.06
   const label=paint(512,96,()=>{})
   const plate=new T.Sprite(new T.SpriteMaterial({map:label,depthWrite:false,depthTest:false,fog:false}))
   o.add(plate);plate.position.y=-size-.19;plate.scale.set(1.69,.317,1);plate.renderOrder=90
   return {p,o,trace,hit,plate,ring,bloom,core,cell,label}
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(tracery,3))
 root.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x83dfef,opacity:.32,transparent:true,depthWrite:false,blending:T.AdditiveBlending})))
 const edges=[]
 for(let [i,j,action] of [[0,1,-1],[1,3,0],[1,4,1],[1,5,2],[3,2,0],[4,2,1],[5,2,2],[2,0,-2]]){
   let p=centers[i],q=centers[j],offset=action===-2?V(-2.15,1.9,0):V(.32,.38,0)
   const curve=new T.CatmullRomCurve3([p,p.clone().lerp(q,.3).add(offset),p.clone().lerp(q,.69).addScaledVector(offset,.8),q])
   const line=mesh(root,new T.TubeGeometry(curve,48,.019,6),basic(pale,{transparent:true}))
   const pulse=mesh(root,new T.SphereGeometry(.065,10,8),basic(0xfff5db))
   const light=aura(pulse,amber,.87)
   edges.push({line,pulse,light,curve,action,i,j})
 }
 let mark='',beat=0,last=null,layout=null
 function update(a,t,inside,cam,frame){
   let v=a.delivery&&a.time-a.delivery.atTime<1.35?a.delivery:a.last,b=v?.action??-1,k=a.cue(),p=a.policy()
   const nearest=nodes.map(n=>{
     const v=n.p.clone().project(cam)
     return v.z>1||v.z<0||Math.abs(v.x)>.84||Math.abs(v.y)>.66||cam.position.distanceTo(n.p)<1.24?Infinity:cam.position.distanceTo(n.p)
   })
   if(v!==last){last=v;beat=t}
   const phase=(t-beat)/a.period
   const stamp=[a.human,a.id,a.trial,k,a.gain,a.loss].join()
   const tags=[a.human?'Incoming work':'See the cue',a.human?'Working memory':'Association',v?.free?'Free grain':v?.r<0?'Cost −1':v?.r>0?(a.human?'Pay +1':'Grain +1'):'No delivery',...a.actions.map((m,j)=>m+' '+Math.round(p[j]*100)+'%')]
   for(let [i,n] of nodes.entries()){
     n.o.lookAt(cam.position)
     const front=-n.p.clone().applyMatrix4(cam.matrixWorldInverse).z
     const fade=smooth((front-.79)/.58)
     n.o.visible=fade>0
     n.cell.material.opacity=fade;n.ring.material.transparent=true;n.ring.material.opacity=fade
     n.core.material.transparent=true;n.core.material.opacity=fade
     n.core.visible=fade>.01
     let active=i===2?v?.r!==0&&v:i===b+3&&b>=0
     let color=active?(v?.r<0?red:amber):pale
     n.ring.material.color.setHex(color);n.bloom.material.color.setHex(color)
     n.bloom.material.opacity=fade*(active?.55+.42*Math.exp(-phase*3):.34)
     n.plate.visible=inside&&nearest[i]<Math.min(...nearest)+2.61&&n.p.clone().project(cam).z<1
     const hold=i<3?.18:Math.max(a.e[i-3],a.e[i],a.e[i+3])
     n.trace.material.opacity=hold*fade
     n.trace.material.color.setHex(v?.r<0?red:amber)
     n.trace.geometry.setDrawRange(0,Math.floor(72*(i>=3?p[i-3]:i===2?hold:(a.clock%6)/6))*36)
     n.plate.scale.setScalar(Math.max(.03,front*Math.tan(cam.fov*Math.PI/360)*Math.min(.65,cam.aspect*.84)))
     n.plate.scale.y*=.1875
     n.plate.position.y=-((i<3?.59:.31)+n.plate.scale.y*.61)
     n.cell.renderOrder=40-Math.min(14,cam.position.distanceTo(n.p))
     n.cell.visible=true
     n.cell.material.depthTest=!inside||!Number.isFinite(nearest[i])||nearest[i]>Math.min(...nearest)+3.5
     if(i<3&&!a.human){
       const scene=[0,2,1][i]
       reels.update((a.trial*.26+(i===1?Math.floor(a.trial/5):0))%8,scene,a.id)
       n.cell.material.map=reels.textures[scene]
       n.cell.material.color.setScalar(1)
       if(i===2)n.cell.material.color.setScalar(v?.r>0?1:.085)
     }else if(a.human&&frame&&(i===0||i===3)){
       n.cell.material.map=frame;n.cell.material.color.setScalar(1)
     }else{
       n.cell.material.map=icons[i];n.cell.material.color.setScalar(1)
       if(mark!==stamp){
         let g=icons[i].image.getContext('2d')
         g.fillStyle='#061b26';g.fillRect(0,0,256,256)
         g.strokeStyle=g.fillStyle=active?(v?.r<0?'#ff7962':'#ffd57c'):'#abf5fa'
         g.lineWidth=9;g.lineCap='round';g.textAlign='center'
         if(i===1){
           for(let j=0;j<3;j++){
             let y=72+j*56;g.font='bold 29px monospace';g.fillText(a.actions[j].toUpperCase(),70,y+9)
             g.fillRect(126,y-6,Math.max(4,p[j]*105),13)
           }
         }else if(i===2){
           g.font='bold 88px monospace';g.fillText(v?.r>0?'+1':v?.r<0?'−1':'0',128,136)
           g.font='bold 29px monospace';g.fillText('PAY '+a.count,128,181)
         }else if(i===4&&!a.human){
           g.beginPath();g.arc(128,132,59,-1,3.9);g.stroke();g.beginPath();g.moveTo(140,56);g.lineTo(174,85);g.lineTo(205,54);g.stroke()
         }else if(i===3){
           g.beginPath();g.moveTo(58,73);g.lineTo(180,128);g.lineTo(58,148);g.closePath();g.stroke()
           g.beginPath();g.arc(186,164,12,0,Math.PI*2);g.fill()
         }else if(i===5&&a.human){
           g.strokeRect(65,60,72,136);g.beginPath();g.moveTo(91,128);g.lineTo(203,128);g.lineTo(175,103);g.moveTo(203,128);g.lineTo(175,153);g.stroke()
         }else{g.fillRect(90,75,25,106);g.fillRect(141,75,25,106)}
         icons[i].needsUpdate=true
       }
     }
     n.core.material.color.setHex(color).multiplyScalar(active?.65:.23)
     if(mark!==stamp){
       let g=n.label.image.getContext('2d')
       g.clearRect(0,0,512,96);g.textAlign='center';g.font='bold 58px sans-serif'
       let w=Math.min(510,(g.measureText(tags[i])?.width||420)+42)
       g.fillStyle='#00121ee0';g.fillRect(256-w/2,4,w,88)
       g.shadowBlur=10;g.shadowColor='#020918';g.fillStyle=active?'#ffd286':'#e4feff'
       g.fillText(tags[i],256,68,490);n.label.needsUpdate=true
     }
   }
   // Reserve the control areas and arbitrate overlaps in projected space.
   const occupied=[]
   for(let n of nodes.slice().sort((a,b)=>a.p.distanceTo(cam.position)-b.p.distanceTo(cam.position))){
     if(!n.plate.visible)continue
     let p=n.plate.getWorldPosition(V()).project(cam)
     const w=Math.min(.65/cam.aspect,.84),h=w*cam.aspect*.1875
     if(p.y<-.44||p.y>.61||Math.abs(p.x)>1-.33*w||occupied.some(v=>Math.abs(p.x-v.x)<w*.92&&Math.abs(p.y-v.y)<h*1.06)){
       n.plate.visible=false;continue
     }
     occupied.push(p)
   }
   mark=stamp
   for(const {line,pulse,light,curve,action,i,j} of edges){
     const chosen=action<0||action===b
     const color=chosen?(v?.r<0?red:amber):pale
     const strength=action<0?.52:p[action]
     line.material.opacity=.16+.79*strength
     line.material.color.setHex(color)
     pulse.visible=chosen&&!!v&&phase<1.18&&!(v.free&&i!==2)
     light.material.color.setHex(color)
     const f=i===0?0:i===1?.22:i===2?.68:.4
     const step=(phase-f)/(i===2?.5:i===1?.18:i===0?.22:.28)
     pulse.visible=pulse.visible&&step>=0&&step<=1
     if(pulse.visible)pulse.position.copy(curve.getPointAt(clamp(step)))
   }
 }
 // Fly the incoming and returning fibres in either direction. The path is held
 // during a traversal so that a new choice cannot instantly move the visitor.
 function fly(cam,aspect,u,angle,a){
   const branch=a.last?.action>=0?a.last.action:0
   if(!layout||u<.15||u>3.95)layout=[0,1,3+branch,2,0].map(i=>centers[i])
   const pts=layout,part=Math.min(3,Math.floor(u)),w=smooth(u-part)
   let pos=pts[part].clone().lerp(pts[part+1],w)
   if(part===3)pos.addScaledVector(V(-2.18,1.87,0),Math.sin(w*Math.PI))
   let d=(1/Math.min(1,aspect))*(2.12+.83*(part===0?w:part===1?1-w:0))
   cam.position.copy(pos).add(V(Math.sin(angle)*d,.14,Math.cos(angle)*d))
   cam.lookAt(pos);cam.fov=68;cam.aspect=aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function choose(x,y,cam){
   let ray=new T.Raycaster()
   ray.setFromCamera({x:x*2-1,y:1-y*2},cam)
   const hit=ray.intersectObjects(nodes.filter(n=>n.o.visible&&n.cell.material.opacity>.6).map(n=>n.hit))[0]
   return hit?hit.object.userData.choice:-1
 }
 return {memories,update,fly,choose}
}
