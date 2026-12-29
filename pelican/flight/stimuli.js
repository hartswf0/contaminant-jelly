// Two moving optical studies on the existing milk-glass key. The projection,
// scratches and responding plate travel together. All motion uses recall time.
import {paint,tau} from './model.js'
import * as T from 'three'
const {sin,cos}=Math
const rect=(c,fill,...args)=>{c.fillStyle=fill;c.fillRect(...args)}
function shape(c,ink,...xy){
 c.fillStyle=ink;c.beginPath()
 for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
 c.closePath();c.fill()
}
function disc(c,ink,x,y,r){
 c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function line(c,color,w,...xy){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath()
 for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
 c.stroke()
}
const milk='#f6ead3',ink='#102727',rust='#9a4226'
function ship(c,t){
 const x=256+62*sin(.65*t)+13*cos(1.7*t),y=293+5*sin(t*2.5)
 for(let i=0;i<108;i++){
   const a=(i*.618)%1
   const v=248+228*a*a,h=256+258*sin(i*9.4)+8*cos(t+i*.95)
   line(c,i%3?'#ddfff685':'#0b535979',1+a*3,h,v,h+11+15*a,v+2*sin(i+2*t))
 }
 c.save();c.translate(x,y)
 for(let i=0;i<22;i++){
    const u=i/22
    disc(c,'#274a4d35',-16-u*178,-85-u*42+5*sin(2.2*t+11*u),6+10*u)
 }
 c.rotate(.025*sin(t*1.34))
 line(c,ink,2,-116,-34,-90,-91,7,-33,84,-102,139,-44)
 for(let m of [-90,84]){
   rect(c,ink,m-2,-106,4,89);rect(c,ink,m-16,-88,32,3)
   line(c,ink,3,m,-46,m+39,-74)
 }
 rect(c,ink,-58,-45,105,24)
 rect(c,milk,-53,-42,93,14)
 rect(c,ink,-26,-84,20,49);rect(c,rust,-26,-75,20,21)
 rect(c,ink,5,-66,33,26)
 rect(c,milk,9,-62,25,19);rect(c,ink,2,-66,41,4)
 for(let j=0;j<4;j++)rect(c,ink,9+7*j,-60,5,7)
 for(let j=0;j<12;j++)rect(c,ink,-48+j*7,-39,4,6)
 shape(c,ink,-152,-37,-77,-24,71,-24,155,-43,134,4,-124,4)
 shape(c,rust,-128,-6,138,-8,134,4,-124,4)
 for(let j=0;j<18;j++)disc(c,milk,-117+j*14,-18,1.85)
 c.restore()
 for(let i=0;i<18;i++){
   const a=i/18,v=y+5+5*sin(5*t+i*.513)
   line(c,'#e7fff5cc',2+i%4,x-110-115*a,v,x-86-75*a,v+1)
   line(c,'#fffa',2,x+140-9*a,v,x+141-32*a,v-7*a)
 }
}
function platter(c,t){
 c.save();c.translate(256,256);c.rotate(.265*t+.071*sin(t*1.64))
 for(const [color,r] of [['#512f27',216],['#ffd8b1',207],['#a25a42',201],['#edb386',196],['#cf805f',167],['#f5c69f',164],['#99583c',83],['#df9570',80]])disc(c,color,0,0,r)
 c.save()
 for(let j=0;j<72;j++){
   line(c,'#61301f',j%6===0?4:2,0,194,0,j%6===0?170:183);c.rotate(tau/72)
 }
 c.restore()
 for(let j=0;j<3;j++){
   c.save();c.rotate(tau*j/3);c.translate(0,-129)
   shape(c,'#7d352b88',-58,-10,48,-10,78,7,48,25,-58,25,-70,9)
   shape(c,'#411e1b',-63,-19,48,-19,76,0,48,19,-63,19,-74,0)
   rect(c,'#a04c3c',-57,-13,100,26)
   for(let k=-2;k<=2;k++)rect(c,k===0?ink:milk,k*21-8,-10,16,20)
   for(let m of [-42,0,42])disc(c,ink,m,0,m?4:8)
   c.restore()
 }
 disc(c,'#49251c',0,0,47);disc(c,'#e09165',0,0,39)
 disc(c,'#fbe0ab',0,0,33);disc(c,'#613128',0,0,14)
 rect(c,'#ebb373',-10,-2,20,4)
 c.restore()
}
export function projector(ivory){
 let frame=-1,last=0,map,veil
 const prepare=()=>{
   map=paint(512,512,()=>{})
   map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.anisotropy=1
   const c=map.image.getContext('2d')
   veil=c.createRadialGradient(244,233,132,256,256,255)
   veil.addColorStop(0,'#ffeeb700');veil.addColorStop(.76,'#110d071a');veil.addColorStop(1,'#180d07cf')
 }
 return (id,time)=>{
   if(!id)return ivory
   if(!map)prepare()
   const n=Math.round(time*20)
   if(last===id&&frame===n)return map
   frame=n;last=id
   const c=map.image.getContext('2d')
   const sea=id===1
   const grad=c.createLinearGradient(0,0,0,512)
   for(const [pos,color] of sea?[[0,'#5badaf'],[.47,'#f8ecd1'],[.48,'#398b91'],[.64,'#86d4c4'],[1,'#18555c']]:[[0,'#4f251c'],[.5,'#c06b52'],[1,'#612119']])grad.addColorStop(pos,color)
   rect(c,grad,0,0,512,512)
   if(sea){
     disc(c,'#fffbdc',335,151,52)
     for(let i=0;i<14;i++)line(c,'#fff7dc55',6+i%5,194+204*cos(i),115+6*i,270+203*cos(i),115+6*i)
     ship(c,n/20)
   }else platter(c,n/20)
   c.globalCompositeOperation='multiply';c.globalAlpha=.43
   c.drawImage(ivory.image,0,0,512,512)
   c.globalCompositeOperation='source-over';c.globalAlpha=1
   rect(c,veil,0,0,512,512)
   map.needsUpdate=true
   return map
 }
}
