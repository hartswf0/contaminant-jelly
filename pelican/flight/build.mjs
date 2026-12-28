import {build} from 'esbuild'
import fs from 'node:fs'
const strips=[0,1,2,3,4,5,6,7,8].map(i=>'data:image/webp;base64,'+fs.readFileSync('views/strip'+i+'.webp').toString('base64'))
let j=(await build({entryPoints:['world.js'],define:{EMULSION:JSON.stringify(strips)},bundle:true,write:false,minify:true,legalComments:'none'})).outputFiles[0].text
let html=fs.readFileSync('world.html','utf8').replace('/*APP*/',()=> '/*'+fs.readFileSync('../node_modules/three/LICENSE','utf8')+'*/\n'+j.replaceAll('</script','<\\/script'))
const images=Array.from({length:50},(_,i)=>'data:image/webp;base64,'+fs.readFileSync('views/'+(i<38?i:'awake'+(i-38))+'.webp').toString('base64'))
const reelCode=fs.readFileSync('films.js','utf8').replace("import * as T from 'three'","").replace("export function films()","function films()").replace("new T.CanvasTexture(canvas(480,360))","{image:canvas(480,360)}").replace("T.SRGBColorSpace","'srgb'").replace("T.LinearFilter","0")
let backup=['reel.js','current.js','cutroom.js'].map(path=>fs.readFileSync(path,'utf8').replace('export function','function')).join('\n')+reelCode+fs.readFileSync('fallback.js','utf8').replace('PLATES',()=>JSON.stringify(images))
html=html.replace('<script>','<script>try{\n').replace('</script></body>',()=> '\n}catch(err){if(!/webgl/i.test(err.message))throw err;\n'+backup+'\n}</script></body>')
fs.writeFileSync('../dist/index.html',html)
