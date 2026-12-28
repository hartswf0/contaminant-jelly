import * as T from 'three'

// Original break-bulk steamer. Waterline at y=0, bow at +52m.
// Construction is batched by finish so every fitting still belongs to the vessel.
export function steamer(){
 const group=new T.Group();group.name='Merchant steamer'
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const bins=new Map(),rawColor=new T.Color()
 const hullColors=new Set([0x253541,0x9e4330,0x773328,0x172631])
 const timberColors=new Set([0xb58d5e,0x887152,0x836647,0x886f51,0x776855,0x82735a,0x8e7b5f])
 const lightColors=new Set([0xffc869,0xffe8aa,0xef4f28,0x3edd94])
 function tri(a,b,c,color){
  let type=hullColors.has(color)?'riveted hull':timberColors.has(color)?'deck planks':lightColors.has(color)?'lamps':color===0x182e39?'glazing':color===0x495454||color===0xc38a3e?'fittings':'paint'
  if(!bins.has(type))bins.set(type,{p:[],col:[],uv:[]})
  let out=bins.get(type)
  rawColor.setHex(color)
  for(let v of [a,b,c]){
    out.p.push(v.x,v.y,v.z)
    out.col.push(rawColor.r,rawColor.g,rawColor.b)
    if(type==='riveted hull')out.uv.push(v.x/18,(v.y-.76)/6)
    if(type==='deck planks')out.uv.push(v.x/11,(v.z+.037)/4)
  }
 }
 const panel=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)}
 function box(q,r,col){
   let v=[]
   for(let i=0;i<8;i++)v.push(V(q.x+(i&1?.5:-.5)*r.x,q.y+(i&2?.5:-.5)*r.y,q.z+(i&4?.5:-.5)*r.z))
   for(let i of [1,2,4])for(let j of [0,i]){
    let k=i===4?1:i*2,l=7-k-i
    panel(v[j],v[j+k],v[j+k+l],v[j+l],col)
   }
 }
 function cone(a,b,r,R,col,n=12){
  let axis=b.clone().sub(a).normalize(),u=V().crossVectors(axis,Math.abs(axis.y)>.9?V(0,0,1):V(0,1,0)).normalize(),v=V().crossVectors(axis,u),l=u
  for(let i=1;i<=n;i++){
   let th=2*Math.PI*i/n,h=u.clone().multiplyScalar(Math.cos(th)).addScaledVector(v,Math.sin(th))
   let a0=a.clone().addScaledVector(l,r),a1=a.clone().addScaledVector(h,r),b0=b.clone().addScaledVector(l,R),b1=b.clone().addScaledVector(h,R)
   panel(a0,a1,b1,b0,col);tri(a,a1,a0,col);tri(b,b0,b1,col);l=h
  }
 }
 const rod=(a,b,r,col,k=8)=>cone(a,b,r,r,col,k)
 const cable=(a,b,r,col)=>rod(a,b,r,col,4)
 const post=(x,y,z,h,r,col)=>rod(V(x,y,z),V(x,y+h,z),r,col,6)
 const bulk=(x,h,z,length,ht,width,col)=>box(V(x,h+ht*.5,z),V(length,ht,width),col)
 const shell=0x253541, sheer=0x172631, boot=0x9e4330, water=0x773328;
 const ivory=0xe5dcc3, shade=0xb5ae99, teak=0xb58d5e, brass=0xc38a3e;
 const tar=0x242c32, steel=0x495454, rails=0xd2c6a8, glass=0x182e39;
 // x, deck half-breadth, main-deck sheer, keel rake, breadth ratio at keel.
 const st=[
 [-52,.13,5.78,6.5,.18],[-51.6,2.28,5.70,6.2,.25],[-50.55,3.8,5.59,5.7,.27],
 [-49,4.65,5.49,4.9,.33],[-46,5.60,5.34,3.5,.43],[-42,6.29,5.18,2.1,.54],
 [-37,6.85,5.04,.9,.63],[-31,7.18,5,.3,.76],[-24,7.30,5,0,.82],
 [-16,7.30,5,0,.86],[-8,7.30,5,0,.86],[0,7.30,5,0,.86],[8,7.30,5,0,.86],
 [16,7.30,5,0,.84],[24,7.17,5,0,.79],[30,6.84,5.05,-.15,.75],
 [35,6.17,5.15,-.31,.70],[39,5.28,5.32,-.55,.61],[42,4.38,5.51,-.80,.52],
 [45,3.27,5.8,-1.06,.45],[48,1.94,6.16,-1.41,.34],
 [50,.95,6.46,-1.72,.30],[52,.06,6.8,-2.10,.30]].map(([x,w,y,dx,kw])=>({x,w,y,dx,kw}));
 const n=st.length;
 const p=(j,k,s)=>{
   const a=st[j];let z=a.w*s;let z0=a.kw;
   let f=(a.x<-32)?(1-z0)*.67:(1-z0)*.24;
   switch(k){
   case 0:return V(a.x+a.dx,-4.4,z*z0);
   case 1:return V(a.x+a.dx*.89,-3.1,z*(z0+.56*(1-z0)));
   case 2:return V(a.x+a.dx*.64,-1.12,z*(1-f*.85));
   case 3:return V(a.x+a.dx*.46,.54,z*(1-f*.67));
   case 4:return V(a.x+a.dx*.43,.78,z*(1-f*.625));
   case 5:return V(a.x,a.y-.21,z);
   case 6:return V(a.x,a.y,z);
   case 7:return V(a.x,a.y+.74,z);
   default:return V(a.x,a.y+.89,z);
   }
 };
 const colors=[water,boot,boot,0x5b312b,shell,0xbcb29c,sheer,rails];
 for(let j=1;j<n;j++){
   panel(p(j-1,0,-1),p(j,0,-1),p(j,0,1),p(j-1,0,1),water);
   panel(p(j-1,6,1),p(j,6,1),p(j,6,-1),p(j-1,6,-1),teak);
   for(let s of [-1,1]){
     for(let k=0;k<8;k++)if(!(s===-1&&k===4&&st[j].x>=16&&st[j].x<=24))panel(p(j-1,k,s),p(j,k,s),p(j,k+1,s),p(j-1,k+1,s),colors[k]);
     let a=p(j-1,6,s), b=p(j,6,s);
     let d=V(0,.035,-s*.45);
     let e=V(0,.035,0);
     panel(a.clone().add(e),b.clone().add(e),b.clone().add(d),a.clone().add(d),steel);
   }
 }
 for(let j of [0,n-1])for(let k=0;k<8;k++) panel(p(j,k,-1),p(j,k,1),p(j,k+1,1),p(j,k+1,-1),colors[k]);
 // Coamings, slatted hatch boards held down by battens, and side passages.
 for(let i=0;i<4;i++){
   let x= i==0?-34.4:i==1?-18.2:i==2?14.6:31.1;
   let l= i==0?10.9:i==1?10.7:i==2?10.8:11.7;
   bulk(x,4.91,0,l,1.30,8.1,0x584a39);
   bulk(x,6.2,0,l+.20,.19,8.25,0x3c4142);
   bulk(x,6.39,0,l-.25,.13,7.92,i%2?0x82735a:0x8e7b5f);
   for(let k=-3;k<=3;k++)bulk(x+k*l/7,6.52,0,.115,.044,7.98,0x433f36);
   for(let s of [-1,1]){
     bulk(x,6.39,3.95*s,l+.08,.16,.19,shade);
     for(let j of [-1,1])bulk(x+j*l*.44,5.12,s*4.12,.26,.96,.23,steel);
   }
 }
 // Amidships bridge, accommodation, boat deck, and winged wheelhouse.
 bulk(-1.2,4.95,0,18.9,2.68,11.75,shade);
 bulk(-1.2,7.63,0,19.9,.25,13.79,ivory);
 bulk(-1.2,7.88,0,19.58,.07,13.46,0x887152);
 bulk(-1.1,7.95,0,16.85,2.52,7.7,ivory);
 bulk(-1.1,10.47,0,17.3,.28,8.27,shade);
 bulk(-1.1,10.75,0,17.05,.08,8.08,0x836647);
 bulk(3.62,10.83,0,6.95,2.28,8.17,ivory);
 bulk(4.12,13.11,0,7.80,.26,13.69,ivory);
 bulk(4.12,13.37,0,7.51,.10,13.45,0x886f51);
 bulk(4.65,13.47,0,4.52,2.16,8.42,ivory);
 bulk(4.65,15.63,0,5.2,.23,8.95,shade);
 bulk(4.65,15.86,0,4.78,.07,8.63,0x776855);
 for(let j=-4;j<=4;j++)bulk(6.937,14.36,j*.90,.07,.88,.752,glass);
 for(let j=-3;j<=3;j++)bulk(7.12,11.8,j*1.04,.06,.64,.64,j===-2?0xffe8aa:glass);
 for(let s of [-1,1]){
   for(let j=0;j<10;j++){
     let x=-9.37+1.78*j;
     bulk(x,6.15,s*5.89,.57,.52,.06,(j===2||j===7)?0xffc869:glass);
     bulk(x-.75,5,s*6.77,.088,2.63,.088,shade);
   }
   for(let j=0;j<8;j++){
     let x=-8.2+2.1*j;
     if(j==3||j==6)bulk(x,7.96,s*3.881,.85,2,.10,0x493a2b);
     else bulk(x,9.06,s*3.88,.74,.63,.07,glass);
   }
   for(let j=0;j<4;j++){
     bulk(.88+j*1.74,11.81,s*4.107,.85,.62,.066,glass);
     bulk(3.04+j*1.09,14.36,s*4.23,.84,.86,.06,glass);
   }
   bulk(4.12,13.47,6.75*s,7.79,.89,.14,ivory);
   bulk(7.92,13.47,3.35*s,.18,.89,6.71,ivory);
   bulk(7.92,14.36,3.34*s,.2,.08,6.72,brass);
   bulk(7.99,14.1,s*6.7,.34,.35,.38,s==1?0x3edd94:0xef4f28);
   // Outer boat deck rails and stays.
   for(let k=0;k<=8;k++)bulk(-10.95+k*2.42,7.92,s*6.78,.072,.93,.072,rails);
   for(let y of [8.39,8.84])bulk(-1.29,y,s*6.78,19.56,.07,.074,rails);
   for(let j=0;j<4;j++)bulk(1.11+j*1.99,7.95,s*6.5,.16,5.16,.16,shade);
   // Slung orange clinker-built boats, two davits apiece.
   for(let x of [-7.48,-1.0]){
     let z=s*5.37;
     for(let j of [-1,1]){
       let a=x+j*1.88;
       cable(V(a,7.95,s*4.33),V(a,10.96,s*4.54),.121,ivory);
       cable(V(a,10.96,s*4.54),V(a,11.56,s*5.7),.108,ivory);
       cable(V(a,11.56,s*5.7),V(a,9.79,z),.043,tar);
     }
     for(let k=1;k<=12;k++){
       let a=(k-1)*.52359878,b=k*.52359878;
       const boat=(f,w,y)=>{return V(x+Math.cos(f)*2.92*w,y,z+Math.sin(f)*.96*w);};
       let p0=boat(a,1,9.98),p1=boat(b,1,9.98);
       panel(boat(a,.63,9.06),boat(b,.63,9.06),p1,p0,0xc45524);
       panel(p0,p1,boat(b,.89,10.05),boat(a,.89,10.05),ivory);
       tri(boat(a,.89,10.05),boat(b,.89,10.05),V(x,10.15,z),0xd79e52);
     }
   }
 }
 // Raked stack with a recessed mouth, cap and painted company band.
 const funnel=y=>{return V(-4.65-(y-10.83)*.75/8.17,y,0);};
 cone(funnel(10.83),funnel(11.76),2.06,1.43,steel,16);
 rod(funnel(11.76),funnel(15.58),1.27,0xba4b30,20);
 rod(funnel(15.58),funnel(16.15),1.28,ivory,20);
 rod(funnel(16.15),funnel(16.95),1.27,0xb33d29,20);
 rod(funnel(16.95),funnel(18.83),1.27,tar,20);
 rod(funnel(18.83),funnel(19.0),1.34,steel,20);
 rod(funnel(19.0),funnel(19.025),1.13,0x111719,20);
 for(let s of [-1,1]){
   cable(funnel(17.19).add(V(0,0,s*1.22)),V(-9.1,10.82,s*3.83),.038,tar);
   cable(funnel(17.19).add(V(0,0,s*1.22)),V(-.5,10.82,s*3.84),.038,tar);
   for(let x of [-7.47,-2.43]){
     let z=s*2.24;
     post(x,10.8,z,2.39,.42,ivory);
     cone(V(x,13.15,z),V(x+.86,13.15,z),.48,.66,ivory,10);
     rod(V(x+.86,13.15,z),V(x+.88,13.15,z),.55,0x712e20,10);
   }
 }
 // Loading derricks and paired stationary winches.
 for(let h of [-1,1]){
   let x=h==1?22.6:-26.5;
   bulk(x,4.98,0,3.15,1.67,4.35,steel);
   bulk(x,6.65,0,3.34,.16,4.53,shade);
   cone(V(x,6.81,0),V(x-.36,18.46,0),.49,.29,brass,10);
   cone(V(x-.36,18.46,0),V(x-.53,23.48,0),.16,.094,brass,8);
   post(x-.53,23.48,0,.36,.16,tar);
   cable(V(x-.35,18,-2.86),V(x-.35,18,2.86),.105,brass);
   post(x-.29,16.08,0,.28,.82,shade);
   for(let s of [-1,1]){
     cable(V(x-.35,18,s*2.86),V(x-.50,22.63,0),.041,tar);
     for(let d of [-1,1]){
       let end=V(x+10.56*d,9.04,4.16*s),foot=V(x+.4*d,7.21,.26*s);
       rod(foot,end,.153,brass,6);
       cable(end,V(x-.31,16.85,s*.26),.049,tar);
       cable(end,V(end.x,5.35,s*4.87),.043,tar);
       cable(V(x-.3,16.54,s*.26),V(x+2.53*d,5.28,s*6.28),.046,tar);
       rod(V(x+1.42*d,5.69,2.69*s),V(x+1.42*d,5.69,4.11*s),.53,steel,7);
       bulk(x+1.42*d,5,3.45*s,1.37,.46,1.96,tar);
     }
   }
 }
 // Wireless aerial with center sag and topmast stays.
 cable(V(-27.03,23.48,0),V(-1.9,22.14,0),.042,tar);
 cable(V(-1.9,22.14,0),V(22.07,23.48,0),.042,tar);
 cable(V(-27.03,23.48,0),V(-49,6.4,0),.045,tar);
 cable(V(22.07,23.48,0),V(49,6.93,0),.045,tar);
 // Stern deckhouse, anchor windlass, foredeck breakwater.
 bulk(-45.29,5.19,0,6.51,2.17,7.15,ivory);
 bulk(-45.29,7.36,0,6.85,.23,7.45,steel);
 for(let s of [-1,1]){
   for(let j=0;j<3;j++)bulk(-47.69+2.38*j,6.13,s*3.59,.67,.58,.075,glass);
   cable(V(39.56,5.51,0),V(38.14,5.49,s*4.97),.23,steel);
   cable(V(39.56,6.04,0),V(38.14,6.02,s*4.97),.20,steel);
   rod(V(44.11,6.67,s*.28),V(44.11,6.67,s*2.14),.66,steel,7);
   cable(V(44.11,6.72,s*1.65),V(48.14,6.35,s*1.68),.125,tar);
   for(let j of [-1,1]){
     let x=j<0?-41.22:41.45;
     for(let k of [-1,1])post(x+.48*k,j<0?5.12:5.30,s*(j<0?5.3:3.59),1.18,.33,tar);
   }
 }
 bulk(44.1,5.55,0,2.18,.94,4.12,tar);
 post(50.4,6.53,0,3.21,.09,rails);
 post(-50.63,5.41,0,4.29,.087,rails);

 // Scuttles, brass collars and eyebrow drips on the nearly parallel topsides.
 for(let side of [-1,1]){
   for(let j=0;j<12;j++){
     if(side===-1&&j===11)continue
     const x=-13.5+j*2.45,y=3.74,z=side*7.25
     rod(V(x,y,z-side*.15),V(x,y,z+side*.106),.235,0xb6aa8a,12)
     rod(V(x,y,z+side*.106),V(x,y,z+side*.127),.177,j===5||j===9?0xffc869:glass,12)
     bulk(x,y+.235,z+.07*side,.58,.055,.21,steel)
   }
   // Bitts and fairleads on weather deck.
   for(let x of [-32,-16,17,29]){
     let z=side*5.86
     bulk(x,4.94,z,1.81,.29,.93,steel)
     for(let d of [-1,1]){
       post(x+.52*d,5.22,z,.55,.21,tar)
       post(x+.52*d,5.76,z,.11,.26,steel)
     }
   }
   for(let x of [-14,13]){
    let z=side*7.3
    for(let k=0;k<6;k++)bulk(x,.9+k*.26,z,.31,.096,.08,ivory)
   }
 }
 // Compass platform, running lights and saloon ladder.
 post(4.8,15.92,0,1.0,.26,brass)
 post(4.8,16.86,0,.36,.38,shade)
 for(let x of [-27.03,22.07])post(x,23.83,0,.23,.14,0xffe8aa)
 for(let s of [-1,1]){
   for(let x of [2.55,1.95])cable(V(x,8,s*4.03),V(x,10.92,s*4.19),.045,steel)
   for(let k=0;k<9;k++)bulk(2.25,8.18+k*.31,s*(4.05+.017*k),.65,.047,.096,steel)
 }
 function pattern(boards){
   const w=512,h=256,bytes=new Uint8Array(w*h*4)
   let seed=81532
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
     const row=boards?y>>4:y>>6
     const u=(x+row*59)&127,v=y&(boards?15:63)
     let value=233+12*rnd()+8*Math.sin(4.79*row+2.5*Math.floor((x+row*59)/128))
     let corrosion=0
     if(boards){
       value+=5*Math.sin(y*4+x*.03)+2*Math.cos(x*.19+y*2)
       if(u<1||v===0)value*=.53
     }else{
       if(u<1||v<1)value*=.74
       if((u===3&&v%7===0)||(v===3&&u%7===0))value=255
       corrosion=19*Math.pow(Math.max(0,Math.sin(x*.38)+.21*Math.sin(x*1.77)),5)*Math.max(0,(v-25)/39)
       value-=15*Math.exp(-y*.06)
     }
     bytes[i++]=Math.min(255,value);bytes[i++]=Math.min(255,value-corrosion*.95);bytes[i++]=Math.min(255,value-corrosion*1.55);bytes[i++]=255
   }
   const map=new T.DataTexture(bytes,w,h)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
   map.generateMipmaps=true;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
   return map
 }
 for(let [name,batch] of bins){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(batch.col,3))
   g.computeVertexNormals()
   const opts={vertexColors:true,side:T.DoubleSide}
   if(batch.uv.length){g.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));opts.map=pattern(name==='deck planks')}
   const finish={'riveted hull':[.58,.29],'deck planks':[.93,.02],glazing:[.22,.42],fittings:[.43,.57],paint:[.68,.16]}
   let mat
   if(name==='lamps')mat=new T.MeshBasicMaterial({...opts,toneMapped:false})
   else mat=new T.MeshStandardMaterial({...opts,roughness:finish[name][0],metalness:finish[name][1]})
   const m=new T.Mesh(g,mat);m.name=name;m.castShadow=m.receiveShadow=name!=='lamps';group.add(m)
 }
 // Separate the side plating along the torn outline for the final passage.
 const rim=Array.from({length:57},(_,i)=>{
 const th=2*Math.PI*i/57,r=.87+.16*Math.sin(i*37.2)**2+.07*Math.cos(13*i)
 return new T.Vector2(15+2.02*r*Math.cos(th),3+1.59*r*Math.sin(th))})
 const contour=new T.Shape([[8,.78],[24,.78],[24,4.79],[8,4.79]].map(v=>new T.Vector2(...v)))
 contour.holes.push(new T.Path(rim))
 function part(shape){
 const geo=new T.ShapeGeometry(shape),pos=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),y=pos.getY(i),f=Math.max(0,(x-16)/8)
 let w=7.3-.13*f
 pos.setZ(i,-w+w*(.16+.05*f)*.24*.625*(4.79-y)/4.01)
 uv.setXY(i,x/18,(y-.76)/6)
 }
 geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({map:group.getObjectByName('riveted hull').material.map,side:T.DoubleSide,color:shell,roughness:.58,metalness:.29}))
 group.add(m);return m
 }
 part(contour)
 group.userData.skin=part(new T.Shape(rim))
 group.userData.edge=rim
 return group
}
