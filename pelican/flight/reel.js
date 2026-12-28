// Fixed 18 fps source clocks. Legacy bookmarks came from the first bird.
export function scrapbook(){
 const key='pelican.memory.1'
 let items=[]
 try{
 const a=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(a))items=a.filter(v=>v&&Number.isInteger(v.i)&&v.i>=0&&v.i<3&&Number.isInteger(v.frame)&&v.frame>=0&&v.frame<144).slice(0,12).map(v=>({bird:[0,1,2].includes(v.bird)?v.bird:0,i:v.i,frame:v.frame,len:Number.isInteger(v.len)?Math.min(144,Math.max(9,v.len)):36}))
 }catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(items))}catch{}}
 function remember(i,frame,bird=0){
 if(items.length>=12||items.some(v=>v.i===i&&v.bird===bird&&v.frame===frame))return false
 items.push({bird,i,frame,len:36});save();return true
 }
 function undo(){items.pop();save()}
 return {items,remember,undo,save}
}
