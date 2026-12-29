# No Lift
Prototype de jeu de voiture (Three.js). Le jeu doit être servi en http(s), pas ouvert en double-cliquant.
- `js/lot.js` objets gagnés dans les conteneurs (pneu, jante, vinyle, vitre, néon, peinture), `showroom.js` studio du garage
- `js/cars.js` fiches des voitures, `physics.js` conduite, `world.js` monde, `input.js` manette/tactile/clavier, `audio.js` son, `main.js` garage et règles
- `outils/convertir-voiture.mjs` conversion des GLB Sketchfab
## Crédits des modèles (CC BY 4.0, modifiés : allégés, remis à l'échelle)
Nissan Skyline R34 : Lexyc16 · Toyota Supra : Martin Trafas · Porsche 930 : Lionsharp Studios · Subaru Impreza : Mac CGI · Dodge Challenger : SDC PERFORMANCE (Sketchfab)

## Ajouts : voitures et décors
- Mazda RX-7 FD par Lexyc16, Koenigsegg CCX par _Sheep19, Ford Mustang 1965 par Kristian LaGrange, Aston Martin Bulldog par Martin Trafas (Sketchfab, CC BY 4.0, modèles allégés et réorganisés).
- Ciels, sols, roche, asphalte, arbres et herbe : Poly Haven (CC0). Façades : ambientCG (CC0).
- Rochers, sable, pavés, tuiles, crépi et bois : Poly Haven (CC0).
- `js/maps.js` tracés des cinq maps, `js/race.js` trajectoire, adversaires et chocs, `js/post.js` effets d'image.
- `js/story.js` mode histoire, `js/wet.js` pluie et reflets. Ciel de pluie : Poly Haven (CC0).
- Audi Quattro par Robert Doman, Ford Escort XR3 par Ezo, Audi Quattro S1 par TonyWony, Audi R8 par wallon, Bugatti Veyron SS par andikapratamaw, BMW M3 par Martin Trafas, Koenigsegg Gemera par Desiccated_Lemon, McLaren P1 GTR par Desiccated_Lemon, Honda Civic Type R par tiedtke, Honda NSX par Lexyc16, Lamborghini Centenario par SDC PERFORMANCE, Land Rover Defender 90 par kekis69, Mazda MX-5 par Lexyc16, McLaren MP4/5 par dark_igorek (Sketchfab, CC BY 4.0, modèles allégés et réorganisés).

## Grande mise à jour : 74 voitures, 17 maps, 50 épreuves
- Sons de choc et de pneus (dossier `snd/`), raccourcis et remixés : « sideswipe » par toadpuppy (freesound 398111, CC BY 3.0, contient « Chrysler LHS tire squeal 03 » par audible-edge) ; « Chrysler LHS tire squeal 04 » par audible-edge (freesound 71739, CC BY 3.0) ; CC0 : PauliusI (346299, 346300), HoBoTrails (426021), KRAFTWERK2K1 (32415), qubodup (332058). Via FSD50K.
- `cars/m_*.glb` : modèles détaillés des rivaux. `maps/*.webp` : photos des maps, prises dans le jeu.

## Application sur téléphone
- `manifest.webmanifest`, `sw.js`, `js/app.js`, `icone-*.png` : installation sur l'écran d'accueil, jeu hors connexion, transfert de partie. Actifs seulement sur un vrai site, pas dans claude.ai.
- Avant chaque mise en ligne : `python3 outils/liste.py`. Les téléphones voient la nouvelle version et ne reprennent que les fichiers changés.
- Relief des voitures : ombrage des creux calculé d'avance, rangé dans l'attribut `_AO` des modèles.

## Conduite, thème et vue intérieure
- `js/pilote.js` : nouvelle conduite (trajectoire + angle de glisse). `physics.js` ne sert plus qu'au style Simulation.
- `js/cockpit.js` : vue intérieure. Table `VOL` = position du volant réel de chaque modèle ; sans elle, un poste de conduite est construit.
- 84 voitures, 20 chapitres (90 épreuves), 34 duels. Les auteurs des modèles sont crédités dans le jeu (licence CC-BY).

## Mode carrière, décors et thème sombre
- `js/carriere.js` : dix championnats, écuries, pilotes, calendrier tournant sur les 30 maps, qualifications, sprints, spéciales, sponsors, développement, transferts. Tout est gardé dans `S.ca`. `js/carvue.js` : ses écrans.
- `js/story.js` : mode histoire, 23 chapitres. `js/modes.js` (fin du fichier) : une clé par chapitre, des contrats, et les voitures que chaque clé met en vente.
- `js/nature.js`, `cars/nat_*.glb`, `img/flore_c.webp` : rochers, troncs, plantes et mobilier de rue. Poly Haven (CC0), allégés.

Radio : six stations (morceaux CC0 via OpenGameArt : HoliznaCC0, Ragnar Random, tricksntraps, MintoDog et d'autres, crédités dans le jeu). `js/radio.js` liste les morceaux, `js/ciels.js` les ciels de rechange ; les fichiers sont dans le dépôt `horizon-libre-2`.

- Public (`snd/foule.mp3`, `snd/clameur.mp3`) : extraits remixés de « Free Crowd Cheering Sounds » par Gregor Quendel (OpenGameArt, CC BY 4.0).

## No Lift : troisième pack
- `horizon-libre-3` : ciels en 8K, voitures en haute définition et films des écrans de chargement (`film/`). `js/film.js` choisit un film au hasard, `js/fete.js` anime les récompenses, `js/port.js` le port de nuit des conteneurs.
- `js/crate.js`, classe `Rideau` : entrée en scène des voitures. `js/pilote.js`, `tonneau()` : seulement après un gros choc, au-delà de 160 km/h.
- Acier et béton du port : ambientCG (CC0).
