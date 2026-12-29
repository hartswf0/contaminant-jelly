import * as T from 'three'
const {sin,cos,PI,min,max}=Math
const {smoothstep:S,lerp:L}=T.MathUtils
const V=(x,y,z)=>new T.Vector3(x,y,z)
// Match the sea vertex field. The falling whitewater leaves a ring that
// bends over the crests and shears aft as the steamer moves past it.
function crest(x,z,t){
 x+=5.8*t;z+=4.6*t
 return -44+.78*sin(.107*x+.169*z-t*1.31)+.32*sin(.084*x-.247*z-t*1.6)+.21*sin(.47*x+.214*z-t*2.05)
}
export function wideWater(scene){
 let seed=6738
 const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const spray=new T.Group()
 scene.add(spray);spray.visible=false
 const proto=new T.Object3D(),tone=new T.Color()
 function cloud(count,opacity){
   const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity})
   const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,count)
   mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   for(let j=0;j<count;j++){
     tone.setHex([0xc1dfdf,0xe1f5f6,0xfffdf2,0x99c9d0,0xf7ffff][Math.floor(pick()*5)])
     mesh.setColorAt(j,tone)
   }
   spray.add(mesh);return mesh
 }
 const column=cloud(330,.44),droplets=cloud(1250,.81),foam=cloud(840,.61)
 const drops=Array.from({length:column.count+droplets.count},(_,i)=>{
   const core=i<column.count,th=pick()*2*PI
   const a=pick()**1.9
   const height=(1-a)*(.51+pick()*.49)*(core?10.7:14.2)+.24
   return {x:cos(th),z:sin(th),delay:pick()*(core?.25:.44),
     base:pick()*.78,radius:(core?5.6:12)*(.2+.8*a)*(.6+pick()*.7),
     width:core?.26+.67*pick():.021+.085*pick(),
     height,duration:.2+.83*Math.sqrt(height),lean:pick()*.46}
 })
 const wash=Array.from({length:foam.count},(_,i)=>{
   const th=2*PI*pick()
   return {x:cos(th),z:sin(th),r:(i%3===0?pick()**.59:.86+.14*pick())*(1+.052*sin(th*10)+.09*sin(th*5)),scale:.12+.63*pick(),phase:pick(),life:6.5+pick()*5}
 })
 function wave(a,t){
   let k=0,j=0
   for(let i=0;i<drops.length;i++){
     const d=drops[i],f=(a-d.delay)/d.duration
     if(f<=0||f>=1)continue
     const core=i<column.instanceMatrix.count
     const r=d.base+d.radius*f*(1.48-.48*f),y=d.height*4*f*(1-f)
     const w=d.width*(core?(.55+.8*sin(f*PI))*(1-S(f,.68,1)):1)
     proto.position.set(d.x*r-1.22*f-.31*y*d.lean,y-.38,d.z*r-.6*f)
     proto.rotation.set(d.z*(.32+d.lean),d.x,-d.x*(.32+d.lean))
     proto.scale.set(w,w*(core?1.9:1.3+3.1*Math.abs(1-2*f)),w)
     proto.updateMatrix()
     if(core)column.setMatrixAt(j++,proto.matrix)
     else droplets.setMatrixAt(k++,proto.matrix)
   }
   column.count=j;droplets.count=k
   let count=0
   const origin=spray.position
   for(const d of wash){
     if(a>=d.life||a<d.phase*.14)continue
     const radius=(1+5.8*Math.log(1+a))*d.r
     const x=d.x*radius+.42*sin(a+10*d.phase),z=d.z*radius
     const y=crest(origin.x+x,origin.z+z,t)-origin.y
     const w=d.scale*(1-S(a,d.life*.48,d.life))*(.6+.4*S(a,0,1))
     proto.position.set(x,y+.065,z)
     proto.rotation.set(0,Math.atan2(d.x,d.z),0)
     proto.scale.set(w*1.6,w*.36,w)
     proto.updateMatrix();foam.setMatrixAt(count++,proto.matrix)
   }
   foam.count=count
   for(const field of [column,droplets,foam])field.instanceMatrix.needsUpdate=true
 }
 return function pose(fall,boat,plane,from,focus,mobile,windTime){
   const age=fall-16
   spray.visible=age>=0&&age<11.5
   if(fall<=6)return
   const x=boat.position.x+32,z=boat.position.z-16
   const p=V(x,crest(x,z,windTime),z)
   if(spray.visible){
     spray.position.copy(p)
     spray.position.z-=age*3.85
     spray.position.x-=age*.91
     spray.position.y=crest(spray.position.x,spray.position.z,windTime)
     wave(age,windTime)
   }
   // A staged near miss. The aircraft and the observer part company.
   const bend=S(fall,6,16)
   const delta=p.clone().sub(boat.localToWorld(V(15,3,-8.90))).multiplyScalar(bend)
   plane.position.add(delta)
   plane.rotation.x+=.71*sin(PI*bend)
   plane.rotation.y-=.29*sin(PI*bend)
   plane.rotation.z+=.17*S(fall,12,16)
   if(age>0)plane.position.addScaledVector(V(-16,-6,-9),age)
   plane.visible=age<1
   plane.updateMatrixWorld(true)
   from.add(delta)
   focus.addScaledVector(delta,S(fall/16,.05,.92))
   const pull=S(fall,10.5,16.92),rise=S(age,.22,11.05)
   const sight=plane.position.clone().lerp(p,S(fall,15.42,16.34))
   sight.y+=2.9*S(fall,14.71,17.17)
   const arm=V(16+9*mobile,6+3*mobile,10+3*mobile)
   arm.lerp(V(36+39*mobile,12+7*mobile,-16-16*mobile),rise)
   const witness=sight.clone().add(arm)
   sight.lerp(boat.position.clone().add(V(0,7.6,0)),rise)
   from.lerp(witness,pull)
   focus.lerp(sight,pull)
 }
}
