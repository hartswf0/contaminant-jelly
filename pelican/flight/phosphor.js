// One phosphor surface for the operator's glass and the training key.
import {paint,tau} from './model.js'
import * as T from 'three'
const {sin,cos,max,min,floor}=Math
const W=960,H=720,ink='#03252a',foam='#adf6cb',paper='#fff4bc',gold='#ffbc45',red='#ff6844'
const sat=v=>min(1,max(0,v))
function art(c){
 const rect=(m,...p)=>{c.fillStyle=m;c.fillRect(...p)}
 const path=(x,y,...p)=>{c.beginPath();c.moveTo(x,y);for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1])}
 const line=(m,w,...p)=>{path(...p);c.lineWidth=w;c.strokeStyle=m;c.stroke()}
 const poly=(m,...p)=>{path(...p);c.closePath();c.fillStyle=m;c.fill()}
 const ring=(x,y,r,m,w=0)=>{c.beginPath();c.arc(x,y,r,0,tau);if(w){c.strokeStyle=m;c.lineWidth=w;c.stroke()}else{c.fillStyle=m;c.fill()}}
 const text=(s,x,y,z,m=paper)=>{c.fillStyle=m;c.font='bold '+z+'px monospace';c.textAlign='center';c.fillText(s,x,y)}
 return {rect,line,poly,ring,text}
}
// Pre-bake the ship as a small silk-screen print, with enough contrast to survive
// a second projection after the camera has backed off from the monitor.
function iron(c){
 const {line,rect,ring,poly}=art(c)
 const shade='#5f9e8b',hull='#badbb0'
 c.translate(225,126)
 line(paper,2,-170,31,-60,-56,48,-101,175,24)
 line(shade,2,-64,-48,39,-75,100,19)
 for(const [x,h] of [[-60,-62],[48,-103]]){
   line(paper,4,x,24,x,h)
   line(paper,4,x-20,h+24,x+22,h+24)
   line(foam,3,x-23,21,x,h+15,x+18,21)
   poly(red,x-2,h,x-37,h+2,x-25,h+8,x-37,h+16,x-2,h+14)
 }
 rect(shade,-98,5,180,28)
 rect(hull,-87,-7,152,20)
 rect(paper,-90,-9,165,5)
 for(let i=-77;i<74;i+=14)rect(ink,i,-3,7,7)
 for(let x of [-43,-6]){
   poly(hull,x,-10,x-6,-52,x+17,-52,x+23,-10)
   rect(red,x-6,-44,24,10)
   rect(ink,x-7,-52,26,7)
   rect(paper,x-8,-55,28,4)
 }
 poly(hull,20,16,32,-58,62,-58,76,16)
 for(let i=0;i<3;i++){
   let y=-59+i*21,x=25-i*4
   rect(ink,x,y,94-x*2,15)
   rect(paper,x-3,y-2,100-x*2,6)
   for(let j=x+5;j<93-x;j+=11)rect(hull,j,y+4,5,12)
   rect(hull,x,y+11,94-x*2,6)
 }
 for(const d of [-1,1])for(let k=0;k<2;k++){
   c.save();c.scale(d,1);c.translate(93+42*k,17+11*k)
   for(let j=0;j<2;j++)line(paper,5,13,-12+j*7,58,-24+j*7)
   poly(paper,-22,3,-22,-10,-14,-18,10,-18,23,-10,23,3)
   rect(shade,-20,-4,44,9);rect(hull,-23,4,49,12);c.restore()
 }
 poly(ink,-199,24,-30,24,26,16,199,16,172,66,-166,66)
 poly(paper,-198,21,-42,21,30,13,207,13,181,39,-182,46)
 poly(hull,-194,30,-25,30,64,21,196,21,179,52,-178,54)
 poly(red,-178,53,179,47,165,65,-165,66)
 line(ink,4,-177,50,179,44)
 for(let i=-162;i<178;i+=17)ring(i,38-i*.022,3.45,ink)
 line(paper,3,-194,22,-194,4)
 poly(red,-193,1,-217,8,-193,15)
 for(let x of [156,169])ring(x,31,4,ink)
}
function sea(c){
 const {rect,line,text}=art(c)
 const ocean=c.createRadialGradient(486,316,42,486,316,611)
 ocean.addColorStop(0,'#17565a');ocean.addColorStop(.73,'#063338');ocean.addColorStop(1,'#021619')
 rect(ocean,0,0,W,H)
 for(let k=0;k<=6;k++){
   const x=48+k*144
   line('#90f7cf46',2,x,72,x,648)
   for(let j=0;j<=4;j++){
     const y=72+j*144
     if(!k)line('#90f7cf46',2,48,y,912,y)
     rect('#bcf2c987',x-6,y,13,2);rect('#bcf2c987',x,y-6,2,13)
   }
   if(k<6)text('ABCDEF'[k],x+72,638,24,'#85bc9f')
 }
 for(let k=0;k<4;k++)text(k+1,24,154+144*k,25,'#85bc9f')
 for(let x=0;x<864;x+=12)for(let y of [72,648])rect('#99dcb37a',48+x,y,2,x%72?5:11)
}
export function phosphor(){
 const map=paint(W,H,()=>{}),c=map.image.getContext('2d')
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.anisotropy=1
 const base=paint(W,H,sea).image,boat=paint(450,218,iron).image
 const veil=paint(W,H,g=>{
   g.fillStyle='#020b1452';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1)
   for(let i=0;i<4500;i++){g.fillStyle=i%2?'#b0ffeb1b':'#000c1821';g.fillRect((i*173.669)%W,(i*369.219)%H,2,2)}
 }).image
 const {line,rect,ring,text}=art(c)
 let frame=-1,prev
 function draw(g){
   const {t,shots,hits,ship,focus,hover}=g
   let last=shots.at(-1),age=last?t-last.t:99
   const key=[g.replaying,hits,last?.t,!!hover,hover?.x,hover?.y,g.round,g.finish>=0,Math.round(focus*10)].join(',')
   const f=floor(t*(age<.65?40:20))
   if(f===frame&&key===prev)return
   prev=key;frame=f
   const x=ship.x*W,y=ship.y*H
   c.drawImage(base,0,0)
   for(let i=0;i<159;i++){
     const u=(i*.618034)%1,l=(i*391.26)%W+8*sin(i+t),h=82+558*u+3*sin(i*.541+2*t)
     rect(i%3?'#8ee9b929':'#95fbc64a',l,h,6+u*24,1+u*2)
   }
   for(let a of shots.slice(-16)){
     const h=a.x*W,j=a.y*H
     if(a.hit){ring(h,j,11,'#ff855673',3);ring(h,j,4,gold)}
     else{ring(h,j,12,'#9fedce80',3);line('#9fedce80',3,h-6,j-6,h+6,j+6)}
   }
   c.save()
   c.translate(x,y+8);c.rotate(.031*sin(1.9*t))
   for(let i=0;i<35;i++){
     const k=(i/35+.38*t)%1
     rect('#94fcd8a3',-158-210*k,62+k*(12*cos(i*7)+13),23*(1-k)+8,4)
   }
   for(let i=0;i<20;i++){
     const k=(i/20+.24*t)%1
     ring(-40-149*k,-57-42*k+5*sin(i+2*t),5+16*k,'#a8e6c119')
   }
   c.shadowBlur=12;c.shadowColor='#88e9ad6e'
   c.drawImage(boat,-225,-126)
   c.shadowBlur=0
   for(let i=0;i<30;i++)rect(i%4?'#c5ffe6b3':'#f5ffde',-195+i*12,62+5*cos(.91*i+3*t),15+19*sin(i*5),3+i%4)
   for(let i=0;i<22;i++){
     const k=i/22
     rect('#a7efd336',-130+k*118+sin(i+t)*17,76+k*26,189-157*k,2)
   }
   c.restore()
   const call=1-sat((t-(g.lastCue??-10))/.44)
   const spread=15+5*sin(t*3)+18*call
   for(let a of [-1,1])for(let b of [-1,1]){
     const u=x+a*(191+spread),v=y+b*(84+spread)
     line(call>.36?paper:gold,6+8*call,u-a*29,v,u,v,u,v-b*23)
   }
   if(hover){
     const u=hover.x*W,v=hover.y*H
     ring(u,v,24,paper,3);ring(u,v,4,gold)
     for(let d of [-1,1]){line(foam,3,u+18*d,v,u+37*d,v);line(foam,3,u,v+18*d,u,v+37*d)}
   }
   if(age>=0&&age<.99){
     let u=last.x*W,v=last.y*H,amount=sat(age/.15)
     if(age<.15){
       line(gold,7,480+(u-480)*amount,739+(v-739)*amount,480+(u-480)*(amount-.24),739+(v-739)*(amount-.24))
       ring(480+(u-480)*amount,739+(v-739)*amount,10,paper)
     }else{
       let r=(age-.15)/.84,m=last.hit?red:foam
       c.globalAlpha=1-r
       ring(u,v,15+73*r,m,8-6*r)
       ring(u,v,7+41*r,paper,4)
       for(let j=0;j<15;j++){
         let k=j*tau/15,d=18+r*(59+33*cos(j*4))
         rect(j%3?m:paper,u+d*cos(k),v+d*sin(k)+r*r*34,8,9)
       }
       c.globalAlpha=1
     }
   }
   rect(ink,50,9,860,58)
   text((g.replaying?'REPLAY ':'SHIFT ')+String(g.round).padStart(2,'0'),295,52,39,foam)
   for(let i=0;i<5;i++){
     c.save();c.translate(466+59*i,38);c.rotate(.47);c.scale(.73,1)
     const full=i<hits
     ring(0,0,21,full?gold:'#72af96',full?0:3)
     if(full)line('#a45e22',3,0,-15,0,15)
     c.restore()
   }
   let msg=!shots.length?'TAP SHIP':hits>=5?(g.finish<0?'GOOD WORK':'GOOD BIRD'):age<1.2?(last.hit?'GOOD WORK':'MORE FOCUS'):hits>2?'KEEP GOING':'TAP SHIP'
   if(g.misses)msg=g.wide?'OFF COURSE':g.misses===2?'MISS  II':'MISS  I'
   else if(g.finish>2.75)msg=age<.92?'GOOD BIRD':'KEEP TAPPING'
   if(g.replaying)msg=!last?'REPLAY':last.hit?'PAID':'WITHHELD'
   const m=g.misses||age<1.2&&!last?.hit?red:gold
   rect(ink,205,651,550,69)
   text(msg,480,700,49,m)
   c.drawImage(veil,0,0)
   map.needsUpdate=true
 }
 return {map,draw}
}
