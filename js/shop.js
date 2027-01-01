// Progression : objets de personnalisation, conteneurs, roue du jour, missions, niveaux.
// Tout se paie en crédits gagnés dans le jeu. Les taux affichés à l'écran sont lus dans ces mêmes tableaux.
import {CARS,spec} from './cars.js';
export const RAR=[['Commun','#c9ccd1'],['Rare','#4aa3ff'],['Épique','#b06bff'],['Légendaire','#ffc531']];
const PRICE=[2500,7000,18000,45000];
// k : genre, r : rareté (absente = offert), v : valeur appliquée à la voiture
const it=(k,id,n,v,r)=>({k,id:k+'_'+id,n,v,r});
export const ITEMS=[
 it('fin','gloss','Brillant','gloss'),it('fin','metal','Métallisé','metal'),it('fin','mat','Mat','mat'),it('fin','satin','Satiné','satin',0),it('fin','candy','Laque candy','candy',1),it('fin','pearl','Nacré','pearl',2),it('fin','chrome','Chrome','chrome',2),it('fin','cham','Caméléon','cham',3),
 it('deco','0','Aucune',0),it('deco','1','Doubles bandes',1),it('deco','2','Bande centrale',2,0),it('deco','3','Filets de bas de caisse',3,0),it('deco','4','Deux tons',4,0),it('deco','6','Balafre',6,1),it('deco','8','Dégradé',8,1),it('deco','7','Damier',7,1),it('deco','5','Camouflage',5,2),it('deco','9','Circuit imprimé',9,3),
 it('win','std','D’origine',null),it('win','cl','Claires',['#0a0e10',.2]),it('win','dk','Fumées',['#050607',.82]),it('win','bl','Miroir bleu',['#2f6bd8',.93,1],1),it('win','or','Miroir or',['#d9a441',.95,1],2),it('win','ve','Miroir vert',['#2fae6a',.94,1],1),it('win','vi','Miroir violet',['#7a3bd8',.94,1],2),it('win','ro','Miroir rubis',['#d0304a',.94,1],1),
 it('neon','0','Éteint',null),it('neon','w','Blanc','#ffffff',0),it('neon','b','Bleu','#1f6bff',1),it('neon','r','Rouge','#ff2413',0),it('neon','g','Vert','#22ff55',1),it('neon','v','Violet','#9a2bff',1),it('neon','o','Orange','#ff8a12',0),it('neon','p','Rose','#ff3fa4',1),it('neon','c','Turquoise','#19e6d2',1),it('neon','d','Or','#ffc531',2),it('neon','x','Arc-en-ciel','x',3),
 it('smk','0','Blanche',null),it('smk','r','Rouge','#e0281e',0),it('smk','b','Bleue','#2a78ff',0),it('smk','y','Jaune','#ffc81f',0),it('smk','v','Violette','#9440ff',1),it('smk','g','Verte','#2fce5a',1),it('smk','k','Noire','#1c1c1e',1),it('smk','o','Orange','#ff7a1a',1),it('smk','p','Rose','#ff62b8',1),it('smk','d','Dorée','#e8b94a',2),it('smk','x','Arc-en-ciel','x',2),
 it('rimf','0','D’origine',null),it('rimf','sat','Satinées','sat',0),it('rimf','chr','Chromées','chr',1),it('rimf','or','Or poli','or',2)];
export const IT=Object.fromEntries(ITEMS.map(i=>[i.id,i])),byKind=k=>ITEMS.filter(i=>i.k===k),itemPrice=i=>i.r===undefined?0:PRICE[i.r];
export const PI=Object.fromEntries(CARS.map(c=>[c.id,spec(c).pi])),carPrice=id=>Math.round(120*(PI[id]/100)**3/500)*500;
// voitures possédées au départ ; les autres s'achètent, se gagnent, ou sont prêtées dans l'histoire
export const START=['skyline','mx5','civic','p205','escort','ae86','subaru','mustang'];
const cars=(a,b)=>CARS.filter(c=>PI[c.id]>=a&&PI[c.id]<b).map(c=>c.id);
// p : chance en %, puis soit cr [min,max], soit it (rareté), soit car [indice min, max[
export const BOX={
 atelier:{n:'Caisse Atelier',cost:4000,col:'#8d949c',d:'Surtout de la personnalisation',t:[{p:40,cr:[1500,6000]},{p:35,it:0},{p:19,it:1},{p:5,it:2},{p:1,car:[0,560]}]},
 import:{n:'Conteneur Import',cost:15000,col:'#c8391f',d:'Une voiture sur cinq, jamais en double',pity:10,t:[{p:34,cr:[6000,20000]},{p:30,it:1},{p:16,it:2},{p:14,car:[0,700]},{p:5.5,car:[700,800]},{p:.5,car:[800,1100]}]},
 prestige:{n:'Conteneur Prestige',cost:45000,col:'#23262b',d:'Une voiture sur trois, jamais en double',pity:5,t:[{p:25,cr:[20000,60000]},{p:30,it:2},{p:10,it:3},{p:22,car:[700,800]},{p:13,car:[800,1100]}]}};
export const label=e=>e.cr?`${e.cr[0].toLocaleString('fr-FR')} à ${e.cr[1].toLocaleString('fr-FR')} pistons`:e.it!==undefined?`Objet ${RAR[e.it][0].toLowerCase()}`:e.car[1]<600?'Voiture classe C ou B':e.car[1]<=700?'Voiture classe C, B ou A':e.car[0]<800?'Voiture classe S1':'Voiture classe S2 ou X';
const pick=(t,r)=>{let x=r()*t.reduce((a,e)=>a+e.p,0);for(const e of t)if((x-=e.p)<0)return e;return t[t.length-1]};
const one=(a,r)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
// jamais deux fois la même chose : on tire parmi ce que le joueur n'a pas encore. Quand une classe est complète, la voiture manquante la plus proche ; quand il a tout, le double devient des pistons
const neufV=(S,a,b,r)=>{const L=cars(a,b),N=S?L.filter(id=>!owns(S,id)):L;if(N.length||!S)return one(N,r);const e=id=>PI[id]<a?a-PI[id]:PI[id]-b,M=CARS.map(c=>c.id).filter(id=>!owns(S,id)).sort((x,y)=>e(x)-e(y)).slice(0,5);return one(M.length?M:L,r)};
const neufO=(S,k,r)=>{const L=ITEMS.filter(i=>i.r===k);if(!S)return one(L,r).id;const N=ITEMS.filter(i=>i.r!==undefined&&!S.inv[i.id]),d=Math.min(...N.map(i=>Math.abs(i.r-k)));return one(N.length?N.filter(i=>Math.abs(i.r-k)===d):L,r).id};
// tirage d'une ligne : {cr} | {it} | {car}
const draw=(e,r,S)=>e.cr?{cr:Math.round((e.cr[0]+(e.cr[1]-e.cr[0])*r()**1.6)/100)*100}:e.it!==undefined?{it:neufO(S,e.it,r)}:{car:neufV(S,...e.car,r)};
export const rarOf=g=>g.car?(PI[g.car]>=800?3:PI[g.car]>=700?2:1):g.it?IT[g.it].r:g.box?(g.box==='prestige'?3:g.box==='import'?2:1):g.cr>=20000?2:g.cr>=8000?1:0;
export const sample=(b,r=Math.random)=>draw(pick(BOX[b].t,r),r);
export const owns=(S,id)=>S.own.includes(id),hasIt=(S,i)=>i.r===undefined||!!S.inv[i.id];
// donne le gain ; un double est converti en crédits (35 % du prix)
export function give(S,g){const o={...g};if(g.cr)S.cr+=g.cr;else if(g.box)S.boxes[g.box]=(S.boxes[g.box]||0)+1;else if(g.car){if(owns(S,g.car)){o.dup=Math.round(carPrice(g.car)*.35);S.cr+=o.dup}else S.own.push(g.car)}else if(g.it){if(S.inv[g.it]){o.dup=Math.round(itemPrice(IT[g.it])*.35);S.cr+=o.dup}else S.inv[g.it]=1}return o}
export function openBox(S,b,r=Math.random){const B=BOX[b];if(S.boxes[b]>0)S.boxes[b]--;else if(S.cr>=B.cost)S.cr-=B.cost;else return null;(S.st??={}).box=(S.st.box||0)+1;let t=B.t;const n=(S.pity[b]||0)+1;if(B.pity&&n>=B.pity)t=t.filter(e=>e.car);const g=draw(pick(t,r),r,S);if(B.pity)S.pity[b]=g.car?0:n;return give(S,g)}
// roue du jour
export const WHEEL=[{p:28,cr:2000},{p:18,box:'atelier'},{p:22,cr:5000},{p:7,rit:1},{p:12,cr:10000},{p:8,box:'import'},{p:3,cr:25000},{p:2,box:'prestige'}];
export const wlabel=e=>e.cr?`${e.cr.toLocaleString('fr-FR')} pistons`:e.rit!==undefined?'Objet rare':BOX[e.box].n;
export const today=(d=new Date())=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
export function spin(S,r=Math.random){day(S);if(S.day.spun)return null;const e=pick(WHEEL,r),i=WHEEL.indexOf(e);S.day.spun=1;return{i,g:give(S,e.cr?{cr:e.cr}:e.box?{box:e.box}:{it:neufO(S,e.rit,r)})}}
// missions : trois par jour, les mêmes pour toute la journée
export const MIS={race:['Terminer {n} courses',2,4000],win:['Gagner {n} course',1,6000],km:['Rouler {n} km',15,4000],clean:['Réussir {n} secteurs propres',12,4500],radar:['Passer {n} radars',5,3500],drift:['Marquer {n} points en glisse',24000,4500],story:['Terminer {n} épreuve de carrière',1,6000],lap:['Boucler {n} tours libres',2,4000]};
// la conduite ne se paie plus : ces missions ne sont plus tirées, et remplacées si elles étaient en cours
const SANS=new Set(['clean','radar','drift']);
export function day(S){/* la glisse se compte en points et plus en crédits */if(!S.gpt){S.gpt=1;if(S.st?.drift)S.st.drift*=8;const m=S.day?.m?.find(q=>q.k==='drift');if(m)m.n*=8}const d=today();if(S.day?.d!==d){const L=Object.keys(MIS).filter(k=>!SANS.has(k));let s=d%2147483647;const m=[];while(m.length<3){s=s*48271%2147483647;m.push(L.splice(s%L.length,1)[0])}S.day={d,spun:0,m:m.map(k=>({k,n:0})),all:0}}for(const q of S.day.m)if(!q.got&&SANS.has(q.k)){q.k=Object.keys(MIS).find(k=>!SANS.has(k)&&!S.day.m.some(o=>o.k===k));q.n=0}return S.day}
// voitures de puissance voisine
/* adversaires : tirés au hasard, chacun avec sa vraie puissance, mais dans une fourchette autour de la voiture du joueur (améliorations comprises). La fourchette s'élargit seulement s'il n'y a pas assez de modèles */
export const genre=c=>c.cat==='Formule 1'?'f1':/NASCAR/.test(c.name)?'nas':'';
export const ecart=(id,m)=>{const s=spec(CARS.find(q=>q.id===id));return Math.max(Math.abs(Math.log(s.ch/m.ch))/.36,Math.abs(Math.log(s.pb/m.pb))/.24)};
export function rivaux(id,o={}){const c0=CARS.find(c=>c.id===id),m=spec(c0,o.up),r=o.r||Math.random,g=genre(c0),min=g?4:o.min||5,L=CARS.filter(c=>c.id!==id&&genre(c)===g).map(c=>c.id);
 const E=L.map(q=>[q,ecart(q,m)]).sort((a,b)=>a[1]-b[1]);let A=E.filter(q=>q[1]<=1);if(A.length<min)A=E.slice(0,min);if(o.fort){const F=A.filter(q=>spec(CARS.find(c=>c.id===q[0])).pb>m.pb);if(F.length>2)A=F}
 A=A.map(q=>q[0]);for(let i=A.length;i-->1;){const j=r()*(i+1)|0;[A[i],A[j]]=[A[j],A[i]]}/* grille pleine : on complète avec les modèles suivants les plus proches, pour que personne n'ait la même voiture */if(o.n>A.length)for(const[q,d]of E){if(A.length>=o.n||d>1.8)break;if(!A.includes(q))A.push(q)}return A}
export const near=(id,up)=>rivaux(id,{up}).slice(0,6);
export function mission(S,k,n=1){(S.st??={})[k]=(S.st[k]||0)+n;const q=day(S).m.find(m=>m.k===k);if(q&&!q.got)q.n=Math.min(MIS[k][1],q.n+n)}
export const ready=S=>day(S).m.filter(m=>!m.got&&m.n>=MIS[m.k][1]).length;
export function claim(S,i){const q=day(S).m[i];if(!q||q.got||q.n<MIS[q.k][1])return null;q.got=1;S.cr+=MIS[q.k][2];const all=S.day.m.every(m=>m.got)&&!S.day.all;if(all){S.day.all=1;give(S,{box:'atelier'})}return{cr:MIS[q.k][2],all}}
// niveaux : une récompense à chaque passage
// certains niveaux offrent une voiture
export const LVC={3:'z240',6:'fiat500',9:'rx7',12:'charger',16:'sl300',20:'gt3',25:'camaro70',30:'gallardo',36:'amggt',42:'p1',50:'noire'};
export const need=l=>Math.min(6000,700+l*170),lvGift=l=>l%10===0?'prestige':l%5===0?'import':'atelier';
export function xp(S,n){S.xp+=Math.round(n);const up=[];while(S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;const b=lvGift(S.lv);give(S,{box:b});const c=LVC[S.lv];if(c)give(S,{car:c});up.push([S.lv,b,c])}return up}
// ancienne sauvegarde : on garde toutes les voitures déjà disponibles, plus celles déjà utilisées
export function migrate(S,old){if(!Array.isArray(S.own)){S.own=old?CARS.slice(0,23).map(c=>c.id):[...START];const c=CARS[S.car];if(old){if(c)S.own.push(c.id);for(const id in S.cars){const k=S.cars[id];if(PI[id]&&(k.paint||k.rim||k.fin||Object.keys(k.up||{}).length))S.own.push(id)}}S.own=[...new Set(S.own)];S.boxes={atelier:2,import:1};S.gift=1}for(const k of['inv','boxes','pity'])if(!S[k]||typeof S[k]!=='object')S[k]={};S.xp=+S.xp||0;S.lv=+S.lv||1;S.own=S.own.filter(id=>PI[id]);day(S);return S}
