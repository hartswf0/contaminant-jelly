// Translation along one continuous 96-unit loop. Every four world units expose 18 frames.
export function current(){
 const mod=(x,n)=>((x%n)+n)%n,clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
 const keys=new Set()
 let pointer=null,offset=0
 const s={x:0,y:0,z:0,speed:0,bank:0,moved:false,bird:0,
 get scene(){return Math.floor(mod(this.z,96)/32)},
 get time(){return mod(this.z,32)/4},
 get frame(){return Math.min(143,Math.floor(this.time*18+1e-7))},
 get velocity(){return this.speed/4},
 seek(i,f){this.stop();this.z=i*32+clamp(f,0,143)*4/18;this.x=this.y=this.bank=0},
 stop(){keys.clear();pointer=null;this.speed=0;offset=0},
 down(e){if(pointer)return;pointer={id:e.pointerId,origin:e.clientY};this.move(e)},
 move(e){if(pointer?.id!==e.pointerId)return
 pointer.x=clamp(e.clientX/innerWidth*2-1,-1,1)
 pointer.y=clamp(1-e.clientY/innerHeight*2,-1,1)
 const drag=(pointer.origin-e.clientY)/innerHeight
 pointer.thrust=drag<-.075?-clamp(-drag*5,.45,2.3):drag>.075?clamp(1+drag*3,.6,2.5):pointer.y<-.34?-clamp(-pointer.y*1.85,.4,2):clamp(.92+pointer.y*1.94,.32,2.5)
 },
 up(e){if(pointer?.id===e.pointerId){pointer=null;this.speed=0}},
 key(k,on){on?keys.add(k):keys.delete(k)},
 wheel(amount){offset+=clamp(amount*.008,-3,3)},
 step(dt){
 if(dt<=0)return
 const down=(a,b)=>+(keys.has(a)||keys.has(b))
 const side=down('d','arrowright')-down('a','arrowleft')
 const thrust=down('w','arrowup')-down('s','arrowdown')
 const drive=thrust||pointer?.thrust||(side?.68:0)
 const wanted=4*drive
 this.speed=wanted?this.speed+(wanted-this.speed)*(1-Math.exp(-12*dt)):0
 let dz=this.speed*dt+offset;offset=0
 if(Math.abs(dz)>1e-7){
 this.moved=true
 this.z+=dz
 const a=1-Math.exp(-Math.abs(dz)*1.21)
 this.x+=(.61*(side||pointer?.x||0)-this.x)*a
 this.y+=(.49*(pointer?.y||0)-this.y)*a
 this.bank+=(-.18*(side||pointer?.x||0)-this.bank)*a
 }else this.bank*=Math.exp(-dt*6)
 }
 }
 return s
}
