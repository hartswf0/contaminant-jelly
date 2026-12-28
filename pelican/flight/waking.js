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
 const uniforms={face:{value:plate.texture},thought:{value:null},u:{value:0},aspect:{value:1}}
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D face,thought;uniform float u,aspect;
 void main(){
 vec2 q=v-.5,p=q*vec2(aspect,1.);
 float r=length(p);
 float light=smoothstep(.57,1.04,u);
 float flash=exp(-pow(abs(u-1.05)*4.,2.));
 vec3 portrait=texture2D(face,v).rgb;
 float wipe=smoothstep(.5,1.38,u);
 vec3 a=portrait+vec3(1.,.47,.09)*(.62*flash+pow(max(0.,r-.17),1.1)*.25);
 float fill=smoothstep(2.72,4.02,u);
 float radius=.049+fill*length(vec2(aspect,1.))*.54;
 float shown=smoothstep(2.45,2.94,u)*(1.-smoothstep(radius*.74,radius,r));
 vec2 f=q/min(1.,max(.13,2.12*radius));
 f.x*=aspect*.75;
 if(aspect>1.333)f.x/=1.+abs(f.x)*2.*(1.-1.333/aspect);
 vec3 photo=texture2D(thought,clamp(f+.5,.0,1.)).rgb;
 a=mix(a,photo*vec3(1.08,.9,.68),shown);
 float lid=smoothstep(5.97,6.42,u)*(1.-smoothstep(6.76,7.76,u))
       +.97*smoothstep(7.81,7.99,u)*(1.-smoothstep(8.04,8.48,u));
 float blind=smoothstep(.49,.56,abs(q.y+.05*lid)+.3*q.x*q.x+.64*lid-.13);
 float eye=1.-smoothstep(6.52,6.63,u);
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
 function draw(r,u,aspect,memory=null){
 if(u<.5||u>8.52)return
 uniforms.u.value=u;uniforms.aspect.value=aspect;uniforms.thought.value=memory||image(u)
 if(u<4.1){
 const i=selected.bird
 const b=pool[i]??=bird(i)
 if(!b.root.parent)scene.add(b.root)
 for(let x of pool)if(x)x.root.visible=x===b
 const f=s((u-1.21)/2.36)
 b.pose(.49,.13*Math.sin(u*3.1),.08*Math.cos(u*2.8),u)
 b.root.updateMatrixWorld(true)
 const p=b.head.localToWorld(V(4.048,1.674,2.25))
 const dist=(aspect<1?11:7.3)*Math.pow(.074,f)
 lens.position.copy(p).add(V(-dist*(.34-.18*f),.073*dist,dist))
 lens.lookAt(p);lens.aspect=aspect;lens.updateProjectionMatrix()
 light.position.set(.2,3,5);light.intensity=52+202*(1-s((u-.96)/1.7))
 const {width,height}=r.domElement||{width:512,height:360}
 plate.setSize(width,height)
 r.setRenderTarget(plate);r.render(scene,lens);r.setRenderTarget(null)
 }
 r.autoClear=false;r.render(screen,flat);r.autoClear=true
 }
 return {draw,choose,image,get memory(){return selected}}
}
