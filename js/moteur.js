// Voix des moteurs : chaque explosion de cylindre est calculée (ordre d'allumage, collecteurs, tuyau, silencieux),
// puis rangée en boucles à plusieurs régimes, moteur en charge et pied levé. Aucun enregistrement à télécharger.
export const SR=32000;const cl=(x,a,b)=>x<a?a:x>b?b:x;
const alt=n=>Array.from({length:n},(_,i)=>i%2);
// b : banc de chaque explosion ; l : longueur des deux tuyaux (m) ; dl : retard de collecteur (ms) ; fm : résonances de caisse et de silencieux
const K={
 i3:{b:[0,0,0],l:[2.3,2.3],fm:[[95,5],[420,4]],r:.08,br:.8},
 i4:{b:[0,0,0,0],l:[2.1,2.1],fm:[[130,4],[520,5],[1500,3]],r:.07,br:1},
 b4:{b:[0,1,0,1],l:[1.7,2.9],dl:[0,4.6,1.2,6.4],fm:[[85,6],[260,5],[900,2]],r:.16,br:.75},
 i5:{b:[0,0,0,0,0],l:[2.0,2.0],dl:[0,.6,1.1,.3,.9],fm:[[140,5],[610,6],[1700,3]],r:.12,br:1.05},
 i6:{b:[0,1,0,1,0,1],l:[2.2,2.35],fm:[[120,4],[480,5],[1250,4]],r:.06,br:.95},
 v6:{b:[0,1,0,1,0,1],l:[1.7,2.3],fm:[[110,5],[390,5],[1100,3]],r:.12,br:.95},
 f6:{b:[0,1,0,1,0,1],l:[1.25,1.35],fm:[[160,4],[720,6],[2100,5]],r:.07,br:1.25},
 r2:{b:[0,0,0,0],l:[1.5,1.5],fm:[[190,5],[850,6],[2300,4]],r:.2,br:1.3,sh:.55},
 v8:{b:[0,1,1,0,1,0,0,1],l:[2.3,2.75],fm:[[78,7],[210,5],[640,3]],r:.12,br:.7},
 v8f:{b:alt(8),l:[1.45,1.6],fm:[[170,3],[760,5],[2300,6]],r:.06,br:1.3},
 v10:{b:alt(10),l:[1.4,1.52],fm:[[180,3],[820,5],[2500,6]],r:.06,br:1.35},
 v12:{b:alt(12),l:[1.5,1.6],fm:[[160,3],[700,4],[2700,6]],r:.05,br:1.3},
 w16:{b:alt(16),l:[2.0,2.4],fm:[[70,6],[240,5],[800,2]],r:.07,br:.7},
 f1:{b:alt(10),l:[.75,.8],fm:[[260,2],[1300,5],[3400,7]],r:.05,br:1.9,open:1}};
// timbre réel : corrections par octave (63 Hz à 8 kHz), en charge puis pied levé, mesurées sur des enregistrements de vraies voitures (voir crédits)
export const EQ={v8:[[9,4.4,-7.5,-6.3,-3.3,-2.6,3,3],[-5.2,-3.1,-1.0,-5.1,-7.1,1,1,0.6]],v8f:[[-4.4,9,0.6,-3.3,-11,-2.7,-5.3,3],[-0.5,-4.4,-3.8,-3.8,-6.0,-0.2,1,1]],i4:[[9,-2.6,-5.8,-2.8,0.2,1,3,3],[-5.2,-2.4,-7.1,-5.1,-1.3,1,1,1]],b4:[[0,7,-1,-3,-2,-4,-2,2],[3,5,2.7,-5,-4,-0.5,-0.5,-2]],v6:[[-2.3,-2.2,3.2,7.1,0.4,-1.2,3,3],[-5.2,-1.0,-0.5,0.8,-1.3,1,1,1]],v10:[[0.3,8.3,9,-4.2,-3.6,-4.6,-5,-0.1],[5.4,1.1,5.5,-1.9,-3.4,-0.1,1,1]],v12:[[-7.9,7.6,5.2,3.3,-4,-3.8,-5,-1.8],[4.9,-5.0,5.9,-2.2,-0.1,0.6,1,1]],i6:[[2.7,-1.9,-1,1.7,0.2,-0.1,3,3],[-4.2,-1.4,-3.1,-1.7,-1.0,1,1,1]],i5:[[2.3,-1.7,-0.9,1.5,0.2,-0.1,3,3],[-3.6,-1.2,-2.7,-1.5,-0.9,1,1,1]],f6:[[-1.3,5.6,3.1,-2.4,-4.7,-2.4,-5.1,1.6],[1.6,-1.1,0.5,-1.9,-3.1,-0.1,1,1]],r2:[[1.2,1.6,-1.3,-1.5,-2.7,-0.4,-0.1,2.5],[-1.4,-1.7,-2.7,-2.2,-1.8,0.4,1,1]],w16:[[8.1,4,-6.7,-5.7,-3,-2.3,3,3],[-4.7,-2.8,-0.9,-4.5,-6.4,1,1,0.5]],i3:[[8.1,-2.3,-5.2,-2.5,0.2,0.9,3,3],[-4.7,-2.1,-6.4,-4.6,-1.2,1,1,1]],f1:[[-1.5,3.2,2.8,-0.2,-1.5,-1.7,-4.3,-0.4],[2.1,-0.8,2.3,-0.8,-0.7,0.1,1,1]]};
const FLAT=/ferrari|mclaren|lotus|koenigsegg/i;
export function kind(c){const n=c.cyl;if(!n)return null;if(c.id==='rx7'||c.id==='787b'||c.id==='rx8')return'r2';if(c.open&&n>=8)return'f1';if(n===6)return/porsche/i.test(c.brand)?'f6':/bmw|toyota/i.test(c.brand)||c.id==='skyline'?'i6':'v6';if(n===8)return FLAT.test(c.brand)?'v8f':'v8';if(n===4)return/subaru/i.test(c.brand)?'b4':'i4';return{3:'i3',5:'i5',10:'v10',12:'v12',16:'w16'}[n]||'i4'}
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function biq(ty,f,q,g=0){const w=2*Math.PI*cl(f/SR,.0005,.47),c=Math.cos(w),a=Math.sin(w)/(2*q),A=10**(g/40);let b0,b1,b2,a0,a1=-2*c,a2;if(ty==='lp'){b1=1-c;b0=b2=b1/2;a0=1+a;a2=1-a}else if(ty==='hp'){b1=-1-c;b0=b2=-b1/2;a0=1+a;a2=1-a}else if(ty==='bp'){b0=a;b1=0;b2=-a;a0=1+a;a2=1-a}else{b0=1+a*A;b1=-2*c;b2=1-a*A;a0=1+a/A;a2=1-a/A}return[b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]}
// deux passages : la fin de la boucle retrouve exactement l'état du début, donc aucun clic
function run(x,[b0,b1,b2,a1,a2]){let u=0,v=0;for(let p=0;p<2;p++)for(let i=0;i<x.length;i++){const s=x[i],y=b0*s+u;u=b1*s-a1*y+v;v=b2*s-a2*y;if(p)x[i]=y}return x}
export function render(k,rpm,on,tb=0){const E=K[k],n=E.b.length,cy=120/rpm*SR,N=Math.max(3,Math.ceil(.62*SR/cy)),len=Math.round(N*cy),q=len/N,R=rnd(k.charCodeAt(0)*991+n*77+(rpm|0)+(on?5:0)),R0=rnd(k.charCodeAt(0)*31+n),out=new Float32Array(len),B=[new Float32Array(len),new Float32Array(len)],env=new Float32Array(len),lv=E.b.map(()=>1+(R0()-.5)*2*E.r),hd=E.b.map((_,i)=>((E.dl?.[i]||0)+R0()*.25)*SR/1000);
 // onde de détente : front raide, décroissance, puis dépression
 const deg=q/720,wd=cl(46*deg,SR*.0007,SR*.0055)*(E.sh||1),ta=wd*(on?.42:.62),tr=SR*(on?.00007:.00022),jit=(on?.035:.13)*(rpm<1500?1.5:1),L=Math.min(len,Math.ceil(ta*9));
 for(let c=0;c<N;c++){const drift=1+(R()-.5)*jit;for(let j=0;j<n;j++){let a=lv[j]*drift*(1+(R()-.5)*2*jit);if(!on&&R()<.07)a*=.25+R()*1.9;const t0=(c+j/n)*q+hd[j]+(R()-.5)*deg*(on?1.2:3),x=B[E.b[j]];const s=Math.ceil(t0);for(let i=0;i<L;i++){const t=s+i-t0,e=Math.exp(-t/ta),p=(1-Math.exp(-t/tr))*e-.42*(t/ta)*.5*Math.exp(-t/(ta*1.5)),m=(s+i)%len;x[m<0?m+len:m]+=a*p;if(j<99)env[m<0?m+len:m]+=a*e}}}
 // tuyaux : l'onde rebondit et revient inversée ; sa longueur donne le timbre, quel que soit le régime
 for(let s=0;s<2;s++){if(!E.b.includes(s))continue;const x=B[s],D=Math.round(2*E.l[s]/480*SR),d=new Float32Array(D);let p=0,lo=0;const fb=E.open?.3:on?.52:.44;for(let w=0;w<3;w++)for(let i=0;i<len;i++){lo+=(d[p]-lo)*.42;const y=x[i]-lo*fb;d[p]=y;p=(p+1)%D;if(w===2)out[i]+=y*(s?.92:1)}}
 let e=0;for(let i=0;i<len;i++)e+=env[i];e/=len;
 const air=new Float32Array(len),nz=new Float32Array(len);for(let i=0;i<len;i++){const w=R()*2-1;air[i]=w*env[i]/e;nz[i]=w}
 run(air,biq('bp',1500+rpm*.12,.55));const ad=on?.2+.1*E.br:.1;let r=0;for(let i=0;i<len;i++)r+=out[i]*out[i];r=Math.sqrt(r/len);for(let i=0;i<len;i++)out[i]=out[i]/r+air[i]*ad*2.2;
 // admission : souffle grave pris une demi-phase plus tard
 if(on){const h=Math.round(q/n*.5),z=run(Float32Array.from(out),biq('bp',300+rpm*.075,1.6));for(let i=0;i<len;i++)out[i]+=z[(i+h)%len]*.55}
 for(const[f,g]of E.fm)run(out,biq('pk',f,1.3,g*(on?1:.7)));
 const dr=on?.55+.5*rpm/8000:.3;for(let i=0;i<len;i++)out[i]=Math.tanh(out[i]*dr+.08)-.08;
 run(out,biq('hp',34,.7));run(out,biq('lp',(on?2300+rpm*.4:1400+rpm*.22)*E.br,.72));run(out,biq('lp',(on?7500:5000)*Math.min(1.5,E.br),.6));
 // grondement de l'échappement entre les harmoniques, puis timbre mesuré
 {const g=run(Float32Array.from(nz,(v,i)=>v*(.35+.65*Math.min(2.5,env[i]/e))),biq('lp',on?900:600,.6));let q=0;for(const v of g)q+=v*v;q=Math.sqrt(q/len)||1;let z=0;for(const v of out)z+=v*v;z=Math.sqrt(z/len);const a=z/q*(on?.26:.16);for(let i=0;i<len;i++)out[i]+=g[i]*a}
 const T=EQ[k]?.[on?0:1];if(T)T.forEach((g,i)=>{if(g)run(out,biq('pk',63*2**i,1,g))});
 // mécanique : distribution et bruit de fond du moteur
 run(nz,biq('bp',3600,1.1));const mm=.018+.02*rpm/8000;for(let i=0;i<len;i++){const f=(i/q*n)%1;out[i]+=nz[i]*mm*(1+2.2*Math.exp(-f*16))*(E.open?1.6:1)}
 let m=0,pk=0;for(let i=0;i<len;i++)m+=out[i];m/=len;r=0;for(let i=0;i<len;i++){out[i]-=m;r+=out[i]*out[i];pk=Math.max(pk,Math.abs(out[i]))}{const h=run(Float32Array.from(out),biq('hp',150,.7));let q=0;for(const v of h)q+=v*v;r=Math.sqrt((r*.3+q*.7)/len)}const g=Math.min(.2/r,.95/pk);for(let i=0;i<len;i++)out[i]*=g;return{x:out,rpm:N*120*SR/len,cy:q/SR}}
export const points=red=>{const L=[];for(let r=850;r<red*1.02;r*=1.34)L.push(r);return L};
const bank=new Map();
export function bankOf(C,c){const k=kind(c);if(!k)return null;const red=Math.ceil((c.red||7000)/1000)*1000,id=k+red;let b=bank.get(id);if(!b){b={ok:false,P:[]};bank.set(id,b);const L=points(red),J=[];for(const r of L)for(const on of[1,0])J.push([r,on]);const pas=()=>{const t0=performance.now();while(J.length&&performance.now()-t0<5){const[r,on]=J.shift(),o=render(k,r,on),a=C.createBuffer(1,o.x.length,SR);a.getChannelData(0).set(o.x);const p=b.P.at(-1)?.r===r?b.P.at(-1):(b.P.push({r}),b.P.at(-1));p[on?'on':'off']=a;p.rpm=o.rpm;p.cy=o.cy}if(J.length)setTimeout(pas,8);else b.ok=true};setTimeout(pas,0)}return b}
// une voix : au plus deux régimes voisins et deux charges à la fois
export class Voice{constructor(C,to){this.C=C;this.out=C.createGain();this.out.gain.value=0;this.lp=C.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=9000;this.pan=C.createStereoPanner?C.createStereoPanner():null;/* signature : la ligne d'échappement de chaque modèle a sa propre résonance */this.sg=[0,1].map(()=>{const f=C.createBiquadFilter();f.type='peaking';f.Q.value=1.1;f.gain.value=0;return f});this.lp.connect(this.sg[0]).connect(this.sg[1]).connect(this.out);this.pan?this.out.connect(this.pan).connect(to):this.out.connect(to);this.S=new Map();this.cy=0;this.t=0}
 set(b,c){if(b!==this.b){this.stop();this.b=b}const id=String(c?.id||'');if(c&&id!==this.id){this.id=id;let h=7;for(const q of id)h=h*31+q.charCodeAt(0)>>>0;const u=n=>(h>>>n&255)/255,mu=/muscle|nascar/i.test(c.cat||''),t=c.turbo?1:0;const F=[[90+u(0)*170,(mu?3:0)+u(8)*4-1],[420+u(16)*1100,(t?-1.5:0)+u(4)*5-2]];F.forEach(([f,g],i)=>{this.sg[i].frequency.value=f;this.sg[i].gain.value=g})}}
 stop(){for(const[,s]of this.S)this.kill(s);this.S.clear()}
 kill(s){const t=this.C.currentTime;s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(0,t,.02);s.s.stop(t+.12);s.s.onended=()=>{s.s.disconnect();s.g.disconnect()}}
 up(rpm,load,vol,rate=1,pan=0,lp=9000){const C=this.C,t=C.currentTime,dt=cl(t-this.t,0,.1);this.t=t;this.out.gain.setTargetAtTime(this.b?.ok?vol:0,t,.05);if(!this.b?.ok)return;if(vol<=0){if(this.S.size)this.stop();return}rpm=Math.max(500,rpm);this.cy+=rpm/120*dt*rate;this.lp.frequency.setTargetAtTime(lp,t,.06);this.pan?.pan.setTargetAtTime(pan,t,.05);
  const P=this.b.P;let i=0;while(i<P.length-2&&P[i+1].rpm<=rpm)i++;const f=cl((rpm-P[i].rpm)/(P[i+1].rpm-P[i].rpm),0,1),W=new Map(),l=cl(load,0,1);for(const[j,w]of[[i,Math.cos(f*Math.PI/2)],[i+1,Math.sin(f*Math.PI/2)]])for(const[on,h]of[[1,Math.sin(l*Math.PI/2)],[0,Math.cos(l*Math.PI/2)]])if(w*h>.04)W.set(j*2+on,w*h);
  for(const[k,s]of this.S)if(!W.has(k)){this.kill(s);this.S.delete(k)}
  for(const[k,w]of W){let s=this.S.get(k);const p=P[k>>1];if(!s){const o=C.createBufferSource(),g=C.createGain();o.buffer=k&1?p.on:p.off;o.loop=true;g.gain.value=0;o.connect(g).connect(this.lp);o.playbackRate.value=rpm/p.rpm*rate;const nb=Math.round(o.buffer.duration/p.cy);o.start(0,(this.cy%nb)*p.cy);s={s:o,g};this.S.set(k,s)}s.s.playbackRate.setTargetAtTime(rpm/p.rpm*rate,t,.018);s.g.gain.setTargetAtTime(w,t,.03)}}}
