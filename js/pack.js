// Deuxième dépôt du jeu, sur le même site : voitures et façades haute définition. S'il ne répond pas, le jeu garde ses fichiers plus légers.
const b=new URL('.',document.baseURI);export const PACK=b.pathname.endsWith('/horizon-libre/')?new URL('../horizon-libre-2/',b).href:self.PACK_TEST||'';
export const P2=new Set(['rs200','delta','z240','rx8','clio','e36','elise','ds','gt40','r18','taycan','rs6','gto65','jesko','diablo','s180','valkyrie','huracan','r5t','ttrs','gt4']);
// téléphone ou tablette : un iPad avec clavier, trackpad ou souris se présente comme un Mac, il reste une tablette
export const TEL=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Mac|iP(ad|hone|od)/.test(navigator.platform+navigator.userAgent);
// Troisième dépôt : ciels à vrais horizons, carrosseries haute définition et films de chargement
export const PACK3=b.pathname.endsWith('/horizon-libre/')?new URL('../horizon-libre-3/',b).href:self.PACK_TEST3||'';
export const P3=new Set(["ae86","aston","c7","c8","c8c","ccx","centenario","challenger","chiron","civic","db11","delorean","escort","fiat500","fw16","g65","gallardo","gemera","ghost","giulia","grantur","gulf22","h2","jeep","kenmeri","l037","m3","m4","m720","mcl35","mini","monte","mp4","mustang","mustcup","nascar","nsx","p1","p205","porsche","r32","r8","roadster","rs5","rwb","rx7","s1","s15","skyline","spider","stratos","supra","urquattro","veyron","w14","xj220","zondar"]);
// Quatrième dépôt : les voitures de décembre, en haute définition
export const PACK4=b.pathname.endsWith('/horizon-libre/')?new URL('../horizon-libre-4/',b).href:self.PACK_TEST4||'';
export const P4=new Set(['amgone','visgt','venomgt','speedt','veneno','s918','r8lms','bt62','one1','m570','tuatara','gt86','escal','models','rs7','murci','r35','nz','z350','eclipse','db5','cobra','slr300','skylark','cutlass','camss','golf5','model3','agera','r34','sc300','is300','mr2','lp700','e63','abarth','x5m','h3','cyber','c1vette','eldorado','cloud','combi','bolide','regera','e30','vulcan','fk8','belair','evo10','rt68','esprit','boomer','demon','lykan']);
