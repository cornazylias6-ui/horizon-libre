// Musique du jeu : une sélection pour les menus, une autre pour la route. Morceaux du domaine public (CC0).
export const T=[['star','Star On The Horizon','vitalezzz',0],['supernova','Supernova','vitalezzz',0],['vague5','Synth Wave April','Pro Sensory',0],['slampe','Slampe','Fupi',1],['vague1','Synth Wave August','Pro Sensory',1],['vague2','Synth Wave 4','Pro Sensory',1],['vague3','Synth Wave 3','Pro Sensory',1],['vague4','Synthwave','Pro Sensory',1],['techno4','Techno 4','Pro Sensory',1],['techno1','Techno 1','Pro Sensory',1]];
let el,g,C,want=null,cur=null,url=null,mode='oui',lieu='menu',mu=false,job=0,last=[];
const VIDE='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
export const dispo=/github\.io$|^localhost$/.test(location.hostname);
// à appeler pendant un appui : le téléphone autorise alors la lecture
export function unlock(c){if(!dispo)return;if(el){if(el.paused&&cur&&actif())el.play().catch(()=>{});return}C=c;el=new Audio(VIDE);el.play().catch(()=>{});g=C.createGain();g.gain.value=0;try{C.createMediaElementSource(el).connect(g).connect(C.destination)}catch{}el.onended=()=>{if(cur)joue()};setTimeout(()=>maj(),1200)}
const actif=()=>!mu&&(mode==='oui'||mode==='menu'&&lieu==='menu'),vol=()=>actif()?lieu==='menu'?.42:.2:0;
export function regle(m,muet){mode=m||'oui';mu=muet;maj()}
export function ou(l){if(l===lieu)return;lieu=l;maj()}
export const titre=()=>cur?`${cur[1]}, ${cur[2]}`:'';
function maj(){if(!el)return;g.gain.setTargetAtTime(vol(),C.currentTime,actif()?.5:.12);if(!actif()){const j=++job;setTimeout(()=>{if(j===job)el.pause()},500);return}if(!cur||cur[3]!==(lieu==='menu'?0:1))joue();else if(el.paused){job++;el.play().catch(()=>{})}}
export async function joue(){if(!el)return;const j=++job,L=T.filter(t=>t[3]===(lieu==='menu'?0:1)&&!last.includes(t[0])),t=L[Math.random()*L.length|0];last=[...last,t[0]].slice(-2);const deb=!!cur;try{const b=await(await fetch(`musique/${t[0]}.mp3`)).blob();if(j!==job)return;if(deb){g.gain.setTargetAtTime(0,C.currentTime,.25);await new Promise(r=>setTimeout(r,800));if(j!==job)return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));el.src=url;cur=t;await el.play();g.gain.setTargetAtTime(vol(),C.currentTime,.6)}catch{/* hors ligne ou lecture refusée : le jeu continue sans musique */}}
export function pause(on){if(!el)return;if(on)el.pause();else if(cur&&actif())el.play().catch(()=>{})}
