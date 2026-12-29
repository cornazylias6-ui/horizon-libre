// Films des écrans de chargement, tournés dans le jeu : deux par map, avec des voitures différentes, tirés au sort. Sans réseau, l'image fixe reste.
import {PACK3} from './pack.js';
export const FILMS=[];
const $=id=>document.getElementById(id),vu=[];
const sort=L=>{const l=L.filter(f=>!vu.includes(f)),f=(l.length?l:L)[Math.random()*(l.length||L.length)|0];vu.push(f);if(vu.length>8)vu.shift();return f};
function met(v,f){v.classList.remove('on');if(!PACK3||!f||FILMS.non||navigator.connection?.saveData)return;v.muted=true;v.onplaying=()=>v.classList.add('on');v.onerror=()=>v.classList.remove('on');v.src=PACK3+`film/${f}.mp4`;v.play?.()?.catch(()=>{})}
const lache=v=>{v.classList.remove('on');v.pause();v.onended=null;if(v.getAttribute('src')){v.removeAttribute('src');v.load()}};
// lancement du jeu : un film au hasard, puis un autre
export function accueil(){const v=$('flv');v.onended=()=>met(v,sort(FILMS));met(v,sort(FILMS))}
export const finAccueil=()=>lache($('flv'));
export function carte(m){met($('ldv'),sort(FILMS.filter(f=>f.startsWith(m+'_'))))}
export const finCarte=()=>setTimeout(()=>lache($('ldv')),300);
// voiture qui parcourt le tracé au rythme du chargement
export function trace(svg,p){const t=$('ldo').querySelector('path.tr');if(!t)return;let x=0,L=t.getTotalLength(),m=document.createElementNS('http://www.w3.org/2000/svg','g');m.id='ldm';m.innerHTML='<path d="M10 0 L-7 6.5 L-3.5 0 L-7 -6.5 Z"/>';t.parentNode.append(m);const f=()=>{if(!$('ld').classList.contains('on')||!m.isConnected)return;x+=(p()-x)*.09;const a=t.getPointAtLength(L*x),b=t.getPointAtLength(Math.min(L,L*x+1.5)),k=x>.985?0:Math.atan2(b.y-a.y,b.x-a.x)*57.3;m.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${k}) scale(${m.k??=(t.ownerSVGElement.viewBox.baseVal.width||200)/400})`);t.style.strokeDashoffset=1-x;requestAnimationFrame(f)};f()}
