// Sensations de conduite : retours de flamme, crépitements, soupape de décharge, passages de vitesse, dépassements.
import * as T from 'three';import * as A from './audio.js';import {canvas} from './world.js';
let tx;const st={g:0,t:0,lift:0,n:0,at:0,f:0,pos:0,near:new Map()};
const tex=()=>tx??=canvas(64,64,q=>{const a=q.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'#fff');a.addColorStop(.2,'#ffd9a0');a.addColorStop(.45,'#ff7a1c');a.addColorStop(.75,'#5b1602');a.addColorStop(1,'#000');q.fillStyle=a;q.fillRect(0,0,64,64)});
function flames(M){if(M.fl)return M.fl;const b=M.box,w=(b.max.x-b.min.x)*.27;M.fl=[-w,w].map(x=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));s.position.set(x,M.c.open?.42:.36,b.min.z-.14);s.visible=false;M.root.add(s);return s});return M.fl}
const pop=(p)=>{st.f=.075;st.fp=p;A.sfx('pop',p)};
export function reset(){st.g=st.n=st.f=st.pos=0;st.near.clear()}
export function drive(dt,car,M,race,on){const s=car.s,hot=s.cyl>0&&s.ch>=240,r=car.rpm/s.red;
 // passage de rapport : coup sec, et flamme sur les voitures puissantes
 if(st.g&&car.gear!==st.g&&car.gear>0&&s.gears>1){const up=car.gear>st.g;A.sfx('shift',up?1:.7);if(up&&hot&&st.t>.75&&st.r>.72){pop(.75);if(s.turbo)A.sfx('bov',.7)}else if(!up&&hot&&st.r>.45){st.n=2;st.at=.05}}st.g=car.gear;
 // pied levé à haut régime : crépitements à l'échappement
 if(st.t>.75&&car.thr<.3&&r>.55){if(s.turbo)A.sfx('bov',1);if(hot){st.n=2+Math.floor(Math.random()*4);st.at=.06}}st.t=Math.max(car.thr,st.t-dt*6);st.r=r;if(car.thr>.6)st.n=0;
 if(st.n>0&&(st.at-=dt)<0){st.n--;st.at=.05+Math.random()*.13;pop(.35+Math.random()*.4)}
 st.f=Math.max(0,st.f-dt);const F=flames(M),v=st.f>0&&on;for(const q of F){q.visible=v;if(v){const k=.24+Math.random()*.34*(st.fp||1);q.scale.set(k,k,1);q.material.rotation=Math.random()*6}}
 if(!race||race.st!=='run'){st.pos=0;return}
 // adversaire frôlé : souffle de passage
 for(const o of race.all){const c=o!==race.me&&o.g?.position;if(!c)continue;const dx=c.x-car.x,dz=c.z-car.z,a=dx*Math.sin(car.yaw)+dz*Math.cos(car.yaw),l=st.near.get(o);if(l!==undefined&&l*a<0&&Math.hypot(dx,dz)<6)A.sfx('whoosh',2.2);st.near.set(o,a)}
 // place gagnée
 const p=race.pos;if(p&&st.pos&&p<st.pos&&race.t>4&&race.ty!=='chrono'&&race.ty!=='drift'){const e=document.getElementById('up');if(e){e.textContent=p===1?'En tête':p+'e place';e.className='';e.offsetWidth;e.className='on';A.sfx('tone',p===1?4:2)}}if(p)st.pos=p}
