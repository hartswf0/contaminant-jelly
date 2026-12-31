import * as T from 'three'
import {bird} from './bird.js'
import {films} from './films.js'
import {V,mesh} from './model.js'
const s=v=>(v=Math.min(1,Math.max(0,v)),v*v*(3-2*v))
// Time is measured from the exterior flash. The pupil and the image on the CRT share one exposure.
export function waking(){
 const scene=new T.Scene(),lens=new T.PerspectiveCamera(44,1,.024,64)
 const light=new T.PointLight(0xff9425,100,38),back=new T.DirectionalLight(0xffe3a5,3.7)
 back.position.set(-8,8,1);scene.add(light,back,new T.HemisphereLight(0xabc8fa,0x57372a,1.47))
 scene.background=new T.Color(0x171417)
 const pool=[],film=films(),screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const plate=new T.WebGLRenderTarget(4,4)
 plate.texture.colorSpace=T.SRGBColorSpace
 const uniforms={face:{value:plate.texture},thought:{value:null},u:{value:0},aspect:{value:1},hatch:{value:0}}
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D face,thought;uniform float u,aspect,hatch;
 void main(){
 vec2 q=v-.5,p=q*vec2(aspect,1.);
 float r=length(p);
 // The red handwheel stays at the centre as the room loses its light.
 vec3 portrait=texture2D(face,v).rgb;
 float wipe=smoothstep(.55,1.47,u);
 float core=1.-smoothstep(.11,.55,r);
 float flash=exp(-pow(abs(u-1.05)*4.,2.))*(1.-hatch);
 vec3 a=portrait*(.45+.55*core)+vec3(1.,.47,.09)*(.62*flash);
 a*=mix(1.,smoothstep(.93,1.62,u)+.39*core*(1.-smoothstep(1.1,1.64,u)),hatch);
 float fill=smoothstep(3.98,4.82,u);
 float radius=.045+fill*length(vec2(aspect,1.))*.62;
 float shown=smoothstep(3.88,4.39,u)*(1.-smoothstep(radius*.76,radius,r));
 // The remembered screen starts in the pupil. Project the entire
 // texture into that moving aperture before the edge reaches the glass.
 float open=smoothstep(3.98,4.63,u);
 vec2 f=q/mix(.20,1.,open);
 if(hatch<.5)f.x*=min(aspect*.75,1.);
 float bounds=max(abs(f.x),abs(f.y));
 shown*=1.-(1.-smoothstep(.83,1.,open))*smoothstep(.41,.495,bounds);
 vec3 photo=texture2D(thought,f+.5).rgb;
 a=mix(a,photo*vec3(1.06,.93,.76),shown);
 // One close, a beat without a picture, then a slow adaptation to the CRT.
 float lid=smoothstep(5.87,6.19,u)*(1.-smoothstep(6.93,8.39,u));
 float blind=smoothstep(.49,.59,abs(q.y+.046*lid)+.255*q.x*q.x+.69*lid-.09);
 float eye=1.-smoothstep(6.34,6.61,u);
 a*=1.-blind;
 gl_FragColor=vec4(a,max(wipe*eye,blind));
 #include <colorspace_fragment>
 }`})
 mesh(screen,new T.PlaneGeometry(2,2),material).frustumCulled=false
 const fallback={i:1,frame:50,bird:0}
 let selected=fallback
 function choose(j,bay){
 selected={...(j.items.at(-1)||{...fallback,bird:bay})}
 return selected
 }
 function image(u){
 const v=selected,t=v.frame/18-.72*(1-s((u-3.48)/2.44))
 film.update(t,v.i,v.bird)
 return film.textures[v.i]
 }
 function draw(r,u,aspect,memory=null,hatch=false){
 if(u<.5||u>8.52)return
 uniforms.hatch.value=+hatch;uniforms.u.value=u;uniforms.aspect.value=aspect;uniforms.thought.value=memory||image(u)
 if(u<4.86){
 const i=selected.bird
 const b=pool[i]??=bird(i)
 if(!b.root.parent)scene.add(b.root)
 for(let x of pool)if(x)x.root.visible=x===b
 // Recoil, loss of support, stillness. Let the head leave the centre
 // of the frame before following the pupil back down to the glass.
 const release=hatch?s((u-1.24)/.9):0
 const recoil=hatch?s((u-2.12)/.165)*(1-s((u-2.29)/.34)):0
 const drop=hatch?s((u-2.32)/.65):0
 const f=s((u-3.19)/1.37)
 const dip=drop*5.2+.16*drop*Math.sin(18*(u-2.92))*(1-s((u-2.96)/.25))
 b.pose(.49+1.14*recoil+1.44*drop,.61*recoil-dip,.16*recoil,Math.min(u,2.97),false,drop)
 b.root.updateMatrixWorld(true)
 const p=b.head.localToWorld(V(4.048,1.674,2.25))
 const wide=aspect<1?Math.min(37,19/aspect):17.8
 const base=hatch?6.7+(wide-6.7)*release:10
 const dist=base*Math.pow(.71/base,f)
 const aim=p.clone().lerp(V(7.95,-1.19,1.45),release*(1-s((u-3.06)/.78)))
 lens.position.copy(aim).add(V(-dist*(.32-.16*f),.08*dist,dist))
 lens.lookAt(aim);lens.aspect=aspect;lens.updateProjectionMatrix()
 light.position.set(.2,3,5);light.intensity=56+120*(1-s((u-.93)/1.64))+270*recoil-43*drop
 back.intensity=3.7-2.7*drop
 const {width,height}=r.domElement||{width:512,height:360}
 plate.setSize(width,height)
 r.setRenderTarget(plate);r.render(scene,lens);r.setRenderTarget(null)
 }
 r.autoClear=false;r.render(screen,flat);r.autoClear=true
 }
 return {draw,choose,image,get memory(){return selected}}
}
