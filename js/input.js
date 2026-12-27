// Manette (API Gamepad), tactile et clavier réunis dans un seul état.
export const I={thr:0,brk:0,steer:0,hb:false,lookX:0,lookY:0,pad:null,touch:false,mode:'touch',dead:.1,sens:1,vib:true,press:new Set(),held:new Set()};
const N=['a','b','x','y','lb','rb','lt','rt','select','start','l3','r3','up','down','left','right'],keys={},T={steer:0,thr:0,brk:0,hb:0};let prev={},rep={},ks=0,pt=0,pb=0;
// pédale au doigt ou au clavier : montée progressive, relâchement rapide
const ramp=(p,v,up,dn,dt)=>p+Math.max(-dt*dn,Math.min(dt*up,v-p));
const KM={Space:'hb',KeyC:'rb',KeyR:'y',KeyF:'up',KeyH:'lb',KeyG:'right',Escape:'start',KeyE:'b',KeyQ:'x',Enter:'a',Backspace:'b'};
addEventListener('keydown',e=>{if(e.target.matches?.('input'))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!e.repeat){keys[e.code]=1;I.mode='keys';if(!(e.code==='Enter'||e.code==='Space')||document.activeElement===document.body)I.kq=[...(I.kq||[]),e.code]}});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;T.thr=T.brk=T.steer=T.hb=0});
export function bindTouch(el){const st=el.querySelector('#tSteer'),kn=st.querySelector('.kn');const mv=e=>{const r=st.getBoundingClientRect();const q=Math.max(-1,Math.min(1,-((e.clientX-r.left)/r.width*2-1)*1.15));T.steer=Math.sign(q)*Math.pow(Math.abs(q),1.2);T.kn=q;kn.style.transform=`translateX(${-T.kn*r.width*.34}px)`;kn.firstElementChild.style.transform=`rotate(${-T.kn*100}deg)`;st.style.setProperty('--a',Math.max(0,T.kn));st.style.setProperty('--b',Math.max(0,-T.kn))};
 st.onpointerdown=e=>{try{st.setPointerCapture(e.pointerId)}catch{}st.d=1;I.mode='touch';mv(e)};st.onpointermove=e=>st.d&&mv(e);st.onpointerup=st.onpointercancel=()=>{st.d=0;T.steer=0;kn.style.transform='';kn.firstElementChild.style.transform='';st.style.setProperty('--a',0);st.style.setProperty('--b',0)};
 for(const k of['thr','brk','hb']){const b=el.querySelector('#t_'+k);// doigt en haut du bouton : à fond ; plus il descend, moins ça appuie
  const lv=e=>{const r=b.getBoundingClientRect();return k==='hb'?1:Math.max(.2,Math.min(1,1-((e.clientY-r.top)/r.height-.5)*1.7))};b.onpointermove=e=>{if(T[k]){T[k]=lv(e);b.style.setProperty('--v',T[k])}};b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}T[k]=lv(e);I.mode='touch';b.style.setProperty('--v',T[k]);b.classList.add('on')};b.onpointerup=b.onpointercancel=()=>{T[k]=0;b.style.setProperty('--v',0);b.classList.remove('on')}}}
const dz=v=>{const a=Math.abs(v);return a<I.dead?0:Math.sign(v)*Math.pow((a-I.dead)/(1-I.dead),1.35)};
export const padBlocked=()=>{try{navigator.getGamepads();return false}catch{return true}};
export const isPS=()=>/dual|playstation|054c|sony|ps[345]/i.test(I.pad?.id||'');
export const glyph=k=>(isPS()?{a:'✕',b:'○',x:'□',y:'△',lb:'L1',rb:'R1',lt:'L2',rt:'R2',start:'Options',select:'Create'}:{a:'A',b:'B',x:'X',y:'Y',lb:'LB',rb:'RB',lt:'LT',rt:'RT',start:'Menu',select:'View'})[k]||k;
export function poll(dt){I.press.clear();I.held.clear();let gp=null;try{for(const g of navigator.getGamepads?.()||[])if(g&&g.connected&&(!gp||g.mapping==='standard'))gp=g}catch{}
 const was=!!I.pad;I.pad=gp;I.lost=was&&!gp;I.found=!was&&!!gp;
 const kL=keys.KeyA||keys.ArrowLeft,kR=keys.KeyD||keys.ArrowRight,kt=(kL?1:0)-(kR?1:0);ks+=Math.max(-dt*5,Math.min(dt*5,kt-ks));
 pt=ramp(pt,Math.max(T.thr,keys.KeyW||keys.ArrowUp?1:0),3.2,7,dt);pb=ramp(pb,Math.max(T.brk,keys.KeyS||keys.ArrowDown?1:0),5,7,dt);let thr=pt,brk=pb,st=T.steer||ks,hb=!!(T.hb||keys.Space);I.lookX=I.lookY=0;
 for(const c of I.kq||[]){const k=KM[c];if(k&&k!=='hb')I.press.add(k);const nav={ArrowUp:'nup',ArrowDown:'ndown',ArrowLeft:'nleft',ArrowRight:'nright'}[c];if(nav)I.press.add(nav)}I.kq=[];if(keys.KeyR)I.held.add('y');
 if(gp){const now={};gp.buttons.forEach((b,i)=>{const n=N[i];if(!n)return;const on=b.pressed||b.value>.5;now[n]=on;if(on)I.held.add(n);if(on&&!prev[n]){I.press.add(n);I.mode='pad'}});
  const x=dz(gp.axes[0]||0),y=gp.axes[1]||0;if(Math.abs(x)>.25)I.mode='pad';const t=performance.now();
  for(const[n,on]of[['nup',now.up||y<-.6],['ndown',now.down||y>.6],['nleft',now.left||(gp.axes[0]||0)<-.6],['nright',now.right||(gp.axes[0]||0)>.6]]){if(on){if(!rep[n]||t>rep[n]){I.press.add(n);rep[n]=t+(rep[n]?130:380)}}else rep[n]=0}
  prev=now;thr=Math.max(thr,gp.buttons[7]?.value||0);brk=Math.max(brk,gp.buttons[6]?.value||0);if(x)st=Math.max(-1,Math.min(1,-x*I.sens));hb=hb||!!now.a;I.lookX=dz(gp.axes[2]||0);I.lookY=dz(gp.axes[3]||0)}else prev={};
 I.thr=thr<.04?0:thr;I.brk=brk<.04?0:brk;I.steer=st;I.hb=hb}
let vt=0;export function rumble(p,ms=120){if(!I.vib||!I.pad||performance.now()<vt)return;vt=performance.now()+ms*.8;try{const a=I.pad.vibrationActuator;(a?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:p,weakMagnitude:p*.7}))?.catch?.(()=>{})}catch{}}
