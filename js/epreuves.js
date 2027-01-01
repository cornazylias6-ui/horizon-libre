// Épreuves refaites : points de corde en drift, trois fantômes en chrono, voitures en danger en élimination, zones à étoiles en balade.
import * as T from 'three';import {Ghost,pace} from './arcade.js';import {canvas} from './world.js';import {MAPS} from './maps.js';
// jauge d'arrestation, et treize épreuves au menu
document.head.append(Object.assign(document.createElement('style'),{textContent:`#arr{position:absolute;left:50%;top:84px;width:190px;margin-left:-95px;opacity:0;transition:opacity .2s;pointer-events:none;text-align:center;font-weight:800;font-size:14px;color:#fff;text-shadow:0 1px 4px #000}#arr.on{opacity:1}#hud:has(#arr) #tRew,body:has(#arr) #tRew{display:none!important}#arr i{display:block;height:8px;margin-top:4px;background:#0a0c0fb0;border-radius:2px;overflow:hidden}#arr u{display:block;height:100%;width:0;background:#e0281d}@media(orientation:portrait){#arr{top:112px}}@media(orientation:landscape){#view .qt{grid-template-columns:repeat(7,1fr)}#view .qt [data-k=qtcavale]{grid-column:span 2}}@media(min-width:641px) and (orientation:landscape){.evs.dfm{grid-template-columns:repeat(6,1fr)!important}}@media(max-height:699px) and (orientation:landscape){#view .qt b{font-size:13.5px;letter-spacing:-.035em}}@media(min-height:700px) and (orientation:landscape){#view .qt{grid-template-columns:repeat(5,1fr)}#view .qt [data-k=qtcavale],#view .qt [data-k=qtcourse]{grid-column:span 2}}`}));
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
// ----- cavale : la police te poursuit, l'alerte monte, les barrages arrivent. Chaque patrouille roule avec les vraies performances de sa voiture -----
export const CAV=[60,120,180],COPS=['golf5','superb','subaru','charger','evo10','mustgt','camss','rs6n','hellcat','gtr','huracan','m720','ccx','veyron','agera'];
const wrp=a=>Math.atan2(Math.sin(a),Math.cos(a));
// rampe de gyrophares posée sur le toit, et lueur au sol. L : formes du modèle simplifié, par : groupe qui la porte
function rampe(L0,par,tx){const p=new T.Vector3();let y=0,top=0;for(const g of L0){const a=g.attributes.position;for(let i=0;i<a.count;i+=3){p.fromBufferAttribute(a,i);top=Math.max(top,p.y);if(Math.abs(p.x)<.4&&Math.abs(p.z+.15)<.5&&p.y>y)y=p.y}}y=y||top;const G=new T.Group(),L=[];G.position.set(0,y+.05,-.15);G.add(new T.Mesh(new T.BoxGeometry(1.06,.09,.24),new T.MeshStandardMaterial({color:'#0b0d10',roughness:.3})));
 for(const[x,c]of[[-.36,'#ff1b12'],[.36,'#1d4dff']]){const m=new T.MeshBasicMaterial({color:c,toneMapped:false}),q=new T.Mesh(new T.BoxGeometry(.32,.1,.26),m),h=new T.Sprite(new T.SpriteMaterial({map:tx,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})),s=new T.Mesh(new T.PlaneGeometry(9,9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tx,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));q.position.x=h.position.x=x;h.position.y=.08;h.scale.setScalar(1.9);s.position.set(x*5,-y-.01,0);s.renderOrder=3;G.add(q,h,s);L.push({m,h,s,c:new T.Color(c)})}
 G.traverse(q=>q.layers.enable(1));par.add(G);return{G,L}}
// ro : 0 en fuite, 1 joueur dans la police, 2 patrouille du jeu. En ligne, un seul téléphone (le maître) fait rouler les patrouilles ; chacun décide de sa propre arrestation
export class Cavale{
 // o : {lance(voiture, vitesse), dit(texte), lite(voiture) : formes simplifiées, moi() : groupe de ma voiture}
 constructor(w,race,line,vl,o){Object.assign(this,{w,r:race,line,vl,o});const c=this.net=race.net;this.niv=1;this.nb=0;this.bt=16;this.h=0;this.pv=0;this.tx=canvas(128,128,c=>{const a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.18,'#8a8a8a');a.addColorStop(.5,'#222');a.addColorStop(1,'#000');c.fillStyle=a;c.fillRect(0,0,128,128)});
  const me=race.me;if(c){me.rl=c.G[c.pos].ro;me.sl=c.pos;me.hu=true;me.nom='Toi'}else me.rl=0;for(const v of race.riv)v.rl=c?c.G[v.sl].ro:2;this.H=race.all.filter(v=>v.rl<2).sort((a,b)=>(a.sl||0)-(b.sl||0));for(const q of this.H){q.arr=0;q.r0=q.rl;q.tenu=null;if(q.rl===1)this.gyro(q)}this.tour=c&&this.H.some(q=>q.r0);this.maitre=!c||c.maitre();
  this.C=race.riv.filter(v=>v.rl===2).map((v,i)=>{v.cop={i,et:'off',t:i<2?c?5+i*2:0:6+i*3,ph:i*.37};v.nc='#5b93ff';this.gyro(v);this.dort(v);if(!this.maitre)this.ecoute(v);return v});
  /* départ arrêté en ligne : les fuyards devant, les policiers 65 m derrière */if(c){let a=0,b=0;const M=w.M;for(const q of this.H){const d=q.rl?-65-b++*8:-a++*8,f=((d/w.ds)%M+M)%M;q.car.reset(f,(q.rl?b:a)%2?-1.9:1.9);q.prog=d/w.ds;q.last=f}}
  const jg=this.jg=document.createElement('div');jg.id='arr';jg.innerHTML='<b>Arrestation</b><i><u></u></i>';document.getElementById('hud')?.append(jg)}
 get arr(){return this.r.me.arr}set arr(v){this.r.me.arr=v}
 get libres(){return this.H.filter(q=>q.rl===0)}
 gyro(q){if(q.ra)return;const me=q===this.r.me,g=me?this.o.lite():q.lb.children.map(m=>m.geometry),p=me?this.o.moi():q.lb.parent.parent;if(g?.length&&p)q.ra=rampe(g,p,this.tx);q.nc='#5b93ff';q.cop??={i:q.sl||0,et:'hum',ph:(q.sl||0)*.29}}
 dort(v,t=3){const k=v.car;v.cop.et='off';v.cop.t=t;v.net=()=>1;v.g.visible=false;k.V[0]=k.V[1]=k.V[2]=0;k.P[0]=3e4+v.cop.i*50;k.P[2]=3e4;k.pose();k.u=0;v.pl=v.pv=null}
 // téléphone qui n'est pas le maître : la patrouille suit ce qu'il envoie
 ecoute(v){const c=this.net;v.cop.et='loin';v.net=dt=>{const b=v.nb;if(!b||b.x>2e4){if(v.g.visible)this.dort(v);v.cop.et='loin';v.net=v.suit;v.b0=null;return 1}if(!v.g.visible){const g=this.w.near(b.x,b.z);if(!g)return 1;v.car.reset(((g.f%this.w.M)+this.w.M)%this.w.M,0);v.car.tn=null;v.car.gp=v.car.gr=0;v.b0=null;v.g.visible=true;v.prog=b.pr;v.last=null;v.stuck=0;if(Math.hypot(b.vx,b.vz)<.5&&this.r.t-(this.tb||-9)>4){this.tb=this.r.t;this.nb++;this.annonce()}}return c.suivre(v,dt)||(Math.hypot(b.vx,b.vz)<1?1:false)};v.suit=v.net}
 annonce(){this.o.dit(this.r.me.rl?'Barrage en place devant les fuyards':'Barrage en vue, un côté est libre')}
 pose(v,o,d,la,vit){const w=this.w,M=w.M,f=(((o.last??0)+d/w.ds)%M+M)%M,k=v.car;k.reset(f,la);k.tn=null;if(v.cop.et!=='hum'){v.net=null;v.g.visible=true;v.stuck=0;v.pl=v.pv=null;v.cop.lo=0}v.prog=o.prog+d/w.ds;v.last=f;if(vit)this.o.lance(k,vit);return f}
 // patrouille lancée : dans le dos du fuyard, ou à sa rencontre quand il a pris trop d'avance
 entre(v,o,dev){const w=this.w,M=w.M,u=Math.max(8,o.car.u),d=dev?330+Math.random()*90:-(75+v.cop.i*14),i=(Math.floor((o.last??0)+d/w.ds)%M+M)%M,lim=(v.car.v[(i+6)%M]||20)*.9;v.cop.tg=o;this.pose(v,o,d,cl((this.line.e[i]||0)+(v.cop.i%2?1.3:-1.3),-w.W+1.4,w.W-1.4),dev?Math.min(lim,u*.6):Math.min(lim,u*1.04,v.car.s.vmax/3.6*.9));v.cop.et='file'}
 // barrage : des voitures en travers, un seul côté reste ouvert
 barrage(o){const w=this.w,n=Math.max(1,Math.floor((w.W*2-(this.niv>4?5.2:7))/4.8)),L=this.C.filter(v=>v.cop.et==='off').slice(0,n);if(L.length<n)return false;const s=Math.random()<.5?1:-1;L.forEach((v,j)=>{this.pose(v,o,400+j*1.5,s*(w.W-2.3-j*4.8),0);const k=v.car;k.gp=k.gr=0;k.put(k.yaw+s*Math.PI/2);v.cop.et='bar';v.cop.av=0;v.pv=0});this.nb++;this.annonce();return true}
 get actifs(){return this.C.filter(v=>v.cop.et==='file').length}
 // arrestation connue de tous : le joueur passe dans la police et aide à coincer les autres
 pris(q,t){if(q.rl!==0)return;q.rl=1;q.tenu=Math.max(0,t);q.arr=1;if(!this.net)return;this.gyro(q);const me=this.r.me,n=this.libres.length;if(q===me)this.net.pris(q.tenu);if(n)this.o.dit(q===me?'Tu es pris : aide la police à coincer les autres':`${q.name} est pris${me.rl===0&&n===1?', il ne reste que toi':''}`)}
 // le créateur est parti : un autre téléphone reprend les patrouilles où elles sont
 releve(){this.maitre=true;for(const v of this.C){if(v.g.visible){v.net=null;v.cop.et='file';v.cop.lo=0;v.pl=v.pv=null}else this.dort(v,2)}}
 // renvoie 'pris' ou 'libre' quand c'est fini
 up(dt,t){const r=this.r,me=r.me,k=me.car,w=this.w,ds=w.ds,c=this.net,niv=Math.min(5,1+Math.floor(t/32));if(niv>this.niv){this.niv=niv;this.o.dit(['','','Alerte 2 : une patrouille de plus','Alerte 3 : des barrages arrivent','Alerte 4 : toutes les unités',me.rl?'Alerte 5 : dernière minute':'Alerte 5 : tiens bon'][niv])}
  if(c){for(const q of this.H)if(q!==me&&q.r0===0){/* parti du salon : hors jeu. Une simple coupure ne compte pas, et s'il revient il reprend sa fuite */const a=c.parti(q.de);q.ab=a?(q.ab||0)+dt:0;if(a&&q.rl===0&&q.ab>8){this.pris(q,t);q.pa=1}else if(!a&&q.pa){q.pa=0;q.rl=0;q.arr=0;q.tenu=null}}if(!this.maitre&&c.maitre())this.releve()}
  let F=this.libres;const ec=(o,v)=>(o.prog-v.prog)*ds;
  if(this.maitre){const vise=Math.min(this.C.length-1,[2,3,3,4,4][niv-1]+Math.max(0,F.length-1)*2);let act=this.actifs;
   for(const v of this.C){const c=v.cop,o=v.car;if(!F.length)break;if(c.et==='off'){if(t>.1&&(c.t-=dt)<=0&&act<vise){/* elle vise le fuyard le moins suivi */const n=q=>this.C.filter(x=>x.cop.et==='file'&&x.cop.tg===q).length,tg=F.slice().sort((a,b)=>n(a)-n(b))[0];this.entre(v,tg,t>12&&(c.dv=!c.dv));act++}continue}
    if(c.et==='bar'){c.av+=dt;if(F.every(q=>{const d=ec(q,v);return d>70||d<-620})||c.av>45)this.dort(v,5);continue}
    if(!F.includes(c.tg)||(c.rt=(c.rt||0)-dt)<0){c.rt=1.5;const a=F.slice().sort((a,b)=>Math.abs(ec(a,v))-Math.abs(ec(b,v)))[0];if(!F.includes(c.tg)||Math.abs(ec(c.tg,v))>120)c.tg=a}
    const tg=c.tg,tk=tg.car,V=Math.abs(tk.u),la=w.near(tk.x,tk.z)?.lat||0,d=ec(tg,v),D=Math.hypot(o.x-tk.x,o.z-tk.z);
    /* semée : elle décroche et une autre prend le relais ; coincée loin de toi : pareil */c.lo=d>210||d<-430||Math.abs(o.u)<1.5&&D>22||V<6&&d<-24?(c.lo||0)+dt:0;if(c.lo>2.5){this.dort(v,2.5+Math.random()*2);continue}
    const s=c.i%2?1:-1,lim=w.W-1.3;
    if(V<6&&d<46){/* le fuyard est presque arrêté : elles l'encerclent */v.pl=cl(la+s*(d>0?1.9:1),-lim,lim);v.pv=d<-3?0:Math.sqrt(Math.max(0,d-4.5)*11)+.6}
    else if(d>46){v.pl=null;v.pv=null}
    else if(d>5.5){/* dans son coffre : l'une pousse, l'autre cherche l'ouverture à côté */v.pv=null;v.pl=cl(la+(c.i%3===0&&d<20?0:s*2.5),-lim,lim)}
    else if(d>-5){/* à sa hauteur : elle se rabat et essaie de passer devant */v.pv=null;const ol=w.near(o.x,o.z)?.lat??la,q=Math.sign(ol-la)||s;v.pl=cl(la+q*(niv>2?1.5:2),-lim,lim)}
    else{/* devant : elle ferme la porte en freinant, de plus en plus près */v.pl=cl((v.pl??la)+(la-(v.pl??la))*Math.min(1,dt*(.9+niv*.25)),-lim,lim);const vf=v.car.v[((Math.floor(v.last??0)+2)%w.M+w.M)%w.M]||20;v.pv=Math.max(V*(.92-.03*niv),vf*(d<-45?.42:.66-.05*niv),5);/* trop loin devant : elle se laisse rattraper */if(this.net&&d<-60)v.pv=Math.min(v.pv,V*(d<-120?.5:.75)+2)}}
   if(niv>2&&F.length&&(this.bt-=dt)<=0){const o=F[Math.random()*F.length|0];this.bt=Math.abs(o.car.u)>14&&this.barrage(o)?24-niv*2:3}}
  /* la jauge se calcule partout de la même façon, mais seul le téléphone du fuyard décide */const P=[...this.C.filter(v=>v.g.visible),...this.H.filter(q=>q.rl===1)];this.d=999;this.vu=null;
  for(const q of F){const a=q.car,V=Math.abs(a.u);let pr=0,dm=999;for(const v of P){const D=Math.hypot(v.car.x-a.x,v.car.z-a.z);dm=Math.min(dm,D);if(D<(V<2?13:9.5))pr++}q.arr=cl(q.arr+(V<6.5&&pr&&t>3?dt/(3.4-Math.min(1.2,pr*.4)):-dt*.55),0,q===me?1:.99);if(q===me)this.d=dm;else if(me.rl){const D=Math.hypot(a.x-k.x,a.z-k.z);if(D<this.d){this.d=D;this.vu=q}}}
  if(me.rl===0&&me.arr>=1){if(c)this.pris(me,t);else{me.tenu=t;return'pris'}}
  /* policier largué : il réapparaît derrière le fuyard le plus proche */if(c&&me.rl===1&&(F=this.libres).length&&t<CAV[2]-3){const o=F.slice().sort((a,b)=>Math.abs(ec(a,me))-Math.abs(ec(b,me)))[0];this.pv=Math.abs(ec(o,me))>450?this.pv+dt:0;if(this.pv>2.5){this.pv=0;const i=(Math.floor((o.last??0)-130/ds)%w.M+w.M)%w.M;this.pose(me,o,-130,cl(this.line.e[i]||0,-w.W+1.4,w.W-1.4),Math.min(Math.max(12,o.car.u),(this.vl[(i+4)%w.M]||20)*.9));this.o.dit('Tu reprends la poursuite derrière lui')}}
  if(t>=CAV[2]){for(const q of this.libres)q.tenu=CAV[2];this.libre=true;return'libre'}
  if(c&&!this.libres.length)return'pris';return null}
 // ----- bilan -----
 get role(){return this.r.me.r0}get temps(){return this.r.me.tenu??this.r.t}
 get fui(){return this.H.filter(q=>q.r0===0)}
 // la police gagne quand tous les fuyards sont pris ; son temps est celui du dernier arrêté
 get etoiles(){if(this.role===0)return CAV.filter(s=>this.temps>=s-.01).length;if(this.fui.some(q=>q.rl===0))return 0;const t=Math.max(...this.fui.map(q=>q.tenu||0));return t<60?3:t<120?2:1}
 // places : les fuyards par temps tenu ; à tour de rôle, le camp gagnant d'abord
 get classe(){const L=this.H.map(q=>({q,t:q.r0===0?q.tenu??this.r.t:null})),f=L.filter(x=>x.t!==null).sort((a,b)=>b.t-a.t),p=L.filter(x=>x.t===null),ev=f.some(x=>x.q.rl===0);const O=!p.length||ev?[...f,...p]:[...p,...f];return O.map((x,i)=>({...x,g:p.length?ev===(x.t!==null):i===0,pl:p.length?(ev===(x.t!==null)?1:O.length>2&&x.t===null?2:2):i+1}))}
 get place(){return this.classe.find(x=>x.q===this.r.me)?.pl||1}
 get titre(){const me=this.r.me;if(me.r0===1)return this.fui.some(q=>q.rl===0)?'Il vous a échappé':'Fuyard arrêté !';return me.rl===0&&this.libre?(this.net?'Tu leur as échappé !':'Tu leur as échappé !'):'Arrêté !'}
 get recap(){if(!this.net)return'';const f=t=>`${t/60|0}:${(t%60).toFixed(0).padStart(2,'0')}`;return`<ol class="rk">${this.classe.map(x=>`<li${x.q===this.r.me?' class="me"':''}><b>${x.q===this.r.me?'Toi':String(x.q.name).replace(/[<>&]/g,'')}</b><span>${x.t===null?'Police':x.q.rl===0?'Échappé':'Arrêté'}</span><i>${x.t===null?'':f(x.t)}</i></li>`).join('')}</ol>`}
 // textes du tableau de bord : titre, sous-titre, distance
 hud(ft){const t=Math.max(0,this.r.t),me=this.r.me,s=CAV.find(s=>s>t),n=this.libres.length;return[`Alerte ${this.niv} · ${ft(t)}`,me.rl?(n>1?`${n} fuyards à coincer avant 3:00`:`Coince-le avant 3:00`):s?`Prochaine étoile à ${ft(s)}`:'',this.r.st==='run'&&this.d<900?`${me.rl?this.vu?.name||'Fuyard':'Police'} à ${Math.round(this.d)} m`:'',me.rl?'ok':this.d<40?'':'ok']}
 // gyrophares : double éclat, un côté puis l'autre
 dessine(dt,nuit){this.h+=dt;for(const v of[...this.C,...this.H]){if(!v.ra||v.g&&!v.g.visible)continue;const t=(this.h*1.9+v.cop.ph)%1;v.ra.L.forEach((l,i)=>{const a=(t+i*.5)%1,e=a<.11||a>.17&&a<.3?1:0;l.m.color.copy(l.c).multiplyScalar(.12+e*2.4);l.h.material.opacity=e*(nuit?.95:.6);l.s.material.opacity=e*(nuit?.5:.1)})}
  const me=this.r.me,a=me.rl===0?me.arr:this.vu?.arr||0;this.jg.classList.toggle('on',a>.02&&this.r.st==='run');this.jg.lastChild.firstChild.style.width=a*100+'%'}
 // patrouilles à entendre, de la plus proche à la plus loin
 get voix(){const k=this.r.me.car;return[...this.C.filter(v=>v.g.visible),...this.H.filter(q=>q.rl===1&&q!==this.r.me)].map(v=>[Math.hypot(v.car.x-k.x,v.car.z-k.z),v]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(q=>q[1].car)}
 free(){this.jg.remove();this.tx.dispose();for(const v of[...this.C,...this.H]){v.ra?.G.removeFromParent();v.ra?.G.traverse(o=>{if(o.isMesh)o.geometry.dispose();o.material?.dispose()})}}}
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
