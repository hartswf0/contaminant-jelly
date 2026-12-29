import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const TAU=2*Math.PI, vec=T.Vector3, sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=sat(x),x*x*(3-2*x));
const mat=(color,roughness=.66,metalness=0,props={})=>new T.MeshStandardMaterial({color,roughness,metalness,...props});
let plumage,cloth,iris;
// Procedural dye, barb and weave patterns in the material coordinates of the loft.
function maps(){
 if(plumage)return;
 let seed=19271;
 function rnd(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 function pattern(w,h,fn){
   let pix=new Uint8ClampedArray(w*h*4);
   for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
     const rgb=fn(i/w,j/h);pix[k++]=rgb[0];pix[k++]=rgb[1];pix[k++]=rgb[2];pix[k++]=255
   }
   let t=new T.DataTexture(new Uint8Array(pix.buffer),w,h);
   t.generateMipmaps=true;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t;
 }
 const dye=[[77,85,106],[91,105,124],[109,126,144],[91,111,129],[65,88,105],[43,102,101],[48,129,117],[62,101,122],[103,78,119],[78,73,98],[111,119,143],[151,157,174],[126,137,157]];
 function rand(x,y){let k=Math.imul(x,0x1f123bb5)+Math.imul(y,0x59c3af2d)|0;k=Math.imul((k^(k>>>15)),0x45d9f3b);return ((k^k>>>16)>>>0)/4294967296}
 function feather(u,v,rows,cols){
   let a=u*rows,b=v*cols+0.11*Math.sin(a*1.2+v*TAU*4);
   let j=Math.floor(a),k=Math.floor(b+j*.5);
   let d=b+j*.5-k-.5, f=a-j-.36*d*d*4;
   if(f<0){j--; k=Math.floor(b+j*.5);d=b+j*.5-k-.5;f=a-j-.36*d*d*4}
   let r=rand(j,(k+cols)%cols);
   let stroke=Math.sin(d*50+f*Math.sign(d)*6+r*2);
   return 1+(r-.5)*.49+.23*f-.13-.20*smooth((f-.83)*6)-.17*d*d+stroke*.045+.14*Math.exp(-d*d*750)
 }
 plumage=pattern(256,384,(u,v)=>{
   let x=u*(dye.length-1),s=Math.sin(TAU*v),chest=smooth((u-.27)*7);
   x=sat((x+s*.35*Math.sin(u*6)+.22*Math.cos(v*TAU*3))/(dye.length-1))*(dye.length-1);
   let ix=Math.min(dye.length-2,Math.floor(x)),w=x-ix;
   let a=feather(u,v,45,83), b=feather(u,v,19,39);
   let q=1+(a-1)*(.59-.34*chest)+(b-1)*chest*1.24+(rnd()-.5)*.17;
   return dye[ix].map((c,k)=>q*(c+(dye[ix+1][k]-c)*w))
 });
 cloth=pattern(256,256,(u,v)=>{
   const x=Math.sin(TAU*u*116),y=Math.sin(TAU*v*82);
   let t=.88+.095*x+.07*y+.10*x*y+.20*(rnd()-.5)+.04*Math.sin(TAU*v*4+.8*Math.sin(u*TAU));
   return [251*t,242*t,225*t]
 });
 iris=pattern(512,512,(u,v)=>{
   let x=u-.5,y=v-.5,r=2*Math.sqrt(x*x+y*y),phi=Math.atan2(y,x);
   let ridges=.85+.25*rand(Math.floor(phi*27),1)+.1*Math.sin(phi*96+r*4)+.17*(rnd()-.5);
   let q=ridges*(1-.65*smooth((r-.74)*4))*(.91+.12*Math.sin(182*phi+r*6+2*Math.cos(phi*33))+.11*rand(Math.floor(161*phi+3*r),1));
   return [255*q, (196-110*r)*q, (83-65*r)*q]
 });
}
// Section [x, y centre, y radius, z radius], local Y at the dorsal seam.
function form(keys,stacks=4,sides=36,fuzz=0){
 const pairs=(keys.length-1)*stacks, stride=sides+1, P=[],UV=[],I=[];
 for(let j=0;j<=pairs;j++){
   let t=j/stacks, n=Math.min(keys.length-2,Math.floor(t)), w=t-n;
   const [x,y,h,r]=keys[n].map((v,d)=>{
     let a=keys[Math.max(0,n-1)][d],b=keys[n+1][d],c=keys[Math.min(n+2,keys.length-1)][d];
     return v+.5*w*(b-a+w*(2*a-5*v+4*b-c+w*(3*(v-b)+c-a)))
   });
   for(let k=0;k<=sides;k++){
     let phi=k/sides*TAU;
     let bump=fuzz*(.65*Math.cos(13*phi+Math.sin(x*1.38))+.27*Math.cos(21*phi-.5*x))*(.6+.4*Math.cos(1.2*x));
     P.push(x,y+Math.cos(phi)*(h+bump),Math.sin(phi)*(r+bump)); UV.push(j/pairs,k/sides);
     let i=j*stride+k;if(j<pairs&&k<sides) I.push(i,i+1,i+stride,i+1,i+stride+1,i+stride)
   }
 }
 let g=new T.BufferGeometry;
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
 g.setIndex(I); normals(g,sides);return g;
}
function normals(g,sides){
 g.computeVertexNormals();
 const a=g.attributes.normal.array,s=3*sides;
 for(let j=0;j<a.length;j+=s+3)for(let k=0;k<3;k++){
   let idx=j+k;a[idx]=a[idx+s]=(a[idx]+a[idx+s])*.5
 }
}
function mesh(p,g,m){
 let result=new T.Mesh(g,m);p.add(result);
 result.castShadow=true; result.receiveShadow=true;return result
}
function ball(p,m,x,y,z,w,h,d,n=18){
 let o=mesh(p,new T.SphereGeometry(1,n,Math.ceil(n*.72)),m);o.scale.set(w,h,d);o.position.set(x,y,z);return o
}
function batch(p){
 let jobs=new Map;
 for(let m of p.children)if(m.isMesh){
   m.updateMatrix();let list=jobs.get(m.material)||[];
   list.push(m);jobs.set(m.material,list)
 }
 for(let [material,parts] of jobs)if(parts.length>1){
   let set=parts.map(m=>m.geometry.applyMatrix4(m.matrix));
   mesh(p,mergeGeometries(set),material);
   for(let m of parts){p.remove(m);m.geometry.dispose()}
 }
}
function jacket(root,i){
 let tan=mat([0xdbc198,0xcbb592,0xe0c79d][i%3],.94,0,{map:cloth});
 let piping=mat(0xd8c29d,.79),welt=mat(0x7a5840),leather=mat(0x51342b,.45),hardware=mat(0xb79660,.32,.78);
 const body=[[11.8,-2.83,4.32,4.22],[12.5,-2.89,4.69,4.52],[14.3,-3,5.22,5],[16,-3,5.4,5.35],[18,-3,5.4,5.4],[20,-3,5.4,5.18],[22.4,-2.96,4.91,4.62],[24.9,-2.9,4.34,4.04],[26,-2.81,3.82,3.66],[27.82,-2.7,2.57,3.2],[28,-2.68,2.46,3.17],[28,-2.68,.03,.03]];
 mesh(root,form(body,3,40,.115),tan);
 function band(x,y,h,r,width,m,thick=.15){
   let ring=form([[-width/2,0,h-.18,r-.18],[-width*.49,0,h+thick*.78,r+thick*.78],[-width*.43,0,h+thick,r+thick],[width*.43,0,h+thick,r+thick],[width*.49,0,h+thick*.78,r+thick*.78],[width/2,0,h-.18,r-.18]],1,32);
   mesh(root,ring,m).position.set(x,y,0)
 }
 band(11.95,-2.78,4.52,4.43,.57,piping,.16);
 band(12.36,-2.84,4.67,4.49,.17,welt,.04);
 band(27.75,-2.7,2.8,3.23,.37,piping,.1);
 for(let [idx,dir] of [[2,.16],[6,-.23]]){
   const [x,y,h,r]=body[idx];band(x,y,h+.04,r+.05,1.19,leather,.2);
   for(let side of [-1,1]){
     band(x+side*.48,y,h+.25+side*.48*dir,r+.26+side*.48*dir,.09,welt,.05)
     for(let k of [-1,1])ball(root,hardware,x,y+k*.56,side*(r+.25),.176,.175,.095,10)
   }
 }
 for(let s of [-1,1]){
   let curve=new T.CatmullRomCurve3(body.slice(0,-1).map(([x,y,h,r])=>new vec(x,y+h*.25,s*(r*.969+.03))));
   mesh(root,new T.TubeGeometry(curve,36,.067,8,false),piping)
 }
 const dark=mat(0x2f3543,.65), slate=mat(0x576071,.73),tip=mat(0x828c9b,.75);
 for(let j=-5;j<=5;j++){
   let len=6.45-.058*j*j, z=.51*j,dy=.11*j-.025*j*j;
   let f=form([[0,0,.15,.34],[2,0,.16,.58],[len-.7,0,.105,.55],[len-.22,-.03,.085,.41],[len,-.05,.025,.04]],2,8);
   let a=mesh(root,f,dark);a.position.set(26.5,-2.5+dy,z);a.rotation.set(.22,.024*j,-.062+.009*j);
   let t=mesh(root,form([[0,0,.21,.53],[1,0,.23,.58],[len*.56,0,.16,.59],[len*.59,0,.099,.54]],2,8),slate);t.position.copy(a.position);t.rotation.copy(a.rotation);
   let line=ball(root,tip,26.5+.42*len,-2.34+dy-.025*len,z-.012*j*len,len*.38,.026,.031,8);line.rotation.copy(a.rotation)
 }
}
export function bird(i=0){
 maps();
 const root=new T.Group,head=new T.Group,wire=new vec;
 root.name='Pigeon '+(i+1);root.add(head);
 jacket(root,i);batch(root);
 let shade=[0xffffff,0xd2d8e0,0xffefdc][i%3];
 const mantle=mat(shade,.52,.13,{map:plumage});
 mantle.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float sheen=(1.-abs(dot(normal,normalize(vViewPosition))));
    float neckMask=smoothstep(.30,.5,vMapUv.x)*(1.-smoothstep(.69,.91,vMapUv.x));
    outgoingLight+=neckMask*sheen*sheen*mix(vec3(.02,.12,.075),vec3(.11,.018,.105),smoothstep(.25,.84,sheen));
    #include <opaque_fragment>
   `);
 };
 const profile=[
   [1.88,.94,.14,.19],[2.2,.95,.61,.76],[2.56,1.28,.98,1.17],
   [2.93,1.57,1.28,1.57],[3.51,1.65,1.64,1.91],[4.19,1.58,1.96,2.07],
   [5.04,1.41,2.13,2.17],[5.98,1.02,2.36,2.27],[6.85,.55,2.54,2.38],
   [7.56,-.07,2.76,2.55],[8.34,-.91,3.17,2.94],[9.08,-1.64,3.6,3.39],
   [9.93,-2.14,3.95,3.78],[10.78,-2.5,4.15,4.07],[11.81,-2.73,4.32,4.19],
   [12.9,-2.83,4.54,4.36],[13.4,-2.85,4.57,4.37]
 ];
 const skin=form(profile,3,32),shape=mesh(root,skin,mantle);
 shape.name='Flexible neck'; shape.frustumCulled=false;
 const att=skin.attributes.position,rest=att.array.slice();
 const upper=mat(0x4c515b,.33),lower=mat(0x323341,.42),ivory=mat(0xefe8d8,.72),black=mat(0x100f14,.51),rim=mat(0x928782,.8);
 const pupil=mat(0x100c11,.14),spec=new T.MeshBasicMaterial({color:0xffffff});
 const gold=mat(0xf7b844,.23,.66,{emissive:0x472702});
 const top=[[0,0,0,0],[.14,.199,.12,.14],[.52,.484,.242,.295],[1.21,.791,.34,.49],[1.94,1,.397,.66],[2.65,.94,.439,.85],[3.03,.88,.21,.94]];
 mesh(head,form(top,4,18),upper);
 mesh(head,form([[.07,.053,.013,.018],[.4,.135,.074,.183],[1.14,.269,.134,.444],[1.9,.447,.18,.649],[2.72,.59,.249,.905]],4,20),lower);
 for(let s of [-1,1]){
   let a=ball(head,ivory,1.96,1.36,s*.326,.712,.299,.332);a.rotation.z=.308;
   let nostril=ball(head,lower,1.67,1.15,s*.596,.15,.06,.05);nostril.rotation.z=.28;
   let lid=new T.Group;head.add(lid);
   lid.position.set(4.08,1.66,s*2.055);
   lid.rotation.set(-s*.07,s===1?-.165:Math.PI+.165,0);
   ball(lid,black,0,0,-.045,.526,.501,.127,18);
   let edge=mesh(lid,new T.TorusGeometry(.452,.051,8,44),rim);edge.scale.y=.97;
   ball(lid,black,0,0,.032,.399,.386,.118,18);
   let irisDisk=mesh(lid,new T.CircleGeometry(.362,44),mat(0xffffff,.45,0,{map:iris,emissive:0x522100}));irisDisk.position.z=.141;
   ball(lid,pupil,0,0,.138,.169,.169,.059);
   ball(lid,spec,-.087*s,.099,.195,.042,.042,.023,10);
   ball(lid,spec,-.013*s,.145,.182,.016,.016,.013,8);
   for(let c of [...lid.children]){c.updateMatrix();lid.updateMatrix();c.applyMatrix4(lid.matrix);head.add(c)}
   head.remove(lid)
 }
 batch(head);
 let cap=mesh(head,form([[0,0,0,0],[.13,.179,.165,.175],[.45,.379,.341,.329],[.76,.491,.379,.44],[.8,.495,.351,.421]],4,20),gold);
 // Smooth contact at the shoulders while limiting axial compression on retraction.
 const blend=new Float32Array(att.count),throat=new Float32Array(att.count);
 for(let n=0;n<att.count;n++){
   const x=rest[3*n],w=sat((x-5.04)/6.94);
   blend[n]=1-w+.10*Math.sin(w*TAU)/TAU;
   // The column bends under the jaw as the beak withdraws. Spread compression over the crop.
   const lower=.5-.5*Math.cos((n%33)*TAU/32);
   const f=sat((x-4.95)/6.95);
   throat[n]=Math.sin(f*Math.PI)*(.03-.505*lower*lower);
 }
 function recompute(){
   const a=att.array,b=skin.attributes.normal.array;
   for(let j=0;j<a.length;j+=99)for(let k=0;k<=96;k+=3){
     const i=j+k,u=k===96?j+3:i+3,v=k===0?j+93:i-3,t=j===0?i:i-99,h=j===a.length-99?i:i+99;
     const x=a[u]-a[v],y=a[u+1]-a[v+1],z=a[u+2]-a[v+2];
     const l=a[h]-a[t],m=a[h+1]-a[t+1],n=a[h+2]-a[t+2];
     let nx=y*n-z*m,ny=z*l-x*n,nz=x*m-y*l,len=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-20);
     b[i]=nx*len;b[i+1]=ny*len;b[i+2]=nz*len
   }
   skin.attributes.normal.needsUpdate=true;
 }
 function pose(gap,y,z,time,electric=false,resting=0){
   spec.color.setScalar(1-resting*.985);
   head.position.set(gap,y,z);
   head.rotation.set(.042*Math.sin(2.15*time+i*1.9),.112*z,-.081*y+.193*resting+.023*Math.min(1,gap/3),'YXZ');
   head.updateMatrix();
   wire.set(.51,.748,0).applyMatrix4(head.matrix);
   cap.visible=!!electric;
   const A=att.array,m=head.matrix.elements;
   for(let k=0;k<A.length;k+=3){
     let x=rest[k],u=rest[k+1],v=rest[k+2],w=blend[k/3];
     
     A[k]=x+gap*throat[k/3]+(m[0]*x+m[4]*u+m[8]*v+gap-x)*w;
     A[k+1]=rest[k+1]+(m[1]*x+m[5]*u+m[9]*v+y-u)*w;
     A[k+2]=rest[k+2]+(m[2]*x+m[6]*u+m[10]*v+z-v)*w;
   }
   att.needsUpdate=true;recompute();
 }
 pose(3,0,0,0,false);return {root,pose,wire,head}
}
