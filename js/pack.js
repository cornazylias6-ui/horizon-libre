// Deuxième dépôt du jeu, sur le même site : voitures et façades haute définition. S'il ne répond pas, le jeu garde ses fichiers plus légers.
const b=new URL('.',document.baseURI);export const PACK=b.pathname.endsWith('/horizon-libre/')?new URL('../horizon-libre-2/',b).href:self.PACK_TEST||'';
export const P2=new Set(['rs200','delta','z240','rx8','clio','e36','elise','ds','gt40','r18','taycan','rs6','gto65','jesko','diablo','s180','valkyrie','huracan','r5t','ttrs','gt4']);
// téléphone ou tablette : un iPad avec clavier, trackpad ou souris se présente comme un Mac, il reste une tablette
export const TEL=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Mac|iP(ad|hone|od)/.test(navigator.platform+navigator.userAgent);
// Troisième dépôt : ciels à vrais horizons, carrosseries haute définition et films de chargement
export const PACK3=b.pathname.endsWith('/horizon-libre/')?new URL('../horizon-libre-3/',b).href:self.PACK_TEST3||'';
export const P3=new Set(["ae86","aston","c7","c8","c8c","ccx","centenario","challenger","chiron","civic","db11","delorean","escort","fiat500","fw16","g65","gallardo","gemera","ghost","giulia","grantur","gulf22","h2","jeep","kenmeri","l037","m3","m4","m720","mcl35","mini","monte","mp4","mustang","mustcup","nascar","nsx","p1","p205","porsche","r32","r8","roadster","rs5","rwb","rx7","s1","s15","skyline","spider","stratos","supra","urquattro","veyron","w14","xj220","zondar"]);
