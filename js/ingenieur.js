// Ingénieur de course : il voit la course et ne parle que lorsqu'il a quelque chose d'utile à dire.
const pick=L=>L[Math.random()*L.length|0],ord=p=>p===1?'en tête':p+'e',sec=t=>t.toFixed(1).replace('.',',')+' s';
export class Ing{constructor(o){this.o=o;this.n=4;this.dit={};this.e=0;this.pr=0}
 // une phrase au plus à la fois, et jamais deux fois le même sujet trop vite
 parle(k,L,att=45){const t=this.t;if(t<this.n||(this.dit[k]??-1e9)>t-att)return;this.dit[k]=t;this.n=t+13;this.o.dit(pick(L))}
 up(r,ds,M,dt){this.t=r.t;if(r.st!=='run'||(this.e+=dt)<.4)return;const D=this.e;this.e=0;const me=r.me,p=r.pos,n=r.rank.length,V=Math.max(12,Math.abs(me.car.u)),tot=M*r.laps*ds,fait=me.prog*ds,reste=tot-fait,av=r.rank[p-2],ar=r.rank[p],ga=av?(av.prog-me.prog)*ds/V:9,gr=ar?(me.prog-ar.prog)*ds/V:9;
  if(this.choc>.35){this.choc=0;this.n=Math.min(this.n,r.t);this.parle('choc',['Gros contact. La voiture tient, on continue.','Ça a tapé. Rien de cassé, reprends ton rythme.','On a senti le choc d’ici. Reste dedans.'],40);return}
  if(r.t<9){if(r.t>5.2){const g=r.p0-p;if(g>=2)this.parle('dep',[`Super départ, ${g} places de gagnées.`,`Tu prends ${g} places au départ. Bien joué.`],1e3);else if(g<=-2)this.parle('dep',['Départ compliqué. Reste calme, la course est longue.','On a perdu des places. On va les reprendre une par une.'],1e3);else if(this.o.obj&&p>this.o.obj)this.parle('dep',[`Objectif du jour : ${ord(this.o.obj)} ou mieux.`],1e3)}return}
  if(reste<1500&&reste>300){this.n=Math.min(this.n,r.t+.01);this.parle('fin',p===1?['Dernier kilomètre. Aucune erreur, c’est à toi.','Tu mènes, ramène-la à la maison.']:ga<1?[`Dernier kilomètre, ${av.name} est juste devant. C’est maintenant.`,`Tout ou rien : ${av.name} est à ${sec(ga)}.`]:['Dernier kilomètre, donne tout.','On finit fort, ne lâche rien.'],1e3)}
  const l=Math.floor(me.prog/M);if(l>(this.l||0)){this.l=l;const t=r.t-(this.t0||0);this.t0=r.t;if(l>1&&t<this.b-.05)this.parle('tour',[`Ton meilleur tour : ${t/60|0}:${(t%60).toFixed(1).padStart(4,'0').replace('.',',')}.`],20);this.b=Math.min(this.b||1e9,t)}
  // pression derrière, ouverture devant : il faut que cela dure
  this.pr=!ar?0:gr<.55?this.pr+D:Math.max(0,this.pr-D*2);this.at=av&&ga<.9?(this.at||0)+D:0;
  if(this.pr>3.5)this.parle('pr',[`${ar.name} est dans tes roues. Protège l’intérieur.`,`${ar.name} pousse derrière, à ${sec(gr)}.`,`Attention à ${ar.name}, il va tenter au freinage.`.replace(', il va tenter',' : attaque possible')],40);
  else if(this.at>4)this.parle('at',[`${av.name} est à ta portée. Prends son aspiration.`,`Tu reviens sur ${av.name}. Freine tard, sors fort.`,`${av.name} est à ${sec(ga)}. Prépare ta sortie de virage.`],40);
  else if(p===1&&gr>3)this.parle('tete',[`Tu as ${sec(gr)} d’avance. Assure.`,'Rythme parfait. Garde des pneus propres.'],60);
  else if(fait>tot*.48&&fait<tot*.6)this.parle('mi',p===1?['Mi-course, tu es en tête. Continue comme ça.']:[`Mi-course. Tu es ${ord(p)}, la tête est à ${sec((r.rank[0].prog-me.prog)*ds/V)}.`],1e3)}}
