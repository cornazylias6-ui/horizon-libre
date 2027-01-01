// Modes de jeu hors histoire : championnats, duels pour la voiture, défis à étoiles, course infinie, défi du jour, panneaux, trophées.
// Une épreuve a la même forme que dans l'histoire (story.js) ; « mode » dit d'où elle vient.
import{FOU,PIG,PWR,CARS,spec}from './cars.js';import {MAPS} from './maps.js';import {ALL,STORY,stars} from './story.js';import * as Q from './shop.js';import {MOM} from './scenes.js';
const N='Nora',cat=(...c)=>CARS.filter(q=>c.includes(q.cat)).map(q=>q.id),bank=id=>MAPS[id].bank,small=id=>id==='arene';
const lapOf=id=>MAPS[id].laps||(small(id)?2:1);
// ----- championnats : points 25-18-15-12-10-8-6-4-2-1, gains à la fin -----
export const PTS=[25,18,15,12,10,8,6,4,2,1];
const cup=(id,n,d,img,cars,opp,cr,box,sk,m)=>({id,n,d,img,cars,opp,cr,box,sk,m});
const BASE=[
 // une saison par catégorie
 cup('c1','Saison Compactes','Légères, vives, pare-chocs contre pare-chocs','gp',cat('Compacte'),['civic','mini','p205','escort','r5t','r32'],14000,'atelier',.86,[['gp','jour'],['jp','soir'],['toscane','jour'],['arene','jour'],['automne','soir']]),
 cup('c2','Saison Japonaises','Néons, pluie et moteurs turbo','rocade',cat('Japonaise'),['skyline','supra','rx7','s180','z240','s15'],18000,'atelier',.88,[['jp','jour'],['tokyo','nuit'],['touge','nuit'],['gp','pluie'],['tokyo','nuitp']]),
 cup('c4','Saison Classiques','Des lignes d’époque sur de belles routes','toscane',cat('Classique'),['etype','sl300','giulia','porsche','countach','spider'],22000,'atelier',.885,[['toscane','soir'],['riviera','jour'],['stelvio','jour'],['ardennes','jour'],['highlands','soir']]),
 cup('c3','Saison Rallye','Boue, bosses, neige et cols','bourbier',cat('Rallye'),['delta','urquattro','subaru','s1','stratos','rs200','l037','celica','evo9'],24000,'import',.89,[['bourbier','jour'],['savane','jour'],['neige','jour'],['andes','soir'],['stelvio','jour'],['bourbier','pluie']]),
 cup('c14','Saison Tout-terrain','Gros pneus, grands espaces','canyon',cat('Tout-terrain'),['raptor','defender','h2','jeep','urus','bronco','g65','hilux','trackhawk'],24000,'import',.88,[['canyon','jour'],['bourbier','soir'],['andes','jour'],['savane','soir'],['sel','soir']]),
 cup('c5','Saison Muscle cars','Gros V8 et longues lignes droites','triovale',cat('Muscle car'),['challenger','mustang','gto65','charger'],28000,'import',.9,[['canyon','soir'],['ovale','jour'],['automne','jour'],['triovale','nuit'],['sel','jour']]),
 cup('c6','Saison Sportives','Cinq circuits, cinq ambiances','ardennes',cat('Sportive'),['ttrs','rs5','m4','gt4','gt3','rs6'],32000,'import',.91,[['gp','averse'],['ardennes','pluie'],['automne','soir'],['riviera','jour'],['dunes','nuit']]),
 cup('c8','Saison Supercars','Plus de 500 chevaux, aucun répit','dunes',cat('Supercar','Concept-car'),['r8','huracan','amggt','m720','svj','diablo','f40'],44000,'prestige',.92,[['dunes','nuit'],['paris','nuit'],['ardennes','jour'],['tokyo','nuit'],['gp','soir'],['rocade','nuitp']]),
 cup('c10','Saison Hypercars','Lignes droites sans fin','sel',cat('Hypercar'),['veyron','chiron','jesko','valkyrie','p1','senna'],62000,'prestige',.93,[['sel','jour'],['baie','nuit'],['ardennes','soir'],['rocade','nuit'],['speedway','soir'],['dunes','jour']]),
 cup('c11','Saison Formule 1','Six Grands Prix en monoplace','gp',cat('Formule 1'),['mp4','mcl35','gulf22','w14','fw16'],70000,'prestige',.935,[['gp','jour'],['dunes','nuit'],['automne','averse'],['ardennes','pluie'],['metropole','soir'],['gp','soir']]),
 cup('c15','Saison Endurance','Prototypes et GT ensemble, pneus à surveiller, arrêt au stand','heures',['r18','gt40','p1','senna','ccx'],['r18','p1','senna','r18','gt40','ccx'],64000,'prestige',.92,[['heures','jour'],['ardennes','soir'],['gp','nuit'],['heures','soir'],['dunes','nuit'],['heures','nuit']]),
 cup('c13','Saison NASCAR','24 pilotes, trois anneaux, aspiration et coups de portière','speedway',['nascar','mustcup','monte','charger','camaro70','challenger'],['nascar','mustcup','monte'],50000,'prestige',.925,[['ovale','jour'],['triovale','soir'],['speedway','jour'],['ovale','nuit'],['triovale','jour'],['speedway','nuit']]),
 // grands événements, toutes catégories
 cup('c7','Tour d’Italie','Riviera, collines et village de pierre','riviera',cat('Classique','Sportive','Supercar'),['gallardo','c8c','grantur','svj','giulia'],36000,'import',.91,[['riviera','soir'],['toscane','jour'],['stelvio','jour'],['toscane','soir']]),
 cup('c9','Autour du monde','Six pays, six routes','ile',null,['skyline','gt3','r8','delta','mustang'],52000,'prestige',.915,[['ile','jour'],['islande','soir'],['canyon','jour'],['neige','jour'],['paris','soir'],['highlands','averse']]),
 cup('c12','La Couronne','Six courses, les meilleurs pilotes, une seule couronne','ardennes',null,['senna','p1','chiron','zondar','centenario'],110000,'prestige',.945,[['jp','soir'],['paris','nuit'],['riviera','jour'],['sel','soir'],['boucle','averse'],['rocade','nuitp']]),
 cup('c16','Les Quatre Saisons','Fleurs, soleil, feuilles mortes et neige, avec la voiture que tu veux','automne',null,['subaru','gt4','rs6','ttrs','evo9'],26000,'atelier',.89,[['toscane','jour'],['ile','soir'],['automne','averse'],['neige','jour']]),
 cup('c17','Nuits blanches','Quatre villes, la nuit. Deux manches à élimination','tokyo',null,['skyline','gtr','supra','rs6','m4','taycan'],40000,'import',.905,[['tokyo','nuit'],['paris','nuit','elim'],['metropole','nuitp'],['rocade','nuit','elim'],['tokyo','nuitp']]),
 cup('c18','Le retour du Groupe B','Les monstres des années 80 sur la terre, la neige et les cols','savane',['s1','delta','rs200','l037','p205','evo2','celica','stratos','urquattro'],['s1','delta','rs200','l037','p205','stratos'],36000,'import',.9,[['savane','soir'],['neige','soir'],['stelvio','jour'],['bourbier','averse'],['andes','jour']]),
 cup('c19','Grand Prix d’antan','Les monoplaces et les prototypes qui ont fait l’histoire','ardennes',['mp4','fw16','p34','gt40'],['mp4','fw16','p34','gt40'],58000,'prestige',.92,[['gp','soir'],['ardennes','averse'],['automne','jour'],['boucle','jour']]),
 ...(MAPS.titans?[cup('c20','Les Géants','Quatre circuits immenses, un tour chacun, 16 pilotes','titans',null,['senna','gt3','p1','svj','r8','m720'],76000,'prestige',.93,[['titans','jour'],['littoral','soir'],['sahara','jour'],['sommets','averse'],['titans','nuit']])]:[])];
// Carrière : dans chaque catégorie, Coupe (3 courses), Saison (5 ou 6), puis Masters (4 courses, 18 pilotes, une voiture à gagner).
// Quatre licences ouvrent les catégories ; un podium final rapporte un point de licence. Finir le chapitre d'histoire d'une catégorie l'ouvre aussi.
export const LIC=[['Amateur',0],['Semi-pro',2],['Pro',5],['Élite',9]];
export const SERIES=[['c1','Compactes',0,'r32'],['c2','Japonaises',0,'s15'],['c4','Classiques',0,'etype'],['c3','Rallye',1,'s1'],['c14','Tout-terrain',1,'h2'],['c5','Muscle cars',1,'mustang'],['c6','Sportives',1,'grantur'],['c8','Supercars',2,'centenario'],['c13','NASCAR',2,'nascar'],['c10','Hypercars',3,'veyron'],['c15','Endurance',3,'r18'],['c11','Formule 1',3,'gulf22']].map(([id,n,lic,prize])=>({id,n,lic,prize}));
const TI={jour:'soir',soir:'nuit',nuit:'jour',pluie:'jour',nuitp:'soir',averse:'jour'},hk=v=>Math.round(v/500)*500;
for(const r of SERIES){const b=r.b=BASE.find(c=>c.id===r.id),n=b.m.length;r.cups=[
  {...b,id:r.id+'a',n:'Coupe '+r.n,d:'Trois courses pour te faire un nom',cr:hk(b.cr*.45),box:'atelier',sk:b.sk-.02,m:b.m.slice(0,3),img:b.m[0][0],step:0,ser:r},
  Object.assign(b,{step:1,ser:r}),
  {...b,id:r.id+'z',n:'Masters '+r.n,d:'Les meilleurs de la catégorie, et une voiture à gagner',cr:hk(b.cr*1.8),box:'prestige',sk:Math.min(.955,b.sk+.02),m:b.m.slice(n-4).map(([m,t])=>[m,TI[t]]),img:b.m[n-1][0],step:2,ser:r,prize:r.prize,fl:17}]}
export const OPENS={c16:1,c7:3,c17:5,c9:6,c18:7,c20:8,c19:10,c12:12};export const EVTS=BASE.filter(c=>OPENS[c.id]).sort((a,b)=>OPENS[a.id]-OPENS[b.id]);
export const CUPS=[...SERIES.flatMap(r=>r.cups),...EVTS];
export const pts=S=>CUPS.filter(c=>stars(S,'cup_'+c.id)>0).length;
// catégorie de chaque chapitre de l'histoire : celle de la plupart de ses voitures
const CS={Compacte:'c1',Japonaise:'c2',Classique:'c4',Rallye:'c3','Tout-terrain':'c14','Muscle car':'c5',Sportive:'c6',Supercar:'c8',Hypercar:'c10','Formule 1':'c11',Endurance:'c15'};
export const chSer=STORY.map(c=>{const n={};for(const id of c.cars){const k=/^(nascar|monte|mustcup)$/.test(id)?'c13':CS[CARS.find(q=>q.id===id).cat]||'c8';n[k]=(n[k]||0)+1}const k=/ovale|triovale|speedway/.test(c.ev[0].map)?'c13':Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return SERIES.find(r=>r.id===k)});
export const serOpen=(S,r)=>pts(S)>=LIC[r.lic][1]||STORY.some((c,i)=>chSer[i]===r&&c.ev.every(e=>stars(S,e.id)))||!!S.ca?.his?.some(h=>CSER[h.ch]===r.id);
// une saison de carrière terminée ouvre la catégorie du même genre
const CSER={comp:'c1',clas:'c4',tour:'c2',raln:'c3',gts:'c6',stock:'c13',ralm:'c3',gt:'c8',end:'c15',f1:'c11'};
export function cupOpen(S,c){if(!c.ser)return pts(S)>=OPENS[c.id];return serOpen(S,c.ser)&&(!c.step||stars(S,'cup_'+c.ser.cups[c.step-1].id)>0)}
export const cupWhy=(S,c)=>!c.ser?`${OPENS[c.id]} podiums en championnat`:!serOpen(S,c.ser)?`Licence ${LIC[c.ser.lic][0]}`:`Podium en ${c.ser.cups[c.step-1].n.split(' ')[0]}`;
// prochaine étape à courir dans une catégorie
export const serNext=(S,r)=>r.cups.find(c=>stars(S,'cup_'+c.id)<1)||r.cups.find(c=>stars(S,'cup_'+c.id)<3)||r.cups[2];
export function cupEv(c,i){const[map,time,ty='course']=c.m[i],el=ty==='elim';return{id:'cup_'+c.id,mode:'cup',cup:c,i,np:c.np,only:c.only,fl:Math.min(c.nb||99,qrMax(map,c.cars?.some?.(F1))),n:`${c.n} · ${i+1}/${c.m.length}`,type:ty,...(el?{full:1,every:24}:{}),end:/^c15/.test(c.id)?1:0,map,time,laps:el?99:c.laps||(/^c15/.test(c.id)?4:lapOf(map)),goal:10,sk:c.sk,cars:c.cars,opp:c.opp,cr:Math.round(c.cr/c.m.length*.4/100)*100,boss:i===c.m.length-1&&c.m.length>4,
 say:[[N,i?(i===c.m.length-1?'Dernière manche. C’est ici que tout se joue.':'Garde de quoi tenir jusqu’à la dernière manche : ce sont les points qui comptent.'):`${c.m.length} manches. 25 points au premier, puis 18, 15, 12, et ainsi de suite jusqu’au dixième. Une mauvaise course ne te condamne pas.`]],win:[[N,'Les points sont pris. On passe à la suite.']],lose:[[N,'On continue, rien n’est perdu.']]}}
// classement d'un championnat en cours : S.cup[id]={i,p:{nom:points}}
export function cupTable(S,c){const s=S.cup?.[c.id];return Object.entries(s?.p||{}).sort((a,b)=>b[1]-a[1]||(b[0]==='Toi')-(a[0]==='Toi'))}
// renvoie {done,pos} après une course
export function cupScore(S,c,i,names){const s=(S.cup??={})[c.id]=i?(S.cup[c.id]||{i:0,p:{}}):{i:0,p:{}};names.forEach((n,k)=>s.p[n]=(s.p[n]||0)+(PTS[k]||0));s.i=i+1;return{done:s.i>=c.m.length,pos:cupTable(S,c).findIndex(q=>q[0]==='Toi')+1}}
// ----- duels : la première victoire donne la voiture du rival -----
const R=(car,riv,rc,map,time,a,b)=>({car,riv,rc,map,time,a,b});
const RV=[
 R('mini','Zoé','#c21f1f','toscane','jour','Ma Mini tient dans une poche. Toi, tu vas tenir dans mon rétro.','Prends-la. Elle aime les virages, sois gentil avec elle.'),
 R('giulia','Matteo','#8c1c22','riviera','soir','C’était la voiture de mon grand-père. Je ne la joue pas à la légère.','Il aurait aimé te voir rouler. Garde-la bien.'),
 R('evo2','Anke','#16181a','automne','jour','Un gros aileron, un petit moteur, beaucoup de courage.','Le courage, tu en avais plus que moi.'),
 R('kenmeri','Kenji','#d8d6d0','jp','soir','Il en reste moins de deux cents. Et une seule ici.','Maintenant elle est dans ton garage. Je viendrai la voir.'),
 R('delorean','Doc','#8d949c','rocade','nuit','À 142 km/h, il devrait se passer quelque chose.','Il s’est passé quelque chose : tu m’as doublé.'),
 R('delta','Paola','#c21f1f','savane','jour','La terre, la poussière, et une Delta. Le reste ne compte pas.','Elle te reconnaît déjà, écoute-la.'),
 R('raptor','Buck','#d8632a','canyon','jour','Trois tonnes de bruit. Essaie de passer.','Tu es passé. Prends les clés, elle boit beaucoup.'),
 R('nsx','Haruka','#c21f1f','alpes','jour','Le col, je le monte les yeux fermés. Garde les tiens ouverts.','Tu as redescendu mieux que je n’ai monté.'),
 R('e46','Lukas','#2f6bd8','gp','pluie','Six cylindres en ligne et une piste mouillée. J’adore.','D’accord, sous la pluie aussi.'),
 R('countach','Romeo','#f0b400','riviera','jour','Elle est large, bruyante et je ne vois rien derrière. Tant mieux.','La portière s’ouvre vers le haut. Fais attention au plafond.'),
 R('i8','Nils','#e8e8e4','highlands','soir','Elle démarre sans un bruit. Tu ne me verras pas venir.','Moi non plus, je ne t’ai pas vu venir.'),
 R('stratos','Gabriella','#2c7a4b','highlands','pluie','Courte, nerveuse, capricieuse. La voiture aussi.','Elle ne pardonne rien. Toi si, apparemment.'),
 R('c8c','Alessia','#8c1c22','toscane','soir','Écoute ce moteur. Voilà. Maintenant essaie de le suivre.','Tu l’as suivi, puis dépassé. Bravo.'),
 R('urus','Karim','#f0b400','dunes','nuit','Un tout-terrain de 650 chevaux. Rien n’est raisonnable ici.','Au moins, tu auras de la place dans le coffre.'),
 R('db11','James','#4c5a52','highlands','jour','Je suis un homme calme. Sauf quand on me double.','Je reste calme. Presque.'),
 R('rwb','Aya','#e8e8e4','rocade','nuitp','Des ailes larges comme un camion, et je passe quand même partout.','Tu es passé où je ne passais pas.'),
 R('gtr','Ryo','#7a868f','jp','nuit','On m’appelle Godzilla. La voiture, pas moi.','Le monstre change de maître.'),
 R('viper','Dixie','#2c7a4b','canyon','soir','Dix cylindres. Pas d’excuses.','Pas d’excuses. Tu étais plus rapide.'),
 R('cgt','Walter','#c9ccd1','ardennes','jour','Beaucoup de pilotes ont eu peur d’elle. Ils avaient raison.','Tu n’as pas eu peur. Ou tu le caches bien.'),
 R('svj','Bianca','#2fce5a','dunes','soir','Elle détient des records. Moi aussi.','Il va falloir réécrire la liste.'),
 R('ccx','Sven','#d8632a','sel','jour','395 au compteur, il me faut juste de la place.','De la place, il y en avait. C’est toi qui l’as prise.'),
 R('zondar','Horacio','#1b4fb0','ardennes','soir','J’ai dessiné chaque pièce. Je sais jusqu’où elle va.','Tu l’as emmenée plus loin que moi.'),
 R('senna','Ana','#e8e8e4','gp','pluie','Un nom pareil, ça oblige à être bon sous la pluie.','Sous la pluie, tu portes bien ce nom.'),
 R('chiron','Élise','#1b4fb0','sel','soir','Mille cinq cents chevaux et un coucher de soleil. Essaie de suivre.','C’était la dernière clé de mon trousseau. Elle est à toi.'),
 R('celica','Hana','#e8e8e4','automne','pluie','Championne du monde des rallyes. La voiture, hein. Moi, bientôt.','Bon. Championne du monde, ce sera l’année prochaine.'),
 R('l037','Tano','#8c1c22','alpes','jour','Elle a gagné contre des voitures qui avaient deux fois plus de roues motrices.','Tu conduis comme on conduisait. C’est un compliment.'),
 R('bronco','Maggie','#2f6bd8','canyon','soir','On enlève le toit, on enlève les portes, on enlève les excuses.','Garde-la. Mais remets le toit, il va pleuvoir.'),
 R('g65','Otto','#16181a','andes','jour','Douze cylindres dans une armoire. Mon idée préférée.','L’armoire change de maison.'),
 R('rs200','Moira','#1b4fb0','neige','soir','Deux cents exemplaires. J’en ai abîmé trois.','La quatrième sera mieux chez toi.'),
 R('monte','Hank','#16181a','triovale','jour','Numéro 17 depuis 1993. Je n’ai jamais changé le siège.','Tu devrais changer le siège.'),
 R('mustcup','Travis','#c21f1f','speedway','soir','Aspiration, patience, et au dernier virage : tout.','C’est exactement ce que tu m’as fait.'),
 R('f40','Lorenzo','#c21f1f','toscane','soir','Pas d’aide, pas de radio, pas de pitié.','Elle a choisi. On ne discute pas avec elle.'),
 R('fw16','Bruno','#1b4fb0','gp','jour','Dix cylindres et une boîte à la main. Le reste, c’est toi.','Tu l’as respectée. C’est tout ce que je demandais.'),
 R('w14','Lena','#7a868f','metropole','soir','Mille chevaux, huit cents kilos. Tu cligneras des yeux après.','J’ai cligné des yeux. Tu étais déjà devant.'),
 R('evo9','Rémy','#c21f1f','bourbier','jour','De la boue jusqu’aux vitres, et quatre roues qui poussent. Je suis chez moi.','Lave-la une fois par an, pas plus.'),
 R('hako','Kenji','#c9ccd1','tokyo','nuit','Celle-là, je ne la sors que la nuit. Les néons lui vont bien.','Tu m’en as pris deux. La prochaine fois, je viens à pied.'),
 R('swift','Zoé','#c21f1f','stelvio','jour','Une tonne, quatre cylindres et treize épingles. Bonne chance.','Treize épingles et tu ne t’es pas trompé une fois. Prends-la.'),
 R('transam','Dixie','#16181a','canyon','jour','Un oiseau sur le capot, un V8 dessous. Le reste est de la décoration.','L’oiseau change de nid.'),
 R('f150','Buck','#e8e8e4','bourbier','soir','Elle a sauté des dunes plus hautes que ta maison.','Vérifie quand même les amortisseurs.'),
 R('grsupra','Haruka','#c21f1f','tokyo','nuitp','Six cylindres, la pluie, les écrans géants. Tout Tokyo regarde.','Tokyo t’a vu passer. Moi aussi.'),
 R('lc500','Naoko','#e8e8e4','tokyo','soir','Un V8 sans turbo, au milieu de la ville. Écoute l’écho.','Continue de le faire chanter.'),
 R('trackhawk','Maggie','#e8e8e4','andes','soir','Sept cents chevaux et un coffre pour les courses.','Garde les courses, elles sont encore dans le coffre.'),
 R('slr','Greta','#c9ccd1','stelvio','soir','Les ailes s’ouvrent vers le haut, les virages vers le vide.','Tu as préféré les virages. Sage décision.'),
 R('pista','Alessia','#2f6bd8','stelvio','jour','Numéro 5, comme mon premier kart. Suis-moi jusqu’au sommet.','Tu m’as attendue en haut. Quelle insolence.'),
 R('sian','Bianca','#c79a00','tokyo','nuit','Il en existe soixante-trois. Celle-ci n’aime pas être deuxième.','Alors elle va être bien avec toi.'),
 R('p34','Ken','#1b4fb0','gp','soir','Six roues. Oui, tu as bien compté.','Quatre freins à l’avant, et tu as quand même freiné plus tard que moi.'),
 R('f5','Carson','#1b4fb0','sel','jour','Mille huit cents chevaux. Le désert est à peine assez long.','Le désert est à toi. Les pneus aussi, enfin, ce qu’il en reste.'),
 R('elise','Colin','#f0b400','stelvio','soir','Sept cent cinquante kilos. J’ai enlevé la radio, elle pesait trop.','Remets une radio si tu veux. Une petite.'),
 R('clio','Zoé','#1b4fb0','paris','jour','Une citadine dans une ville. Je connais chaque raccourci, et on n’a pas le droit de les prendre.','Tu te gareras mieux que moi, de toute façon.'),
 R('ds','Marcel','#16181a','paris','soir','Elle flotte sur la route depuis 1959. Ne la bouscule pas.','Appuie doucement sur le frein. C’est un champignon, pas une pédale.'),
 R('e36','Anke','#e8e8e4','ardennes','jour','Trois cent vingt chevaux, six cylindres, et le meilleur virage du monde. Suis-moi.','Dans le raidillon, tu n’as pas levé. Moi si.'),
 R('rx8','Haruka','#c21f1f','touge','nuit','Un moteur sans piston, un col sans lumière. À toi l’honneur.','Garde-la au-dessus de six mille tours. Elle dort, en dessous.'),
 R('gt40','Ken','#1b4fb0','heures','jour','Elle a battu Ferrari quatre fois de suite. Toi, tu en as combien ?','Une de plus que moi, apparemment.'),
 R('r18','Benoît','#e8e8e4','heures','nuit','Vingt-quatre heures avec elle, tu finis par lui parler. Elle répond.','Elle m’a dit qu’elle voulait partir avec toi.'),
 R('r5t','Gaston','#1b4fb0','stelvio','jour','Le moteur est à la place des enfants. Ma femme n’a jamais compris.','Prends-la. Les enfants sont grands, maintenant.'),
 R('gto65','Hank','#c21f1f','automne','jour','Trois carburateurs, quatre freins à tambour. Devine ce qui marche le mieux.','Je t’avais prévenu pour les freins.'),
 R('ttrs','Greta','#e8e8e4','alpes','jour','Cinq cylindres. Un de plus que les autres, un de moins que nécessaire.','Finalement, il t’en fallait un de moins qu’à moi.'),
 R('s180','Akira','#e2508f','touge','nuitp','La peinture a coûté plus cher que la voiture. Alors on ne se touche pas.','Pas une trace. Tu l’as méritée.'),
 R('rs6','Klaus','#4a4f55','ardennes','averse','Deux sièges enfant, un chien, cinq cent soixante chevaux. Je suis pressé.','Le chien descend ici. Le reste est à toi.'),
 R('gt4','Walter','#f0b400','gp','jour','Une boîte manuelle, un six cylindres, et huit mille tours. Rien d’autre à dire.','Si. Bien joué.'),
 R('taycan','Lena','#2f6bd8','metropole','nuit','Pas un bruit, sept cent soixante chevaux. Les piétons ne m’aiment pas beaucoup.','Tu l’as entendue arriver ? Moi non plus, je ne t’ai pas entendu.'),
 R('diablo','Romeo','#f0b400','riviera','soir','Elle porte bien son nom. Demande à mon mécanicien.','Je te donne son numéro. Tu en auras besoin.'),
 R('huracan','Bianca','#2fce5a','paris','nuit','Dix cylindres sur les quais, à deux heures du matin. On va être populaires.','Ils ont ouvert leurs fenêtres pour toi, pas pour moi.'),
 R('valkyrie','James','#0f5e4a','heures','soir','Mille kilos, mille chevaux, onze mille tours. Et pas de porte-gobelet.','J’ai cherché une raison de t’en vouloir. Je n’en ai pas trouvé.'),
 R('jesko','Sven','#e8e8e4','sel','jour','Personne ne sait vraiment où elle s’arrête. Il n’y a pas de route assez longue.','Tu as trouvé où elle s’arrête : juste derrière toi.'),
 R('db5','Margaret','#7a868f','highlands','jour','Pas de siège éjectable. J’ai vérifié, plusieurs fois.','Secouée, mais pas battue. Enfin si, battue. Prends les clés.'),
 R('cobra','Dale','#1b4fb0','canyon','soir','Quatre cent vingt-cinq chevaux et rien pour s’accrocher. Mets ton casque.','Je vais enfin pouvoir me recoiffer. Elle est à toi.'),
 R('r35','Kenta','#c21f1f','tokyo','nuitp','Elle calcule tout avant toi. Il te reste à être d’accord.','Pour une fois, elle s’est trompée de gagnant.'),
 R('slr300','Arthur','#7a868f','toscane','soir','Mille miles en dix heures, sans carte. Aujourd’hui, un seul tour suffira.','Un tour, et tu m’as rattrapé soixante-dix ans. Garde-la.'),
 R('agera','Freja','#c21f1f','sel','soir','Quatre cent quarante-sept kilomètres-heure sur une route fermée. Ferme la tienne.','La route était à toi. La voiture aussi, maintenant.'),
 R('combi','Marius','#2b8fa8','riviera','jour','Cinquante chevaux, huit places, un barbecue. On n’est pas pressés, mais on arrive premiers.','Tu m’as doublé en montée. C’était la seule façon.'),
 R('eldorado','Gloria','#c21f1f','sel','soir','Presque six mètres de Cadillac. Trouve un endroit pour me dépasser.','Tu l’as trouvé. Les ailerons sont à toi.'),
 R('r34','Ryo','#1b4fb0','touge','nuit','Six cylindres en ligne et quatre roues motrices. La montagne la connaît par cœur.','Elle connaît la route. Maintenant, elle connaît aussi ton nom.'),
 R('lp700','Enzo','#e8751a','riviera','soir','Douze cylindres derrière la tête. Pas besoin de radio.','Écoute-la bien en partant. Moi, elle va me manquer.'),
 R('demon','Earl','#6b1fa8','triovale','soir','Huit cent quarante chevaux et deux roues pour les passer au sol. Bonne chance pour me suivre.','Tu as freiné plus tard que moi. Je n’aurais pas cru ça possible.'),
 R('lykan','Nadim','#3a3d42','riviera','nuit','Elle est rare, elle est discrète, et tu ne la verras que de dos.','Je l’ai vue de face dans ton rétro. Ça fait bizarre.'),
 R('bolide','Hugo','#1b6fd0','gp','jour','Mille six cents chevaux. Sur circuit seulement, et pour cause.','Seize cylindres battus. Il va falloir que je m’en remette.')];
export const DUELS=RV.filter(r=>CARS.some(c=>c.id===r.car)).map((r,i)=>({id:'du_'+r.car,mode:'duel',i,n:r.riv,type:'duel',map:r.map,time:r.time,laps:lapOf(r.map),goal:1,sk:Math.min(.945,.865+i*.0032),riv:r.riv,rc:r.rc,opp:[r.car],prize:r.car,cars:null,cr:5000+i*1500,say:[[r.riv,r.a]],win:[[r.riv,r.b]],lose:[[r.riv,i%2?'Reviens quand tu veux, les clés restent sur la table.':'Presque. On remet ça ?']]}));
// trois rivaux proposés à la fois : jamais bloqué sur un seul
// ----- boss : douze rivaux préparés, du plus sage au plus fou. Départ arrêté côte à côte, le premier au bout a gagné -----
// nom, couleur, voiture, niveau des pièces, niveau du Power Build, carte, heure, distance (0 = toute la route), prime, conteneur, voiture offerte
const BS=[
 ['Kévin','#c21f1f','golf5',1,0,'droite','jour',1000,15000,'atelier',,'Ma Golf a pris un petit étage de plus. Tu vas voir.','Bon. Je retourne au garage.'],
 ['Samir','#e3a21a','z350',2,1,'droite','soir',1000,30000,'atelier',,'Mille mètres, départ arrêté. Pas de virage, pas d’excuse.','Pas d’excuse, donc. Bien joué.'],
 ['Naoko','#7a868f','evo10',2,2,'montee','jour',3000,50000,'import',,'En montée, les quatre roues motrices ne pardonnent pas.','Tu as passé la puissance au sol mieux que moi.'],
 ['Dwayne','#2c7a4b','hellcat',3,2,'droite','nuit',3000,80000,'import','gt13','Écoute le compresseur siffler. C’est la dernière chose que tu entendras de près.','Je te laisse la Shelby. Elle siffle aussi.'],
 ['Kenta','#1b4fb0','r34',4,3,'descente','soir',3000,130000,'import',,'Toute la nuit sur le banc pour gagner dix chevaux. J’en ai gagné mille.','Mille, ce n’était pas assez.'],
 ['Lena','#16181a','m4',4,4,'droite','pluie',0,200000,'prestige',,'Dix kilomètres sous la pluie. On verra qui garde le pied dedans.','Tu n’as jamais levé. Respect.'],
 ['Cole','#d8632a','c7',5,4,'montee','soir',0,280000,'prestige',,'Mille deux cents mètres à grimper, à fond du début à la fin.','La neige est jolie, vue de derrière toi.'],
 ['Ibrahim','#6b2fb8','r35',5,5,'droite','nuit',3000,380000,'prestige','t992','Quatre mille chevaux. Je te préviens, ça bouge un peu.','Prends la Turbo S, tu sauras quoi en faire.'],
 ['Greta','#8d949c','rs6',6,5,'descente','jour',0,500000,'prestige',,'Un break. Avec le siège enfant derrière. Allez, essaie de suivre.','Le petit a pleuré quand tu as doublé.'],
 ['Tetsuo','#c21f1f','supra',6,6,'droite','soir',0,700000,'prestige',,'Il reste une seule pièce d’origine sur cette Supra : le frein à main.','Je crois que je vais changer le frein à main.'],
 ['Rex','#e3a21a','demon',7,6,'montee','nuit',0,1000000,'prestige',,'Elle lève les roues avant à chaque vitesse. Toi, tu lèveras le pied.','Personne ne m’avait fait ça sur cette route.'],
 ['Le Fantôme','#16181a','jesko',8,7,'droite','nuit',0,2000000,'prestige','zonda','…','Garde la Zonda. Et garde le secret.']];
const vt=id=>CARS.find(c=>c.id===id);export const BOSS=BS.filter(b=>vt(b[2])).map(([riv,rc,id,n,w,m,time,ds,cr,box,pz,a,b],i)=>{const map=MAPS[m]?m:'sel',up=Object.fromEntries(PIG.map(([k])=>[k,PWR.includes(k)?w:n]).filter(q=>q[1])),s=spec(vt(id),up);return{id:'bo_'+i,mode:'boss',i,n:riv,type:'duel',map,time,laps:1,ds:ds||(MAPS[map].dist?0:3000),goal:1,sk:.94,riv,rc,opp:[id],up,cv:s.ch,kg:s.kg,box,boss:i===BS.length-1?1:0,...(pz&&vt(pz)?{prize:pz}:{}),cars:null,cr,say:[[riv,a]],win:[[riv,b]],lose:[[riv,i>7?'Reviens avec plus de chevaux.':'Passe à l’atelier, puis reviens me voir.']]}});
export const bossOpen=(S,e)=>!e.i||stars(S,e.id)>0||stars(S,BOSS[e.i-1]?.id)>0;
export const dsNom=(d,m)=>d?`${d>=1000?(d/1000)+' km':d+' m'}`.replace('1 km','1 000 m'):`${MAPS[m].dist/1000} km`;
export const duelOpen=(S,e)=>stars(S,e.id)>0||DUELS.filter(d=>d.i<e.i&&!stars(S,d.id)).length<3;
// ----- défis de piste : chrono, drift, course infinie sur chaque map -----
const mk=(id,type,o)=>({id:`de_${type}_${id}`,mode:'defi',map:id,type,cars:null,goal:1,laps:1,cr:4000,time:'jour',win:[[N,'Joli. Tu peux encore viser l’étoile d’après.']],lose:[[N,'Encore une fois ? Tu connais la route, maintenant.']],...o});
const DT={jp:'soir',paris:'nuit',touge:'nuit',heures:'soir',rocade:'nuit',baie:'soir',metropole:'nuit',tokyo:'nuit',dunes:'nuit',arene:'soir',canyon:'soir',riviera:'soir'};
export const DEFIS=Object.keys(MAPS).filter(id=>!MAPS[id].dist).map(id=>{const m=MAPS[id],t=DT[id]||'jour';return{map:id,ev:[
 mk(id,'chrono',{n:`Chrono · ${m.name}`,k:1.24,time:t,say:[[N,'Un tour, trois fantômes sur la piste : bronze, argent, or. Chaque fantôme battu vaut une étoile.']]}),
 ...(bank(id)?[]:[mk(id,'drift',{n:`Drift · ${m.name}`,full:1,lim:100,pts:4000,p2:10000,p3:18000,time:t,cr:4500,say:[[N,'Cent secondes. Passe en glisse sur les bandes corail à la corde, puis sur les bleues en sortie : le multiplicateur grimpe à chaque fois.']]})]),
 mk(id,'elim',{n:`Élimination · ${m.name}`,arc:1,full:1,laps:99,every:20,sk:.9,time:t,cr:5000,near:1,say:[[N,'Dix voitures. Toutes les vingt secondes, les deux dernières sortent. Un triangle rouge les suit. Ne sois pas dessous.']]}),
 mk(id,'radar',{n:`Radars · ${m.name}`,arc:1,full:1,time:t,cr:4500,say:[[N,'Six radars sur un tour, et cinq pilotes devant toi. Colle-toi dans leur aspiration, puis déboîte juste avant le radar.']]}),
 ...(bank(id)||small(id)?[]:[mk(id,'cavale',{n:`Cavale · ${m.name}`,vol:1,time:t,laps:99,cr:6000,say:[[N,'Deux patrouilles au départ, et il en vient d’autres. Ne te laisse pas coincer à l’arrêt : au pas, avec une patrouille contre toi, tu as trois secondes.']]})]),
 mk(id,'survie',{n:`Course infinie · ${m.name}`,g1:8,g2:18,g3:30,vol:1,time:t,laps:99,cr:4500,say:[[N,'Les portiques ne suffiront pas. Chaque voiture doublée te rend deux secondes, et jusqu’à quatre si tu les enchaînes sans choc.']]})]}});
export const DEF=Object.fromEntries([...DEFIS.flatMap(d=>d.ev),...DUELS,...BOSS,...MOM].map(e=>[e.id,e]));
// ----- défi du jour : le même pour toute la journée, voiture prêtée -----
export function daily(S){const d=Q.day(S).d;let s=d*7919%2147483647;const r=n=>{s=s*48271%2147483647;return s%n},K=Object.keys(MAPS).filter(id=>!MAPS[id].dist),map=K[r(K.length)],c=CARS[r(CARS.length)],ty=['course','chrono','elim','survie',bank(map)?'course':'drift'][r(5)];
 return{id:'jour',mode:'jour',d,n:'Défi du jour',type:ty,map,time:['jour','soir','nuit','pluie'][r(4)],laps:ty==='survie'?99:ty==='elim'?9:lapOf(map),goal:3,sk:.89,every:26,k:1.26,lim:100,pts:3500,p2:8000,p3:14000,full:1,vol:ty==='survie'?1:0,g1:8,g2:16,g3:26,cars:[c.id],only:1,opp:ty==='course'||ty==='elim'?Q.near(c.id):null,cr:12000,
  say:[[N,`Aujourd’hui, on te prête une ${c.brand} ${c.name}. Demain, ce sera autre chose.`]],win:[[N,'Défi du jour réussi. Le suivant arrive demain.']],lose:[[N,'Tu as jusqu’à ce soir pour réessayer autant que tu veux.']]}}
export const dayDone=S=>Q.day(S).def||0;
// ----- panneaux à trouver en balade : dix par map -----
export const PAN=10;export const panels=id=>{let s=0;for(const c of id)s=(s*31+c.charCodeAt(0))%2147483647;return Array.from({length:PAN},(_,i)=>{s=(s*48271+11)%2147483647;return{f:(i+.25+(s%500)/1000)/PAN,l:(s>>9&1?1:-1)*(.35+(s%97)/97*.45)}})};
// ----- trophées : paliers permanents -----
const nS=S=>ALL.reduce((a,e)=>a+stars(S,e.id),0),dS=S=>Object.values(DEF).filter(e=>e.mode==='defi').reduce((a,e)=>a+stars(S,e.id),0),T=(id,n,d,v,t)=>({id,n,d,v,t});
export const TRO=[
 T('st','Pilote de métier','Points marqués en carrière',S=>nS(S)+(S.ca?.st?.pts||0),[10,40,90,150,200]),T('ch','Vainqueur né','Victoires en carrière',S=>ALL.filter(e=>e.boss&&stars(S,e.id)).length+(S.ca?.st?.vic||0),[1,4,8,12,18]),
 T('du','Trousseau de clés','Voitures gagnées en duel',S=>DUELS.filter(e=>stars(S,e.id)).length,[1,5,12,28,50]),T('bs','Tombeur de boss','Boss battus',S=>BOSS.filter(e=>stars(S,e.id)).length,[1,3,6,9,12]),T('cu','Armoire à coupes','Championnats gagnés',S=>CUPS.filter(c=>stars(S,'cup_'+c.id)>2).length,[1,4,10,20,36]),
 T('de','Chasseur d’étoiles','Étoiles gagnées en défis',dS,[5,20,50,100,150]),T('jo','Rendez-vous quotidien','Défis du jour réussis',S=>S.st?.jour||0,[1,5,15,30,60]),
 T('pa','Œil de lynx','Panneaux trouvés',S=>Object.values(S.pan||{}).reduce((a,l)=>a+l.length,0),[5,25,60,120,200]),T('ow','Collectionneur','Voitures dans ton garage',S=>S.own.length,[12,20,35,50,CARS.length]),
 T('wi','Première place','Courses gagnées',S=>S.st?.win||0,[1,10,30,75,150]),T('km','Grand voyageur','Kilomètres roulés',S=>Math.floor(S.st?.km||0),[20,100,300,800,2000]),
 T('dr','Roi de la glisse','Points marqués en glisse',S=>S.st?.drift||0,[16000,80000,320000,800000,2000000]),T('cl','Sans une rayure','Secteurs propres',S=>S.st?.clean||0,[20,100,300,800,2000]),
 T('bo','Déballage','Conteneurs ouverts',S=>S.st?.box||0,[3,10,30,60,120]),T('ma','Tour du monde','Maps visitées',S=>Object.keys(S.vu||{}).length,[3,8,14,18,Object.keys(MAPS).length]),
 T('vm','Pied au plancher','Vitesse maximale atteinte, en km/h',S=>S.st?.vmax||0,[180,240,300,350,400]),T('su','Infatigable','Portiques passés en une course infinie',S=>S.st?.gates||0,[8,15,25,40,60]),
 T('mo','Sang-froid','Étoiles gagnées en scénarios',S=>MOM.reduce((a,e)=>a+stars(S,e.id),0),[3,10,25,40,60]),
 T('zo','Enfant de la route','Étoiles gagnées dans les zones de balade',S=>Object.values(S.zo||{}).reduce((a,l)=>a+l.reduce((x,y)=>x+(y||0),0),0),[5,25,75,180,350])];
export const TCR=[2000,5000,10000,20000,40000],TBX=['atelier','atelier','import','import','prestige'];
export const troLv=(S,t)=>{const v=t.v(S);return t.t.filter(x=>v>=x).length},troReady=S=>TRO.reduce((a,t)=>a+Math.max(0,troLv(S,t)-(S.tro?.[t.id]||0)),0);
export function troClaim(S,id){const t=TRO.find(q=>q.id===id),k=S.tro?.[id]||0;if(!t||troLv(S,t)<=k)return null;(S.tro??={})[id]=k+1;S.cr+=TCR[k];Q.give(S,{box:TBX[k]});return{cr:TCR[k],box:TBX[k]}}

// ----- histoire à clés : chaque chapitre garde une clé, chaque clé ouvre des voitures à l'achat -----
for(const e of ALL){if(e.type==='course'&&e.ch)e.laps=Math.max(e.laps||1,MAPS[e.map].laps||1);const i=ALL.indexOf(e);/* contrat : une consigne en plus, un point de plus */
 e.ct=e.type==='course'&&i%3===1?{k:'p',n:'Finir premier'}:(e.type==='course'||e.type==='duel'||e.type==='elim')&&i%2?{k:'h',n:'Trois chocs au maximum'}:{k:'r',n:'Sans rembobiner'}}
export const ctOk=(e,r)=>e.ct.k==='p'?r.pos===1:e.ct.k==='h'?(r.hits||0)<=3:!r.rw;
const LIBRE=505;export const CLE={};{const n=STORY.length,q=STORY.map(()=>0);STORY.forEach((c,i)=>{for(const id of c.cars)if(Q.PI[id]>LIBRE&&CLE[id]===undefined&&q[i]<6){CLE[id]=i;q[i]++}});
 for(const c of CARS.filter(c=>Q.PI[c.id]>LIBRE&&CLE[c.id]===undefined).sort((a,b)=>Q.PI[a.id]-Q.PI[b.id])){let b=0,s=1e9;for(let i=0;i<n;i++){const v=Math.abs(Q.PI[c.id]-(515+i*(985-515)/(n-1)))/22+q[i]*1.6+(q[i]>7?50:0);if(v<s){s=v;b=i}}CLE[c.id]=b;q[b]++}}
export const cleCars=i=>CARS.filter(c=>CLE[c.id]===i).sort((a,b)=>Q.PI[a.id]-Q.PI[b.id]).map(c=>c.id);
export const clePts=(S,i)=>STORY[i].ev.reduce((a,e)=>a+stars(S,e.id)+(S.ctr?.[e.id]?1:0),0);
export const cleBut=i=>Math.ceil(STORY[i].ev.length*(i?1.7+i*.025:1.4));
export const cle=(S,i)=>clePts(S,i)>=cleBut(i)&&stars(S,STORY[i].ev.at(-1).id)>0;
// un chapitre s'ouvre après la finale du précédent ; à partir du quatrième il faut aussi la clé d'il y a deux chapitres
export const chOuv=(S,i)=>!i||STORY[i].ev.some(e=>stars(S,e.id))||stars(S,STORY[i-1].ev.at(-1).id)>0&&(i<3||cle(S,i-2));
export const evOuv=(S,e)=>chOuv(S,e.ch)&&(!e.no||stars(S,e.id)>0||stars(S,STORY[e.ch].ev[e.no-1].id)>0);
export const suite=S=>ALL.find(e=>!stars(S,e.id)&&evOuv(S,e))||ALL.find(e=>!cle(S,e.ch)&&evOuv(S,e)&&(stars(S,e.id)<3||!S.ctr?.[e.id]));
export const achat=(S,id)=>CLE[id]===undefined||cle(S,CLE[id]);

// ----- course rapide : on choisit l'épreuve, le circuit, n'importe quelle voiture, puis les réglages -----
export const QT=[['course','Course','Départ groupé, premier à l’arrivée','gp','gt3'],['champ','Championnat','Tes circuits, tes manches, des points','ardennes','m4'],['duel','Duel','Un contre un, rien d’autre','riviera','c8c'],['elim','Élimination','Les derniers sortent à chaque alarme','metropole','r8'],['chrono','Chrono','Un tour contre trois fantômes','alpes','nsx'],['cavale','Cavale','La police te poursuit : ne te fais pas coincer','metropole','m4'],['endur','Endurance','Pneus qui s’usent, arrêt au stand','heures','r18'],['survie','Course infinie','Double pour gagner du temps','baie','skyline'],['radar','Radars','Six radars, pied au plancher','sel','chiron'],['drift','Drift','Des points en glissant à la corde','touge','s15'],['chasse','Poursuite','Rattrape celui qui est parti devant','stelvio','stratos'],['libre','Balade','La route pour toi, sans chrono','toscane','spider'],['hasard','Au hasard','Le jeu choisit tout, tu conduis','canyon','raptor']];
export const QN=Object.fromEntries(QT.map(q=>[q[0],q[1]])),NASC=['nascar','monte','mustcup'],QCAT=['Compacte','Sportive','Japonaise','Rallye','Tout-terrain','Muscle car','Classique','Supercar','Hypercar','Endurance','Formule 1'];
export const /* rivaux en piste : 24 pilotes sur les ovales NASCAR, 20 en Formule 1, 16 partout ailleurs */qrMax=(id,f1)=>f1?19:MAPS[id].field>20?23:15,F1=id=>car(id)?.cat==='Formule 1';
const QL=[1,2,3,4,5,6,8,10,15,20],QNB=[1,2,3,5,7,9,11,13,15,17,19,23],rnd=a=>a[Math.random()*a.length|0],car=id=>CARS.find(c=>c.id===id);
export const qrMap=(ty,id)=>MAPS[id].dist?['course','duel','champ','libre'].includes(ty):ty==='cavale'?!bank(id)&&id!=='arene':ty==='drift'?!bank(id):ty==='endur'?MAPS[id].W>=7&&MAPS[id].W<11&&!MAPS[id].rt&&!bank(id):id!=='arene'||!['radar','survie','chasse'].includes(ty);
export function qr(S){const q=S.qr&&typeof S.qr==='object'?S.qr:S.qr={ty:'course',op:'cat',n:11,laps:2,m:[]};if(!QN[q.ty]||q.ty==='hasard')q.ty='course';if(!car(q.car))q.car=(CARS[S.car]||CARS[0]).id;if(!Array.isArray(q.m))q.m=[];q.m=q.m.filter(id=>MAPS[id]);if(q.ty==='champ'&&!q.m.length)qrTour(S);if(q.ty!=='champ'&&!qrMap(q.ty,S.map))S.map=Object.keys(MAPS).find(id=>qrMap(q.ty,id));return q}
// tire quatre ou cinq circuits différents
export function qrTour(S){const q=S.qr,K=Object.keys(MAPS).filter(id=>id!=='arene').sort(()=>Math.random()-.5);q.m=K.slice(0,4+(Math.random()*2|0));S.map=q.m[0];return q}
export function qrHasard(S){const q=qr(S);q.ty=rnd(['course','course','duel','elim','chrono','survie','radar','drift','chasse','endur','cavale']);S.map=rnd(Object.keys(MAPS).filter(id=>qrMap(q.ty,id)));q.car=rnd(CARS).id;q.op=rnd(['cat','cat','tout']);S.time=rnd(['jour','jour','soir','nuit','pluie','nuitp','averse']);q.laps=q.ty==='endur'?5:rnd([1,2,2,3]);q.nk=0;q.s=Math.random()*1e6|0;return q}
/* grille pleine par défaut ; un choix du joueur tient tant qu'il garde la même carte et la même voiture */
const nMax=S=>{const q=S.qr,f=F1(q.car);return q.ty==='champ'?Math.max(...q.m.map(m=>qrMax(m,f))):qrMax(S.map,f)},nCle=S=>[S.qr.ty,S.map,F1(S.qr.car)].join();
const seul=t=>t==='chrono'||t==='drift'||t==='libre'||t==='cavale';
// valeurs possibles de chaque réglage, selon l'épreuve
export function qrOpts(S){const q=qr(S),t=q.ty,ch=t==='champ',mx=nMax(S),o=[['time',ch?['var','jour','soir','nuit','pluie','nuitp','averse']:['jour','soir','nuit','pluie','nuitp','averse']]];if(['course','champ','endur','duel'].includes(t)&&(ch||!MAPS[S.map].dist))o.push(['laps',t==='endur'?QL.filter(n=>n>3):QL]);/* duel en ligne droite : la distance se choisit, départ arrêté côte à côte */if(t==='duel'&&MAPS[S.map].dist)o.push(['ds',[0,400,1000,3000]]);/* power build : permis ou non, pour le joueur et pour les robots */o.push(['pwr',['oui','non']]);if(!seul(t))o.push(['op',['cat','tout','fort',...QCAT,'nascar']]);if(['course','champ','endur','elim'].includes(t))o.push(['n',(t==='elim'?QNB.filter(n=>n>3&&n<=15):QNB).filter(n=>n<=mx)]);if(!seul(t)||t==='cavale')o.push(['diff',['facile','normal','difficile']]);o.push(['style',['conduite','simu','drift']]);return o}
const lu=(S,k)=>k==='time'?(S.qr.ty==='champ'&&S.qr.tv!==0?'var':S.time):k==='diff'||k==='style'?S[k]:k==='n'?S.qr.nk===nCle(S)?S.qr.n:nMax(S):S.qr[k];
// la valeur affichée : celle choisie, ramenée à ce que l'épreuve permet
export function qrVal(S,k){const L=qrOpts(S).find(o=>o[0]===k)?.[1]||[],v=lu(S,k);return!L.length?undefined:L.includes(v)?v:typeof v==='number'?L.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a):L[0]}
export function qrSet(S,k,d){const L=qrOpts(S).find(o=>o[0]===k)[1],v=L[(L.indexOf(qrVal(S,k))+d+L.length)%L.length];if(k==='time'){if(S.qr.ty==='champ')S.qr.tv=v==='var'?1:0;if(v!=='var')S.time=v}else if(k==='diff'||k==='style')S[k]=v;else{S.qr[k]=v;if(k==='n')S.qr.nk=nCle(S)}}
// les voitures des rivaux : tirées une fois, elles ne changent que si on le demande
export const sansP=u=>{const o={...u};for(const k of PWR)delete o[k];return o},qrNp=S=>qrVal(S,'pwr')==='non'?1:0;
export function qrOpp(S,n=6){const q=qr(S),me=car(q.car),p=Q.PI[me.id],op=qrVal(S,'op')||'cat',nas=NASC.includes(me.id);if(seul(q.ty))return[];let L=CARS.filter(c=>c.id!==me.id),h=(q.s||1)+op.length*77+CARS.indexOf(me)*13;const r=()=>(h=(h*48271+11)%2147483647)/2147483647;const u0=S.cars?.[me.id]?.up||{},up=qrNp(S)?sansP(u0):u0,m=spec(me,up),ids=A=>A.map(c=>c.id),mel=A=>{for(let i=A.length;i-->1;){const j=r()*(i+1)|0;[A[i],A[j]]=[A[j],A[i]]}return A};L=L.filter(c=>!NASC.includes(c.id));let A;
 // au hasard dans la catégorie, sans tenir compte de la puissance ; une petite catégorie est complétée par les voitures les plus proches
 if(op==='nascar'||op==='cat'&&nas)A=mel(NASC.slice());else if(op==='fort')A=Q.rivaux(me.id,{up,r,n,fort:true}).filter(id=>nas||!NASC.includes(id));else A=mel(ids(op==='tout'?L.filter(c=>F1(c.id)===F1(me.id)):L.filter(c=>c.cat===(op==='cat'?me.cat:op))));
 if(A.length<4||op==='cat'&&A.length<8&&!nas&&!F1(me.id))for(const id of Q.rivaux(me.id,{up,r,n:8}))if(A.length<8&&!A.includes(id)&&!NASC.includes(id))A.push(id);
 // des préparations de fou dans la course de ta catégorie : trois voitures tirées au hasard, jamais en face à face
 if(op==='cat'&&!nas&&!F1(me.id)&&q.ty!=='duel'&&q.ty!=='chasse'){const V=mel(FOU.filter(id=>id!==me.id&&!A.includes(id)));A=A.slice(0,20);for(const p of[1,4,7])if(p<=A.length&&V.length)A.splice(p,0,V.pop())}return A.slice(0,n)}
// la prime suit le défi : niveau choisi et écart entre ta voiture et celles des rivaux
export function qrF(S){const q=qr(S),L=qrOpp(S),k={facile:.7,normal:1,difficile:1.3}[S.diff]||1;if(!L.length)return 1;const d=L.reduce((a,id)=>a+Q.PI[id],0)/L.length-Q.PI[q.car];return Math.max(.2,Math.min(1.8,k*(1+Math.max(-.7,Math.min(.4,d/220)))))}
export const qrCr=S=>{const q=qr(S),f=qrF(S)*({400:.35,1000:.5,3000:.75}[q.ty==='duel'&&MAPS[S.map].dist?qrVal(S,'ds'):0]||1),n=qrVal(S,'laps')||1,k=q.ty==='champ'?q.m.length*3000*Math.sqrt(n)+3000:q.ty==='duel'?3500*Math.sqrt(n):q.ty==='libre'?0:5000;return Math.round(k*f*(['champ','endur','elim'].includes(q.ty)?Math.min(1,.4+(qrVal(S,'n')||0)/15):1)/100)*100};
export function qrEv(S){const q=qr(S),t=q.ty,opp=qrOpp(S,23),n=qrVal(S,'n')||0,laps=qrVal(S,'laps')||1,cr=qrCr(S),sk=.913,tm=qrVal(S,'time');
 if(t==='champ'){const V=['jour','soir','averse','nuit','jour','pluie'];S.cupx={id:'x',lib:1,np:qrNp(S),n:'Mon championnat',d:'',img:q.m[0],cars:[q.car],only:1,opp,nb:n,laps,cr,box:'atelier',f:qrF(S),sk,m:q.m.map((id,i)=>[id,tm==='var'?V[i%6]:tm])};if(S.cup)delete S.cup.x;return cupEv(S.cupx,0)}
 return{id:['lib',t,S.map,tm,q.s||0,qrVal(S,'op'),n].join('_'),mode:'lib',qt:t,...(t==='duel'&&MAPS[S.map].dist?{ds:qrVal(S,'ds')||0}:{}),np:qrNp(S),n:'Course rapide',type:t==='endur'?'course':t,map:S.map,time:tm,laps:t==='elim'||t==='survie'||t==='cavale'?99:laps,goal:t==='duel'?1:3,end:t==='endur'?1:0,sk:t==='chasse'?.88:sk,cars:[q.car],only:1,opp,fl:n,nb:n,f:qrF(S),cr,...(t==='drift'?{full:1,lim:100,pts:4000,p2:10000,p3:18000}:t==='elim'?{full:1,every:20}:t==='survie'?{vol:1,g1:8,g2:18,g3:30}:t==='radar'?{full:1}:t==='cavale'?{vol:1}:t==='chrono'?{k:1.24}:t==='duel'||t==='chasse'?{head:110,riv:rnd(['Akira','Sofia','Viktor','Isla','Matteo','Freya']),rc:rnd(['#c21f1f','#1b4fb0','#e3a21a','#2c7a4b','#16181a'])}:{}),say:[],win:[[N,t==='cavale'?'Belle course-poursuite. On remet ça ?':'Bien joué. On change de voiture et on recommence ?']],lose:[[N,'Pas cette fois. Tu peux aussi changer les réglages.']]}}
export const cupOf=(S,id)=>id==='x'?S.cupx:CUPS.find(c=>c.id===id);
