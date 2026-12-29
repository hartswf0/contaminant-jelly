// Three pinned copies. Original pen tracings for the night shift.
export function fieldnote(c,i){
 const ink=['#282826','#3a3730','#39271e'][i],red='#a54123',blue='#194769'
 const sheet=['#fcf6e6','#eae3cc','#f9e1b3'][i]
 c.save();c.lineCap='round';c.lineJoin='round'
 let seed=1208+31*i
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const label=(text,x,y,n=21,f='serif',k=ink,a='left')=>{
   c.fillStyle=k;c.textAlign=a;c.font=f.replace('@',n+'px');if(!f.includes('@'))c.font=n+'px '+f
   c.fillText(text,x,y)
 }
 const path=(d,w=2.1,fill=null,k=ink)=>{
   if(typeof Path2D==='undefined')return
   const o=new Path2D(d)
   if(fill){c.fillStyle=fill;c.fill(o)}
   if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke(o)}
 }
 const line=(x,y,X,Y,w=1.7,k=ink)=>path('M'+x+' '+y+'L'+X+' '+Y,w,null,k)
 const dot=(x,y,r,h=r,col=null,w=2,k=ink,rot=0)=>{
   c.beginPath();c.ellipse(x,y,r,h,rot,0,Math.PI*2)
   if(col){c.fillStyle=col;c.fill()}
   if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}
 }
 const middle=(s,y,n=21,f='bold @ serif',k=ink)=>label(s,320,y,n,f,k,'center')
 const note=(s,y=729)=>{
   c.save();c.translate(324,y);c.rotate(-.037)
   label(s,0,0,29,'italic @ serif',blue,'center')
   path('M-177 11 Q-78 6 175 9 L103 13',1.6,null,blue)
   c.restore()
 }
 const mono='bold @ monospace'
 rect(0,0,640,800,sheet)
 const edge=c.createLinearGradient(0,0,637,0)
 edge.addColorStop(0,'#6c3b1730');edge.addColorStop(.06,'#93764b05');edge.addColorStop(.73,'#fff9d821');edge.addColorStop(1,'#6c3b1729')
 rect(0,0,640,800,edge)
 for(let j=0;j<12800;j++)rect(640*rand(),800*rand(),rand()*2+.45,rand()*1.65+.4,rand()>.16?'#64310e0d':'#ffffef40')
 line(0,395,640,395,4,'#7b562315');line(0,398,640,398,2,'#fffde65a')
 for(const y of [167,624]){dot(20,y,9,9,'#73573625',1,'#fdf6df');dot(20,y,5,5,'#463725',0)}
 if(i===0){
   // Patent drawing. Map local drafting coordinates onto three planes.
   label('June 13, 1961',38,59,21,'bold @ serif')
   middle('B. F. SKINNER',59,23)
   label('2,987,828',600,59,23,'bold @ serif',ink,'right')
   middle('TEACHING AND TESTING AID',99,26)
   label('Filed Aug. 20, 1957',39,136,19)
   label('9 Sheets   Sheet 3',601,136,19,'serif',ink,'right')
   line(38,151,601,151,1)
   label('Fig. 1',63,230,38,'bold italic @ serif')
   path('M93 475 L361 535 V648 L93 582Z',2.6,'#fbf4df')
   path('M361 535 L574 255 V361 L361 648Z',2,'#dfd9c4')
   path('M94 481 L362 541 L574 261',1.6)
   path('M91 474 L321 198 L575 253 L361 535Z',3,'#fff9e9')
   path('M170 515 L243 531 Q242 546 230 545 L180 534 Q170 532 170 515Z M171 517 L241 532',2)
   path('M384 547 L434 482 V555 L384 620Z M385 552 L424 503 V553 L385 605Z M394 593 V557 L406 542 V576Z',2.1,'#f2ebd5')
   path('M463 420 L490 386 V398 L463 432Z',2,ink)
   path('M242 374 L313 290 L425 315 L356 399Z M249 371 L315 298 L415 319 L351 393Z',2)
   path('M317 282 L372 218 L485 243 L432 308Z M329 280 L376 225 L473 246 L429 300Z',2)
   path('M359 287 L408 231 L421 234 L372 290Z M287 385 L355 307 L373 311 L305 389Z',1.8,'#b2b1a3')
   for(let j=0;j<10;j++)line(300+j*6,380-j*7,309+j*6,382-j*7,.9)
   for(let j=0;j<5;j++)line(310+j*4,285+j*.9,421+j*4,309+j*.9,1.15)
   path('M444 376 Q467 361 470 337 M450 378 Q470 365 474 340',2)
   for(const [x,y] of [[155,453],[323,485],[336,501],[353,513],[314,224]]){dot(x,y,8,4,null,2,ink,-.49);line(x-3,y+3,x+3,y-3,1)}
   for(const [n,x,y,X,Y] of [['22',56,456,93,474],['186',151,395,156,453],['21',161,313,222,356],['231',217,267,303,343],['215',262,203,355,269],['24',458,192,411,237],['210',528,225,446,263],['216',504,353,466,357],['20',552,461,495,427],['20a',500,552,427,537],['84',469,613,404,578],['20c',199,641,231,611]]){
     line(x+7,y+2,X,Y,1.35);dot(X,Y,2,2,ink,0);label(n,x,y,18,'bold italic @ serif')
   }
   dot(331,344,52,29,null,2.5,red,-.73)
   path('M431 365 Q400 342 377 345 L388 338 M377 345 L387 349',2,null,red)
   note('Who gets to see the answer?')
 }else if(i===1){
   rect(34,42,573,723,'#fff8e625')
   for(let x of [58,579])line(x,36,x,764,1,'#80705460')
   for(let y of [125,404,681])line(31,y,608,y,1,'#80705475')
   label('PROJECT PIGEON',72,91,35,'bold @ serif')
   label('FILE   02',450,91,21,mono,red)
   label('A',72,156,20,mono)
   // Head in profile with crossed contacts and a linen sleeve.
   path('M76 338 Q97 238 169 269 Q238 294 308 233 L534 221 L531 375 Q407 399 317 348 Q269 311 203 325 L98 331Z',2.4,'#f8f1de')
   path('M83 313 L58 342 L111 327 L122 309 Q110 298 83 313Z M61 340 L109 318 L127 332',2.4,'#e9dfcb')
   path('M129 296 Q150 270 168 292 Q159 301 129 296Z',2)
   dot(150,290,7,7,ink,0);dot(152,288,2,2,sheet,0)
   path('M260 262 Q298 275 273 329 L310 343 Q288 268 307 234Z',2,'#897e69')
   path('M288 244 Q324 293 295 336 Q355 392 531 375 L534 221Z',2.4,'#c1b8a3')
   for(let j=0;j<32;j++)line(307+j*5,252-j*.22,319+j*5,346+Math.min(j*1.35,23),.95,'#655c4d')
   path('M436 239 Q458 285 403 379 L470 380 Q525 305 500 231Z',2.5,'#817e72')
   path('M295 220 L442 147 L561 182 L395 263 L295 235Z M295 220 L395 249 L562 170 M395 249 V262',2.15,'#f5ecd8')
   path('M325 227 V180 L354 189 V235 M330 225 V187 L351 193',2.2,'#e4dac7')
   path('M137 261 L338 207 M354 202 L501 137',2.35)
   dot(137,260,5,5,sheet)
   for(let j=0;j<4;j++){
     let x=381+12*j,y=192+4*j
     path('M'+x+' '+y+'v-37l22 6v34',1.8)
     label('ULRD'[j],x-4,y+17,13,mono)
   }
   path('M458 184 V159 L496 169 V195Z M496 169 L534 151 L534 176 L496 195',2,'#e1dbca')
   label('B',72,435,20,mono)
   c.save();c.translate(-13,1)
   path('M204 524 L295 421 Q328 404 355 421 L450 524',2)
   for(let j=0;j<5;j++){
     line(278-j*16,440+j*18,301-j*16,438+j*18)
     line(372+j*16,440+j*18,350+j*16,438+j*18)
   }
   dot(326,529,125,22,'#fff5e3',3)
   dot(326,533,117,15,null,2)
   label('CAMERA LUCIDA PLATE',326,539,16,mono,ink,'center')
   path('M220 537 L194 537 L178 653 M227 542 L201 541 L187 653 M434 536 L465 536 L481 653 M431 541 L460 541 L473 653',2)
   path('M326 560 Q322 579 307 592 Q295 610 305 632 L292 672 L362 672 L346 631 Q358 610 344 592Z',2,'#faf1d9')
   path('M304 626 Q329 638 347 626 L362 672 H292Z',2,'#928775')
   path('M317 580 L335 580 M300 641 Q326 655 352 641',1.6)
   for(let x of [307,345])dot(x,604,2,5,ink)
   label('GIMBAL',471,505,16,mono);label('RING',471,525,16,mono)
   line(470,524,450,532)
   c.restore()
   note('Same bird. Different switch.')
 }else{
   middle('THE CONDITIONING CHAMBER',94,33,'bold @ serif',red)
   line(38,116,600,116,2.5,red)
   label('01   RESPONSE',52,163,22,mono)
   label('Paddle',142,211,23)
   path('M306 179 H598 V460 H306Z',3,'#b58558')
   path('M306 430 H598 V459 H306Z',2,'#c7d4bc')
   path('M316 189 H587 V428 H316Z',2)
   path('M236 242 H297 V417 H236Z M257 263 H306 V280 H284 V304 H256Z',2.5,'#c0b09a')
   path('M306 235 L318 240 V287 L305 292Z M306 349 L339 333 V378 L306 388Z',2.3,'#bb7771')
   path('M421 388 L408 422 L386 427 M432 383 L424 420 L406 428 M408 421 L418 426 M425 422 L441 427',3.6)
   path('M331 264 L361 245 C368 211 418 228 419 254 Q429 290 469 304 Q522 345 569 401 L478 372 C418 427 352 369 371 278Z',2.6,'#c6c6b1')
   path('M331 264 L361 245 C368 211 418 228 419 254 Q424 273 438 284 Q397 302 371 278 L358 264Z',2,'#4b5261')
   path('M404 314 Q422 267 491 327 L542 384 Q433 359 404 314Z',2.3,'#959ea3')
   for(let j=0;j<3;j++)path('M'+(434+j*17)+' '+(324+j*10)+'q12 13 22 12',3)
   dot(380,247,6,6,'#f8e1af');dot(380,247,3,3,ink)
   path('M334 264 L358 255 L366 265Z',1.5,'#cda965')
   label('Switch',136,274,22)
   label('Grain',153,349,22);label('delivery',146,376,20)
   path('M205 206 L314 251 L300 241 M201 270 L270 272 L257 265 M206 343 L301 368 L287 358',1.8)
   path('M253 282 H94 V292',2.3)
   path('M84 287 H154 V335 H84Z M98 335 V443 H139 V335',2,'#ddc897')
   dot(120,311,15,15,'#e5e2cb',2)
   path('M63 510 L128 422 H282 L224 516Z M63 510 L224 516 V628 L63 620Z M224 516 L282 422 V531 L224 628Z',3,'#908b79')
   path('M83 495 L125 436 H256 L210 499Z M135 436 V407 H178 V428 L195 448 L176 452 L151 430 H136Z',2.5,'#f5e7cf')
   for(let x of [104,180]){dot(x,567,29,29,'#30343b');dot(x,567,19,19,'#cacfc6');dot(x,567,7,7,'#54535b')}
   path('M192 454 L252 454 Q301 556 414 488 L444 562 Q294 643 209 487 L182 486Z',2.3,'#fff7df')
   path('M199 463 L232 467 L238 483 L246 486 L251 502 L260 508 L270 528 L293 539 L301 558 L319 559 L324 563 L346 562 L356 558 L392 548 L404 545 L408 531 L430 526',3.4,null,red)
   label('Pen',58,387,22);line(107,384,185,449)
   label('Paper',465,525,23);label('drive',465,552,23)
   path('M474 564 Q432 645 197 583 L216 584',1.6)
   label('02   CUMULATIVE RECORDER',68,672,23,mono)
   note('The paper moves even if we stop.',735)
 }
 label('NIGHT SHIFT    /    WORKING COPY',38,779,15,mono,'#776551')
 label('0'+(i+1)+'   /   03',601,779,15,mono,'#776551','right')
 c.restore()
}

// Field index from the eight sections of Pelican's "Who trained the operator?"
const entries=[
 ['Take away the next peck.', 'Feed every third peck. Then try every three seconds, even if the bird waits.', 'Which feeder runs through a pause?'],
 ['Why turn in a circle?', 'The bird turns. Grain arrives. Change the interval between servings and watch when the turn comes back.', 'The clock may be doing the work.'],
 ['When the light goes out', 'The click silences a bell. Does the worker click more often next time? Now let the same click cost a point.', 'Count what happens next.'],
 ['What stays after the pulse?', 'A cue leaves a fading trace. Deliver grain late and less of that trace remains to receive credit.', 'What happens if the grain is late?'],
 ['Who chose the goal?', 'The queue grows. A hand reaches for the mouse. The queue shrinks. Now the worker leaves the chair.', 'Who decided to clear the queue?'],
 ['What changes after a click?', 'On this machine, PAY marks the last click in red. The next three waits shorten. Watch the steps draw closer.', 'This pace is scripted for the shift.'],
 ['Where does the grain go?', 'The brass key remembers five outcomes. Listen for the same pauses between the clicks at the desk.', 'Visit the worker. Leave the key alone.'],
 ['What crosses the gap?', 'Start at the eye. Follow a peck to the feeder. At the desk that same interval passes between a click and a latch.', 'A shared rhythm. Two bodies.']
]
export function indexCard(c,i){
 const [title,body,note]=entries[i]
 c.fillStyle=i<4?'#fae9bb':'#cce3cd';c.fillRect(0,0,900,510)
 c.fillStyle='#9a452a';c.font='bold 34px monospace'
 c.fillText('0'+(i+1)+' / 08     WHO TRAINED THE OPERATOR?',45,62)
 c.fillRect(45,81,808,3)
 c.fillStyle='#142d31';c.font='bold 56px serif';c.fillText(title,45,153,812)
 c.font='42px serif'
 let line='',y=222
 for(const word of body.split(' ')){
   const next=(line+' '+word).trim()
   if(next.length>39){c.fillText(line,46,y,803);line=word;y+=49}
   else line=next
 }
 c.fillText(line,46,y,803)
 c.fillStyle='#963f25';c.font='italic bold 40px serif';c.fillText(note,45,415,800)
 c.fillStyle='#36545a';c.font='bold 27px monospace';c.fillText('←  SWIPE THROUGH NOTES     TAP TO RETURN',46,477,800)
}
