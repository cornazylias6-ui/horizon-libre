// Lumière en course : faisceaux des adversaires sur la route, disques de frein rougis, orage.
import * as T from 'three';
const cl=(x,a,b)=>x<a?a:x>b?b:x,calme=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// --- phares des autres pilotes : une nappe de lumière qui épouse la route devant chaque voiture
/* lumière posée sur la route : elle multiplie ce qui est dessous (grain, peinture, neige), au lieu de le recouvrir d'un voile gris */
const MUL={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
export const nappe=()=>new T.ShaderMaterial({...MUL,uniforms:{k:{value:1}},vertexShader:'attribute vec2 q;attribute float a;varying vec3 v;void main(){v=vec3(q,a);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform float k;void main(){float d=1.-min(1.,dot(v.xy,v.xy));gl_FragColor=vec4(vec3(1.,.78,.5)*d*d*v.z*k,1.);}'});
const RZ=[.1,2.6,6,12,24],RL=[.75,1.35,2.1,3.2,5],NR=RZ.length;
export class Faisceaux{constructor(sc,w,mob){this.w=w;this.n=mob?6:12;const n=this.n,g=this.g=new T.BufferGeometry(),q=new Float32Array(n*NR*6),ix=[];this.p=new Float32Array(n*NR*9);this.a=new Float32Array(n*NR*3);
  for(let c=0;c<n;c++)for(let r=0;r<NR;r++)for(let s=0;s<3;s++){const i=c*NR*3+r*3+s;q[i*2]=s-1;q[i*2+1]=RZ[r]/RZ[NR-1];if(r<NR-1&&s<2)ix.push(i,i+3,i+1,i+1,i+3,i+4)}
  g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('q',new T.BufferAttribute(q,2));g.setAttribute('a',new T.BufferAttribute(this.a,1).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
  this.m=new T.Mesh(g,new T.ShaderMaterial({...MUL,vertexShader:'attribute vec2 q;attribute float a;varying vec3 v;void main(){v=vec3(q,a);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;void main(){float g=v.x-.42,h=v.x+.42,b=exp(-g*g*7.)+exp(-h*h*7.),y=clamp(1.-v.y,0.,1.),e=1.-smoothstep(.5,1.,abs(v.x));gl_FragColor=vec4(vec3(1.,.9,.74)*b*e*smoothstep(0.,.14,v.y)*y*sqrt(y)*v.z*4.2,1.);}`}));this.m.frustumCulled=false;this.m.renderOrder=3;this.m.visible=false;sc.add(this.m)}
 // L : voitures triées de la plus proche à la plus lointaine
 up(nuit,L){const M=this.m;if(!nuit){M.visible=false;return}const w=this.w,P=this.p,A=this.a;let c=0;for(const{k,nez}of L){if(c>=this.n)break;const g=w.near(k.x,k.z);if(!g||k.air)continue;const M0=w.M;const S=Math.sin(k.yaw),C=Math.cos(k.yaw);for(let r=0;r<NR;r++){const z=nez+RZ[r];for(let s=0;s<3;s++){const x=(s-1)*RL[r],i=c*NR*3+r*3+s,X=k.x+S*z+C*x,Z=k.z+C*z-S*x,dx=X-k.x,dz=Z-k.z,j=((Math.floor(g.f+(dx*w.P[g.i].tx+dz*w.P[g.i].tz)/w.ds))%M0+M0)%M0,p=w.P[j],p1=w.P[(j+1)%M0];const lat=(X-p.x)*p.tz-(Z-p.z)*p.tx;P[i*3]=X;P[i*3+1]=p.y+cl(((X-p.x)*p.tx+(Z-p.z)*p.tz)/w.ds,0,1)*(p1.y-p.y)+(p.b||0)*cl(lat,-8,8)+.05+z*.004;P[i*3+2]=Z;A[i]=1}}c++}
  this.g.setDrawRange(0,c*(NR-1)*12);M.visible=c>0;this.g.attributes.position.needsUpdate=this.g.attributes.a.needsUpdate=true}
 free(){this.m.removeFromParent();this.g.dispose();this.m.material.dispose()}}
// --- disques de frein : ils chauffent au freinage et refroidissent avec l'air
let RG;const C0=new T.Color('#ff2a04'),C1=new T.Color('#ff5a18');
// demi-largeur et rayon d'une roue, mesurés sur le modèle
function larg(p){const b=new T.Box3(),q=new T.Box3(),i=new T.Matrix4().copy(p.matrixWorld).invert(),M=new T.Matrix4();p.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;o.geometry.computeBoundingBox();q.copy(o.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(i,o.matrixWorld));if(q.max.x-q.min.x<.7&&q.max.y-q.min.y>.3)b.union(q)});if(b.isEmpty())return[.12,.33];return[Math.max(.06,(b.max.x-b.min.x)/2),(b.max.y-b.min.y)/2]}
const anneau=()=>{if(!RG){RG=new T.RingGeometry(.09,.178,28,3).rotateY(Math.PI/2);const p=RG.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const u=(Math.hypot(p.getY(i),p.getZ(i))-.09)/.088;c.fill(u<.1?.12:u<.5?1:u<.9?.7:.05,i*3,i*3+3)}RG.setAttribute('color',new T.BufferAttribute(c,3))}return RG},matD=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,toneMapped:false});
// préparé pendant le chargement : sinon le premier gros freinage fige l'image
export const temoin=()=>{const m=new T.Mesh(anneau(),matD());m.position.y=-900;m.visible=false;return m};
export function disques(o,roues,k,frein,dt,nuit){let d=o.dq;const V=Math.abs(k.u||0);if(!d){if(!frein||V<25)return;anneau();const m=matD();d=o.dq={h:0,m,L:roues.map((p,i)=>{const r=new T.Mesh(RG,m),b=larg(p),e=Math.sign(p.position.x);r.position.x=e*b[0]*.62;r.scale.setScalar(b[1]*3);r.visible=false;p.add(r);return r})}}
 d.h=cl(d.h+(frein&&V>8?dt*V*V/3200:0)-dt*(.1+V*.0035)*(frein?.25:1),0,1);const h=cl((d.h-.14)/.7,0,1),on=h>.02;d.m.color.copy(C0).lerp(C1,h*h).multiplyScalar(h*(nuit?1:.5));for(const r of d.L)r.visible=on}
// --- orage : éclair au loin, lueur sur toute la scène, puis le tonnerre
const VB=`varying vec2 v;void main(){v=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*vec2(340.,560.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.9999;}`,
FB=`varying vec2 v;uniform float g,k;float h(float x){return fract(sin(x*91.7+g*13.1)*4375.5);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f)-.5;}
void main(){float y=1.-v.y,x=(v.x-.5),c=n(y*5.)*.34+n(y*17.+3.)*.09+n(y*53.+7.)*.025,d=abs(x-c*smoothstep(0.,.25,y));float b=.0016/(d+.0012)*step(y,.93);float s=.36+.2*h(2.),r=c+(y-s)*(h(5.)>.5?.7:-.7)+n(y*23.+31.)*.08;b+=.0008/(abs(x-r)+.0014)*step(s,y)*smoothstep(s+.34,s,y);float l=exp(-d*9.)*.22*smoothstep(1.,.2,y);
gl_FragColor=vec4(vec3(.72,.8,1.)*(b*1.5+l)*k*smoothstep(.5,.36,abs(x))*smoothstep(0.,.05,y),1.);
#include <colorspace_fragment>
}`;
export class Orage{constructor(sc){this.t=9+Math.random()*10;this.a=9;this.f=0;this.u={g:{value:0},k:{value:0}};this.m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:this.u,vertexShader:VB,fragmentShader:FB,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=1;sc.add(this.m)}
 // rend l'éclairage supplémentaire de l'instant (0 à 1)
 up(dt,pluie,cam,sol,son){if(pluie>.6&&(this.t-=dt)<0){this.t=13+Math.random()*24;this.a=0;this.d=cam.fov/260*(Math.random()*2-1);const e=cam.matrixWorld.elements,y=Math.atan2(-e[8],-e[10])+this.d,D=1500+Math.random()*900;this.m.position.set(cam.position.x+Math.sin(y)*D,sol+250,cam.position.z+Math.cos(y)*D);this.u.g.value=Math.random()*50;son((D-1000)/700,cl(1.35-D/2600,.3,1),Math.sin(-this.d*2))}
  this.a+=dt;const a=this.a,k=a<.9?Math.max(Math.exp(-a*9)*.8,a>.16?Math.exp(-(a-.16)*5.5):0):0;this.u.k.value=k;this.m.visible=k>.01;return calme()?0:k}
 free(){this.m.removeFromParent();this.m.geometry.dispose();this.m.material.dispose()}}

// --- aspiration : l'air du sillage file le long de la voiture, d'autant plus visible que l'effet est fort
export class Sillage{constructor(sc,mob){const n=mob?22:36,g=new T.BufferGeometry(),q=new Float32Array(n*12),e=new Float32Array(n*8),ix=[];
  for(let i=0;i<n;i++){const s=[Math.random(),Math.random(),Math.random()];for(let j=0;j<4;j++){q.set(s,(i*4+j)*3);e.set([j&1,j>>1],(i*4+j)*2)}const a=i*4;ix.push(a,a+2,a+1,a+1,a+2,a+3)}
  g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('e',new T.BufferAttribute(e,2));g.setIndex(ix);
  this.u={t:{value:0},k:{value:0},l:{value:3}};this.m=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`attribute vec2 e;uniform float t,l;varying vec2 v;varying float a;void main(){float an=position.x*3.5-.18,r=1.25+position.y*.75,p=fract(position.z+t*(.8+position.y*.5)),z=11.-p*19.;vec3 c=vec3(cos(an)*r,.28+max(0.,sin(an))*r*.95,z+(e.y-.5)*l);float w=.015+.016*position.y;c+=vec3(-sin(an),cos(an),0.)*(e.x-.5)*w*2.;v=e;a=smoothstep(0.,.25,p)*(1.-smoothstep(.7,1.,p))*(.45+.55*position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(c,1.);}`,
   fragmentShader:`uniform float k;varying vec2 v;varying float a;void main(){float x=1.-abs(v.x*2.-1.),y=sin(v.y*3.1416);gl_FragColor=vec4(vec3(.82,.9,1.),x*y*a*k);}`}));this.m.frustumCulled=false;this.m.renderOrder=6;this.m.visible=false;sc.add(this.m)}
 up(dt,k,on){const d=on?Math.max(0,Math.min(1,((k.draft||0)-.05)/.33)):0,m=this.m;this.u.k.value+=(d*.95-this.u.k.value)*Math.min(1,dt*7);if(!(m.visible=this.u.k.value>.012))return;const V=Math.max(k.u,0);this.u.t.value=(this.u.t.value+dt*Math.min(3.4,.6+V/45))%1000;this.u.l.value=1.6+Math.min(5,V*.03);m.position.set(k.x,k.y,k.z);m.rotation.y=k.yaw}
 free(){this.m.removeFromParent();this.m.geometry.dispose();this.m.material.dispose()}}
