import * as T from 'three'
import {paint,mat,mesh,group} from './model.js'

// Local units are millimetres from the centre of the mouse on the blotter.
// Each station runs from fingertip to wrist along +Z.
export function palm(parent){
 const mouse=parent.children.find(q=>q.isGroup&&Math.abs(q.position.z-.4)<.00001&&Math.abs(q.position.y-.746)<.00001)
 const button=mouse?.children.find(q=>q.isGroup&&Math.abs(q.position.x+.025)<.0001)
 const root=group(parent,.34,.746,.4)
 root.scale.setScalar(.001)
 const {cos,sin,exp,sqrt,min,max,abs,PI}=Math,gauss=x=>exp(-x*x)
 const {smoothstep:S,clamp}=T.MathUtils
 const slope=Math.tan(.066),stroke=2.7
 const grain=paint(256,256,c=>{
   let s=7,rand=()=>((s=16807*s%2147483647)/2147483647)
   c.fillStyle='#faf4ef';c.fillRect(0,0,256,256)
   for(let i=0;i<11800;i++){
     c.fillStyle=i%3?'#ffffff70':'#74281914';c.fillRect(rand()*256,rand()*256,1+rand(),.84)
   }
 })
 const skin=mat(0xc77f5b,0,.61,{vertexColors:true,map:grain,bumpMap:grain,bumpScale:.065,emissive:0x21100a})
 const nail=mat(0xdc9e8a,0,.39,{vertexColors:true})
 const weave=paint(256,256,c=>{
   c.fillStyle='#bbbbaf';c.fillRect(0,0,256,256)
   for(let i=0;i<256;i+=4){
     c.fillStyle='#18242050';c.fillRect(0,i,256,1);c.fillRect(i,0,1,256)
     c.fillStyle='#ffffff66';c.fillRect(i+1,0,1,256)
   }
 })
 const cloth=mat(0x537569,0,.91,{vertexColors:true,map:weave,bumpMap:weave,bumpScale:.25})
 const animated=[]
 // Bake the deformations once. Moving the pad, nail and its normals together
 // keeps the highlight attached as the distal joint rolls off the switch.
 function patch(f,m,cols,rows,flex,wrap=true){
   const g=new T.PlaneGeometry(1,1,cols,rows),uv=g.attributes.uv
   const colors=[],poses=flex===reach?[[],[],[],[]]:flex?[[],[],[]]:[[]]
   for(let i=0;i<uv.count;i++){
     let u=uv.getX(i),v=uv.getY(i),[x,y,z,r,h,b]=f(u,v)
     colors.push(r,h,b)
     if(flex){
       for(let j=0;j<poses.length;j++)poses[j].push(...flex(x,y,z,j))
     }else poses[0].push(x,y,z)
   }
   const positions=[],normals=[],n=new T.Vector3(),other=new T.Vector3()
   for(const pose of poses){
     g.setAttribute('position',new T.Float32BufferAttribute(pose,3))
     g.deleteAttribute('normal')
     g.computeVertexNormals()
     const {position,normal}=g.attributes
     if(wrap){
       // Keep one broad highlight across the webs between the knuckles.
       if(m===skin)for(let i=0;i<position.count;i++){
         const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
         const k=S(z,6,21)*(1-S(z,34,51))*S(y,75,86)
         if(!k)continue
         const side=.09+.29*sin((x+29)*.314)+.6*Math.sign(x)*S(abs(x),29,43)
         n.fromBufferAttribute(normal,i).lerp(other.set(side,1,-.2).normalize(),k).normalize()
         normal.setXYZ(i,n.x,n.y,n.z)
       }
       for(let i=0;i<uv.count;i+=cols+1){
         n.fromBufferAttribute(normal,i).add(other.fromBufferAttribute(normal,i+cols)).normalize()
         for(const j of [i,i+cols])normal.setXYZ(j,n.x,n.y,n.z)
       }
       // The duplicate UVs at a pole must all share its normal.
       for(const i of [0,rows*(cols+1)]){
         if(abs(position.getX(i)-position.getX(i+cols/2))>.001)continue
         n.set(0,0,0)
         for(let j=0;j<cols;j++)n.add(other.fromBufferAttribute(normal,i+j))
         n.normalize()
         for(let j=0;j<=cols;j++)normal.setXYZ(i+j,n.x,n.y,n.z)
       }
     }
     positions.push(position);normals.push(normal)
   }
   g.setAttribute('position',positions.shift());g.setAttribute('normal',normals.shift())
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   if(flex){g.morphAttributes.position=positions;g.morphAttributes.normal=normals}
   const part=mesh(root,g,m)
   if(flex)animated.push(part)
 }
 function sample(sections,z){
   let i=0
   while(i<sections.length-2&&z>sections[i+1][0])i++
   const b=sections[i],c=sections[i+1],a=sections[i-1]||b,d=sections[i+2]||c
   let span=c[0]-b[0],t=(z-b[0])/span
   return b.map((v,j)=>{
     if(!i&&!v&&(j===3||j===4))return c[j]*sqrt(t*(1.72-.72*t))
     const p=(c[j]-a[j])*span/(c[0]-a[0]),q=(d[j]-v)*span/(d[0]-b[0])
     return v+(c[j]-v)*t*t*(3-2*t)+t*(1-t)*((1-t)*p-t*q)
   })
 }

 // The PIP leads on release. The fingertip uncurls more slowly, then
 // pivots down a little. The raised pose has no flattening at the pad.
 function reach(x,y,z,pose){
   const distal=S(-z,12,37),proximal=S(40-z,0,49),tip=S(-z,27,57)
   if(pose===1)return [x-2.9*proximal+.8*distal,
     y+9.35*proximal+13.25*S(-z,-10,28)+1.95*gauss((z+30)/13)-.55*tip,
     z+.9*proximal-2.2*distal-1.2*tip-.06*(y-66)*distal]
   if(pose===3)return [x-1.25*proximal,y+6.5*proximal+3.75*distal-2.42*tip,z+.7*proximal-1.1*distal]
   const press=pose===2?1:0,pad=S(-z,31,39)
   const face=58.01+(z+45)*slope-stroke*press
   const floor=face+.42*S(-z,41,44)-.03
   const height=y-(2.4*proximal+1.6*distal)*press
   // Soft tissue spreads as the switch bottoms. The embossed bars are
   // 0.45 mm proud of the key face.
   return [x+(x+24)*.052*press*pad,height+pad*max(0,floor-height),z]
 }
 // Tendon relief and a small sympathetic flex pass into the neighbouring
 // finger. Its pad stays planted on the other key throughout the stroke.
 function brace(x,y,z,pose){
   const tension=pose===1?1:pose===2?-.65:0
   const back=S(y,68,88),bend=gauss((z+5)/19)
   const cord=gauss((x+28-.23*(z-37))/8)*gauss((z-42)/43)
   return [x+.74*tension*bend*back,y+tension*back*(1.62*bend+1.45*cord),z]
 }
 // Each row stores z, centre, radii and an optional cross-slope.
 function loft(sections,detail={},m=skin){
   const {joints=[],bed,tilt=0,flex,palm=false,folds=0,rows=62}=detail
   const start=sections[0][0],length=sections.at(-1)[0]-start
   function pt(theta,z,offset=0){
     let [,cx,cy,rx,ry,roll]=sample(sections,z)
     const side=cos(theta),top=sin(theta),dorsal=max(0,top)
     let x=side*rx,y=top*ry,tone=.76+.244*top,red=0,blue=0
     if(palm){
       const broad=S(z,15,36)*(1-S(z,83,115))
       y*=1+broad*(sqrt(1+side*side)-1)
       for(let i=0;i<4;i++){
         const at=36+i*3,k=gauss((z-at)/14)
         const u=(x+29-i*20-(z-at)*(.136-i*.087))/(7.5-.45*i)
         const mound=k*gauss(u),cord=gauss((z-68)/32)*gauss(2.1*u)
         y+=(3.25*mound+1.3*cord)*dorsal
         tone-=.15*k*gauss(u+1.28)*dorsal
         red+=.16*mound
       }
       const vein=gauss((x+10+7*sin(.06*z-.94))/2.8)*gauss((z-92)/32)*dorsal
       y+=.75*vein+.56*gauss((z-111)/9)*sin(6*theta+.1*z)
       red-=.17*vein;blue+=.08*vein
     }
     for(const q of joints){
       const n=z-q-.83*cos(4*theta)-.23*sin(12*theta)
       const c=(gauss(n/.82)+.63*gauss((n+2.3)/.82)+.35*gauss((n-2.45)/.7))*dorsal
       const blush=gauss(n/6)
       tone-=.34*c+.072*blush;red+=.19*blush;y-=.59*c
     }
     if(folds){
       let d=sin(7*theta+z*.056)+.33*sin(17*theta-.05*z)+.45*sin(3*theta+.137*z)
       let seam=gauss((z-152)/2.1)+gauss((z-191)/2.7)
       x+=side*(folds*d+seam);y+=top*(folds*d+seam)
       tone+=.1*d-.38*seam
     }
     if(bed){
       const a=(z-bed[0])/bed[1],b=(theta-PI/2-tilt)/bed[2]
       const border=gauss((Math.pow(a**4+b**4,.25)-1)/.14)
       const flesh=gauss((z-start)/17)
       const bounce=flex===reach?max(0,-top)*flesh:0
       tone-=.33*border+.087*flesh-.13*bounce
       red+=.19*flesh+.17*border+.64*bounce
       blue+=.08*flesh-.12*bounce
       y+=.18*border*top;x+=.18*border*side
       tone-=.14*gauss((z-16)/15)*(1-dorsal)
     }
     let px=cx+x+side*offset,py=cy+y+top*offset+(roll||0)*x
     if(palm){
       if(z>8&&z<83){
         // Wrap over the radiused back edge and leave room for the pilot lamp.
         const r=max(abs(px)-39.5,0),rear=max(0,z-68)
         const back=45.5+sqrt(max(0,225-r*r-rear*rear))
         const lamp=1.1*(1-S(abs(z-53),1.3,4.4))*(1-S(abs(px),10.9,17.5))
         py=max(py,back-.08+lamp)
       }
     }else if(bed&&abs(tilt)>.8&&z<83&&py<60.5){
       // Side pads grip the case where it rolls over into the rear bevel.
       const dy=max(abs(py-42)-3.5,0),dz=max(abs(z-31)-37,0)
       const curve=39.5+sqrt(max(0,225-dy*dy-dz*dz))
       const edge=py<28?54:py<35?53.5:0
       const ribs=py>=32&&py<=44&&z>3&&z<53.4?54.85:0
       px=Math.sign(px)*max(abs(px),max(curve,edge,ribs)-.08)
     }else if(bed&&z<-24&&px>0){
       const face=57.47+(z+45)*slope
       const ridges=S(px,12.6,14.5)*S(-z,38,40)*(1-S(-z,48.5,51))
       py=max(py,face,face+(58.2-face)*ridges)
     }
     if(m===skin&&z>7&&z<48){
       const web=S(z,7,18)*(1-S(z,34,48))*S(py,72,85)
       tone+=(.82+.18*S(py,77,91)-tone)*web
       red+=(.11*gauss((z-35)/16)-red)*web
     }
     return [px,py,z,tone+red,tone,tone+blue]
   }
   patch((u,v)=>pt(2*PI*u,start+length*(bed||folds?v*v*(2-v):v)),m,palm?52:28,rows,flex)
   if(bed){
     const [mid,half,wide]=bed
     patch((u,v)=>{
       const t=v*2-1,j=2*u-1
       const z=mid+half*t,arc=wide*Math.pow(max(0,1-t**4),.29)
       const edge=(1-t**4)*(1-j**4)
       const [x,y,d]=pt(PI/2+tilt+j*arc,z,-.14+.36*S(edge,0,.31)+.34*edge)
       const tip=1-S(t,-.82+.13*j*j,-.64+.13*j*j)
       const moon=S(t,.48+.54*j*j,.78+.54*j*j)
       const warmth=.78+.22*S(edge,0,.58)
       return [x,y,d,warmth+.12*tip,warmth+.42*tip+.21*moon,warmth+.46*tip+.24*moon]
     },nail,14,21,flex,false)
   }
 }
 loft([[9,-3,74,0,0,-.04],[16,-2,75,29,7,-.04],[24,-1,76,39,12,-.052],
   [36,-1,77,44,15.9,-.078],[50,-1,77,47,17.4,-.077],[66,1,76,48,17.8,-.07],
   [75,3,73,48,19,-.06],[83,6,64,46,24,-.05],[94,9,48,43,29,-.047],
   [112,14,32,38,27,-.012],[126,20,26,34,26,0],[149,28,24,33,26,0],
   [174,37,28,34,26,0],[207,50,32,36,25,0]],{palm:true,flex:brace,rows:78})
 loft([[-55,-24,65.6,0,0],[-53,-24,65.5,5.9,4.85],[-49,-24,65.5,8.35,7.9],
   [-44,-24.2,66,8.9,8.6],[-37,-24.5,68.6,8.55,8.3],[-30,-25,72.8,8.85,8.35],
   [-21,-25.5,77.2,8.5,8.5],[-9,-26.2,81,10,9.95],[3,-27,80.5,9.65,10],
   [17,-28.5,80,10.75,11],[28,-28,80,11.2,11.6],[38,-27.5,79,10.4,10.6],
   [47,-26,77,6,5]],{flex:reach,bed:[-44.6,6.55,.76],tilt:.07,joints:[-31,-9],rows:76})
 loft([[-59.4,12,65.5,0,0],[-57,12,65.3,6,5.1],[-52,11.7,65.25,8.6,8.25],
   [-46,10.8,65.95,9.1,8.9],[-37,9,70,8.75,8.2],[-30,7.4,74.5,9.3,8.35],
   [-21,5,77.6,9,8.8],[-10,1,81,10.35,10],[4,-3,81,10.25,10.1],
   [21,-6.8,80.5,11.1,11.6],[31,-8,80.1,11,11.6],[45,-9,77,7,8]],
   {flex:brace,bed:[-48.1,7.15,.735],joints:[-32,-9],tilt:-.04,rows:69})
 loft([[-46,33,65,0,0],[-43.5,33,65,5.6,5],[-39,32.7,65.8,8.35,8.15],
   [-34,32.4,66.7,8.7,8.6],[-26,31.7,69.9,8.15,7.9],[-20,31,72,8.4,8.1],
   [-10,28,75,8.15,8.3],[1,25,77,9.4,9.25],[14,21,77,9.5,9.68],
   [27,15,77,10.8,11],[42,12,76,9,8]],{bed:[-35.7,6.15,.72],tilt:-.16,joints:[-23,1]})
 loft([[-14,62,32,0,0],[-11,62,33,5.7,6],[-3,62.2,39,8.2,9.25],[7,62.3,47,8.1,9.8],
   [16,59.1,55,7.9,9.8],[25,51.7,64,8.7,10.6],[34,40.6,71,10.1,11.2],
   [44,33,73,10.7,11.5],[58,27,74,6,6]],{bed:[-2.6,6.6,.73],tilt:-.99,joints:[9,25],rows:49})
 loft([[-9,-64,23,0,0],[-5,-64,23,8.2,8.5],[2,-65.5,23,11.5,12.1],
   [13,-66,23,12.3,13.1],[25,-65,26,11.2,12.1],[35,-66,30,11.8,13.2],
   [46,-66.7,35,12.2,15.6],[60,-66.1,41,12.3,17],[70,-65,47,13,18],
   [80,-56,52,15,21],[89,-37,49,21,23],[102,-18,42,21,21],[116,1,31,10,9]],
   {bed:[5,8.3,.75],tilt:1.05,joints:[23,51]})
 loft([[148,29,26,31,23],[149,29,26,39,29],[153,30,26,40,30],[183,41,29,42,32],
   [195,46,32,42,31],[199,47,34,46,32],[213,52,38,53,35],[232,58,40,49,38],
   [250,62,42,53,38],[286,73,43,58,42],[375,103,42,60,45],[448,125,44,54,42],
   [540,154,31,65,54],[710,226,-18,79,59],[952,256,-184,70,72]],{folds:2.4,rows:64},cloth)
 const band=mat(0xd49b52,.52,.3,{vertexColors:true})
 loft([[7,23.4,77,9.24,9.14],[7.5,23.25,77,10.21,10.03],[8.2,23,77,10.37,10.27],
   [8.8,22.8,77,10.21,10.12],[12.2,21.8,77,10.4,10.2],[12.9,21.5,77,10.64,10.42],
   [13.55,21.2,77,10.55,10.18],[14,21,77,9.28,9.35]],{rows:23},band)

 // Clip the contact patches to the switch faces and the desk. The arm can
 // move independently of the mouse as the player gets up from the chair.
 const sh=paint(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'#250d05fc');g.addColorStop(.37,'#281307b5')
   g.addColorStop(.68,'#451f123e');g.addColorStop(1,'#50211300')
   c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 function contact(x,y,z,w,d,opacity,tilt=0){
   const o=mesh(root,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false,opacity}),x,y,z)
   o.castShadow=o.receiveShadow=false
   o.rotation.x=-PI/2-tilt
   o.userData.density=opacity
   o.onBeforeRender=()=>{o.material.opacity=o.userData.density*(1-S(abs(root.position.z-.4),0,.002))}
   return o
 }
 contact(0,60.75,24,89,81,.84)
 contact(-21,60.72,16,41,49,.55)
 contact(13,57.63,-46,22,50,.86,.066)
 contact(31,58.13,-38,28,36,.82,.066)
 contact(-65,.28,28,55,133,.79)
 contact(64,.27,27,52,138,.66)
 contact(7,.26,84,144,85,.93)
 contact(28,-5.6,159,152,112,.95)
 const finger=contact(-24,58.21,-45,36,43,.94,.066)
 const update=(time,click=0,hesitate=0)=>{
   const press=clamp(click,0,1),up=clamp(hesitate,0,1)*(1-S(press,0,.1))
   for(const p of animated){
     const weights=p.morphTargetInfluences
     if(weights.length===3){
       // A quadratic path through a bent joint before the tip clears.
       weights[0]=up*up;weights[1]=press;weights[2]=2*up*(1-up)
     }else{
       weights[0]=S(up,.08,1);weights[1]=S(press,.04,.96)
     }
   }
   if(button)button.position.y=.052-.001*stroke*press
   finger.position.y=58.21-stroke*press-2.4*up*slope
   finger.position.z=-45-2.4*up
   finger.scale.set(1+.13*up,1+.12*up,1)
   finger.userData.density=.95-.68*up
 }
 update.root=root
 return update
}
