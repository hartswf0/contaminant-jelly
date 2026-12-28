// Browsers without WebGL get clearly identified frames from the flight.
const photos=PLATES
const q=id=>document.getElementById(id),nav=[...q('stops').children]
for(let id of ['pause','slow','sound','loading','stage'])q(id).hidden=true
const image=new Image()
Object.assign(image.style,{position:'fixed',inset:0,width:'100%',height:'100%',objectFit:'contain',cursor:'pointer'})
document.body.prepend(image)
let shot=0,timer,reel=-1,loops,strip,drawID
const stops=[0,1,1,1,2,3,3,3,4,4,4,3,3,2,1,5,5,6,7,0,0,0,7,7,7,7,7,7]
const names=['Pelican above the freighter','Open nose','Between the birds','Peck on the glass','Through the pupil','Neural branches','The path','Into the cubicle','The desk','The amber switch','Click','From the display','The returning pulse','Toward the iris','Back at the glass','The diaphragm','Exposed rod','Wing','Freighter wake','Across the water','Approach','Broadside','Flash','Fire','Smoke','Through the plating','Hold 3','Out to sea']
const dreamFrames=photos.splice(38)
photos.splice(22,0,...photos.splice(28))
names.splice(22,0,'Contact','Pressure ripple','Through the plating at contact','Fuze · impression','Impulse','Light wave','Bonds','Separation','Expansion','Flashover')
stops.splice(22,0,...Array(10).fill(7))
function show(k){
 clearTimeout(timer);reel=-1
 q('memory').textContent='Swim';q('wake').hidden=true;q('flock').hidden=q('reels').hidden=q('keeps').hidden=true
 if(strip){strip.hidden=true;cancelAnimationFrame(drawID)}
 image.hidden=false
 shot=(k+names.length)%names.length
 image.src=photos[shot];image.alt=names[shot]
 nav.forEach((el,i)=>el.setAttribute('aria-current',i===stops[shot]))
 q('caption').textContent='Still views · WebGL required for 3D'
 q('ride').textContent=shot===8||shot===9?'Click':'Next view'
 if(shot>=10&&shot<names.length-1&&shot!==18)timer=setTimeout(()=>show(shot===17?19:shot+1),shot>=19?shot===32?320:shot===33?630:shot>=22&&shot<32?1040:1380:1100)
}
nav.forEach((b,i)=>b.onclick=()=>show(i===stops[shot]&&i===stops[shot+1]?shot+1:stops.indexOf(i)))
const journal=scrapbook(),pool=current()
let editing=false,before=0
const editor=cutroom({journal,films,onOpen(){pool.stop();editing=true},onChange:bar,onClose(){editing=false;bar()}})
function bar(){
 const n=journal.items.length
 q('edit').disabled=!n
 q('edit').textContent=n?'My film · '+n:'My film'
 q('catch').disabled=n>=12
 q('undo').hidden=!n
 q('exposure').value=pool.frame
 q('catch').textContent=n===12?'Full':journal.items.some(v=>v.i===reel&&v.bird===pool.bird&&v.frame===pool.frame)?'Caught':'Catch'
 q('reelName').textContent=loops.titles[reel]
 if(q('trace').style){
 q('trace').style.width=(reel*144+pool.frame)*100/432+'%'
 q('swimtip').style.opacity=pool.moved?0:1
 }
 q('clockText').textContent=String(Math.floor(reel*8+pool.time)).padStart(2,'0')+'·'+String(pool.frame%18).padStart(2,'0')
 for(let i=0;i<3;i++)q('bird'+i).setAttribute('aria-pressed',pool.bird===i)
}
q('exposure').oninput=e=>{pool.seek(reel,+e.target.value);bar()}
q('undo').onclick=()=>{journal.undo();bar()}
q('catch').onclick=()=>{journal.remember(reel,pool.frame,pool.bird);bar()}
q('edit').onclick=()=>editor.open()
for(let i=0;i<3;i++)q('bird'+i).onclick=()=>{pool.bird=i;bar()}
function draw(ms){
 if(reel<0)return
 let dt=Math.min(.1,Math.max(0,ms-before)/1000);before=ms
 if(!editing&&!q('about').open)pool.step(dt)
 reel=pool.scene
 loops.update(pool.time,reel,pool.bird);strip.getContext('2d').drawImage(loops.textures[reel].image,0,0)
 bar()
 drawID=requestAnimationFrame(draw)
}
function watch(i){
 clearTimeout(timer);reel=(i+3)%3
 if(!loops){
 loops=films();strip=document.createElement('canvas');strip.width=480;strip.height=360
 Object.assign(strip.style,{position:'fixed',inset:0,margin:'auto',width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 100%',cursor:'pointer'})
 strip.onpointerdown=e=>{strip.setPointerCapture(e.pointerId);pool.down(e)}
 strip.onpointermove=e=>pool.move(e)
 strip.onpointerup=strip.onpointercancel=strip.onlostpointercapture=e=>pool.up(e)
 strip.onwheel=e=>{e.preventDefault();pool.wheel(-e.deltaY)}
 document.body.prepend(strip)
 }
 q('wake').hidden=false;image.hidden=true;strip.hidden=false;q('reels').hidden=q('keeps').hidden=q('flock').hidden=false
 q('ride').textContent='Exit';q('caption').textContent='Animated reconstruction'
 if(drawID)cancelAnimationFrame(drawID)
 pool.seek(reel,0);before=performance.now();draw(before)
}
q('memory').onclick=q('nextFilm').onclick=()=>watch(reel+1)
q('prevFilm').onclick=()=>watch(reel-1)
q('impact').onclick=()=>show(19)
image.onclick=q('ride').onclick=()=>show(reel>=0?shot:shot===8?10:shot+1)
window.onkeyup=e=>pool.key(e.key.toLowerCase(),false)
window.onblur=()=>pool.stop()
window.onkeydown=e=>{
 if(editing||q('about').open)return
 if(reel>=0){
 let k=e.key.toLowerCase()
 if(k==='c'&&!e.repeat)q('catch').onclick()
 if('123'.includes(k))q('bird'+(Number(k)-1)).onclick()
 pool.key(k,true);return
 }
 if(e.target.id==="exposure")return;if(e.key==='ArrowRight')show(shot+1);if(e.key==='ArrowLeft')show(shot-1)}
q('library').onclick=q('info').onclick=()=>q('about').showModal()
q('about').querySelector('p').textContent='This browser could not start WebGL. Tap the image to move through the still views. Open in a browser with hardware acceleration for the continuous flight.'
if(location.protocol!=='file:'&&!location.hostname?.endsWith('github.io')){let a=document.createElement('a');a.href='film.html';a.textContent='Earlier Pelican film ↗';q('about').append(a)}
function wakeStill(){
 show(33);clearTimeout(timer)
 let n=0
 const next=()=>{
 image.src=dreamFrames[n];image.alt='Last thought · '+(n+1)
 q('caption').textContent='Preview · WebGL required for personalized playback'
 if(++n<12)timer=setTimeout(next,570)
 else{shot=8;q('ride').textContent='Click'}
 }
 next()
}
q('wake').onclick=wakeStill
if(location.hash==='#wake')wakeStill()
else show(location.hash==='#impact'?19:0)
if(location.hash==='#films'||location.hash==='#swim'||!location.hash)watch(0)
