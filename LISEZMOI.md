# Horizon Libre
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

## Boue, néons et neige : 23 voitures et 3 cartes
- Toyota GR Supra par thelightning, Nissan Skyline 2000 GT-R par Marc Ed, Suzuki Swift par Casacade Models, Honda e Advance par Xlay3D, Triumph TR6 par Alexios Apokaukos, Volkswagen Coccinelle par Angelos Gkanias, Mitsubishi Lancer Evolution IX par Benit Kibabu, Ford F-150 Baja par moto man 135, Pontiac Firebird Trans Am par everhard, Shelby Mustang GT500 par SamanED, Chevrolet Impala par YuiAline, Lamborghini Sián FKP 37 par Hari, Hennessey Venom F5 par Casacade Models, Alfa Romeo 6C Concept par Max Hordin, Mercedes-Benz Vision Duet par Lujie Huang, Ferrari 488 Pista par Tiaan Pretorius, Mercedes-Benz SLR McLaren par IPfuentes, Lexus LC 500 Widebody par Socksthecat, BMW M2 M Performance par Manuel Contento, Jeep Cherokee Trackhawk par David_Holiday, Toyota Hilux par David_Holiday, Red Bull F1 RB16 par formula models maker, Tyrrell P34 à six roues par ANC (Sketchfab, CC BY 4.0, modèles allégés et réorganisés).
- Cartes : Le bourbier (rallye, boue et sauts), Nuit de Tokyo, Col du Stelvio. 107 voitures, 21 chapitres (95 épreuves), 47 duels.
- Image en 1080p par défaut, réglable dans Pause, Qualité d’image.

## Deuxième dépôt, scénarios et endurance
- 125 voitures, 30 cartes, 23 chapitres (105 épreuves), 65 duels, 150 zones de balade. Porsche Taycan par David_Holiday, Audi RS 6 par mexiflush, Pontiac GTO 1965 par A Rem, Koenigsegg Jesko par Endercraft17, Lamborghini Diablo par Samantha Smith, Nissan 180SX par autoNgraphic, Aston Martin Valkyrie par Jojoking0611, Lamborghini Huracán par SDC PERFORMANCE™️, Renault 5 Turbo par Alex, Audi TT RS par SINNIK, Porsche 718 Cayman GT4 par ZRA Performance. Voitures ajoutées : Mazda RX-8 par buckygaming2019, Renault Clio par Sxi.Sai, BMW M3 E36 par Martin Trafas, Lotus Elise par Stéphane Agullo, Citroën DS 19 par Jitske Bauwens, Ford GT40 par Harish Ganesh, Audi R18 par Godheim (Sketchfab, CC BY 4.0, modèles allégés et réorganisés).
- Cartes ajoutées : Paris la nuit (`js/paris.js`), Touge d’Izu et Circuit des 24 Heures (`js/montagne.js`).
- `js/scenes.js` : les scénarios. `js/endur.js` : usure des pneus et arrêt au stand.
- `js/pack.js` : fichiers lus dans le dépôt [horizon-libre-2](https://github.com/cornazylias6-ui/horizon-libre-2). S’il ne répond pas, le jeu prend ses versions légères. `outils/liste.py` attend les deux dépôts côte à côte.
