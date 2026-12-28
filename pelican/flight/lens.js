import * as T from 'three'
// Only optical effects after the scene. The warm rim under the beak contracts
// at impact. Uniform grain, vignetting and one colour response across scales.
export function lens(renderer){
 const image=new T.WebGLRenderTarget(1,1,{samples:2,depthBuffer:true})
 image.texture.colorSpace=T.SRGBColorSpace
 const s=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={outside:{value:null},through:{value:0},image:{value:image.texture},seed:{value:0},lid:{value:0},iris:{value:0},loss:{value:0},grain:{value:0}}
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D image,outside;uniform float through;uniform float lid,seed,loss,iris,grain;varying vec2 p;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){
   vec2 v=2.*p-1.;
   float r=dot(v,v);
   vec3 c=texture2D(image,p).rgb;
   float l=dot(c,vec3(.23,.65,.12));
   c=mix(c,vec3(l),.09+.42*loss);
   c*=vec3(1.032,1.,.947)+vec3(.05,.007,-.065)*grain;
   c*=1.14-.18*r;
   c+=vec3(.0015,.006,.008)*max(0.,1.-3.*l);
   c*=.85+.25*smoothstep(.02,.58,l);
   float edge=abs(v.y+.044)+v.x*v.x*.222;
   c*=1.-(.13*iris+.79*lid)*smoothstep(.96-.81*lid,1.31-.63*lid,edge);
   float d=hash(gl_FragCoord.xy+seed)-.5;
   if(through>0.)c=mix(c,texture2D(outside,p).rgb,through);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb+=d*.029*(1.-through);
 }`})
 s.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (scene,cam,t,iris,lid,loss,grain,target=null,exit=null,clear=0)=>{
   uniforms.outside.value=exit;uniforms.through.value=exit?clear:0
   const {width,height}=renderer.domElement
   image.setSize(width,height)
   uniforms.seed.value=Math.floor(t*17)%128
   uniforms.iris.value=iris;uniforms.lid.value=lid;uniforms.loss.value=loss;uniforms.grain.value=grain
   renderer.setRenderTarget(image);renderer.render(scene,cam);renderer.setRenderTarget(target)
   renderer.render(s,camera);renderer.setRenderTarget(null)
 }
}
