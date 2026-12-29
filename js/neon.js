// Néons sous caisse : quatre tubes visibles sous les bas de caisse, lumière répandue sur le sol et halo sur les flancs.
import * as T from 'three';
const V='varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',END='#include <tonemapping_fragment>\n#include <colorspace_fragment>';
const mat=(u,f,vs=V)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});
export function neon(box,open){const G=new T.Group(),w=(box.max.x-box.min.x)/2,l=(box.max.z-box.min.z)/2,hx=w*(open?.55:.86),hz=l*.84,zc=(box.max.z+box.min.z)/2,u={c:{value:new T.Color('#fff')},k:{value:1},h:{value:new T.Vector2(hx,hz)}},E=1.7;
 const sol=new T.Mesh(new T.PlaneGeometry((hx+E)*2,(hz+E)*2).rotateX(-Math.PI/2),mat(u,`varying vec2 vP;uniform vec3 c;uniform float k;uniform vec2 h;float n(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}
void main(){vec2 a=abs(vP)-h+.18;float o=length(max(a,0.))-.18,i=min(max(a.x,a.y)-.18,0.),d=o>0.?o:-i;float s=o>0.?exp(-d*2.7)*1.05:exp(-d*3.4)*.75+.13;float e=smoothstep(1.7,1.,o),t=exp(-d*d*150.);s*=e*(.9+.2*n(vP*42.));gl_FragColor=vec4((c*s*1.35+mix(c,vec3(1.),.4)*t*.5)*k,1.);
${END}}`));sol.position.set(0,.02,zc);sol.renderOrder=3;G.add(sol);
 // lumière qui remonte le long des flancs, plus forte près du sol
 const vs='varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',hal=mat({c:u.c,k:u.k},`varying vec2 vP;uniform vec3 c;uniform float k;void main(){float s=pow(max(0.,1.-vP.y),2.6)*smoothstep(0.,.16,vP.x)*smoothstep(1.,.84,vP.x);gl_FragColor=vec4(c*s*.42*k,1.);
${END}}`,vs);hal.polygonOffset=false;const tm=new T.ShaderMaterial({uniforms:{c:u.c,k:u.k},vertexShader:vs,fragmentShader:`uniform vec3 c;uniform float k;void main(){gl_FragColor=vec4(mix(c,vec3(1.),.6)*(1.1+k*1.4),1.);
${END}}`});
 for(const s of[-1,1]){const a=new T.Mesh(new T.PlaneGeometry(hz*2,.34),hal);a.rotation.y=Math.PI/2;a.position.set(s*(hx+.1),.19,zc);const b=new T.Mesh(new T.PlaneGeometry(hx*2,.3),hal);b.position.set(0,.17,zc+s*(hz+.14));const t=new T.Mesh(new T.CylinderGeometry(.013,.013,hz*1.25,8).rotateX(Math.PI/2),tm),r=new T.Mesh(new T.CylinderGeometry(.013,.013,hx*1.3,8).rotateZ(Math.PI/2),tm);t.position.set(s*hx,.115,zc);r.position.set(0,.115,zc+s*hz*.93);G.add(a,b,t,r)}
 G.userData.u=u;return G}
const cc=new T.Color();
// force : 1 au garage, plus la nuit, discrète en plein jour ; l'arc-en-ciel change de couleur en douceur
export function light(G,v,k,t){const u=G.userData.u;if(!u)return;if(v==='x')u.c.value.setHSL(t*.12%1,1,.5);else if(v)u.c.value.copy(cc.set(v));u.k.value=k*(.97+.03*Math.sin(t*9))}
