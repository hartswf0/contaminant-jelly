import * as T from 'three'
import {paint} from './model.js'
const {PI,sin,cos,sqrt,min,max,abs,pow,floor}=Math
function cloud(){
 // Lit, ragged pieces of a column, on an atlas with separate coarse and fine spray.
 let seed=93;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const knots=Array.from({length:128*128},rand)
 const g=(a,b)=>knots[(a&127)+((b&127)<<7)]
 const mix=(a,b,s)=>a+(b-a)*s
 function field(x,y){
   let u=floor(x),v=floor(y);x-=u;y-=v;x*=x*(3-2*x);y*=y*(3-2*y)
   return mix(mix(g(u,v),g(u+1,v),x),mix(g(u,v+1),g(u+1,v+1),x),y)
 }
 const N=192
 return paint(N*2,N,(c,W,H)=>{
   const im=c.createImageData(W,H);if(!im)return
   const rgba=im.data
   for(let i=0;i<2;i++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
     const a=x/N*2-1,b=y/N*2-1,r=sqrt(a*a+b*b)
     let v=0
     for(let k=0;k<6;k++){let h=2**(k+1);v+=(field(h*a+1,h*b+3)-.5)*pow(.60,k)}
     let j=(y*W+x+i*N)*4
     const alpha=i?min(1,(.92-r)*3)*max(0,v*.76+rand()**5):max(0,min(1,(1-r*1.19)*1.83+v*.5))
     const lum=min(1,max(.1,.87+v*.3-.14*b-.15*a))
     rgba[j]=rgba[j+1]=rgba[j+2]=lum*255
     rgba[j+3]=max(0,alpha)*255*min(1,(1-r)*9)
   }
   c.putImageData(im,0,0)
 })
}
export function spindrift(root){
 const maxP=1800,G=new T.InstancedBufferGeometry()
 const quad=new T.PlaneGeometry(1,1)
 G.index=quad.index;G.setAttribute('position',quad.attributes.position);G.setAttribute('uv',quad.attributes.uv)
 function attribute(name,n){const a=new T.InstancedBufferAttribute(new Float32Array(maxP*n),n).setUsage(T.DynamicDrawUsage);G.setAttribute(name,a);return a}
 const p=attribute('site',3),s=attribute('extent',4),c=attribute('tint',4)
 const m=new T.ShaderMaterial({uniforms:{tex:{value:cloud()},seaClock:{value:0}},depthWrite:false,transparent:true,
  vertexShader:`varying float sprayHeight; uniform float seaClock; attribute vec3 site; attribute vec4 extent,tint; varying vec2 q; varying vec4 col;
  void main(){
    vec4 v=modelViewMatrix*vec4(site,1.); float t=extent.z;
    vec2 off=mat2(cos(t),sin(t),-sin(t),cos(t))*(position.xy*extent.xy);
    v.xy+=off;
    vec3 world=(modelMatrix*vec4(site,1.)).xyz+vec3(off,0.)*mat3(viewMatrix);
    vec2 water=world.xz+vec2(5.8,4.6)*seaClock;
    vec3 w=vec3(dot(water,vec2(.107,.169)),dot(water,vec2(.084,-.247)),dot(water,vec2(.47,.214)))-seaClock*vec3(1.31,1.6,2.05);
    sprayHeight=(world.y+44.-dot(sin(w),vec3(.78,.32,.21)))/(.18+.24*extent.x);
    gl_Position=projectionMatrix*v; q=vec2((uv.x+extent.w)*.5,uv.y);
    col=vec4(tint.rgb,tint.a*smoothstep(.085,.75,-v.z));
  }`,fragmentShader:`varying float sprayHeight; uniform sampler2D tex; varying vec2 q; varying vec4 col;
   void main(){vec4 b=texture2D(tex,q); gl_FragColor=vec4(col.rgb*b.r,b.a*col.a*smoothstep(-.16,1.,sprayHeight));
   #include <colorspace_fragment>
  }`})
 const foam=new T.Mesh(G,m);foam.frustumCulled=false;foam.renderOrder=4;root.add(foam)
 let count=0
 function add(x,y,z,w,h,r,opacity,i=0,shade=1){
   if(count>=maxP||opacity<=.006||w<.002)return
   p.setXYZ(count,x,y,z);s.setXYZW(count,w,h,r,i)
   c.setXYZW(count++,shade*.89,shade*.996,shade*1.06,opacity)
 }
 const seeds=[]
 let h0=74
 for(let j=0;j<3840;j++)seeds[j]=((h0=16807*h0%2147483647)/2147483647)
 const a=i=>seeds[i%3840]
 // Streamers spread at different angles from the same displaced patch.
 // Long whites collapse into a moving curtain. Fine spray hangs in the wind.
 function plume(x,y,z,t,r,seed,mode=0){
   if(t<=0||t>4.05)return
   const jet=mode===1,fin=mode===2
   const time=t*(jet?2.46:fin?1.85:1)
   if(time>3.96)return
   const jets=jet?6:fin?15:24,steps=jet?5:fin?8:11
   for(let j=0;j<jets;j++){
     const k=seed*41+j*7,az=2*PI*a(k),dx=cos(az),dz=sin(az)
     const rise=(fin?.69:1)*(.75+.46*a(k+1)),f=j/jets
     const high=rise*(f>.48?1-.64*f:1-.38*f)
     const spread=(.85+f*4.91)*(.61+.81*a(k+2))
     for(let i=0;i<steps;i++){
       const m=k+i*91,off=time-(.021+.1*a(k+3))*(1-i/steps)-.03*a(m+4)
       if(off<0)continue
       const u=(i+1)/steps,reach=1-Math.exp(-off*2.9)
       const height=(13*reach*high*u-.74*off-1.95*off*off)
       if(height<-.61)continue
       const rad=r*(u*reach*spread+.215*(a(m+1)-.5))*min(1,off*7)
       const size=r*(f<.48?1:.63)*(.73+.85*a(m+2))*(.53+min(off*3,.86)+.56*off)*(.89+.23*u)
       const op=min(1,(off+.001)*17)*min(1,(height+.61)*1.8)*min(.97,2.21-off)
       const glow=.6+.5*u+.32*a(m+5)+.37*(dx+dz)
       add(x+rad*dx+r*off*.87,height*r+y,z+rad*dz,size,size*(1.01+max(0,1.4-off*3)),.43*(a(k+2)-.5),op,i===steps-1?1:0,glow)
     }
   }
   for(let j=0;j<(jet?13:fin?44:74);j++){
     const k=seed*167+j*3,az=j*2.399,frac=a(k+2)
     const v=time*(.76+frac*.6),rad=r*(.44+7.3*frac)*(1-Math.exp(-v*1.8))
     const y0=r*((j%3?4.6:12.5)*(1-Math.exp(-v*1.9))*a(k+1)-1.43*v*v+.2)
     const mist=j%3===0
     const size=r*(.28+1.44*a(k+1))*(1+v*.61)*min(1,v*7)
     add(x+rad*cos(az)+r*v*.84,y+max(.02,y0),z+rad*sin(az),size,size*(mist?1.2:.75),a(k)*6,(mist?.41:.69)*min(1,(3.82-time)*.74)*min(1,v*13)*(mist?1:1-.38*v),mist?0:1,1.3)
   }
 }
 const begin=t=>{count=0;m.uniforms.seaClock.value=t},finish=()=>{G.instanceCount=count;foam.visible=!!count;if(count)p.needsUpdate=s.needsUpdate=c.needsUpdate=true}
 return {begin,add,plume,finish}
}
