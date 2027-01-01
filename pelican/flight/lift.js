// Shared by the camera, the switch, and the record the printer keeps.
// Journey units measure camera travel. The hold time belongs to the player.
const start=50,contact=62.6,hold=.52
const ramp=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
export const canLift=u=>u>=start&&u<contact
export const keyTravel=contact
export function lift(){
 let credit=0,done=false
 return {
   reset(){credit=0;done=false},
   get amount(){return ramp(credit,0,hold)},
   get stopped(){return done},
   update(u,down,dt){
     if(done||!canLift(u))return false
     credit=Math.min(hold,Math.max(0,credit+dt*(down?1:-2.4)))
     done=credit>=hold
     return done
   }
 }
}
export function switchPose(u,amount,off){
 // Overlap the flex of the knuckle with a much shorter switch stroke.
 const poised=ramp(u,52,57.6),lag=u-contact
 const t=off?1:amount
 const fall=ramp(lag,-.53,-.06)
 const relax=ramp(lag,.34,1.5)
 const touch=(1-t)*ramp(lag,-.09,.065)*(1-ramp(lag,.33,.51))
 const hover=.37+.52*ramp(u,57.7,61.25)
 const height=(1-t)*(hover*(1-fall)+.35*relax)+t
 const rest=ramp(u,65.3,74)
 return {poised,rest,height,touch}
}
