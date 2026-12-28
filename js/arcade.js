// Fantôme à suivre, radars en série, classement en direct et présentation avant la course.
import * as T from 'three';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),$=id=>document.getElementById(id);
// temps de passage tous les dix points, pour un tour bouclé en « tot » secondes départ arrêté
export function pace(w,v,tot){const M=w.M,c=[0];let t=0;for(let i=0;i<M;i++){t+=w.ds/Math.max(8,v[i]);if((i+1)%10===0)c.push(t)}c.push(t);const st=k=>3+2.6*(1-Math.exp(-k*10*w.ds/110)),n=c.length-1,f=(tot-st(n))/t;return c.map((x,k)=>x*f+st(k))}
// silhouette lumineuse de la voiture du joueur
export class Ghost{
 constructor(sc,w,lite,L){this.w=w;this.L=L;const m=this.m=new T.ShaderMaterial({uniforms:{a:{value:0},c:{value:new T.Color('#8fe3ff')}},vertexShader:'varying vec3 n,e;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,e;uniform float a;uniform vec3 c;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c*(.16+1.5*f*f),a*(.22+.7*f));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',transparent:true,depthWrite:false}),z=this.z=new T.MeshBasicMaterial({colorWrite:false}),g=this.g=new T.Group();
  const put=(q,p)=>{for(const[mt,o]of[[z,9],[m,10]]){const k=new T.Mesh(q,mt);k.renderOrder=o;if(p)k.position.copy(p);g.add(k)}};for(const[n,q]of lite.body)if(n!=='GLASS')put(q);for(const o of Object.values(lite.wheel))put(o.g,o.c);g.visible=false;sc.add(g);this.q=new T.Quaternion;this.M4=new T.Matrix4;this.last=0}
 set(t,lat){let l=0;this.t=t?.map(x=>l=Math.max(l+.001,x??l));this.lat=lat;return this}
 prog(t){const a=this.t;if(!a?.length||t<=a[0])return 0;let lo=0,hi=a.length-1;if(t>=a[hi])return hi*10;while(hi-lo>1){const m=lo+hi>>1;a[m]<=t?lo=m:hi=m}return(lo+(t-a[lo])/(a[hi]-a[lo]))*10}
 // temps prévu à une position donnée
 time(p){const a=this.t,k=cl(p/10,0,a.length-1.001),i=k|0;return a[i]+(a[i+1]-a[i])*(k-i)}
 up(t,car){const w=this.w,M=w.M;if(!this.t||t<=0){this.g.visible=false;return}const p=this.prog(t),i=Math.floor(p),f=p-i,k=p/10|0,la=j=>this.lat?.[j]??this.L.e[(j*10)%M],l=la(k)+(la(k+1)-la(k))*(p/10-k),A=w.at(i%M,l),B=w.at((i+1)%M,l),x=A.x+(B.x-A.x)*f,z=A.z+(B.z-A.z)*f,y=w.height(x,z),F=w.at((i+3)%M,l),yf=w.height(F.x,F.z),d=Math.hypot(x-car.x,z-car.z);this.g.visible=d>2.2&&d<420;if(!this.g.visible)return;this.g.position.set(x,y+.02,z);this.g.lookAt(F.x,yf+.02,F.z);this.m.uniforms.a.value=cl((d-2.2)/5,0,1)*.85}
 free(){this.g.removeFromParent();this.m.dispose();this.z.dispose()}}
// six radars aux endroits les plus rapides, bien répartis sur le tour
export function traps(w,v0,s,n=6){const M=w.M,o=[],v=new Float32Array(M);let u=6;/* vitesse vraiment atteignable, départ arrêté */for(let i=0;i<M;i++){const a=Math.min(s.mu*9.81*.55,s.ch*735*.62/(s.kg*Math.max(u,8)))*Math.max(0,1-(u*3.6/s.vmax)**3);u=Math.min(v0[i],Math.sqrt(u*u+2*a*w.ds));v[i]=u}for(let k=0;k<n;k++){const a=Math.floor(M*(.05+k*.93/n)),b=Math.floor(M*(.05+(k+.72)*.93/n));let m=a;for(let i=a;i<b;i++)if(v[i%M]>v[m%M])m=i;o.push({i:m%M,v:v[m%M]*3.6})}return o}
export const trapStars=L=>{const s=L.reduce((a,q)=>a+q.v,0);return[.75,.88,.97].map(k=>Math.round(s*k/10)*10)};
// classement en direct : la tête, puis ceux qui m'entourent
let html='';export function board(race,ds,V){const e=$('cl');if(!race||race.st==='grid'||!race.rank||race.n<3||race.ty==='chrono'){if(html){html='';e.innerHTML='';e.className=''}return}const R=race.rank,me=R.indexOf(race.me),N=5,a=cl(me-2,1,Math.max(1,R.length-N+1)),L=[0];for(let i=a;i<Math.min(R.length,a+N-1);i++)L.push(i);if(me<0)return;const h=L.map(i=>{const o=R[i],g=(o.prog-race.me.prog)*ds/Math.max(14,V),mine=o===race.me;return`<li${mine?' class="me"':''}><b>${i+1}</b><i style="background:${mine?'var(--ac)':o.col||'#fff'}"></i><span>${o.name}</span><em>${mine||race.st!=='run'?'':(g>0?'+':'−')+(Math.abs(g)>99?'99':Math.abs(g).toFixed(1))}</em></li>`}).join('');if(h!==html){html=h;e.innerHTML=h;e.className='on'}}
// carton de présentation
// et puissance réelle des voitures sur la grille
function power(L){const e=$('gl');if(!L){e.className='';return}const R=L.slice().sort((a,b)=>b.pi-a.pi),me=R.findIndex(o=>o.me),n=7,a=cl(me-3,0,Math.max(0,R.length-n)),mx=R[0].ch;e.innerHTML=`<h3>${me===0?'La plus performante de la grille':`${me+1}<sup>e</sup> voiture sur ${R.length}`}</h3><ol start="${a+1}">`+R.slice(a,a+n).map(o=>`<li${o.me?' class="me"':''}><span>${o.c}</span><b>${o.ch} ch</b><i><u style="width:${o.ch/mx*100}%"></u></i></li>`).join('')+'</ol>';e.className='on'}
export function card(a,b,c,L){power(L);$('it').innerHTML=`<small>${a}</small><h2>${b}</h2><p>${c}</p>`;$('it').className='on'}
export const uncard=()=>{const e=$('it');if(e.className){e.className='';$('gl').className=''}};
