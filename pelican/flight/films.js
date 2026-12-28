import * as T from 'three'

// Three original moving illustrations. A common gate, with separate exposures.
export function films(){
 const titles=['Turntable','The Reward','ORCON'], fps=18
 function canvas(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 const textures=titles.map(()=>{
  const map=new T.CanvasTexture(canvas(480,360));map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;return map
 })
 // The three stocks echo the silver, slate and warm casts of the three birds.
 // Each bird keeps its own movement vocabulary across the three reels.
 const views=[
  {hand:0,phase:0,pace:6,width:1,axis:0,light:'#ffeed6',shade:'#111118',ridge:'#696969'},
  {hand:-1,phase:1.34,pace:5,width:.86,axis:-.119,light:'#b5e9f4',shade:'#041a27',ridge:'#42616c'},
  {hand:1,phase:3.8,pace:7,width:1.13,axis:.134,light:'#ffcd91',shade:'#2b100a',ridge:'#82705f'}
 ]
 let view=views[0],gold=false
 let c,last=[-1,-1,-1],seed=937
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const grain=canvas(192,192),ctx=grain.getContext('2d'),dust=ctx.createImageData(192,192)
 if(dust){
  for(let i=0;i<dust.data.length;i+=4){
   dust.data[i]=dust.data[i+1]=dust.data[i+2]=rnd()<.5?255:0
   dust.data[i+3]=rnd()*35
  }
  ctx.putImageData(dust,0,0)
 }
 const {sin,cos,PI}=Math,tau=PI*2
 function grad(x,y,u,v,...cols){
  let g=c.createLinearGradient(x,y,u,v);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
 }
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,f,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fillStyle=f;c.fill()}
 function path(s,f,l=0){
  if(typeof Path2D==='undefined')return
  if(l){c.strokeStyle=f;c.lineWidth=l;c.stroke(new Path2D(s))}
  else{c.fillStyle=f;c.fill(new Path2D(s))}
 }
 function line(a,b,x,y,col,w=1){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 // Broadside profile shared by the miniature and its imagined sea trial.
 function hull(){
  path('M-91 -16 Q-30 -12 95 -22 L83 -2 Q2 3 -84 0 Z',grad(0,-18,0,0,'#161616','#444','#161616'))
  line(-86,-4,85,-5,'#bbb',1.3)
  rect(-25,-30,43,14,'#222');rect(-25,-30,10,14,'#888')
  rect(1,-37,17,9,'#aaa');rect(-3,-38,24,2,'#111')
  for(let i=0;i<4;i++)rect(2+i*4,-35,3,3,'#111')
  for(let i=-80;i<82;i+=8)rect(i,-11,2,1.5,'#ddd')
  for(let a of [-54,53]){
   rect(a,-51,2,35,'#1b1b1b')
   line(a-6,-44,a+8,-44,'#111',1.5)
   line(a,-51,a+30,-18,'#111');line(a,-51,a-27,-17,'#111')
   rect(a-26,-21,22,5,'#555')
  }
  line(-54,-50,53,-50,'#333',.6)
  rect(-19,-47,12,17,grad(-19,0,-7,0,'#999','#333','#191919'))
  rect(-20,-48,14,5,'#141414');rect(-19,-42,12,3,'#ccc')
 }
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
 function bill(lift,lean){
  c.save();c.translate(240+lean,283-lift*72)
  c.rotate(-lean*.002+view.axis*.23);c.scale(view.width*(1+lift*.12),1+lift*.47)
  path('M-62 126 C-51 84 -38 48 -12 10 Q0 -9 10 9 C36 42 46 92 61 126Z',grad(-47,60,48,60,'#0c0d0f','#353537',view.ridge,'#383838','#121213','#060609'))
  path('M-40 77 Q-8 0 3 5 Q-8 12 -20 70Z',grad(-18,6,-18,67,'#ddd','#5551'))
  path('M-37 91 Q-22 27 0 9 Q-16 33 -37 91','#fff3')
  if(gold){
   path('M-17 16 Q0 -16 16 18 Q1 27 -17 16',grad(-16,12,16,14,'#534225','#ffe9bd','#ab8344','#433018'))
   path('M-14 13 L-37 86','#c9a973',1.4)
  }
  for(let s of [-1,1]){
   c.save();c.scale(s,1)
   path('M4 117 Q3 55 14 54 Q41 39 51 84 L62 119Z',grad(5,57,30,113,'#cac9c4','#a9a9a6','#4a4949'))
   oval(22,67,10,4,'#656565',.7);oval(22,68,8,2.3,'#181818',.7)
   c.restore()
  }
  c.restore()
 }
 // View down from the rig. Deck and mast tops have separate projected heights.
 function turn(t){
  const {hand,phase}=view,a=t*tau/8+phase
  const dip=(.5-.5*cos((2+hand)*a))**2,scan=Math.tanh((2.6+hand)*sin((3+hand)*a+.43))
  rect(-5,-5,490,370,grad(0,0,0,320,'#d6d5d2','#585858','#111'))
  for(let j=-1;j<7;j++){
   const x=j*99-25*scan
   rect(x,-5,96,90,grad(x,4,x,80,'#fff','#888'))
   rect(x,51,102,5,'#333')
  }
  rect(-4,75,490,300,grad(0,78,0,360,'#222','#555','#111'))
  c.save();c.translate(240+33*scan+3*sin(7*a)+hand*32,136+6*sin(a)-58*dip-hand*15)
  c.rotate(view.axis+.042*sin(a*3))
  const near=1.05+dip*.46+.18*hand
  c.scale(near,near)
  const h=.55+.14*dip+.145*hand
  for(let k=24;k>=0;k-=6)oval(0,k,223,223*h,k===0?grad(0,-143,0,148,'#777','#eaeae6','#aaa'):k===12?'#999':'#212123')
  for(let j=0;j<96;j++){
   const r=j%4?212:203,b=a+j*tau/96
   line(r*cos(b),r*h*sin(b),219*cos(b),219*h*sin(b),'#333',j%4?1:2)
  }
  oval(0,0,24,24*h,'#333');oval(0,-5,24,24*h,'#ccc');oval(0,-7,9,9*h,'#111')
  for(let u of [a+PI/2,a+PI/2+tau/3,a+PI/2-tau/3].sort((a,b)=>sin(a)-sin(b))){
   c.save();c.translate(136*cos(u),136*h*sin(u))
   function deck(y){
    c.save();c.translate(0,-y);c.scale(1,h);c.rotate(u-PI/2)
   }
   deck(0);oval(7,4,85,17,'#1117');c.restore()
   for(let k=0;k<=11;k+=2){
    deck(k)
    path('M-79 0Q-77 -15 -53 -15 H42 Q62 -13 84 0 Q59 15 47 15 H-54Q-79 13 -79 0',k===10?'#777':k===4?'#aaa':'#18181a');c.restore()
   }
   deck(11)
   for(let x of [-62,28]){rect(x,-10,29,20,'#333');rect(x+2,-8,25,16,'#999')}
   c.restore()
   for(let j=0;j<4;j++){
    deck(12+j*3);rect(-21,-10,38,20,j%2?'#ddd':'#333');c.restore()
   }
   for(let j=0;j<=14;j+=2)oval(6*sin(u),-20-6*h*cos(u)-j,6,4,j===8?'#eee':j===14?'#181818':'#444')
   for(let s of [-1,1]){
    let x=s*50*sin(u),y=-s*50*h*cos(u)
    line(x,y-10,x,y-42,'#252528',2.6)
    line(x,y-41,x*1.5,y*1.5-10,'#333',.9)
    line(x,y-37,x*.43,y*.43-12,'#333',1.3)
    if(s===1)line(x,y-42,-x,-y-42,'#151515',.75)
   }
   c.restore()
  }
  c.restore()
  for(let s of [-1,1]){
   let x=240+s*(218+dip*51)+58*scan
   rect(x-9,-5,18,375,grad(x-9,0,x+9,0,'#222','#ccc','#121212'))
   oval(x,132+dip*90,15,27,'#171717')
   oval(x,126+dip*90,9,13,'#ccc')
  }
  bill(.18*dip,6*sin(a*3)+hand*19)
 }
 // The second and third films share the circular edge of the ground-glass image.
 function glass(t,movie){
  const {hand,phase,pace}=view
  const a=t*tau/8+phase,f=t%4
  const eat=movie?0:ease((f-2.17-hand*.22)/.52)*ease((3.89-f)/.48)
  const peck=Math.max(0,cos((f-5/9)*PI*pace/2))**3*(movie?1:1-eat)
  const seedBite=eat*Math.max(0,cos((f-2.8-hand*.08)*PI*(5+hand)))**2
  const d=movie?45*sin(a):52*sin(2*a)
  const offsetX=(-.52*d+11*sin(4*a)+hand*29+hand*13*sin(3*a))*(1-eat*.56)*(1-peck)
  const scale=1+.32*peck+.28*seedBite+hand*.13*(1-peck)*(1-eat)
  const tap=peck+seedBite
  rect(-5,-5,490,375,'#18181a')
  // Maintain eye-to-beak registration as the head lunges toward the glass.
  let tx=d*(1-peck),ty=9+14*sin(2*a),slip=9*cos(3*a)
  let subjectY=ty+(movie?-7+36*(.5-.5*cos(t*tau/8)):0)
  let contact=221-1.32*subjectY-165-slip
  c.save();c.translate(240+offsetX,165-249*eat+slip+contact*peck+44*seedBite)
  c.rotate(.037*sin(3*a)-eat*.096+view.axis*(1-peck)*(1-.7*eat));c.scale(scale,scale)
  rect(-360,-260,720,640,grad(-310,0,312,0,'#111','#444','#101013'))
  for(let s of [-1,1]){
   rect(216*s-6,-215,13,481,grad(216*s-6,0,216*s+7,0,'#222','#aaa','#333'))
   rect(195*s-16,-32,32,70,'#444')
   rect(195*s-12,-31,24,68,grad(0,-31,0,37,'#ddd','#666','#111'))
  }
  for(let [r,color] of [[200,'#080809'],[197,'#999'],[192,'#242424'],[181,'#555'],[179,'#0f0f12']])oval(0,0,r,r,color)
  for(let j=0;j<12;j++){
   let q=tau*j/12+.15,x=187*cos(q),y=187*sin(q)
   oval(x,y,3.8,3.8,'#aaa');line(x-2,y-2,x+2,y+2,'#242424',2)
  }
  c.save();c.beginPath();c.arc(0,0,174,0,tau);c.clip()
  if(movie){
   c.save();c.translate(-240+tx,-154+ty);sea(t);c.restore()
  }else{
   rect(-180,-180,360,360,grad(0,-170,0,160,'#aaa','#fafaf6','#c9c9c6'))
   c.save();c.translate(tx,ty);c.scale(.68,.68);hull();c.restore()
  }
  path('M-206 22L50 -201H150L-161 77Z','#ffffff16')
  if(peck>.72){oval(tx,ty+2,13,5,'#0002');oval(tx,ty+2,5,2,'#fff9')}
  c.restore()
  if(!movie){
   const y=306-56*eat
   rect(-123,y,246,150,grad(-123,0,123,0,'#111','#999','#222'))
   oval(0,y,123,68,'#777')
   oval(0,y-4,122,69,'#ddd')
   oval(0,y-5,117,64,grad(0,y-70,0,y+64,'#111','#444','#666'))
   seed=538+view.hand*91
   for(let j=0;j<190;j++){
    let r=Math.sqrt(rnd()),q=rnd()*tau,x=102*r*sin(q),v=y+51*r*cos(q)
    if(seedBite>.95&&Math.abs(x)<8)continue
    oval(x,v+3,10,6,'#1117',q)
    oval(x,v,9,5,j%3?'#c6c2b9':'#aba9a3',q)
    oval(x-1,v-1,6,1.1,'#fffa',q)
   }
  }
  c.restore()
  bill(.94*tap,5*sin(3*a)+hand*18*(1-tap))
 }
 function reward(t){glass(t,false)}
 function sea(t){
  rect(-132,-131,740,612,grad(0,0,0,335,'#ddd','#747574','#444'))
  const p=.5-.5*cos(PI*t/4),s=.44+1.04*p+view.hand*.14
  const yaw=.26+view.hand*.51+.12*sin(PI*t/4+view.phase)
  const x=240,y=147+36*p
  c.save();c.translate(x,y);c.rotate(yaw);c.scale(s,s)
  path('M90 0L-750 -115L-750 108Z','#ffffff30')
  for(let i=0;i<260;i++){
   let dx=(rnd()*500+t*62.5)%500
   rect(89-dx,dx*(rnd()-.5)*.31,5+rnd()*14,rnd()*2,'#ffffff88')
  }
  c.restore()
  for(let i=0;i<600;i++){
   let a=(rnd()*560-t*70+56000)%560-46,b=rnd()*360+sin(a*.12+i+t)*2
   line(a,b,a+2+rnd()*28,b+sin(i)*3,i%2?'#fff5':'#0004',.4+rnd()*1.8)
  }
  c.save();c.translate(x,y);c.rotate(yaw);c.scale(s,s)
  for(let i=0;i<65;i++)oval(89-rnd()*184,3*sin(i+t*6),2+8*rnd(),rnd()*3,'#fff9')
  hull()
  for(let i=0;i<35;i++){
   let f=(i/35+t*.375)%1;c.globalAlpha=(1-f)*.4
   oval(-14-f*138,-47-48*f+6*sin(f*10+t*3),5+19*f,4+16*f,'#333')
  }
  c.restore()
 }
 function update(time,only=-1,bird=0){
  view=views[bird]||views[0]
  const frame=(Math.floor(time*fps+.000001)%144+144)%144
  const key=frame+144*bird
  for(let i=0;i<3;i++){
   if((only>=0&&only!==i)||last[i]===key)continue
   last[i]=key;gold=i===2
   c=textures[i].image.getContext('2d')
   c.clearRect(0,0,480,360)
   seed=184+(frame%113)*799+bird*299
   c.save();c.translate(rnd()*1.4-.7,rnd()*1.8-.9)
   const t=(frame%(8*fps))/fps
   seed=14897+bird*377
   ;[turn,reward,t=>glass(t,true)][i](t)
   c.restore()
   if(bird){
    c.save()
    c.globalCompositeOperation='multiply';rect(0,0,480,360,view.light)
    c.globalCompositeOperation='screen';rect(0,0,480,360,view.shade)
    c.restore()
   }
   const vig=c.createRadialGradient(238,168,87,238,168,319)
   vig.addColorStop(0,'#1110');vig.addColorStop(1,'#050505ed');rect(0,0,480,360,vig)
   const blink=Math.max(0,1-Math.abs(t-(1.87+.23*view.hand))/.106,1-Math.abs(t-(5.12-.44*view.hand))/.083)
   if(blink){oval(240,-235+blink*235,540,230,'#111');oval(240,564-blink*235,540,222,'#111')}
   seed=31+(frame%401)*977+bird*113
   if(rnd()<.95)rect(59+bird*151+sin(t*tau/8)*3,0,1,360,'#fff3')
   rect(0,0,480,360,'rgba(255,245,222,'+(.025+.06*rnd())+')')
   let u=rnd()*192,v=rnd()*192
   for(let a=-u;a<480;a+=192)for(let b=-v;b<360;b+=192)c.drawImage(grain,a,b)
   for(let k=0;k<21;k++)oval(480*rnd(),360*rnd(),rnd()*1.5,rnd()*2,k%2?'#0008':'#fff9')
   textures[i].needsUpdate=true
  }
 }
 update(0)
 return {textures,titles,update}
}
