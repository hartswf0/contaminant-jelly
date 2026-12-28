// Sample by frame number for both playback and export. The encoder never depends on the display clock.
export function cutroom({journal,films,onChange,onOpen,onClose}){
 const fps=18, items=journal.items, secs=n=>(n/fps).toFixed(1)+'s', length=v=>Math.min(144,Math.max(9,Math.round(v.len||36)))
 let box,film,q,preview,ctx,selected=0,pos=0,playing=false,raf=0,epoch=0,job=null,url='',undo=[],shown=-1
 const start=i=>items.slice(0,i).reduce((t,c)=>t+length(c),0)
 const total=()=>start(items.length)
 const label=v=>'Bird '+(1+(v.bird??0))+' · '+film.titles[v.i]
 function image(v,n=0){
  film.update(((v.frame+n)%144)/fps,v.i,v.bird??0)
  return film.textures[v.i].image
 }
 function init(){
  box=document.createElement('dialog')
  box.id='cutroom'
  box.setAttribute('aria-label','My film')
  box.innerHTML=`<style>
#cutroom{--gold:#ffd187;box-sizing:border-box;max-width:100vw;max-height:100dvh;width:min(96vw,740px);padding:12px 16px 16px;color:#f9f4ea;background:#100f0f;border:1px solid #e6c39350;box-shadow:0 8px 70px #000a;overflow:auto;touch-action:pan-y;font:500 14px/1.2 system-ui;font-variant-numeric:tabular-nums}
#cutroom::backdrop{background:#040307ed}
#cutroom *{box-sizing:border-box}
#cutroom button,#cutroom a{float:none;height:42px;min-width:42px;padding:0 12px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;border:0;color:inherit;cursor:pointer;background:#ffffff12;font:600 13px system-ui}
#cutroom button:disabled{opacity:.32;pointer-events:none}
#cutroom button:enabled:hover{box-shadow:inset 0 0 0 1px #ffce74}
#cutroom .line{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}
#cutroom .tools{margin-top:6px}
#cutroom .prime,#cutroom a{background:var(--gold);color:#201706}
#cutroom .heading{font:normal 24px Georgia,serif}
#cutroom .dim{color:#b5a998;font-size:12px}
#cutroom [data-play]{font-size:15px;width:46px}
#cutroom [data-status]{color:var(--gold);margin-left:auto;white-space:nowrap;max-width:33%;font-size:12px}
#cutroom [data-preview]{width:100%;height:min(44dvh,430px);min-height:85px;display:block;position:static;object-fit:contain;cursor:pointer;background:#050505;border-radius:7px;margin-top:10px}
#cutroom input{display:block;accent-color:var(--gold);min-width:40px;flex:1;width:50px;height:38px;cursor:pointer;touch-action:none}
#cutroom [data-cards]{display:flex;overflow:auto;gap:7px;padding:6px 2px 7px;scrollbar-width:thin;scrollbar-color:#867459 transparent;touch-action:pan-x;overscroll-behavior:contain}
#cutroom [data-cards] button{display:flex;padding:2px 2px 4px;flex:0 0 92px;height:89px;flex-direction:column;justify-content:space-between;gap:3px;border:2px solid transparent;background:#ffffff0d;color:#e8ded0;font:500 11px system-ui}
#cutroom [data-cards] button[aria-current=true]{border-color:var(--gold);color:var(--gold);background:#ffcb7820}
#cutroom [data-cards] img{width:100%;height:59px;display:block;border-radius:6px;object-fit:cover}
#cutroom [data-cards] span{display:flex;justify-content:space-between;width:100%;padding:0 3px}
#cutroom [data-cards] b{font-weight:600}
#cutroom [data-label]{font-weight:600;color:var(--gold);padding-left:3px}
#cutroom [data-delete]{color:#ffbba7}
#cutroom [data-fault]{color:#ffbea7;margin:8px 0}
#cutroom [data-empty]{padding:34px 0;text-align:center}
#cutroom [data-options]{min-width:0}
@media(max-width:560px){#cutroom{padding:10px;font-size:13px}#cutroom .line{gap:4px}#cutroom button,#cutroom a{padding:0 9px}#cutroom .heading{font-size:21px}#cutroom [data-preview]{height:min(39dvh,69vw)}#cutroom [data-cards] button{flex-basis:82px;height:82px}#cutroom [data-cards] img{height:53px}}
@media(min-width:650px) and (max-height:540px){#cutroom{width:min(99vw,970px);padding:7px 11px}#cutroom [data-work]:not([hidden]){display:grid;grid-template-columns:40% 59%;gap:1%;align-items:center}#cutroom [data-preview]{height:54dvh;margin-top:5px}#cutroom .tools{margin-top:2px}#cutroom button{height:37px}#cutroom [data-cards]{padding:3px 0}}
@media(max-height:630px) and (max-width:649px){#cutroom [data-preview]{height:31dvh}}
</style>
<div class="line"><button data-close aria-label="Leave editor">‹ Back</button><span class="heading">My film</span><span data-status aria-live="polite"></span><button class="prime" data-make>Export</button><a data-save hidden>Save</a></div>
<div data-empty>Catch moments in the film tunnel to fill your reel.</div>
<div data-work>
<div><canvas data-preview width="480" height="360" aria-label="Film preview"></canvas>
<div class="line tools"><button class="prime" data-play aria-label="Play">▶</button><input type="range" data-time aria-label="Playhead" min="0" step="1"><span class="dim" data-total></span></div></div>
<div data-options><div data-cards aria-label="Shots in playback order"></div>
<div class="line"><span data-label></span><button data-undo>Undo</button></div>
<div class="line tools"><button data-prev aria-label="Move shot earlier">←</button><button data-next aria-label="Move shot later">→</button><input data-len aria-label="Shot length" type="range" min="9" max="144" step="1"><span data-duration></span><button data-delete>Remove</button></div>
</div></div><div data-fault hidden role="alert"></div>`
  document.body.append(box)
  q=name=>box.querySelector('[data-'+name+']')
  preview=q('preview');ctx=preview.getContext('2d',{alpha:false})
  box.onkeydown=e=>{
   e.stopPropagation()
   if(e.key===' '&&e.target===box){e.preventDefault();toggle()}
  }
  box.onkeyup=e=>e.stopPropagation()
  box.onclose=()=>{stop();job=null;free();onClose?.()}
  q('close').onclick=()=>box.close()
  q('play').onclick=preview.onclick=toggle
  q('prev').onclick=()=>move(-1)
  q('next').onclick=()=>move(1)
  q('time').oninput=e=>{stop();seek(+e.target.value)}
  let resizing=false
  q('len').oninput=e=>{
   stop()
   if(!resizing)remember()
   resizing=true
   const v=items[selected]
   v.len=+e.target.value
   q('cards').children[selected].querySelector('b').textContent=secs(v.len)
   changed(false)
  }
  q('len').onchange=()=>{resizing=false}
  q('delete').onclick=()=>{
   stop();remember();items.splice(selected,1);selected=Math.max(0,Math.min(selected,items.length-1));changed()
  }
  q('undo').onclick=()=>{
   if(!undo.length)return
   stop()
   const old=undo.pop()
   selected=old.selected;items.splice(0,items.length,...old.items);changed()
  }
  q('make').onclick=()=>{if(job){job=null;sync();return}encode()}
 }
 function remember(){
  undo.push({items:items.map(v=>({...v})),selected})
  if(undo.length>64)undo.shift()
 }
 function move(d){
  let j=selected+d
  if(!items[j])return
  stop();remember()
  ;[items[j],items[selected]]=[items[selected],items[j]]
  selected=j;changed()
 }
 function free(){
  if(url)URL.revokeObjectURL(url)
  url='';q('save').removeAttribute('href')
 }
 function changed(rebuild=true){
  journal.save();onChange?.()
  free();q('fault').hidden=true
  if(rebuild)cards()
  seek(start(selected),true)
 }
 function cards(){
  const strip=q('cards')
  strip.replaceChildren()
  items.forEach((v,i)=>{
   const b=document.createElement('button'),thumb=document.createElement('canvas')
   thumb.width=132;thumb.height=99
   thumb.getContext('2d').drawImage(image(v),0,0,132,99)
   const img=document.createElement('img');img.src=thumb.toDataURL('image/jpeg',.86);img.alt=label(v)
   const text=document.createElement('span'),dur=document.createElement('b')
   text.append('B'+(1+(v.bird??0)),dur);dur.textContent=secs(length(v))
   b.append(img,text)
   b.onclick=()=>{stop();seek(start(i),true)}
   strip.append(b)
  })
 }
 function sync(){
  const n=items.length,locked=!!job
  q('work').hidden=!!(!n);q('empty').hidden=!!n
  q('make').hidden=!!url||!n;q('save').hidden=!url
  q('make').textContent=locked?'Cancel':'Export'
  q('status').textContent=locked?'Rendering':n?secs(total()):''
  q('undo').disabled=locked||!undo.length
  if(q('empty').contains(q('undo')))q('label').parentNode.append(q('undo'))
  if(!n){
   if(undo.length){const b=q('undo');q('empty').replaceChildren(b)}
   else q('empty').textContent='Catch a moment to start your film.'
   return
  }
  const v=items[selected]
  q('prev').disabled=locked||selected===0;q('next').disabled=locked||selected===n-1
  q('len').disabled=q('delete').disabled=q('time').disabled=q('play').disabled=locked
  q('time').max=total()-1;q('len').value=length(v)
  q('duration').textContent=secs(length(v))
  q('label').textContent=label(v)
  let i=0
  for(const b of q('cards').children){
   b.disabled=locked;b.setAttribute('aria-current',i===selected)
   if(i===selected){
    const strip=b.parentNode,box=strip.getBoundingClientRect(),rect=b.getBoundingClientRect()
    if(rect.left<box.left||rect.right>box.right)strip.scrollLeft+=rect.left-box.left-(box.width-rect.width)*.5
   }
   i++
  }
 }
 function seek(n,force=false){
  if(!items.length){pos=0;sync();return}
  pos=Math.min(total()-1,Math.max(0,n))
  let i=0,x=pos
  while(x>=length(items[i]))x-=length(items[i++])
  if(force||selected!==i){selected=i;sync()}
  if(force||shown!==pos)ctx.drawImage(image(items[i],x),0,0)
  shown=pos
  q('time').value=pos
  q('total').textContent=secs(pos)+' / '+secs(total())
 }
 function stop(){
  cancelAnimationFrame(raf);playing=false
  q('play').textContent='▶';q('play').setAttribute('aria-label','Play')
 }
 function tick(now){
  if(!playing)return
  const n=Math.max(0,Math.floor((now-epoch)*fps/1000))
  seek(n)
  if(n>=total()){stop();return}
  raf=requestAnimationFrame(tick)
 }
 function toggle(){
  if(job||!items.length)return
  if(playing){stop();return}
  if(pos>=total()-1)seek(0)
  epoch=performance.now()-pos*1000/fps
  playing=true;q('play').textContent='Ⅱ';q('play').setAttribute('aria-label','Pause')
  raf=requestAnimationFrame(tick)
 }
 function open(){
  if(!box)init()
  if(box.open)return
  film??=films()
  onOpen?.();box.showModal();undo=[];selected=0;shown=-1;pos=0
  q('fault').hidden=true
  cards();seek(0,true)
 }
 // The browser supplies an intra frame encoder. Store only those frame bytes, without a video server.
 const byte=(...v)=>Uint8Array.from(v),str=s=>new TextEncoder().encode(s)
 function join(...parts){
  const a=new Uint8Array(parts.reduce((n,v)=>n+v.length,0))
  let i=0
  for(const v of parts){a.set(v,i);i+=v.length}
  return a
 }
 const uint=(x,n=x<256?1:x<65536?2:x<16777216?3:4)=>Uint8Array.from({length:n},(_,k)=>x>>>((n-1-k)*8))
 const u16=n=>uint(n,2),u32=n=>uint(n,4)
 function vp8(buf){
  const data=new DataView(buf.buffer,buf.byteOffset,buf.byteLength)
  for(let p=12;p+8<=buf.length;){
   const size=data.getUint32(p+4,true)
   if(data.getUint32(p)===0x56503820&&p+8+size<=buf.length)return buf.subarray(p+8,p+8+size)
   p+=8+size+(size%2)
  }
  return null
 }
 // WebM with one keyframe and one seekable cluster per exposure.
 function webm(samples){
  const tag=(name,...body)=>{
   const size=body.reduce((n,a)=>n+a.length,0)
   return join(uint(name),u32(0x10000000+size),...body)
  }
  const head=tag(0x1a45dfa3,tag(0x4286,byte(1)),tag(0x42f7,byte(1)),tag(0x42f2,byte(4)),tag(0x42f3,byte(8)),tag(0x4282,str('webm')),tag(0x4287,byte(2)),tag(0x4285,byte(2)))
  const dur=new Uint8Array(8);new DataView(dur.buffer).setFloat64(0,samples.length*1000/fps)
  const info=tag(0x1549a966,tag(0x2ad7b1,uint(1000000)),tag(0x4489,dur),tag(0x4d80,str('Pelican')),tag(0x5741,str('Pelican')))
  const track=tag(0x1654ae6b,tag(0xae,tag(0xd7,byte(1)),tag(0x73c5,byte(1)),tag(0x83,byte(1)),tag(0x86,str('V_VP8')),tag(0x23e383,uint(Math.round(1e9/fps))),tag(0xe0,tag(0xb0,u16(480)),tag(0xba,u16(360)))))
  let offset=info.length+track.length
  const cues=[]
  const clusters=samples.map((s,j)=>{
   const stamp=uint(Math.round(j*1000/fps))
   const v=tag(0x1f43b675,tag(0xe7,stamp),tag(0xa3,byte(129,0,0,128),s))
   if(j%fps===0)cues.push(tag(0xbb,tag(0xb3,stamp),tag(0xb7,tag(0xf7,byte(1)),tag(0xf1,uint(offset)))))
   offset+=v.length
   return v
  })
  return new Blob([head,uint(0x18538067),byte(1,255,255,255,255,255,255,255),info,track,...clusters,tag(0x1c53bb6b,...cues)],{type:'video/webm'})
 }
 // QuickTime Photo JPEG for devices whose canvas cannot encode VP8.
 function mov(samples){
  const atom=(id,...a)=>join(u32(8+a.reduce((n,v)=>n+v.length,0)),str(id),...a)
  const zero=n=>new Uint8Array(n),words=(...v)=>join(...v.map(u32))
  const n=samples.length,clock=words(0,0,0,fps,n),unit=65536,mat=words(unit,0,0,0,unit,0,0,0,0x40000000)
  const ftyp=atom('ftyp',str('qt  '),u32(0),str('qt  '))
  const mvhd=atom('mvhd',clock,u32(unit),u16(256),zero(10),mat,zero(24),u32(2))
  const tkhd=atom('tkhd',words(7,0,0,1,0,n),zero(16),mat,words(480*unit,360*unit))
  const mdhd=atom('mdhd',clock,zero(4))
  const hdlr=atom('hdlr',u32(0),str('mhlrvide'),zero(13))
  const vmhd=atom('vmhd',u32(1),zero(8))
  const dinf=atom('dinf',atom('dref',words(0,1),atom('url ',u32(1))))
  const jpeg=atom('jpeg',zero(6),u16(1),zero(16),u16(480),u16(360),words(72*unit,72*unit,0),u16(1),byte(4),str('JPEG'),zero(27),u16(24),u16(65535))
  const stbl=atom('stbl',atom('stsd',words(0,1),jpeg),atom('stts',words(0,1,n,1)),atom('stsc',words(0,1,1,n,1)),atom('stsz',words(0,0,n,...samples.map(a=>a.length))),atom('stco',words(0,1,ftyp.length+8)))
  const moov=atom('moov',mvhd,atom('trak',tkhd,atom('mdia',mdhd,hdlr,atom('minf',vmhd,dinf,stbl))))
  return new Blob([ftyp,u32(samples.reduce((n,v)=>n+v.length,8)),str('mdat'),...samples,moov],{type:'video/quicktime'})
 }
 async function encode(){
  const live=job={}
  stop();sync();q('fault').hidden=true
  try{
   const frames=[]
   let useWebp=true
   const pack=async type=>{
    const blob=await new Promise(resolve=>preview.toBlob(resolve,type,.85))
    if(!blob||blob.type!==type)return null
    const data=new Uint8Array(await blob.arrayBuffer())
    return type==='image/webp'?vp8(data):data
   }
   const count=total()
   for(let n=0;n<count;n++){
    if(job!==live)return
    seek(n)
    q('status').textContent=Math.floor(n/count*100)+'%'
    let data=useWebp?await pack('image/webp'):null
    if(!data&&!n)useWebp=false
    if(!useWebp)data=await pack('image/jpeg')
    if(!data)throw Error('Encoder unavailable')
    frames.push(data)
   }
   if(job!==live)return
   url=URL.createObjectURL(useWebp?webm(frames):mov(frames))
   const a=q('save'),ext=useWebp?'webm':'mov'
   a.href=url;a.download='Pelican-'+items.length+'-shots.'+ext;a.textContent='Save '+ext.toUpperCase()
  }catch(e){
   if(job===live){q('fault').textContent='Could not render. Try a shorter reel.';q('fault').hidden=false}
  }finally{
   if(job===live){job=null;sync()}
  }
 }
 return {open}
}
