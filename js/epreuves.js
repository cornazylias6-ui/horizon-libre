// Épreuves refaites : points de corde en drift, trois fantômes en chrono, voitures en danger en élimination, zones à étoiles en balade.
import * as T from 'three';import {Ghost,pace} from './arcade.js';import {canvas} from './world.js';import {MAPS} from './maps.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// courbure signée de la route : positive quand l'intérieur du virage est du côté des lat positifs
function courbe(w){const M=w.M,k=new Float32Array(M),s=5;for(let i=0;i<M;i++){const a=w.P[(i-s+M)%M],b=w.P[(i+s)%M];k[i]=Math.asin(cl(a.tz*b.tx-a.tx*b.tz,-1,1))/(2*s*w.ds)}// côté réel de lat>0, mesuré sur la carte
 let S=0;for(let i=0;i<M;i+=7){const m=w.at(i,0),p=w.at(i,1),n=w.at((i+s)%M,0),o=w.at((i-s+M)%M,0),cx=(n.x+o.x)/2-m.x,cz=(n.z+o.z)/2-m.z;S+=((p.x-m.x)*cx+(p.z-m.z)*cz)*k[i]}if(S<0)for(let i=0;i<M;i++)k[i]=-k[i];return k}
// ruban posé sur la route entre deux points, entre deux décalages
function ruban(w,g,i0,n,l0,l1,c){const b=g.p.length/3;for(let j=0;j<=n;j++){const e=Math.min(1,Math.min(j,n-j)/2);for(const[l,o]of[[l0,.62],[l1+(l0-l1)*.16,.4],[l1+(l0-l1)*.13,1],[l1,1]]){const q=w.at((i0+j)%w.M,l);g.p.push(q.x,q.y+.045,q.z);g.c.push(c[0],c[1],c[2],Math.min(1,e+.15)*o)}if(j<n)for(let q=0;q<3;q++){const a=b+j*4+q;g.i.push(a,a+1,a+4,a+1,a+5,a+4)}}return[b,(n+1)*4]}
const geo=g=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(g.p,3));q.setAttribute('color',new T.Float32BufferAttribute(g.c,4));q.setIndex(g.i);return q};
const MR=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,toneMapped:false});
const CORAIL=[1,.42,.26],BLEU=[.25,.62,1],OK=[.35,1,.55];
// ----- drift : une corde à l'intérieur de chaque virage, une zone large à la sortie -----
export class Cordes{
 constructor(sc,w){this.w=w;const M=w.M,k=courbe(w),L=[],pas=Math.round(75/w.ds),g={p:[],c:[],i:[]};this.z=[];
  const ord=Array.from({length:M},(_,i)=>i).sort((a,b)=>Math.abs(k[b])-Math.abs(k[a]));for(const i of ord){if(Math.abs(k[i])<.006||L.length>=22)break;if(L.every(j=>{const d=Math.abs(i-j);return Math.min(d,M-d)>pas}))L.push(i)}
  const H=w.W-.5,n=Math.max(3,Math.round(9/w.ds)),dec=Math.max(4,Math.round(26/w.ds)),larg=Math.min(2.6,w.W*.62);
  for(const i of L.sort((a,b)=>a-b)){const s=Math.sign(k[i]);for(const[c,o,sd,t]of[[CORAIL,0,s,'c'],[BLEU,dec,-s,'l']]){const i0=(i+o-n+M*2)%M,v=ruban(w,g,i0,n*2,sd*H,sd*(H-larg),c);this.z.push({i:(i+o)%M,n,sd,t,v,k:0,c})}}
  this.m=new T.Mesh(geo(g),MR());this.m.frustumCulled=false;this.m.renderOrder=3;sc.add(this.m);this.lim=H-larg-.55;this.pr=0;this.nt=0}
 peint(z,c,a=1){const A=this.m.geometry.attributes.color,[b,n]=z.v;for(let i=b;i<b+n;i++)A.setXYZ(i,c[0]*a,c[1]*a,c[2]*a);A.needsUpdate=true}
 // f : position sur le tour, lat : décalage, gl : la voiture glisse. Renvoie la zone touchée.
 up(f,lat,gl){const M=this.w.M;let hit=null;for(const z of this.z){let d=(f-z.i+M*1.5)%M-M/2;if(z.k&&(d<-M*.3||d>M*.3)){z.k=0;this.peint(z,z.c)}if(z.k||Math.abs(d)>z.n)continue;if(gl&&lat*z.sd>this.lim){z.k=1;this.peint(z,OK,1.3);this.nt++;hit=z}}return hit}
 free(){this.m.removeFromParent();this.m.geometry.dispose();this.m.material.dispose()}}
export const angle=b=>{const a=Math.round(Math.min(90,Math.abs(b)*57.3));return[a,a>62?'Limite !':a>38?'Énorme':a>22?'Bel angle':'Ouvre l’angle']};
// ----- chrono : trois fantômes, un par étoile -----
export class Trio{
 constructor(sc,w,lite,L,v,T3){this.T3=T3;this.ME=[['bronze','#ff9a5a'],['argent','#d9ecff'],['or','#ffc93c']];this.g=T3.map((t,i)=>{const g=new Ghost(sc,w,lite,L).set(pace(w,v,t));g.m.uniforms.c.value.set(this.ME[i][1]);g.lat=g.t.map((_,k)=>{const j=(k*10)%w.M,e=L.e[j];return cl(e+(i-1)*.55*Math.min(1,k/3)+(k<3?(i-1)*2.1*(1-k/3):0),-w.W+1.3,w.W-1.3)});return g});this.dv=null;this.S=0}
 up(t,car){for(const g of this.g)g.up(t,car)}
 // fantôme à battre maintenant : le plus lent encore devant, sinon celui d'or
 cible(p,t){for(let i=0;i<3;i++)if(this.g[i].time(p)<t)return i;return 2}
 rang(p,t){return this.g.filter(g=>g.time(p)<t).length+1}
 time(p){return this.g[2].time(p)}
 // dépassements et secteurs. Renvoie un message ou rien.
 tick(p,t,M){const dv=this.g.map(g=>g.time(p)>=t),o=this.dv;this.dv=dv;const s=Math.floor(p/M*4);if(s>this.S&&s<4){this.S=s;const i=this.cible(p,t),d=t-this.g[i].time(p);this.ok=d<=0;return[`Secteur ${s} : ${d>0?'+':'−'}${Math.abs(d).toFixed(1).replace('.',',')} s sur ${['le bronze','l’argent','l’or'][i]}`,d<=0?4:1]}if(o&&p>25&&!(this.w8>t))for(let i=2;i>=0;i--)if(dv[i]&&!o[i]){this.w8=t+3;return[`Tu passes devant ${['le bronze','l’argent','l’or'][i]}`,3+i]}return null}
 free(){for(const g of this.g)g.free()}}
// ----- élimination : repère au-dessus des voitures menacées, sortie de piste des éliminés -----
export class Menace{
 constructor(sc){this.sc=sc;this.tx=canvas(96,96,c=>{c.fillStyle='#ff3b2f';c.strokeStyle='#fff';c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(14,22);c.lineTo(82,22);c.lineTo(48,80);c.closePath();c.fill();c.stroke()});this.sp=[0,1].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:this.tx,transparent:true,depthWrite:false,toneMapped:false}));s.visible=false;s.renderOrder=20;sc.add(s);return s});this.out=[]}
 sort(o){this.out.push([o,0])}
 up(dt,race,W,parts){const R=race.rank||[],L=race.st==='run'&&R.length>1?R.slice(R.length>6?-2:-1):[];this.moi=L.includes(race.me);const A=L.filter(o=>o!==race.me),b=1+.12*Math.sin(performance.now()/110);this.sp.forEach((s,i)=>{const o=A[i];s.visible=!!o;if(o){const k=o.car,z=race.next<5?1.15*b:.85;s.position.set(k.x,k.y+2.5,k.z);s.scale.set(z,z,1);s.material.opacity=race.next<8?1:.6}});
  for(let j=this.out.length;j--;){const q=this.out[j],o=q[0],k=o.car;q[1]+=dt;const n=o.w.near(k.x,k.z),sd=n&&n.lat<0?-1:1;const aim=n?o.w.at(n.i+5,sd*(W-1)):null,e=aim?Math.atan2(Math.sin(Math.atan2(aim.x-k.x,aim.z-k.z)-k.yaw),Math.cos(Math.atan2(aim.x-k.x,aim.z-k.z)-k.yaw)):0;k.step(dt/2,{thr:0,brk:q[1]>.5?.55:0,steer:cl(e*1.6,-.5,.5),hb:false});k.step(dt/2,{thr:0,brk:q[1]>.5?.55:0,steer:cl(e*1.6,-.5,.5),hb:false});o.brk=1;o.draw(o.w.night,dt,3,900);if(Math.random()<dt*26)parts.add(k.x-k.F[0]*1.4,k.y+.7,k.z-k.F[2]*1.4,(Math.random()-.5)*2,1.6+Math.random()*1.5,(Math.random()-.5)*2,-1);if(q[1]>4.2){o.g.visible=false;this.out.splice(j,1)}}
  document.body.classList.toggle('dang',this.moi&&race.next<9)}
 free(){for(const s of this.sp){s.removeFromParent();s.material.dispose()}this.tx.dispose();document.body.classList.remove('dang')}}
// ----- balade : cinq zones par map, trois étoiles chacune, lancées en passant sous une arche -----
export const ZT={vit:['Zone de vitesse','#ff7a4a','VITESSE'],drift:['Zone de drift','#c46bff','DRIFT'],sprint:['Sprint','#ffc93c','SPRINT'],ligne:['Trajectoire parfaite','#4fc3ff','TRAJECTOIRE']};
/* une arche retirée rend sa mémoire : sinon chaque course en laissait une trentaine de morceaux */const jeter=g=>{g.removeFromParent();g.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})};
const arche=(W,c,t,n)=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:c,toneMapped:false}),nr=new T.MeshStandardMaterial({color:'#17181c',roughness:.5}),b=(w,h,d,x,y,o)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),o);q.position.set(x,y,0);g.add(q)},X=W+.7;for(const x of[-X,X]){b(.42,5.6,.42,x,2.8,nr);b(.1,5.2,.5,x-Math.sign(x)*.2,2.7,m)}
 const tx=canvas(1024,128,(q,w,h)=>{q.fillStyle='#17181c';q.fillRect(0,0,w,h);q.fillStyle=c;q.fillRect(0,h-10,w,10);q.fillStyle='#fff';q.font='800 74px Archivo,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(t+(n>=0?'  '+'★'.repeat(n)+'☆'.repeat(3-n):''),w/2,h/2)});tx.anisotropy=8;const pn=new T.Mesh(new T.PlaneGeometry(X*2+.4,(X*2+.4)/8),new T.MeshBasicMaterial({map:tx,toneMapped:false}));pn.position.set(0,5.6,-.24);pn.rotation.y=Math.PI;g.add(pn);b(X*2+.4,(X*2+.4)/8,.4,0,5.6,nr);return g};
export class Zones{
 constructor(sc,w,L,v,got){this.w=w;this.L=L;this.v=v;this.sc=sc;const M=w.M,K=5,k=courbe(w),n=this.n=Math.min(Math.round(620/w.ds),Math.floor(M*.13)),R=[];for(let j=0;j<K;j++){const i=Math.floor(M*(j+.3)/K);let c=0,s=0;for(let a=0;a<n;a++){const q=(i+a)%M;c+=Math.abs(k[q]);s+=v[q]}R.push({i,c,s,j})}
  const bk=MAPS[w.id]?.bank,A=R.slice().sort((a,b)=>b.s-a.s);A[0].t='vit';const T2=R.filter(z=>!z.t).sort((a,b)=>b.c-a.c);if(!bk)T2[0].t='drift';const r=R.filter(z=>!z.t);r.forEach((z,q)=>z.t=['ligne','sprint','vit','ligne'][q]);
  this.z=R;for(const z of R){z.st=got?.[z.j]||0;z.p=this.pal(z);this.pose(z)}this.fin=arche(w.W,'#ffffff','FIN DE ZONE',-1);this.fin.visible=false;sc.add(this.fin);this.a=null}
 pose(z){if(z.g)jeter(z.g);z.g=arche(this.w.W,ZT[z.t][1],ZT[z.t][2],z.st);this.met(z.g,z.i);this.sc.add(z.g)}
 met(g,i){const q=this.w.at(i%this.w.M,0);g.position.set(q.x,q.y,q.z);g.rotation.y=Math.atan2(q.tx,q.tz)}
 // paliers adaptés à la voiture : calculés sur sa vitesse possible à cet endroit
 pal(z){const M=this.w.M,ds=this.w.ds,v=this.v;let t=0,m=0,mj=0;for(let a=0;a<this.n;a++){const q=v[(z.i+a)%M];t+=ds/Math.max(8,q*.9);m=Math.max(m,q)}if(z.t==='vit')return[.66,.78,.88].map(q=>Math.round(m*3.6*q/5)*5);if(z.t==='drift')return[1200,3000,6500].map(q=>Math.round(q*this.n*ds/600/100)*100);if(z.t==='sprint')return[1.4,1.22,1.1].map(q=>+(t*q).toFixed(1));return[55,72,86]}
 // renvoie {e:'debut'|'fin'|'annule',z,st}
 up(dt,car,f,lat,run){const M=this.w.M;if(!this.a){for(const z of this.z){const d=(f-z.i+M*1.5)%M-M/2,o=z.d;z.d=d;if(o<0&&d>=0&&d<8&&car.u>4){this.a={z,t:0,vm:0,on:0,tt:0,sc:0,d0:0,h:0};this.met(this.fin,z.i+this.n);this.fin.visible=true;return{e:'debut',z}}}return null}
  const a=this.a,z=a.z,d=(f-z.i+M*1.5)%M-M/2;a.t+=dt;a.vm=Math.max(a.vm,Math.abs(car.u)*3.6);if(car.surf){a.tt+=dt;const e=this.L.e[Math.floor(f)%M]||0;if(Math.abs(lat-e)<1.75)a.on+=dt;a.h=0}else{a.tt+=dt;a.h+=dt}a.r=Math.max(0,(this.n-d)*this.w.ds);if(d<-6||a.h>4||a.t>90||Math.abs(d-(a.pd??d))>30){this.stop();return{e:'annule',z}}a.pd=d;
  a.val=z.t==='vit'?a.vm:z.t==='drift'?a.sc+(run.drift*run.mul||0):z.t==='sprint'?a.t:a.on/Math.max(a.tt,.01)*100;if(d<this.n)return null;const st=z.t==='sprint'?z.p.filter(q=>a.val<=q).length:z.p.filter(q=>a.val>=q).length;this.stop();for(const q of this.z)q.d=undefined;return{e:'fin',z,st,val:a.val}}
 // points de glisse encaissés pendant la zone
 bank(n){if(this.a?.z.t==='drift')this.a.sc+=n}
 stop(){this.a=null;this.fin.visible=false}
 fmt(z,v){return z.t==='vit'?Math.round(v)+' km/h':z.t==='drift'?Math.round(v).toLocaleString('fr-FR')+' pts':z.t==='sprint'?v.toFixed(1).replace('.',',')+' s':Math.round(v)+' %'}
 texte(){const a=this.a,z=a.z;return[this.fmt(z,a.val||0),`${ZT[z.t][0]} · ${z.p.map((q,i)=>'★'.repeat(i+1)+' '+(z.t==='drift'?q.toLocaleString('fr-FR'):(''+q).replace('.',','))).join(' ')} · ${Math.round(a.r??0)} m`]}
 vis(o){for(const z of this.z)z.g.visible=o;if(!o)this.stop()}
 free(){for(const g of[...this.z.map(z=>z.g),this.fin])jeter(g)}}
