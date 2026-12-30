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
// classement façon direct télé : une tour dont les lignes glissent quand les positions changent
const PT=21,NL=8;let tour=null,cR=null;const cod=n=>n==='Toi'?'TOI':n.normalize('NFC').replace(/[^\p{L}\d]/gu,'').slice(0,3).toUpperCase();
export function board(race,ds,V){const e=$('cl');if(race?.st==='grid'&&cR===race&&tour)return;/* sur la grille, le tableau se prépare sans se montrer : rien à fabriquer au feu vert */if(!race||!race.rank||race.n<3||race.ty==='chrono'||race.rank.indexOf(race.me)<0){if(tour){tour=null;cR=null;e.innerHTML='';e.className='';$('dlt').className=''}return}
 if(cR!==race||!tour){cR=race;tour=new Map();e.innerHTML=''}const vu=race.st==='grid'?'':'on';if(e.className!==vu)e.className=vu;const neuf=[];
 const R=race.rank,me=R.indexOf(race.me),n=Math.min(NL,R.length),top=R.length<=NL?R.length:3,see=[];for(let i=0;i<Math.min(top,R.length);i++)see.push(i);if(R.length>NL){const m=n-top,a=cl(me-(m>>1),top,R.length-m);for(let i=a;i<a+m;i++)see.push(i)}
 e.style.height=see.length*PT+(see[top]>top?5:0)+'px';for(const q of tour.values())q.seen=0;const lead=R[0];
 see.forEach((i,k)=>{const o=R[i];let q=tour.get(o);const mine=o===race.me;if(!q){const li=document.createElement('li');li.innerHTML=`<b></b><i style="background:${mine?'var(--on)':o.col||'#fff'}"></i><span>${cod(o.name)}</span><em></em>`;if(mine)li.className='me';e.append(li);tour.set(o,q={li,b:li.children[0],em:li.children[3],p:i,y:-1,g:''});li.style.transition='none';li.style.transform=`translateY(${k*PT}px)`;neuf.push(li)}
  q.seen=1;const y=k*PT+(k>=top&&see[top]>top?5:0);if(q.y!==y){q.y=y;q.li.style.transform=`translateY(${y}px)`}q.li.style.opacity=1;if(q.b.textContent!==''+(i+1))q.b.textContent=i+1;if(q.p!==i){const c=i<q.p?'up':'dn';q.li.classList.remove('up','dn');q.li.offsetWidth;q.li.classList.add(c);q.p=i}
  let g='';if(race.st==='run'){const d=(lead.prog-o.prog)*ds/Math.max(14,V);g=!i?'Tête':o.fin!==undefined&&0?'':d>99?'+99':'+'+d.toFixed(1)}if(q.g!==g){q.g=g;q.em.textContent=g}});if(neuf.length){neuf[0].offsetWidth;for(const l of neuf)l.style.transition=''}
 for(const[o,q]of tour)if(!q.seen){q.li.style.opacity=0;if(!R.includes(o)){q.li.remove();tour.delete(o)}}
 // duel : le pilote juste devant et celui juste derrière
 const d=$('dlt');if(race.st!=='run'){d.innerHTML='';d.className='';return}if(race.gho)return;const du=(o,s)=>{if(!o)return'';const g=Math.abs(o.prog-race.me.prog)*ds/Math.max(12,V);return`<span class="${s}${g<.6?' serre':''}"><i style="background:${o.col||'#fff'}"></i>${o.name}<b>${s==='av'?'+':'−'}${g>99?99:g.toFixed(1)}</b></span>`};const h=du(R[me-1],'av')+du(R[me+1],'ar');if(d._h!==h){d._h=h;d.innerHTML=h}d.className='du'}
// carton de présentation
// et puissance réelle des voitures sur la grille
function power(L){const e=$('gl');if(!L){e.className='';return}const R=L.slice().sort((a,b)=>b.pi-a.pi),me=R.findIndex(o=>o.me),n=7,a=cl(me-3,0,Math.max(0,R.length-n)),mx=R[0].ch;e.innerHTML=`<h3>${me===0?'La plus performante de la grille':`${me+1}<sup>e</sup> voiture sur ${R.length}`}</h3><ol start="${a+1}">`+R.slice(a,a+n).map(o=>`<li${o.me?' class="me"':''}><span>${o.c}</span><b>${o.ch} ch</b><i><u style="width:${o.ch/mx*100}%"></u></i></li>`).join('')+'</ol>';e.className='on'}
// grille de départ d'une course de carrière : position, pilote, voiture
function grille(L){const e=$('gl'),me=L.findIndex(o=>o.me),n=7,a=cl(me-3,0,Math.max(0,L.length-n)),i=me+1;e.innerHTML=`<h3>Tu pars ${i===1?'en pole position':`${i}<sup>e</sup> sur ${L.length}`}</h3><ol class="gd">`+L.slice(a,a+n).map((o,j)=>`<li${o.me?' class="me"':''}><em>${a+j+1}</em><i style="background:${o.col||'#fff'}"></i><span></span><small>${o.c}</small></li>`).join('')+'</ol>';e.querySelectorAll('li span').forEach((q,j)=>q.textContent=L[a+j].n);e.className='on'}
export function card(a,b,c,L){L?.g?grille(L):power(L);$('it').innerHTML=`<small>${a}</small><h2>${b}</h2><p>${c}</p>`;$('it').className='on'}
export const uncard=()=>{const e=$('it');if(e.className){e.className='';$('gl').className=''}};

// tour à partager : tout tient dans le lien (temps et position sur la route tous les dix mètres), rien ne passe par un serveur
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function plie(o){let r='',p=0,q=0;for(let k=0;k<o.t.length;k++){q=Math.max(p,Math.round((o.t[k]??p/100)*100));const d=Math.min(4095,q-p);p+=d;r+=A64[d>>6]+A64[d&63]+A64[cl(Math.round(((o.l?.[k]??0)+12.6)/.4),0,63)]}return['1',o.m,o.c,Math.round(o.b*1000).toString(36),o.h,r].join('.')}
export function deplie(x,ok){const m=/defi=(1\.[\w.-]+)/.exec(String(x).slice(0,9000));if(!m)return null;const[,c0,c1,c2,c3,d]=m[1].split('.');const b=parseInt(c2,36)/1000;if(!d||d.length%3||d.length<90||d.length>4500||!(b>10&&b<1500)||!/^[\w-]+$/.test(d)||!ok(c0,c1,c3))return null;const t=[],l=[];let p=0;for(let i=0;i<d.length;i+=3){const[u,v,w]=[0,1,2].map(j=>A64.indexOf(d[i+j]));p+=u*64+v;t.push(p/100);l.push(+(w*.4-12.6).toFixed(1))}return p/100>b+1?null:{m:c0,c:c1,b,h:c3,t,l}}
