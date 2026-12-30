// Musique du jeu : une sélection pour les menus, une autre pour la route. Morceaux du domaine public (CC0).
export const T=[['star','Star On The Horizon','vitalezzz',0],['supernova','Supernova','vitalezzz',0],['vague5','Synth Wave April','Pro Sensory',0],['slampe','Slampe','Fupi',1],['vague1','Synth Wave August','Pro Sensory',1],['vague2','Synth Wave 4','Pro Sensory',1],['vague3','Synth Wave 3','Pro Sensory',1],['vague4','Synthwave','Pro Sensory',1],['techno4','Techno 4','Pro Sensory',1],['techno1','Techno 1','Pro Sensory',1]];
let el,g,C,want=null,cur=null,url=null,mode='oui',lieu='menu',mu=false,job=0,last=[];
const VIDE='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
// La radio : six stations rangées dans le deuxième dépôt, plus la sélection d’origine
import {PACK} from './pack.js';import {R} from './radio.js';export const credits='et '+R.length+' morceaux de la radio par '+[...new Set(R.map(t=>t[2]))].join(', ')+' (OpenGameArt)';
export const ST=[['mix','Toutes les stations'],['neon','Radio Néon'],['cyber','Cyber FM'],['rock','Rock Garage'],['club','Grand Prix Club'],['funk','Funk 97'],['chill','Route de nuit'],['orig','Classiques du jeu']];
let st='mix';export const nomS=()=>PACK?ST.find(s=>s[0]===st)[1]:ST[7][1],station=()=>st=PACK?ST[(ST.findIndex(s=>s[0]===st)+1)%ST.length][0]:'orig';
const liste=()=>{const m=lieu==='menu'?0:1,o=T.filter(t=>t[3]===m);if(!PACK||!m||st==='orig')return o;const r=R.map(t=>[t[0],t[1],t[2],1,t[3],t[4]]);return st==='mix'?[...o,...r]:r.filter(t=>t[4]===st)};
export const dispo=/github\.io$|^localhost$/.test(location.hostname);
// à appeler pendant un appui : le téléphone autorise alors la lecture
export function unlock(c){if(!dispo)return;if(el){if(el.paused&&cur&&actif())el.play().catch(()=>{});return}C=c;el=new Audio(VIDE);el.play().catch(()=>{});g=C.createGain();g.gain.value=0;try{C.createMediaElementSource(el).connect(g).connect(C.destination)}catch{}el.onended=()=>{if(cur)joue()};setTimeout(()=>maj(),1200)}
const actif=()=>!mu&&(mode==='oui'||mode==='menu'&&lieu==='menu'),vol=()=>actif()?(lieu==='menu'?.42:.2)*(cur?.[5]||1)*NIV:0;let NIV=1;
export function regle(m,muet,s,n=1){NIV=n;mode=m||'oui';mu=muet;if(s&&ST.some(q=>q[0]===s))st=s;maj()}
export function ou(l){if(l===lieu)return;lieu=l;maj()}
export const titre=()=>cur?`${cur[1]}, ${cur[2]}`:'';
function maj(){if(!el)return;g.gain.setTargetAtTime(vol(),C.currentTime,actif()?.5:.12);if(!actif()){const j=++job;setTimeout(()=>{if(j===job)el.pause()},500);return}if(!cur||cur[3]!==(lieu==='menu'?0:1))joue();else if(el.paused){job++;el.play().catch(()=>{})}}
export async function joue(){if(!el)return;const j=++job,L=liste().filter(t=>!last.includes(t[0])),t=L[Math.random()*L.length|0];last=[...last,t[0]].slice(-(L.length>12?8:2));const deb=!!cur;try{const b=await(await fetch(`${t[4]?PACK:''}musique/${t[0]}.mp3`)).blob();if(j!==job)return;if(deb){g.gain.setTargetAtTime(0,C.currentTime,.25);await new Promise(r=>setTimeout(r,800));if(j!==job)return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));el.src=url;cur=t;await el.play();annonce(t);g.gain.setTargetAtTime(vol(),C.currentTime,.6)}catch{/* hors ligne ou lecture refusée : le jeu continue sans musique */}}
export function pause(on){if(!el)return;if(on)el.pause();else if(cur&&actif())el.play().catch(()=>{})}

// titre du morceau, affiché quelques secondes en roulant
let bul,bt,ba;function annonce(t,n=0){return;/* le titre se lit dans Réglages, Audio */clearTimeout(ba);if(lieu==='menu'||t!==cur)return;/* on laisse passer le chargement et la présentation de la grille */if(n<40&&(document.body.classList.contains('ci')||document.querySelector('#ld.on')||self.horizon?.race?.st==='grid'))return void(ba=setTimeout(()=>annonce(t,n+1),700));if(!bul){bul=document.createElement('div');bul.id='rad';document.body.append(bul)}bul.innerHTML='<i></i><b></b><span></span>';bul.children[1].textContent=t[1];bul.children[2].textContent=`${t[2]}${t[4]?' · '+ST.find(s=>s[0]===t[4])[1]:''}`;clearTimeout(bt);bul.classList.add('on');bt=setTimeout(()=>bul.classList.remove('on'),4200)}
