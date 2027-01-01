// One autonomous take. Only touch controls that are present in the world.
// Its second half follows the bird, even if the player changes the ending.
export function fourthListener(){
 let at=0,home=0,step=0,scene='desk',active=true,reads=0
 const moves=[[.88,' '],[5.32,'c'],[7.11,'c'],[10.72,'r'],[16.34,'f']]
 function touch(floor){
   // A player who opens a memory or leaves the station keeps the camera.
   if(scene==='receipt'||floor.stage==='ending'&&floor.sky.s.rest)active=false
 }
 function run(floor,book,dt){
   if(!active)return
   const desk=floor.stage==='readout'&&floor.station.detail==='wire'
   const press=k=>{floor.key(k,true);floor.key(k,false)}
   if(scene==='desk'){
     if(!desk){active=false;return}
     at+=dt
     if(step>=moves.length||at<moves[step][0])return
     const k=moves[step++][1]
     if(k==='f'){
       scene='crossing';reads=book.reads
     }else if(k===' '&&book.sent||k==='r'&&book.switches)return
     else if(k==='c'&&(step===2?book.reads:book.reads!==1||!floor.station.operatorCopy))return
     press(k)
   }else if(scene==='crossing'){
     if(floor.stage==='ending'){
       if(floor.sky.s.rest>4.3)press('escape')
     }else if(desk)scene='receipt'
   }else{
     if(!desk||reads!==book.reads){active=false;return}
     home+=dt
     if(home>3.92){press('c');active=false}
   }
 }
 return {run,touch,get firstTap(){return active&&scene==='desk'&&at<10.6}}
}
