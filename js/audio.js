// Son : moteur, turbo et vent synthétisés ; chocs et pneus enregistrés.
import {Voice,bankOf} from './moteur.js';import * as MU from './musique.js';
let MV,RV=[],ld=0,vue=0,C,rg,o=[],mg,lp,tg,to,sg,wg,out,muted=false;
export function start(){if(C){if(C.state!=='running')C.resume();MU.pause(false);MU.unlock(C);return}try{C=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
 out=C.createGain();out.gain.value=0;const cp=C.createDynamicsCompressor();out.connect(cp).connect(C.destination);fx=C.createGain();fx.connect(out);eb=C.createGain();eb.connect(out);niveaux();mg=C.createGain();mg.gain.value=0;lp=C.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.2;const ws=C.createWaveShaper(),cv=new Float32Array(512);for(let i=0;i<512;i++){const x=i/256-1;cv[i]=Math.tanh(x*2.6)}ws.curve=cv;ws.connect(lp).connect(mg).connect(eb);
 for(const[t,k,g]of[['sawtooth',1,.42],['sawtooth',.5,.5],['square',.25,.16],['triangle',2,.22]]){const s=C.createOscillator(),n=C.createGain();s.type=t;n.gain.value=g;s.connect(n).connect(ws);s.start();o.push([s,k])}
 const nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=(f,q,ty)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=C.createGain();g.gain.value=0;s.connect(b).connect(g).connect(fx);s.start();return g};
 sg=ns(1150,3.5,'bandpass');wg=ns(500,.4,'lowpass');rg=ns(5200,.5,'highpass');to=C.createOscillator();to.type='sine';tg=C.createGain();tg.gain.value=0;to.connect(tg).connect(fx);to.start();start.nb=nb;MV=new Voice(C,eb);RV=[0,1,2].map(()=>({v:new Voice(C,eb),k:null}));MU.unlock(C);load()}
// prépare la voix d'une voiture pendant le chargement
export function prep(L){if(C)for(const s of L)bankOf(C,s)}
export const cabine=v=>{vue=v};
export function update(c,on,wet,garde){if(!C)return;if(!on)scrape(0);rg.gain.setTargetAtTime(on&&wet?.05+Math.min(.07,Math.abs(c.u)*.0016):0,C.currentTime,.2);const t=C.currentTime,k=.05,s=c.s;const ev=!s.cyl,f=ev?70+c.rpm*.055:Math.max(20,c.rpm/60*s.cyl/2);for(const[n,m]of o)n.frequency.setTargetAtTime(f*m*(s.cyl===8?.98:1),t,.025);const V=Math.abs(c.u),b=C&&s.brand?bankOf(C,s):null,voix=!!b?.ok;ld+=((c.thr||0)-ld)*.3;MV.set(b,s);MV.up(c.rpm,.12+ld*.95,on?(.42+.5*ld+.12*c.rpm/s.red)*(vue===2?.95:1):0,1,0,vue===2?1500:vue?5200:11000);if(!on&&!garde)rivals([]);
 mg.gain.setTargetAtTime(on&&!voix?(ev?.02+.06*c.thr:.13+.2*c.thr):0,t,k);lp.frequency.setTargetAtTime(350+c.rpm*.22+c.thr*1900,t,k);tg.gain.setTargetAtTime(on&&s.turbo?c.thr*Math.max(0,c.rpm/s.red-.35)*.035:0,t,.12);to.frequency.setTargetAtTime(2600+c.rpm*.7,t,.12);
 const sl=c.surf&&V>5?Math.min(1,Math.max(0,Math.max(...c.wh.map(w=>w.N>200?w.sl:0))-.82)*.62):0;sg.gain.setTargetAtTime(on?sl*(ty?.05:.22):0,t,.06);if(ty){ty.gain.setTargetAtTime(on?Math.pow(sl,1.3)*.5:0,t,.07);ty.s.playbackRate.setTargetAtTime(.86+Math.min(.22,V*.004),t,.15)};wg.gain.setTargetAtTime(on?Math.min(.35,V*V*.00006+(c.surf?0:Math.min(.2,V*.012)))*/* à l'abri du sillage le vent tombe et bat ; il revient d'un coup quand on déboîte */(1-Math.min(.75,(c.draft||0)*1.7))*(1+(c.draft||0)*1.1*Math.sin(t*31)*Math.sin(t*13)):0,t,.05)}
export function blip(f=660,d=.12,g=.12){if(!C||muted)return;const s=C.createOscillator(),n=C.createGain();s.type='triangle';s.frequency.value=f;n.gain.setValueAtTime(g,C.currentTime);n.gain.exponentialRampToValueAtTime(.0008,C.currentTime+d);s.connect(n).connect(fx);s.start();s.stop(C.currentTime+d)}
// voitures autour de l'oreille : volume selon la distance, côté gauche ou droit, et effet Doppler au passage
export function rivals(L,e,rx,rz,vx,vz){if(!C)return;const N=L.slice(0,3);for(const q of RV)if(q.k&&!N.includes(q.k)){q.k=null;q.v.up(900,0,0)}for(const k of N){let q=RV.find(q=>q.k===k)||RV.find(q=>!q.k);if(!q)continue;if(q.k!==k){q.k=k;q.v.set(bankOf(C,k.s),k.s)}const dx=k.x-e.x,dy=k.y-e.y,dz=k.z-e.z,d=Math.hypot(dx,dy,dz)||1,vr=((k.V[0]-vx)*dx+(k.V[2]-vz)*dz)/d,ra=Math.min(1.45,Math.max(.7,340/(340+vr))),v=.62*(.55+.45*(k.thr||0))/(1+Math.pow(d/8,1.35))*Math.min(1,Math.max(0,(95-d)/25));q.v.up(k.rpm,.15+(k.thr||0),muted?0:v,ra,Math.max(-.85,Math.min(.85,(dx*rx+dz*rz)/d)),Math.max(1200,9500-d*95)*(vue===2?.3:1))}}
// chocs : enregistrements réels (voir crédits), choisis selon la force
const SM={};let last='';function load(){for(const n of['choc1','choc2','choc3','choc4','leger1','leger2','pneus','foule','clameur'])fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,ko)=>C.decodeAudioData(b,ok,ko))).then(b=>{SM[n]=b;if(n==='pneus')tyres(b);if(n==='foule')public_(b)}).catch(()=>{})}
function play(n,g,rate,f){const b=SM[n];if(!b)return;const s=C.createBufferSource(),q=C.createBiquadFilter(),a=C.createGain();s.buffer=b;s.playbackRate.value=rate;q.type='lowpass';q.frequency.value=f;a.gain.value=g;s.connect(q).connect(a).connect(fx);s.start()}
export function crash(p){if(!C||muted)return;const t=C.currentTime,big=p>.3;if(t-(crash.t||0)<(big?.16:.22)&&p<(crash.p||0)*1.6)return;crash.t=t;crash.p=p;const L=big?p>.6?['choc1','choc2','choc4']:['choc3','choc4','choc2']:['leger1','leger2'],o=L.filter(n=>n!==last),n=last=o[Math.random()*o.length|0];
 // petit contact : sourd et discret. Gros choc : tôle pleine bande, plus grave
 play(n,big?.55+p*.75:.25+p*1.3,(big?1.02-p*.16:.78)+Math.random()*.12,big?2600+p*9000:900+p*5000);if(big)play('leger1',.5+p*.7,.55+Math.random()*.08,420)}
let ty;function tyres(b){const s=C.createBufferSource(),q=C.createBiquadFilter();s.buffer=b;s.loop=true;s.loopStart=.03;s.loopEnd=b.duration-.06;q.type='lowpass';q.frequency.value=3400;ty=C.createGain();ty.gain.value=0;s.connect(q).connect(ty).connect(fx);s.start();ty.s=s}
let rb;export function scrape(v){if(!C||!start.nb)return;if(!rb){if(!v)return;const s=C.createBufferSource(),b=C.createBiquadFilter();s.buffer=start.nb;s.loop=true;s.playbackRate.value=.8;b.type='bandpass';b.frequency.value=820;b.Q.value=.7;rb=C.createGain();rb.gain.value=0;s.connect(b).connect(rb).connect(fx);s.start()}rb.gain.setTargetAtTime(v*(.12+Math.random()*.16),C.currentTime,.04)}
// ambiance du lieu : écho (galerie, immeubles) et public au bord de la piste
let eg,fg;function echo(){const n=C.sampleRate*1.1|0,b=C.createBuffer(2,n,C.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/C.sampleRate*6.5)*(i<C.sampleRate*.018?0:1)}const c=C.createConvolver(),q=C.createBiquadFilter();c.buffer=b;q.type='lowpass';q.frequency.value=3600;eg=C.createGain();eg.gain.value=0;out.connect(eg).connect(q).connect(c).connect(C.destination)}
function public_(b){const s=C.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=26.3;fg=C.createGain();fg.gain.value=0;s.connect(fg).connect(fx);s.start()}
export function lieu(e,f){if(!C)return;if(!eg&&e>0)echo();const t=C.currentTime;eg?.gain.setTargetAtTime(e,t,.12);fg?.gain.setTargetAtTime(f*.5,t,.25)}
// tonnerre : claquement étouffé puis roulement, en retard sur l'éclair selon la distance
export function tonnerre(d,g,pan){if(!C||muted||!start.nb)return;const t=C.currentTime+Math.max(.1,d),P=C.createStereoPanner?C.createStereoPanner():C.createGain();if(P.pan)P.pan.value=Math.max(-.7,Math.min(.7,pan));P.connect(fx);for(const[f0,f1,v,l,q,a]of[[900,120,.5,1.1,.5,.03],[190,60,1.1,4.6,.7,.12],[95,40,.9,6.2,1,.5]]){const s=C.createBufferSource(),b=C.createBiquadFilter(),n=C.createGain();s.buffer=start.nb;s.loop=true;b.type='lowpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+l);n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(v*g,t+a);let k=t+a;for(let i=1;i<7;i++){k+=l/8;n.gain.linearRampToValueAtTime(v*g*(1-i/7.5)*(.45+Math.random()*.75),k)}n.gain.linearRampToValueAtTime(.0001,t+l);s.connect(b).connect(n).connect(P);s.start(t,Math.random());s.stop(t+l+.05)}}
export function clameur(p=1){if(C&&!muted)play('clameur',.62*p,.97+Math.random()*.06,7000)}
export function mute(m){muted=m;niveaux()}
// volumes réglés par le joueur : général, moteurs, effets (0 à 10)
let fx,eb,VV=[10,10,10];const niveaux=()=>{if(!out)return;out.gain.value=muted?0:.55*(VV[0]/10)**1.5;eb.gain.value=(VV[1]/10)**1.5;fx.gain.value=(VV[2]/10)**1.5};
export function volumes(g,m,e){VV=[g,m,e];niveaux()}
export function suspend(){MU.pause(true);C?.suspend?.()}

// ---- bruitages de l'ouverture des conteneurs et des menus
const nz2=(t,f0,f1,ty,g,d,q=.8,att=.004)=>{const s=C.createBufferSource(),n=C.createGain(),b=C.createBiquadFilter();s.buffer=start.nb;s.loop=true;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(g,t+att);n.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(n).connect(fx);s.start(t,Math.random());s.stop(t+d+.02)},
 tn=(t,f0,f1,ty,g,d,att=.004)=>{const s=C.createOscillator(),n=C.createGain();s.type=ty;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+d);n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(g,t+att);n.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(n).connect(fx);s.start(t);s.stop(t+d+.02)};
let rmb;export function rumble(v){if(!C||!start.nb)return;if(!rmb){if(!v)return;const s=C.createBufferSource(),b=C.createBiquadFilter();s.buffer=start.nb;s.loop=true;s.playbackRate.value=.5;b.type='lowpass';b.frequency.value=110;b.Q.value=3;rmb=C.createGain();rmb.gain.value=0;s.connect(b).connect(rmb).connect(fx);s.start()}rmb.gain.setTargetAtTime(muted?0:v*.9,C.currentTime,.06)}
export function sfx(n,p=1){if(!C||muted||!start.nb)return;const t=C.currentTime+.005;
 if(n==='clunk'){tn(t,150*(1.1-p*.2),46,'sine',.5*p,.2);nz2(t,2600,500,'bandpass',.42*p,.09,1.2);for(const f of[412,683,1130,1690])tn(t,f*(.96+Math.random()*.08),f*.94,'triangle',.07*p,.16+Math.random()*.28)}
 else if(n==='hiss')nz2(t,6200,2400,'highpass',.17,.55*Math.max(.8,p),.5,.03);
 else if(n==='tone'){const f=[262,330,392,494,784][p]||262;for(const m of[1,2.01,3])tn(t,f*m,f*m,'sine',.11/m,.8,.01)}
 else if(n==='hush')tn(t,300,42,'sine',.3,.55);
 else if(n==='boom'){tn(t,120,30,'sine',.95,.75);nz2(t,1500,90,'lowpass',.9,.6);nz2(t+.02,900,4200,'bandpass',.16,.7,.6,.12)}
 else if(n==='win'){const S=[[392,494],[392,494,587],[392,494,587,784],[392,494,587,784,988,1175]][p]||[392];S.forEach((f,i)=>{for(const[m,g]of[[1,.12],[2,.045],[4.02,.018]])tn(t+.12+i*.085,f*m,f*m,'triangle',g,1.3+p*.25,.008)});if(p>2)for(const f of[98,196,294])tn(t+.1,f,f,'sawtooth',.035,2.4,.25)}
 else if(n==='start'){for(let i=0;i<4;i++)nz2(t+i*.07,420,300,'bandpass',.16,.06,2)}
 else if(n==='pop'){nz2(t,1900,260,'lowpass',.5*p,.075,1.4);tn(t,190,55,'square',.16*p,.07)}
 else if(n==='bov'){nz2(t,3400,1500,'bandpass',.13*p,.28,1.1,.012);nz2(t+.05,2600,900,'bandpass',.08*p,.22,2)}
 else if(n==='shift'){tn(t,120,60,'sine',.22*p,.07);nz2(t,1500,700,'bandpass',.11*p,.035,1.6)}
 else if(n==='radio'){nz2(t,2100,1700,'bandpass',.1*p,.07,2);tn(t+.05,1180,1180,'sine',.05*p,.07);tn(t+.13,1480,1480,'sine',.05*p,.09)}
 else if(n==='tick')nz2(t,3200,1800,'bandpass',.22*p,.03,3);
 else if(n==='whoosh')nz2(t,500,2600,'bandpass',.1*p,.32,.9,.12);
 else if(n==='cash')[1319,1760,2093].forEach((f,i)=>tn(t+i*.055,f,f,'triangle',.07*p,.28))}
