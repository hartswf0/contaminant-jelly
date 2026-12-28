import * as T from 'three'
import {paint,mat,mesh,group} from './model.js'

// Measurements in mm from the centre of the mat under the mouse.
// Loft sections progress fingertip -> wrist. Cross sections describe the
// dorsal surface, pads and pressure ridges, including the nail beds.
export function palm(parent){
 const mouse=parent.children.find(q=>q.isGroup&&Math.abs(q.position.z-.4)<.00001&&Math.abs(q.position.y-.746)<.00001)
 const button=mouse?.children.find(q=>q.isGroup&&Math.abs(q.position.x+.025)<.0001)
 const root=group(parent,.34,.746,.4)
 root.scale.setScalar(.001)
 const {cos,sin,exp,PI}=Math,gauss=x=>exp(-x*x)
 const grain=paint(256,256,c=>{
   let s=7,rand=()=>((s=16807*s%2147483647)/2147483647)
   c.fillStyle='#f6efe7';c.fillRect(0,0,256,256)
   for(let i=0;i<13540;i++){
     c.fillStyle=i%3?'#ffffff7a':'#59271819';c.fillRect(rand()*256,rand()*256,1+rand(),.8)
   }
 })
 const skin=mat(0xbc7953,.01,.67,{vertexColors:true,map:grain,bumpMap:grain,bumpScale:.09})
 const nail=mat(0xd19479,0,.39,{vertexColors:true})
 const weave=paint(256,256,c=>{
   c.fillStyle='#bbbbaf';c.fillRect(0,0,256,256)
   for(let i=0;i<256;i+=4){
     c.fillStyle='#18242050';c.fillRect(0,i,256,1);c.fillRect(i,0,1,256)
     c.fillStyle='#ffffff66';c.fillRect(i+1,0,1,256)
   }
 })
 const cloth=mat(0x537569,0,.91,{vertexColors:true,map:weave,bumpMap:weave,bumpScale:.25})
 const animated=[]
 function patch(f,m,cols,rows,flex=false){
   const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position,uv=g.attributes.uv
   const colors=[],raised=[],down=[]
   for(let i=0;i<p.count;i++){
     let a=uv.getX(i),b=uv.getY(i),[x,y,z,r=1,h=1,l=1]=f(a,b)
     p.setXYZ(i,x,y,z)
     colors.push(r,h,l)
     if(flex){
       const t=T.MathUtils.smoothstep(35-z,0,78)
       down.push(x,y-6*t,z)
       raised.push(x-2*t,y+26*t-6*T.MathUtils.smoothstep(-z,20,57),z-7*t*(1-t))
     }
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
   if(flex)g.morphAttributes.position=[raised,down].map(x=>new T.Float32BufferAttribute(x,3))
   const part=mesh(root,g,m)
   if(flex)animated.push(part)
   return part
 }
 function sample(sections,z){
   let i=0
   while(i<sections.length-2&&z>sections[i+1][0])i++
   const b=sections[i],c=sections[i+1],a=sections[i-1]||b,d=sections[i+2]||c
   let t=(z-b[0])/(c[0]-b[0])
   return b.map((v,j)=>v+t*.5*((c[j]-a[j])+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*(v-c[j])+d[j]-a[j]))))
 }
 // Each station holds depth, centre, radii and a little cross-slope.
 function loft(sections,detail={},m=skin){
   const {joints=[],bed,tilt=0,flex=false,palm=false,folds=0}=detail
   const start=sections[0][0],length=sections.at(-1)[0]-start
   function pt(theta,z,offset=0){
     let [,cx,cy,rx,ry,roll]=sample(sections,z)
     const side=cos(theta),top=sin(theta)
     let x=side*rx,y=top*ry,tone=.78+.23*top,red=0
     if(palm){
       const k=gauss((z-40)/16)
       for(let i=0;i<4;i++){
         const u=(x+31-i*21-(z-39)*(.069-i*.047))/(8-.45*i)
         y+=(4.4*k+2.15*gauss((z-72)/31))*gauss(u)*Math.max(0,top)
         tone-=.24*k*gauss(u+1.28)
       }
       y+=.64*gauss((z-111)/9)*sin(6*theta+.1*z)
       const vein=x+10+8*sin(.062*z-.94)
       y+=.84*gauss(vein/2.3)*gauss((z-88)/37)*Math.max(top,0)
       red-=.15*gauss(vein/2.5)*gauss((z-88)/37)
     }
     for(let q of joints){
       let n=z-q-.9*cos(4*theta)-.2*sin(16*theta)
       let c=(gauss(n/.68)+.66*gauss((n+2)/.67)+.42*gauss((n-2.25)/.68))*Math.max(top,0)
       tone-=.39*c;red+=.058*gauss(n/5);y-=.81*c
     }
     if(folds){
       let d=sin(7*theta+z*.056)+.33*sin(17*theta-.05*z)+.45*sin(3*theta+.137*z)
       let seam=gauss((z-152)/2.1)+gauss((z-191)/2.7)
       x+=side*(folds*d+seam);y+=top*(folds*d+seam)
       tone-=.38*seam
       tone+=.1*d
     }
     if(bed){
       let dx=(z-bed[0])/bed[1],dy=(theta-PI/2-tilt)/bed[2]
       tone-=.22*gauss((Math.hypot(dx,dy)-1)/.11)
     }
     return [cx+x+side*offset,cy+y+top*offset+(roll||0)*x,z,tone+red,tone,tone]
   }
   patch((u,v)=>pt(2*PI*u,start+v*length),m,palm?48:28,palm?68:54,flex)
   if(bed){
     const [mid,half,wide]=bed
     patch((u,v)=>{
       let t=v*2-1,j=2*u-1
       let z=mid+half*t
       let arc=wide*Math.pow(Math.max(.008,1-t**4),.37)
       let [x,y,d]=pt(PI/2+tilt+j*arc,z,.32+.42*(1-j*j)*(1-t*t))
       const tip=t<-.67+.09*j*j,moon=t>.53+.55*j*j
       return [x,y,d,tip?1.2:1,tip?1.42:moon?1.16:1,tip?1.46:moon?1.17:1]
     },nail,16,18,flex)
   }
 }
 loft([[13,-1,74,1,1,-.04],[21,-1,76,31,6,-.03],[26,0,76,39,9,-.054],[38,0,78,43,14,-.095],[50,1,78,46,16,-.085],[70,5,77,46,17,-.065],[86,9,62,43,26,-.047],[110,17,42,37,25,-.023],[132,23,33,32,23,0],[156,31,31,33,24,0],[199,45,33,36,26,0],[221,54,34,36,25,0]],{palm:true})
 loft([[-54.7,-24,65,0,0],[-53,-24,65,5.7,4.2],[-49,-24,65,8,7.1],[-44,-24,65.9,8.8,7.8],[-36,-25,68.6,8.4,7.9],[-30,-25,72,8.8,8],[-21,-25.5,76,8.3,8.1],[-9,-26,80,9.8,9.4],[2,-27,80,9.25,9.6],[18,-29,80,10.5,11.1],[30,-29,80,11.1,11.5],[41,-29,80,8,7]],{flex:true,bed:[-44,6.8,.74],joints:[-31,-9]})
 loft([[-58,8,65,0,0],[-56,8,65,6,4.7],[-50,8,66,8.45,8.2],[-45,7,67,8.9,8.5],[-35,5,71,8.75,8.1],[-29,4,74,9.1,8.25],[-21,2,77,8.8,8.55],[-10,-1,80,10,9.7],[4,-4,81,9.7,10],[21,-7,81,11,11.7],[34,-9,80,11,11],[42,-9,79,7,8]],{bed:[-46.5,7.2,.72],joints:[-32,-9]})
 loft([[-44,34,65,0,0],[-42,34,65,5,4],[-35,33,67,8,8.1],[-25,32,70,8,7.6],[-20,31,72,8.4,7.9],[-10,28,75,8.15,8.3],[1,25,77,9.4,9.25],[14,21,77,9.5,9.68],[31,14,77,11,11],[41,13,77,9,8]],{bed:[-33,6.4,.73],joints:[-21,1]})
 loft([[-12,62,36,0,0],[-9,62,38,6,6],[0,61.5,44,7.4,9],[8,61,50,7.1,9],[17,58,58,7.3,9],[25,50,66,8.1,9.6],[34,41,72,9.1,9.8],[45,34,73,9.4,10],[55,28,74,5,6]],{bed:[-.75,6.3,.72],tilt:-.88,joints:[9,25]})
 loft([[-4,-64,25,0,0],[-1,-64,25,6.4,6.9],[6,-64,25,9.7,10.9],[16,-65,26,10.7,11.65],[26,-65,29,10.3,11.3],[36,-65,32,11.2,12.7],[54,-63,40,11,15],[68,-58,49,10.6,16],[80,-48,55,15,17],[91,-29,55,19,17],[103,-15,46,16,13],[110,-7,42,9,8]],{bed:[10,8,.72],tilt:.88,joints:[27,55]})
 loft([[148,29,32,32,24],[149,29,32,39,29],[153,30,32,40,30],[183,41,32,42,32],[195,46,33,42,31],[199,47,34,46,32],[213,52,38,53,35],[232,58,40,49,38],[250,62,42,53,38],[286,73,43,58,42],[375,103,42,60,45],[448,125,44,54,42],[540,154,31,65,54],[710,226,-18,79,59],[952,256,-184,70,72]],{folds:2.4},cloth)
 const band=mat(0xcb9556,.52,.33,{vertexColors:true})
 loft([[7,23.4,77,9.24,9.14],[7.5,23.25,77,10.21,10.03],[8.2,23,77,10.37,10.27],[8.8,22.8,77,10.21,10.12],[12.2,21.8,77,10.4,10.2],[12.9,21.5,77,10.64,10.42],[13.55,21.2,77,10.55,10.18],[14,21,77,9.28,9.35]],{},band)
 const sh=paint(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'#000e');g.addColorStop(.5,'#0006');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 function contact(x,y,z,w,d,opacity){
   const o=mesh(root,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false,opacity}),x,y,z)
   o.rotation.x=-PI/2;return o
 }
 contact(0,61,25,96,78,.61)
 contact(-14,61,1,66,42,.42)
 contact(20,58.53,-42,56,53,.51).rotation.x-=.066
 contact(-66,.55,32,56,132,.74)
 contact(64,.56,33,56,130,.54)
 contact(9,-5,138,171,132,.81)
 contact(22,-5,150,127,102,.76)
 const finger=contact(-24,58.59,-43,37,44,.83)
 finger.rotation.x-=.066
 const update=(time,click=0,hesitate=0)=>{
   let up=hesitate*(1-click)
   for(const p of animated){p.morphTargetInfluences[0]=up;p.morphTargetInfluences[1]=click}
   if(button)button.position.y=.052-.006*click
   finger.position.y=58.59-6*click;finger.material.opacity=.83-.6*up
 }
 update.root=root
 return update
}
