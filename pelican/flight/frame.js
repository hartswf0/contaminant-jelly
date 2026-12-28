import * as T from 'three'
import {V,pi,group,mesh,mat,box,disc,ring,pipe,revolved,shell,screw,screws,badge,black,body,rim,edge,brass,steel,red,rubber,ivory,batch,pos,pelican} from './model.js'
const gold=mat(0xedab4a,.57,.29),teal=mat(0x235254,.47,.33),silver=mat(0x9aaba9,.68,.35),blue=mat(0x347481,.48,.36),skin=mat(0x56696b,.49,.42),ink=mat(0x171e21,.21,.64)
const up=V(0,1,0)
function rod(p,a,b,r,m,n=12){
 const o=mesh(p,new T.CylinderGeometry(r,r,1,n),m)
 stretch(o,a,b);return o
}
function stretch(o,a,b){
 o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b)
 o.quaternion.setFromUnitVectors(up,V().subVectors(b,a).normalize())
}
function foil(parent,m,L,F,R,U,D,thick){
 let pts=[],idx=[]
 for(let [z,x,w] of [[L,F,R],[U,D[0],D[1]]]){
  for(let i=0;i<40;i++){
   let a=2*pi*i/40,f=(1-Math.cos(a))/2
   pts.push(x+(w-x)*f,thick*Math.sin(a)*(1-.52*f),z)
  }
 }
 for(let i=0;i<40;i++){
  let j=(i+1)%40
  idx.push(i,i+40,j,j,i+40,j+40)
  if(i>0&&i<39)idx.push(0,i,j,40,j+40,i+40)
 }
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(160),2));g.setIndex(idx);g.computeVertexNormals()
 m.side=T.DoubleSide;return mesh(parent,g,m)
}
export function airframe(scene){
 const plane=group(scene),nose=pelican(plane)
 nose.root.scale.setScalar(.01);nose.root.position.x=-1.54
 let bodywork=group(plane),wings=[],runners=[],drives=[],tip=group(plane)
 const cut=new T.Plane(V(0,-1,0),.55)
 nose.cover.children.forEach(o=>o.material.clippingPlanes=[cut])
 revolved(bodywork,skin,[[-1.182,.283],[-1.13,.307],[-.97,.321],[-.34,.337],[.12,.312],[.49,.269],[.98,.199],[1.53,.104],[2.15,.071],[2.29,.028],[2.3,0]])
 for(let [x,r] of [[-1.162,.296],[-1.125,.31],[-.97,.323],[-.36,.339],[.11,.315],[.49,.27],[.98,.2],[1.53,.106],[2.15,.072]])ring(bodywork,x===-1.125?edge:steel,x,0,0,r,.005,64)
 for(const s of [1,-1]){
 let w=group(bodywork,0,.094,0)
 foil(w,skin,s*.125,-.78,.053,s*2.19,[-.51,.053],.069)
 foil(w,steel,s*2.19,-.51,.053,s*2.26,[-.45,.028],.064)
 for(let [z,h,m] of [[1.885,.074,ivory],[1.959,.054,red],[2.013,.034,ivory],[.53,.008,steel],[1.37,.006,steel]]){
 const front=k=>-.78+.27*(k-.125)/2.065
 foil(w,m,s*z,front(z)-.001,.054,s*(z+h),[front(z+h)-.001,.054],.0708)
 }
 foil(w,skin,s*.15,.049,.305,s*.51,[.049,.281],.036)
 foil(w,skin,s*2.08,.05,.17,s*2.24,[.045,.13],.03)
 rod(w,V(.062,0,s*.51),V(.062,0,s*2.09),.015,black)
 for(let z of [.54,1.145,2.045])rod(w,V(.061,0,s*(z-.032)),V(.061,0,s*(z+.032)),.022,brass)
 let f=group(plane,.062,.094,0)
 foil(f,silver,s*.51,.005,.223,s*2.08,[.005,.112],.019)
 let crank=V(.121,.132,s*1.15)
 rod(f,V(.101,0,s*1.15),crank,.014,red)
 rod(f,V(.146,0,s*1.15),crank,.012,red)
 box(f,steel,.122,.018,s*1.15,.093,.018,.072,.006)
 rod(f,crank.clone().add(V(0,0,-.035)),crank.clone().add(V(0,0,.035)),.019,gold)
 batch(f)
 let servo=group(plane,0,0,0)
 box(servo,ink,-.366,.166,s*1.15,.23,.068,.185,.016)
 box(servo,teal,-.38,.2,s*1.15,.175,.045,.157,.012)
 box(servo,gold,-.379,.223,s*1.15,.107,.005,.062,.001)
 for(let x of [-.45,-.28])for(let z of [-.068,.068])rod(servo,V(x,.198,s*1.15+z),V(x,.211,s*1.15+z),.008,rim)
 disc(servo,rim,-.26,.212,s*1.15,.035,.065,16)
 let link=rod(plane,V(),V(1,0,0),.011,silver,12)
 let moving=rod(plane,V(),V(1,0,0),.019,brass,12)
 batch(servo);drives.push({s,link,moving,f,crank})
 const tail=group(bodywork,0,.058,0)
 foil(tail,skin,s*.02,1.67,2.17,s*.945,[1.84,2.213],.031)
 let fin=mesh(tail,new T.CylinderGeometry(1,1,.036,52),skin,2.041,.023,s*.94)
 fin.scale.set(.26,1,.41);fin.rotation.x=pi/2
 let cap=mesh(tail,new T.CylinderGeometry(1,1,.041,52),teal,2.041,.023,s*.94)
 cap.scale.set(.238,1,.388);cap.rotation.x=pi/2
 for(let dy of [-.13,.13])rod(tail,V(2.13,dy-.07,s*.961),V(2.13,dy+.09,s*.961),.005,rim)
 rod(tail,V(1.18,-.037,0),V(1.944,.006,s*.924),.013,rim)
 }
 batch(bodywork)
 // The lines and exposed linkage are a diagram laid on the airframe.
 const story=group(plane),fixed=group(story),membrane=group(story)
 const lamp=new T.MeshBasicMaterial({color:0xffcf59}),on=new T.MeshBasicMaterial({color:0xffedac})
 function route(points,material,width,start,duration,channel){
 let curve=new T.CatmullRomCurve3(points.map(q=>V(...q)))
 mesh(fixed,new T.TubeGeometry(curve,52,width,9),material)
 const ball=mesh(story,new T.SphereGeometry(width*2.03,12,8),lamp)
 for(let j=1;j<6;j++)mesh(ball,new T.SphereGeometry(width*(2-.17*j),9,6),j>2?lamp:on)
 runners.push({curve,start,duration,channel,ball})
 }
 const bay=V(-1.339,.095,.328)
 for(const [i,[y,z]] of pos.entries()){
 const b=.024*(1-i)
 let h=y/100+.095,off=z/100+.026
 route([[-1.553,h,off],[-1.504,h+.018,off],[-1.474,h+.024,off+.026],[-1.463,.126+b,.233],[-1.446,.095+b,.328],[-1.414,.095+b,.328]],i==1?blue:brass,.005,0,.65,i)
 disc(fixed,gold,-1.417,.095+b,.328,.011,.027,10)
 }
 // Opposed chambers, cut away to show the diaphragm and stroke.
 let drum=group(fixed,...bay.toArray())
 for(let x of [-.067,.062]){
 ring(drum,silver,x,0,0,.064,.007)
 disc(drum,steel,x,0,0,.064,.009)
 disc(drum,gold,x+.006,0,0,.021,.018,12)
 for(let s of [-1,1])for(let v of [-1,1]){
 const y=.049*s,z=.049*v;disc(drum,rim,0,y,z,.003,.151,10);disc(drum,brass,x,y,z,.006,.016,6)
 }}
 let h=mesh(drum,new T.CylinderGeometry(.06,.06,.124,42,1,true,pi*.6,pi*1.05),teal)
 h.rotation.z=-pi/2;teal.side=T.DoubleSide
 membrane.position.copy(bay)
 disc(membrane,red,0,0,0,.057,.009,36)
 ring(membrane,gold,0,0,0,.056,.004,36)
 disc(membrane,edge,.097,0,0,.008,.207)
 disc(membrane,brass,.193,0,0,.014,.023,8)
 batch(membrane)
 const relay=group(story,-1.119,.136,.404)
 box(fixed,steel,-1.119,.064,.34,.094,.037,.166,.008)
 rod(fixed,V(-1.119,.068,.404),V(-1.119,.169,.404),.009,rim)
 rod(relay,V(),V(-.022,-.041,-.076),.01,red);rod(relay,V(),V(.028,.045,.067),.01,red)
 for(let [x,y,z] of [[-.022,-.041,-.076],[0,0,0],[.028,.045,.067]])rod(relay,V(x,y-.016,z),V(x,y+.016,z),.012,gold)
 let drive=rod(story,V(),V(1,0,0),.009,gold)
 const shaft=group(story)
 disc(shaft,silver,-.836,.181,.471,.012,.531)
 for(let x of [-1.04,-.81,-.626]){
 disc(fixed,teal,x,.181,.471,.026,.045,16)
 ring(fixed,gold,x+.024,.181,.471,.019,.004)
 box(fixed,steel,x,.158,.356,.045,.058,.235,.005)
 }
 box(fixed,teal,-.557,.149,.464,.12,.13,.114,.014)
 disc(fixed,gold,-.613,.181,.471,.019,.028)
 route([[-1.09,.181,.471],[-.86,.181,.471],[-.576,.181,.471],[-.524,.165,.51],[-.475,.18,.595],[-.441,.176,.81],[-.405,.178,1.094]],brass,.007,.68,1.19,3)
 for(let z of [.54,.85,1.04])box(fixed,steel,-.58+.165*z,.17,z,.062,.032,.02,.005)
 batch(fixed)
 const wipe=new T.Plane(V(-1,0,0),0)
 story.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.clippingPlanes=[wipe]}})
 return {plane,nose,bodywork,story,drives,cut,move(t,peek,ages,k,age=-1){
 cut.constant=.38-peek*.58
 story.visible=k>3.08&&peek>.02;wipe.constant=-1.61+.796*T.MathUtils.smoothstep(k,3.08,3.88)+.564*T.MathUtils.smoothstep(k,4.01,4.83)
 // Normalized choreography for the exhibit. A slow accent follows every fourth A peck.
 const beat=t-.179, omega=2*pi/3.16
 let stroke=Math.sin((beat-.62)*omega),angle=.30*Math.sin((beat-1.31)*omega)
 if(age>=0){const u=age-13.3;stroke+=.84*Math.exp(-2.3*Math.max(0,u))*Math.sin(Math.max(0,u)*6.1);angle+=.37*Math.sin(Math.min(pi,Math.max(0,(age-16.5)*1.58)))}
 membrane.position.x=bay.x+.021*stroke
 relay.rotation.y=-.275*stroke;shaft.position.x=-.021*stroke
 stretch(drive,V(-1.147+.021*stroke,.095,.328),V(-.022,-.041,-.076).applyQuaternion(relay.quaternion).add(relay.position))
 for(let item of runners){
 let elapsed=item.channel===3?((beat+3.16)%3.16):ages[item.channel]
 let pct=(elapsed-item.start)/item.duration
 item.ball.visible=age<0&&pct>=0&&pct<=1
 if(item.ball.visible){
  item.curve.getPointAt(pct,item.ball.position)
  item.ball.children.forEach((o,i)=>item.curve.getPointAt(Math.max(0,pct-(i+1)*.027),o.position).sub(item.ball.position))
 }
 }
 for(let {s,f,crank,link,moving} of drives){
 f.rotation.z=s*angle
 let tip=crank.clone().applyQuaternion(f.quaternion).add(f.position),base=V(-.263,.212,s*1.15)
 const start=V(tip.x-Math.sqrt(.441**2-(tip.y-base.y)**2),base.y,s*1.15)
 stretch(link,start,tip);stretch(moving,base,start)
 }
 }}
}
