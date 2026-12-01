# Lot 102 — Triceps : les 4 fiches encore sans vidéo

Ouvrir ce lot seulement après la clôture des quadriceps (28/28, commit `79bf0eb`). Un seul muscle à la fois.

## État vérifié

Contrôle fait dans le code (`videoFor`), pas de mémoire : sur les **17** fiches `tri`, **4 n'ont aucune vidéo**.

| Fiche | Nom affiché | Matériel | Prescription | GIF conservé |
| --- | --- | --- | --- | --- |
| `extensions-triceps-halteres-incline` | Extensions triceps haltères incliné | haltères, banc | 3 × 8–10 · 3010 · 60 s | `2ec2c2c1b7eb18a5.gif` |
| `developpe-couche-decline-prise-serree` | Développé couché décliné prise serrée | barre | 5 × 8–10 · 3010 · 90 s | `0684d5408ba6e6d2.gif` |
| `extensions-triceps-halteres-plat` | Extensions triceps haltères plat | haltères, banc | 4 × 8–10 · 3210 · 90 s | `4245ee48dd3c17a5.gif` |
| `extensions-triceps-poulie` | Extensions triceps poulie | poulie | 3 × 10–12 · 3010 · 75 s | `6832f958bb4f7106.gif` |

## Clips reçus le 22/10/2026 (commit `b90668d`, « Add files via upload »)

Quatre clips Pixverse de 5 s, 640 px, filigrane `PixVerse.ai` comme les clips déjà acceptés.

| Fichier reçu | Fiche raccordée | Statut | Défaut constaté (dans `notice`) |
| --- | --- | --- | --- |
| `1796105238841.mp4` | `extensions-triceps-halteres-incline` | `coached` | plusieurs reps enchaînées, buste qui se soulève, un coude peut quitter le rouleau, animation d'interface en haut à droite |
| `1796048688148.mp4` | `developpe-couche-decline-prise-serree` | `coached` | vue de trois-quarts qui adoucit la pente du banc |
| `1796045851253.mp4` | `extensions-triceps-poulie` | `coached` | un bras à la fois, buste qui pivote légèrement, coude qui s'écarte du corps, animation d'interface en haut à droite |
| `1796045890749.mp4` | — (doublon) | écarté | même scène que `1796045851253`, cadrage légèrement différent |
| `1796042096774.mp4` | `extensions-triceps-halteres-plat` | `coached` | descente rapide et pause marquée en bas, barre matelassée lue un peu haute derrière le crâne, filigrane PixVerse |

**Correction d'analyse** : j'avais d'abord lu le clip poulie comme un tirage vertical. En regardant image par image, le coude reste près du corps et l'avant-bras tend vers l'avant : c'est bien une extension triceps à la poulie haute, à un bras. Le clip est donc raccordé.

**Aperçus visuels** (planches de 4 images extraites du clip, avec le numéro du fichier en bandeau) : `docs/videos-3d/clips-22-10/`.

| Planche | Contenu |
| --- | --- |
| `A-poulie-bras-un-seul.jpg` | clip poulie `1796045851253` |
| `B-poulie-doublon.jpg` | clip poulie `1796045890749` |
| `C-developpe-decline-prise-serree.jpg` | clip décliné `1796048688148` |
| `D-extensions-incline.jpg` | clip incliné `1796105238841` |
| `E-extensions-halteres-plat.jpg` | clip banc plat `1796042096774` |

Fichiers livrés : `public/videos/extensions-triceps-halteres-incline.mp4`, `public/videos/developpe-couche-decline-prise-serree.mp4`, `public/videos/extensions-triceps-poulie.mp4` (+ posters), copies identiques dans `release/`, entrées ajoutées à `public/media-index.json` et `release/media-index.json`.

Couverture après raccordement : **196/209** fiches, **triceps 17/17**. Le lot triceps est complet côté vidéos : les quatre fiches sans vidéo sont désormais `coached`.

Le clip `1796042096774.mp4` (banc plat) est arrivé après coup, dans le commit `b90668d` : il a été transcodé en `public/videos/extensions-triceps-halteres-plat.mp4` avec son poster, copié dans `release/`, et raccordé avec consigne lue et réserve.

## Images de référence — état au 22/10/2026

Toutes générées depuis `vague1-biceps-01-curl-ez.jpg` (athlète chromé, casquette noire, short noir, baskets blanches, salle grise à machines). Un seul fichier par fiche, toutes les versions d'essai supprimées.

| Fiche | Fichier | SHA-256 |
| --- | --- | --- |
| Extensions haltères incliné | `tri-11-extensions-halteres-incline-v24.jpg` | `3c1d27cc3dffed1ee5b74faaf24b94de29ce287a427ef1d949fe5a08e06d41d5` |
| Développé décliné prise serrée | `tri-14-developpe-decline-prise-serree-v23.jpg` | `1c0a590608c3eb0939cb57dce5a955e641bec055cea65a2b7b29b7367cc88844` |
| Extensions haltères plat | `tri-15-extensions-halteres-plat-v8.jpg` | `f4bbb56bd7f2f65e64294679fb9c6777d532f4e8ad54d47780035d167200dc89` |
| Extensions triceps poulie | `tri-17-extensions-triceps-poulie-v6.jpg` | `3f0d6b9ba9a434531d7afaa294334dd529ea214d7ca30272ce1a706c8dfed2e0` |

## Défauts constatés sur mes propres essais

1. **Extensions haltères incliné** :
   - v1 à v8 : angles faux (athlète **assis dossier droit**, ou torse presque à plat), puis **« on dirait un développé couché »**.
   - v9 : bon geste (avant-bras vers l'arrière, haltères derrière la tête) mais dossier un peu raide.
   - **v10, sur les sites** : dossier à **45° au-dessus de l'horizontale**, tête plus haute que les hanches, dos plaqué, pieds à plat au sol, athlète **jamais assis** — **haut du bras fixe et verticaux, seuls les avant-bras descendent derrière la tête**, aucun mouvement de poussée vers le plafond, pour ne jamais lire un développé. Deux haltères courts et distincts, **pas de longue tige filetée qui dépasse**. Le banc est dans la cage, la **barre de butée est fixée entre les montants derrière les coudes**.
   - v11 : **la barre de butée traversait la nuque et l'épaule**, coloration débordant sur le trapèze. v12 et v13 : le banc est devenu **presque droit, façon assis** — refusé.
   - v14 : reconstruction complète, dossier à 45° correct, mais **le rouleau flottait sans potence** et les haltères pointaient vers le plafond.
   - v15 : potence accrochée au châssis du banc, mais **haltères cachés derrière le rouleau**. v16 : haltères toujours écrasés derrière la tête.
   - v17 : composition de la v14 (haltères bien lisibles, visage dégagé) + potence de la v15. Banc incliné à 45°, corps allongé en arrière, **potence en acier visible du châssis jusqu'au rouleau**, rouleau rembourré juste devant l'arrière des coudes, deux haltères séparés visibles au-dessus et en arrière de la tête, coloration nette sur les deux triceps seulement.
   - v18 : barre d'arrière-plan supprimée, potence affinée (tube fin, rouleau étroit), mais **le rouleau était DERRIÈRE les bras**.
   - v19 : rouleau passé DEVANT, mais **trop haut, à hauteur du visage**. v20 puis v21 : descendu, mais **vide entre le rouleau et les coudes**.
   - v22 : tête renversée et posée sur le dossier (demande de Yanis), rouleau toujours trop bas.
   - v23 : rouleau remonté jusqu'au **contact sous le bas des deux bras**, en appui franc, sans espace ; **tête renversée, crâne posé sur le dossier, visage vers le plafond**, menton dégagé ; rouleau maintenu sous le menton. Reste la **casquette un peu déformée** et un motif parasite sur la joue.
   - **v24 retenue** : étalonnage des couleurs sur la référence verrouillée, sans regénérer. Mesures : mur `171,7/169,8/175,9` en v23 contre `190,9/186,8/183,3` sur `vague1-biceps-01-curl-ez.jpg` (donc plus sombre ET plus magenta) ; sol `93/97/104` contre `121/117/115`. Correction par **courbe gamma par canal** calée sur deux points de contrôle (mur clair et sol sombre), masque de protection de la coloration rouge. Après : mur `190,3/186,3/182,8`, sol `121,2/116,4/114,3`, moyenne `140,7` contre `145,4` sur la référence.
   - **Leçon** : les images générées dérivent d'environ **8 % de luminosité et 3 % de dominante magenta**. Un étalonnage par canal sur le mur et le sol de la référence les réaligne sans toucher au dessin.
   - **Demande de Yanis** : garder les haltères, ajouter le **support rembourré devant les coudes** (le rouleau du banc), pas une barre.
   - **Leçons** :
     - une potence décrite « solidaire du banc » sort d'abord plantée au sol devant l'athlète : écrire « le métal est visible du châssis jusqu'au rouleau, sans coupure » ;
     - « devant les coudes » se comprend d'abord comme « côté dossier ». Il faut écrire « entre les bras et la caméra, le rouleau se superpose aux bras » ;
     - une consigne de hauteur en centimètres ne suffit pas : ajouter un **contrôle vérifiable** (« aucun espace entre le bas des bras et le dessus du rouleau, sinon remonte encore ») ;
     - demander une « tête posée sur le dossier » fait **rentrer le menton** ; il faut écrire « tête renversée, crâne sur le rembourrage, visage vers le plafond ».
   - **Réserve** : la casquette se lit en deux morceaux et un petit motif circulaire apparaît sur la joue ; le rouleau appuie sous le bras plutôt qu'exactement sur l'arrière du coude. Deux tentatives de correction de la tête (v24, v25) ont échoué, dont une qui a effacé le visage : ne pas insister en retouche locale, repartir d'une génération complète si Yanis le demande.
   - **Critères de position pris sur les sites** : [smartworkout 30-45°](https://smartworkout.app/en/exercise-library/triceps/incline-dumbbell-triceps-extension), [fitdistance](https://fitdistance.io/exercice-musculation/extensions-triceps-haltere-position-inclinee).

2. **Développé couché décliné prise serrée** :
   - v1 à v9 : barre sous le banc, pas de cage, disques confondus, coloration au pectoral ou à l'aisselle, fesses décollées, un seul bras levé.
   - v10 : **inversion de sens** (capture d'un banc incliné prise pour un décliné) → développé incliné.
   - v11 : construite sur le GIF, salle beige et parquet. v12 : banc presque plat. v13 : **tête plus haute que les hanches**.
   - v14 : **barre en pente de 4°**, disque hors cadre. v15 : **doigts qui traversaient la barre**. v16 : **décrochement de la barre**.
   - v17 : barre et poings justes, mais **bassin décollé** et cuisses repliées en l'air. v18 : la retouche de pose a été **ignorée**.
   - v19 : pose juste (trois-quarts, poids du corps sur le banc) mais **déclinaison trop faible**, lue comme un banc presque plat.
   - v20 et v22 : la demande « décline un peu plus », même formulée en pente et en centimètres, a été **ignorée** — images quasi identiques à la v19.
   - v21 : pente enfin franche, mais **coloration sur le flanc** au lieu des triceps, et épaule cachée derrière un disque.
   - **v23 retenue** : retour au **profil strict** (seule vue où la pente se lit sans ambiguïté), avec des repères chiffrés — bout côté tête à trente centimètres du sol, bout côté pieds haut sur support avec rouleaux à hauteur de hanche, rampe d'environ trente degrés, tête nettement plus basse que les hanches, bassin point culminant. Barre continue, horizontale, deux disques entiers, **poings fermés**, deux avant-bras verticaux, cage à montants et bras de sécurité vers la caméra, chevilles bloquées sous les rouleaux. Coloration des deux triceps seule.
   - **Leçon** : une **retouche de pente ne fonctionne pas** en vue de trois-quarts. Pour changer l'angle du banc, repasser en **profil** et chiffrer les hauteurs.
   - **Réserve** : la coloration déborde un peu du triceps vers le haut du pectoral, et les baskets sont un peu grandes.


3. **Extensions haltères plat** :
   - v1 à v4 : deux haltères confondus en une seule masse, ou geste de développé.
   - v5 : banc plat correct, mais les **deux haltères se touchaient presque**, des **tiges filetées dépassaient** des masses, et les **deux jambes étaient fléchies** alors que le clip de référence en montre une fléchie et une tendue.
   - v6 : profil avec une jambe fléchie et une tendue, mais la **barre matelassée traversait le visage** et les haltères se perdaient dans les montants de la cage.
   - v7 : barre matelassée courte derrière le crâne, visage dégagé, jambes conformes au clip — mais **un seul haltère visible**, l'autre bras caché derrière le corps.
   - **v8 retenue** : caméra décalée d'environ vingt degrés, les **deux bras et les deux haltères** sont distincts, poings fermés, masses séparées, barre matelassée courte derrière la tête, une jambe fléchie et une tendue, coloration sur les deux triceps.
   - **Leçon** : en profil strict, les deux haltères se superposent toujours. Il faut écrire « décale la caméra d'environ vingt degrés » et « le second haltère est décalé en arrière et plus haut, il ne se superpose pas complètement ».
   - **Réserve** : l'haltère du bras du fond se lit un peu plus petit, et la casquette est très sombre.

Deux ajouts tirés de ce lot :

- **Décrire les mains dans le prompt.** Sans « cinq doigts fins et séparés, aucun doigt ne fusionne avec la charge », le générateur fond la main dans la barre ou l'haltère.
- **Décrire le matériel.** « Haltère court avec un disque à chaque extrémité, sans longue tige filetée » évite les vis qui traversent les mains.


## Règle de continuité visuelle

Identique aux lots précédents. Ne jamais écrire « salle claire » ni « sol gris » seul : cette formule fait dériver le générateur vers un studio blanc et un autre athlète. Toujours joindre `vague1-biceps-01-curl-ez.jpg` en image 1, écrire « garde exactement le même athlète / la même salle et la même lumière que la référence » puis décrire le geste seulement.


## Prompts vidéo à coller

Chaque prompt doit **joindre l'image retenue de la fiche** comme référence, jamais repartir d'un texte seul.

### 1. Extensions triceps haltères incliné

Image de référence : `tri-11-extensions-halteres-incline-v24.jpg`.

```
Même athlète, même salle, même banc et même lumière que l'image de référence. Pars exactement de la position de l'image, ne redessine ni le banc, ni la potence, ni le rouleau.

Extensions de triceps allongé sur banc incliné à 45 degrés, tête en haut, dos plaqué, genoux fléchis, deux pieds à plat au sol.

Le matériel ne bouge pas d'un millimètre : la potence en acier reste accrochée au châssis du banc, et son rouleau rembourré reste juste devant l'arrière des deux coudes. C'est le point de pivot : les coudes restent collés au rouleau du début à la fin, ils ne reculent jamais, ils ne s'écartent jamais l'un de l'autre, ils ne montent ni ne descendent.

Les bras supérieurs restent fixes et verticaux, seuls les avant-bras travaillent. Plier les coudes en trois secondes pour descendre les deux haltères derrière la tête, jusqu'à ce que les poignées arrivent au niveau du haut du dossier, puis tendre en une seconde sans verrouiller les coudes. Les deux haltères restent séparés de part et d'autre de la tête, jamais devant le visage, jamais joints.

Aucun mouvement de développé : la poitrine ne pousse pas, les épaules ne se soulèvent pas, les coudes ne s'éloignent pas du rouleau, le dos ne décolle pas du dossier.

Vue de trois-quarts comme sur l'image, athlète entier, banc, potence, rouleau, les deux haltères et les deux chaussures dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé, arrêt net au coude et à l'aisselle. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 2. Développé couché décliné prise serrée

Image de référence : `tri-14-developpe-decline-prise-serree-v23.jpg`.

```
Même athlète, même salle, même cage et même lumière que l'image de référence. Pars de la position de l'image.

Développé couché décliné prise serrée, le banc décliné est à l'intérieur de la cage à squat : deux montants à trous de réglage de chaque côté, embases au sol.

Le bassin et les cuisses restent à plat sur l'assise du banc, les fesses ne décollent jamais du rembourrage. Seul le dos descend vers la tête, qui reste plus basse que les hanches, sur une pente continue. Deux pieds calés sous le rouleau.

La barre reste au-dessus de la poitrine, à l'aplomb des épaules, parallèle au sol, un disque à chaque extrémité, les deux disques bien séparés ; elle ne passe jamais sous le banc ni derrière la tête. Mains rapprochées à largeur d'épaules, coudes serrés près du corps.

Descendre la barre en trois secondes jusqu'à environ vingt centimètres des pectoraux, sans la poser, puis pousser en une seconde sans verrouiller les coudes.

Vue de profil, cage entière, banc décliné entier, barre et ses deux disques séparés, tête et pieds dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras entre le coude et l'épaule, en rouge-orangé ; rien sur les fesses, rien sur les pectoraux, rien sur le torse. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 3. Extensions triceps haltères plat

Image de référence : `tri-15-extensions-halteres-plat-v8.jpg`.

```
Même athlète, même salle, même banc et même lumière que l'image de référence. Pars exactement de cette position, ne redessine ni le banc, ni la barre matelassée, ni la cage.

Extensions de triceps allongé sur un banc plat, vu de profil légèrement décalé, la tête à gauche, une jambe fléchie et l'autre tendue, les deux pieds au sol.

La barre matelassée du banc reste courte, fixée derrière et sous les coudes : elle ne bouge pas, elle ne se tient pas, ce n'est pas une charge. Les coudes restent appuyés contre elle et ne passent jamais derrière.

Chaque main tient son propre haltère court, les deux haltères restent nettement séparés et ne se touchent jamais.

Plier les coudes en trois secondes pour descendre les deux haltères vers la tête, sans bouger les bras supérieurs, puis tendre en une seconde sans verrouiller les coudes. Les coudes ne s'écartent pas, les épaules ne poussent pas, le dos reste plaqué : ce n'est pas un développé.

Vue de profil légèrement décalé, banc entier, les deux haltères distincts, la tête, les deux jambes et les deux pieds dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras entre le coude et l'épaule, en rouge-orangé ; rien sur les pectoraux, rien sur le torse, rien sur les fesses. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 4. Extensions triceps poulie

Image de référence : `tri-17-extensions-triceps-poulie-v6.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Extension de triceps à la poulie haute, debout de profil, la machine derrière l'athlète à sa gauche. L'athlète est plus grand que la machine : le sommet du bâti reste sous ses épaules, la poulie est à hauteur d'épaule.

La machine est entière et construite : bâti compact à montants verticaux sur embase large, colonne de charges empilées avec goupilles, poulie ronde en haut. Le câble reste tendu et visible de la poulie jusqu'à la poignée de corde. Il ne part jamais du vide.

Le coude du bras qui travaille reste collé au corps et immobile, plié à angle droit au départ : tendre le bras en deux secondes vers le bas jusqu'à l'extension complète, sans verrouiller, puis remonter en trois secondes. L'autre bras reste le long du corps.

Vue de profil, machine entière, câble, athlète entier et ses deux chaussures dans le cadre.

Coloration : triceps du bras qui travaille seulement, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

## Décompte

Avant ce lot : triceps **13/17**, total **192/209**. Avec les 4 clips : triceps **17/17**, total **196/209**.

## Livraison APK 1.24.0 (commit `a776c5b`)

Le lot est dans un APK signé, publié le 1er décembre 2026 :

- APK : `https://github.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/releases/download/v1.24.0-triceps-20261201/yanis-fitness-evolution-1.24.0.apk` (245 Mo)
- Version **1.24.0 / 207**, identifiant `app.yanis.fitness.evolution`, certificat `168df81a…af26`.
- SHA-256 : `9ad5d1ad08c54cd263bac0b6d4aa55c6b9c8bb09c2ffba500a5e0a3dad6f4b60`.

Trois contrôles d'APK antérieurs bloquaient la publication, sans rapport avec le lot, et ont été corrigés dans la même préparation :

- `verify-123-apk.mjs` figeait la version 1.23.0 dans le bundle et comparait une réserve en respectant la casse de la première lettre ;
- `verify-quadriceps-119-apk.mjs` exigeait encore que les fentes à la barre restent sans vidéo, alors que ce clip est livré depuis ; il vérifie maintenant qu'aucune fiche raccordée ne pointe vers un fichier absent ;
- le test navigateur `library-video-preview` cherchait une fiche sans vidéo sur le front squat, qui en a une depuis le lot quadriceps ; il utilise le clamshell à l'élastique, toujours sans clip.

## Une seule démonstration par fiche — APK 1.25.0 (commit `8a56ef9`)

La bibliothèque montrait deux fois le même exercice : le GIF sur la carte, la vidéo au clic. Désormais la vidéo sert partout quand elle existe.

- `src/data/media.js` : `exerciseGif()` ne renvoie le GIF que si la fiche n'a pas de clip ; `gifThumb()` donne sa première image pour le mouvement réduit.
- Lecteur : plus de second média quand une vidéo existe ; le repli ne renvoie jamais vers un GIF retiré.
- **122 GIF doublons supprimés**, 30 Mo libérés. Conservés : les 9 GIF des 13 fiches sans clip et ceux partagés avec les étirements, la piscine, les échauffements et les protocoles HIIT.
- Étiquette unique `DÉMONSTRATION · AVEC CONSIGNE` ; la réserve reste écrite sous la carte et lue dans la fiche.
- `tests/media-unique.test.js` verrouille la règle : le clip **ou** le GIF, jamais les deux, et jamais aucune démonstration.

APK : `https://github.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/releases/download/v1.25.0-videos-uniques-20261201/yanis-fitness-evolution-1.25.0.apk`
Version **1.25.0 / 208**, 216 Mo, SHA-256 `9adfe3494f5eb3dc5e44a3ed5b626129cc432f3493fb80e95143580c829ebfa6` (build `aeeb597`).

**Correctif après la première installation** : sur téléphone, plusieurs cartes jouaient leur clip en même temps ; le WebView abandonnait les vidéos au-delà d'une ou deux et la carte retombait sur l'anatomie, alors que le clip existait et se lisait au clic. Désormais :

- une seule carte joue son clip, celle qui est entièrement à l'écran ; les autres affichent le poster du même clip ;
- un échec de lecture garde ce poster et l'étiquette « Démonstration · avec consigne » : plus d'anatomie ni de GIF à la place d'un clip ;
- un test navigateur parcourt dix-huit cartes en largeur téléphone et vérifie que chaque fiche filmée montre l'image de son clip, décodée.

Deux pièges rencontrés, à ne pas refaire :

- le GIF `f1a40f2c8c8502db` est partagé par cinq fiches mollets et exigé par `verify-123-apk.mjs` : il doit rester ;
- le GIF `666443484c7f0861` sert aussi au HIIT « Ponts fessiers » d'Émilie : le supprimer casse le chrono.

## Réserves à inscrire dans les fiches lors de la réception

- **Extensions haltères incliné** : le banc de l'image est à environ 45 degrés, la fiche demande 30. Consigne à rappeler dans la voix.
- **Développé décliné** : la charge et la largeur de prise exactes ne sont pas mesurables sur l'image ; rappeler « prise serrée, largeur d'épaules ».
- **Extensions haltères plat** : le quart de répétition en bas (méthode 1 1/4) ne peut pas être montré par une image fixe, seulement demandé dans le prompt vidéo.
- **Extensions poulie** : la fiche ne précise pas la poignée ; garder la même que sur l'image pour rester cohérent.
- Aucune de ces fiches ne doit recycler une vidéo existante : `extension-triceps-a-la-poulie` et `pushdown-triceps-cable` ont déjà leur clip, ne pas les partager.
