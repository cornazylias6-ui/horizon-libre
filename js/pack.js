// Deuxième dépôt du jeu, sur le même site : voitures et façades haute définition. S'il ne répond pas, le jeu garde ses fichiers plus légers.
const b=new URL('.',document.baseURI);export const PACK=b.pathname.endsWith('/horizon-libre/')?new URL('../horizon-libre-2/',b).href:self.PACK_TEST||'';
export const P2=new Set(['rs200','delta','z240','rx8','clio','e36','elise','ds','gt40','r18','taycan','rs6','gto65','jesko','diablo','s180','valkyrie','huracan','r5t','ttrs','gt4']);
