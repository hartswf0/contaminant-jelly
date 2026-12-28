// Extract the embedded contact sheets and stills once, without duplicating their bytes in git.
import fs from 'node:fs'
const images=[...fs.readFileSync('index.html','utf8').matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)]
if(images.length!==59&&images.length!==50)throw Error('Check the asset order before updating the archive')
fs.mkdirSync('flight/views',{recursive:true})
fs.mkdirSync('dist',{recursive:true})
images.forEach((m,k)=>{
 if(images.length===50)k+=9
 const name=k<9?'strip'+k:k<47?k-9:'awake'+(k-47)
 const out='flight/views/'+name+'.webp'
 if(!fs.existsSync(out))fs.writeFileSync(out,Buffer.from(m[1],'base64'))
})
