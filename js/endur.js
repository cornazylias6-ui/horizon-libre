// Endurance : les pneus s'usent pour tout le monde, et chacun choisit quand s'arrêter au stand (bord droit, juste avant la ligne).
import * as T from 'three';import {speeds} from './race.js';import {canvas} from './world.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,LG=130,ARRET=3.2;
export const adh=u=>1-.26*Math.pow(1-u,1.4)-.2*Math.pow(1-u,6);// adhérence restante selon l'état du pneu (1 neuf, 0 mort)
export class Stand{
 constructor(sc,w,race,cb){this.w=w;this.r=race;this.cb=cb;this.vie=.66*race.laps*w.M;this.n=Math.round(LG/w.ds);this.lat=-(w.W-1.9);
  race.all.forEach((o,i)=>{o.pn=1;o.mu=o.car.s.mu;o.p0=null;o.vp=1;/* chaque rival a sa stratégie */o.st=.3+((i*7)%9)/9*.32;o.sl=i%12});
  const g=this.g=new T.Group(),N=this.n,p=[],u=[],q=(i,l)=>{const a=w.at(w.M-N+i,l);return[a.x,a.y+.05,a.z]};for(let i=0;i<N;i++){const a=q(i,-w.W+.25),b=q(i,-w.W+3.35),c=q(i+1,-w.W+.25),d=q(i+1,-w.W+3.35);p.push(...a,...c,...b,...b,...c,...d);const k=w.ds/8;u.push(0,i*k,0,(i+1)*k,1,i*k,1,i*k,0,(i+1)*k,1,(i+1)*k)}
  const tx=canvas(128,256,c=>{c.strokeStyle='#ffd23c';c.lineWidth=9;c.strokeRect(5,5,118,246);c.fillStyle='#ffd23c';c.font='800 30px Archivo,sans-serif';c.textAlign='center';c.save();c.translate(64,128);c.scale(-1,1);c.fillText('STAND',0,10);c.restore()});tx.wrapT=T.RepeatWrapping;tx.anisotropy=8;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));this.m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,opacity:w.night?.75:.9}));this.m.renderOrder=2;g.add(this.m);
  // panneaux « STAND » à 300 et 150 m
  const sx=canvas(256,128,c=>{c.fillStyle='#ffd23c';c.fillRect(0,0,256,128);c.fillStyle='#17110a';c.fillRect(8,8,240,112);c.fillStyle='#ffd23c';c.font='800 62px Archivo,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('STAND',128,68)});this.sm=new T.MeshBasicMaterial({map:sx,side:T.DoubleSide});this.sg=new T.PlaneGeometry(2.6,1.3);for(const d of[300,150]){const a=w.at(w.M-N-d/w.ds,-w.W-1.6),b=new T.Mesh(this.sg,this.sm);b.position.set(a.x,a.y+2.6,a.z);b.rotation.y=Math.atan2(a.tx,a.tz)+Math.PI;g.add(b)}sc.add(g)}
 // distance en mètres jusqu'à une position du stand, pour une voiture donnée
 dist(o,at=0){const M=this.w.M,f=o.last??0;return(((M-this.n+at-f)%M+M)%M)*this.w.ds}
 neuf(o){o.pn=1;o.nb=(o.nb||0)+1;this.regle(o,true)}
 regle(o,force){const f=adh(o.pn);if(!force&&Math.abs(f-o.vp)<.02)return;o.vp=f;const k=o.car;k.s.mu=o.mu*f;if(o===this.r.me)this.cb.me();else k.v=speeds(this.w,o.L,k.s)}
 tick(dt){const w=this.w,r=this.r,M=w.M;let done=false;for(const o of r.all){const k=o.car;if(o.p0!==null){const d=o.prog-o.p0;if(d>0&&d<40)o.pn=Math.max(0,o.pn-d/this.vie*(1+Math.min(1.2,Math.abs(k.beta||0)*4)))}o.p0=o.prog;if(!done&&Math.abs(adh(o.pn)-o.vp)>=.02){this.regle(o);done=true}
   const last=o.prog>M*(r.laps-1);
   if(o===r.me){const lat=w.near(k.x,k.z)?.lat??0,d=this.dist(o),z=d>(M-this.n)*w.ds;if(this.t>0){this.t-=dt;if(k.u>.5)this.t=ARRET;if(this.t<=0){this.t=0;this.pris=1;this.neuf(o);this.cb.dit('Pneus neufs. Fonce !',1500);this.cb.fin()}else if(k.u<.5&&!this.vu){this.vu=1;this.cb.dit('Changement de pneus',1600);this.cb.bruit()}}else if(z&&!this.pris&&r.t>15&&o.pn<.93&&lat<-(w.W-3.9)&&k.u<24){this.t=ARRET;this.vu=0}if(!z)this.pris=0;if(!this.av&&o.pn<.5&&!last){this.av=1;this.cb.dit('Pneus usés, stand à droite',3200)}if(o.pn>.9)this.av=0;continue}
   if(o.at>0){o.at-=dt;o.pv=0;if(k.u>.6)o.at=ARRET;if(o.at<=0){o.at=0;this.neuf(o);o.pl=null;o.pv=null;o.ok=1}continue}
   const d=this.dist(o,2+o.sl*(this.n-4)/12);if(o.pl==null){if(d>400)o.ok=0;if(!o.ok&&!last&&o.pn<o.st&&d<330&&d>200){o.pl=this.lat;o.pv=99}}else{if(d>600){o.pl=null;o.pv=null;continue}o.pv=Math.sqrt(2*7.5*Math.max(0,d-2));if(d<3.5||k.u<1.2&&d<14)o.at=ARRET}}}
 // le joueur est-il arrêté au stand ? alors la voiture freine et attend toute seule
 get bloque(){return this.t>0}
 texte(){const o=this.r.me,p=Math.round(o.pn*100),d=this.dist(o);return`Pneus ${p} %${this.t>0?' · arrêt':d<700&&o.prog<this.w.M*(this.r.laps-1)&&o.pn<.8?` · stand dans ${Math.round(d/10)*10} m à droite`:''}`}
 free(){this.g.removeFromParent();this.m.geometry.dispose();this.m.material.map.dispose();this.m.material.dispose();this.sg.dispose();this.sm.map.dispose();this.sm.dispose()}}
