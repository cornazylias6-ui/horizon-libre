// Étincelles et confettis : tout le mouvement est calculé par la carte graphique, le processeur ne fait qu'allumer chaque éclat.
import * as T from 'three';
class Nuage{constructor(sc,n,vs,fs,o={}){this.n=n;this.i=0;this.fin=0;this.t=0;const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const A=this.A={};for(const[k,s]of[['o',4],['v',3],['b',4]]){A[k]=new T.InstancedBufferAttribute(new Float32Array(n*s),s);A[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,A[k])}g.instanceCount=n;for(let i=0;i<n;i++)A.b.setXYZW(i,-99,.01,0,0);
  this.u={t:{value:0},l:{value:1}};this.m=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.DoubleSide,...o}));this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=6;sc.add(this.m)}
 // position, vitesse, hauteur du sol, durée, deux nombres libres
 add(x,y,z,vx,vy,vz,sol,vie,c=0,d=0,dt=0){const i=this.i=(this.i+1)%this.n,A=this.A;A.o.setXYZW(i,x,y,z,sol);A.v.setXYZ(i,vx,vy,vz);A.b.setXYZW(i,this.t+dt,vie,c,d);this.fin=Math.max(this.fin,this.t+dt+vie);this.sale=true}
 up(dt,l=1){this.t+=dt;this.u.t.value=this.t;this.u.l.value=l;this.m.visible=this.t<this.fin;if(this.sale){this.sale=false;for(const k in this.A)this.A[k].needsUpdate=true}}
 free(){this.m.removeFromParent();this.m.geometry.dispose();this.m.material.dispose()}}
const ETV=`attribute vec4 o,b;attribute vec3 v;uniform float t;varying vec3 q;void main(){float a=t-b.x;q=vec3(position.x,position.y,0.);if(a<0.||a>b.y){gl_Position=vec4(2.,2.,2.,1.);return;}
float d=1.6,e=(1.-exp(-d*a))/d;vec3 P=o.xyz+v*e+vec3(0.,-4.6*a*a,0.),w=v*exp(-d*a)+vec3(0.,-9.2*a,0.);if(P.y<o.w){P.y=o.w+min(.5,(o.w-P.y)*.32);w.y=abs(w.y)*.3;}
vec4 m=viewMatrix*vec4(P,1.);vec2 k=(viewMatrix*vec4(w,0.)).xy;float n=length(k);vec2 D=n>.01?k/n:vec2(0.,1.);float L=.02+min(.5,n*.027);float W=.0065+.0014*max(0.,-m.z);
m.xy+=D*(position.y-.5)*L+vec2(-D.y,D.x)*position.x*W;q.z=1.-a/b.y;gl_Position=projectionMatrix*m;}`;
const ETF=`varying vec3 q;uniform float l;void main(){float s=(1.-q.x*q.x)*smoothstep(0.,.3,q.y)*smoothstep(1.,.85,q.y);vec3 c=mix(vec3(1.,.22,.03),vec3(1.,.72,.34),q.z*q.z);gl_FragColor=vec4(c*(2.5+7.*q.z)*l,s*min(1.,q.z*2.2));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const COV=`attribute vec4 o,b;attribute vec3 v;uniform float t;varying vec4 q;void main(){float a=t-b.x;if(a<0.||a>b.y){gl_Position=vec4(2.,2.,2.,1.);return;}
float d=2.1,e=(1.-exp(-d*a))/d,r=b.w*6.283;vec3 P=o.xyz+v*e+vec3(sin(a*2.3+r)*.35,-1.15*max(0.,a-.35),cos(a*1.9+r*2.)*.35);float s=step(P.y,o.w+.02);P.y=max(P.y,o.w+.02);
float g=a*(5.+b.w*5.)*(1.-s)+r;vec3 X=vec3(cos(g*.6),0.,sin(g*.6)),Y=normalize(vec3(sin(g)*-X.z,cos(g),sin(g)*X.x));if(s>.5){X=vec3(cos(r),0.,sin(r));Y=vec3(-X.z,0.,X.x);}
P+=X*position.x*.045+Y*(position.y-.5)*.14;q=vec4(b.z,.55+.45*abs(cos(g)),min(1.,(b.y-a)*1.5),0.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
const COF=`varying vec4 q;uniform float l;void main(){vec3 c=q.x<1.?vec3(.95,.55,.12):q.x<2.?vec3(.05,.42,.30):q.x<3.?vec3(.75,.05,.07):q.x<4.?vec3(.06,.22,.75):vec3(.90,.72,.36);gl_FragColor=vec4(c*q.y*l*1.25,q.z);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const R=Math.random;
export class Eclats{constructor(sc,mob){this.e=new Nuage(sc,mob?460:900,ETV,ETF,{blending:T.AdditiveBlending});this.c=null;this.sc=sc;this.mob=mob;this.k=new WeakMap()}
 // k : voiture qui vient de toucher ; f : force du choc
 choc(k,f){if(!k.hp||f<.14)return;const[x,y,z]=k.hp,n=Math.round((this.mob?26:44)*Math.min(2.2,.6+f*2.4)),a=2+f*7;for(let i=0;i<n;i++)this.e.add(x,y-.15+R()*.3,z,k.V[0]*(.35+R()*.45)+(R()-.5)*a,R()*a*.7,k.V[2]*(.35+R()*.45)+(R()-.5)*a,k.y,.35+R()*.65)}
 // frottement continu contre un rail, un mur ou une autre voiture
 frotte(k,dt){if(!(k.scrape>.5)||!k.hp)return;const V=Math.hypot(k.V[0],k.V[2]);if(V<7)return;let m=this.k.get(k);const S=Math.sin(k.yaw),C=Math.cos(k.yaw);/* côté touché, gardé tant que ça frotte */const d=(k.hp[0]-k.x)*C-(k.hp[2]-k.z)*S;if(Math.abs(d)>.25||!m)this.k.set(k,m=d<0?-1:1);const n=(this.mob?110:190)*dt*Math.min(1.6,V/26),p=k.s?.tr?k.s.tr/2+.16:.9;for(let i=n;i>0;i--){if(R()>i)break;const b=(R()-.35)*2.6,h=.3+R()*.35;this.e.add(k.x+S*b+C*m*p,k.y+h,k.z+C*b-S*m*p,k.V[0]*(.55+R()*.3)-C*m*R()*2.4,.4+R()*2.6,k.V[2]*(.55+R()*.3)+S*m*R()*2.4,k.y,.3+R()*.55)}}
 // pluie de confettis autour de la voiture qui vient de gagner ; à appeler à chaque image, dt en secondes réelles
 fete(k,dt){this.c??=new Nuage(this.sc,this.mob?700:1300,COV,COF);const S=Math.sin(k.yaw),C=Math.cos(k.yaw);for(let n=(this.mob?330:560)*dt;n>0;n--){if(R()>n)break;const m=R()<.5?-1:1,l=1.2+R()*3.6,f=R()*13-2;this.c.add(k.x+C*m*l+S*f,k.y+1.2+R()*3.4,k.z-S*m*l+C*f,k.V[0]*.8-C*m*R()*3,1+R()*4,k.V[2]*.8+S*m*R()*3,k.y,3+R()*2.5,Math.floor(R()*5),R())}}
 up(dt,nuit){this.e.up(dt,1);this.c?.up(dt,nuit?.55:1)}
 free(){this.e.free();this.c?.free()}}
