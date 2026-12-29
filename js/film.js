// Écrans de chargement : des voitures filmées en studio, tirées au sort. L'image fixe arrive d'abord, le film ensuite ; en mode allégé ou sans réseau, l'image suffit.
import {PACK3} from './pack.js';
export const FILMS=["c8","cgt","chiron","db11","f40","gt3","gtr","huracan","jesko","m4","m720","nascar","nsx","p1","rs6","rwb","s1","sian","skyline","stratos","supra","svj","valkyrie","veyron","viper","w14"];
const $=id=>document.getElementById(id),vu=[],S={};
export const poses=L=>{S.L=L};
const sort=L=>{const l=L.filter(f=>!vu.includes(f)),f=(l.length?l:L)[Math.random()*(l.length||L.length)|0];vu.push(f);if(vu.length>Math.min(12,L.length-2))vu.shift();return f};
const img=f=>PACK3+`film/${f}.webp`;
// la prochaine voiture est choisie d'avance : son image est déjà là quand l'écran s'ouvre
const avance=()=>{if(S.n||!PACK3||!FILMS.length)return;S.n=sort(FILMS);(S.i=new Image).src=img(S.n)};
function met(v,f){v.classList.remove('on');if(!PACK3||!f||FILMS.non||navigator.connection?.saveData)return;v.muted=true;v.onplaying=()=>v.classList.add('on');v.onerror=()=>v.classList.remove('on');v.src=PACK3+`film/${f}.mp4`;v.play?.()?.catch(()=>{})}
const lache=v=>{v.classList.remove('on');v.pause();v.onended=null;if(v.getAttribute('src')){v.removeAttribute('src');v.load()}};
// lancement du jeu : un film au hasard, puis un autre
export function accueil(){const v=$('flv');v.onended=()=>met(v,sort(FILMS));if(FILMS.length){const f=FILMS.includes(self.ACC)?self.ACC:sort(FILMS);vu.push(f);met(v,f)}}
export const finAccueil=()=>{lache($('flv'));avance()};
export function carte(m,secours){const i=$('ldi'),f=S.n;$('ld').classList.toggle('st',!!(f||S.L));i.onerror=()=>{i.onerror=null;$('ld').classList.remove('st');i.src=secours};if(!f){i.src=S.L?S.L[Math.random()*S.L.length|0]:secours;return}i.src=img(f);S.n=null;/* sur téléphone et tablette : image animée, le décodeur vidéo laisse sa mémoire au circuit */if(!FILMS.fixe)met($('ldv'),f)}
export const finCarte=()=>{setTimeout(()=>{if($('ldv').getAttribute('src'))lache($('ldv'));avance()},300)};
// voiture qui parcourt le tracé au rythme du chargement
export function trace(svg,p){const t=$('ldo').querySelector('path.tr');if(!t)return;let x=0,L=t.getTotalLength(),m=document.createElementNS('http://www.w3.org/2000/svg','g');m.id='ldm';m.innerHTML='<path d="M10 0 L-7 6.5 L-3.5 0 L-7 -6.5 Z"/>';t.parentNode.append(m);const f=()=>{if(!$('ld').classList.contains('on')||!m.isConnected)return;x+=(p()-x)*.09;const a=t.getPointAtLength(L*x),b=t.getPointAtLength(Math.min(L,L*x+1.5)),k=x>.985?0:Math.atan2(b.y-a.y,b.x-a.x)*57.3;m.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${k}) scale(${m.k??=(t.ownerSVGElement.viewBox.baseVal.width||200)/400})`);t.style.strokeDashoffset=1-x;requestAnimationFrame(f)};f()}
