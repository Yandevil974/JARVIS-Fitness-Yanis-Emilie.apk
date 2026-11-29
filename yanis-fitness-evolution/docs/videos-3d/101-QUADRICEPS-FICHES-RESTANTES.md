# Lot 101 — Quadriceps : les 6 fiches encore sans vidéo

## Règle de continuité visuelle (correction du 28/11/2026)

Yanis a refusé mes premières images de ce lot : **l'athlète n'était plus celui de la référence**, le fond était blanc et les machines étaient incohérentes. Cause exacte dans mes prompts : j'écrivais « **Salle claire, sol gris** ». Cette formule fait repartir le générateur de zéro et produit un studio blanc, un athlète plus sombre et moins détaillé, et des machines inventées.

Nouvelle méthode, à appliquer à tous les lots suivants :

1. **Toujours joindre `vague1-biceps-01-curl-ez.jpg` en image 1** (l'athlète argenté, casquette noire, short noir, baskets blanches, dans la salle à machines grises).
2. Écrire « **Garde exactement le même athlète que la référence** » puis décrire le geste **seulement**.
3. Écrire « **Garde exactement la même salle et la même lumière que la référence** : mur gris clair, sol gris, machines visibles en arrière-plan » et **« Pas de fond blanc de studio »**.
4. Ne **jamais** écrire « salle claire » ni « sol gris » seul : c'est ce qui cassait la continuité.
5. Une correction se fait **sur l'image déjà générée** (mode édition, image en entrée), pas par un nouveau prompt complet : l'athlète et la salle sont alors conservés.

Vérification avant de montrer une image : même athlète que la référence, même fond gris avec machines, deux chaussures distinctes, dix doigts, aucun élément qui flotte.

## État vérifié

Contrôle fait dans le code (`videoFor`), pas de mémoire : sur les **28** fiches `qua` de la bibliothèque, **6 n'avaient aucune vidéo** au départ du lot, les 22 autres étaient couvertes.

| Fiche | Nom affiché | Matériel | Prescription | GIF conservé |
| --- | --- | --- | --- | --- |
| `presse-a-cuisses-pieds-hauts` | Presse à cuisses pieds hauts | machine | 3 × 12 (Émilie) | `73b7bb33f4a9d6df.gif` |
| `front-squat` | Front squat | barre | 5 × 5–7 · 4210 · 120 s | `08e001311b255115.gif` |
| `fentes-bulgares-halteres-pied-avant-sureleve` | Fentes bulgares haltères, pied avant surélevé | haltères | 4 × 8–10 | `7709724c07a6ef07.gif` |
| `back-squat-inertie-pause-complete` | Back squat inertie, pause complète | barre | 5 × 6–8 | `8403a244b533745c.gif` |
| `fentes-barre` | Fentes barre | barre | 3 × 8–10 · 2010 · 75 s | `6baa655d39de069e.gif` |
| `drop-lunges-fentes-controlees` | Drop lunges, fentes contrôlées | poids du corps | 6 × 8–10 | `cb0991bbf1591550.gif` |

Aucune de ces fiches n'est déclarée `coached` : **une vidéo n'existe pas**, je ne change pas les statuts avant d'avoir le fichier.

## Images retenues dans la salle de référence

Toutes les images ci-dessous ont été régénérées **à partir de `vague1-biceps-01-curl-ez.jpg`** après le retour de Yanis.

| Fiche | Image retenue | Télécharger |
| --- | --- | --- |
| Presse pieds hauts | `qua-05-presse-pieds-hauts-v8.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/38bf34f/yanis-fitness-evolution/docs/videos-3d/qua-05-presse-pieds-hauts-v8.jpg |
| Front squat | `qua-11-front-squat-v10.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/0a8b873/yanis-fitness-evolution/docs/videos-3d/qua-11-front-squat-v10.jpg |
| Fente bulgare haltères | `qua-12-fente-bulgare-halteres-pied-avant-v3.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/38bf34f/yanis-fitness-evolution/docs/videos-3d/qua-12-fente-bulgare-halteres-pied-avant-v3.jpg |
| Back squat sur sécurités | `qua-16-back-squat-securites-v5.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/0a8b873/yanis-fitness-evolution/docs/videos-3d/qua-16-back-squat-securites-v5.jpg |
| Fentes barre | `qua-fentes-barre-v3.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/0a8b873/yanis-fitness-evolution/docs/videos-3d/qua-fentes-barre-v3.jpg |
| Fentes contrôlées | `qua-25-drop-lunges-controlees-v2.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/38bf34f/yanis-fitness-evolution/docs/videos-3d/qua-25-drop-lunges-controlees-v2.jpg |

Fiche **presse à cuisses pieds hauts** : `qua-05-presse-pieds-hauts-v8.jpg`. Athlète et salle conformes, presse inclinée à 45° avec sa plaque et ses rails cohérents, les deux baskets posées à plat sur la plaque et visibles, les deux mains refermées sur les poignées. Les disques sont fixés sur la machine, pas dans le vide. **Réserve** : les deux pieds sont un peu bas sur la plaque (la fiche demande hauts et écartés) et paraissent légèrement rapprochés ; c'est une consigne à rappeler dans le prompt vidéo, pas un motif de refus.

Télécharger : https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/38bf34f/yanis-fitness-evolution/docs/videos-3d/qua-05-presse-pieds-hauts-v8.jpg

## Défauts constatés sur mes propres essais

1. **Tous les essais du premier jet** (fond blanc, athlète plus sombre, machines inventées) : cause ci-dessus, formule « salle claire, sol gris ». Ils ont été supprimés du dossier.
2. **Presse pieds hauts** : trois machines fausses avant la bonne. v3 : hybride presse/hack squat avec des disques sur des bras latéraux. v5 et v6 : les pieds passaient **derrière** la plaque. v7 : bonne machine et bons pieds, mais la main droite était couverte de plis comme un bandage. **v8 retenue** : les deux mains refermées sur les poignées, les deux baskets à plat sur la plaque, disques fixés sur la machine.
3. **Front squat — prise corrigée (v10, 29/11/2026)** : la v5 avait la barre sur les pectoraux mais une prise qui se lisait comme une **supination** (paume sous la barre) ; Yanis l'a refusée. La **v10** est régénérée depuis la référence : les deux mains sont **au-dessus de la barre**, doigts repliés par-dessus, pouces dessous, coudes hauts et pointés vers l'avant, barre sous le menton. **Prise validée.** Réserves : coudes encore un peu bas, et l'athlète est **debout** — ce n'est pas la position basse de la fiche, c'est une consigne à tenir au moment de la génération du clip (descendre jusqu'à cuisses proches de l'horizontale, talons au sol, buste vertical).
   Une tentative de descente par retouche de v10 (`v11`) n'a **rien changé** : mesuré, écart moyen 11,6/255 et cadre du rouge identique (y 474–617 contre 475–621) ⇒ le générateur conserve la pose debout sur une consigne « descends ». La position basse doit donc être demandée **dans un prompt neuf**, pas en retouche. Le fichier v11 a été supprimé.
4. **Fente bulgare haltères** : v3 est bonne (les deux haltères hexagonaux visibles de part et d'autre, pied avant sur la marche, pied arrière sur le banc, athlète et salle conformes). Le pied avant est posé un peu à l'avant de la marche : à surveiller dans la vidéo.
5. **Back squat sécurités — v5 retenue avec réserve** : la v5 a réparé le rack (le montant gauche descend bien jusqu'au sol) et montre l'athlète entier, barre sur les trapèzes, les deux barres de sécurité horizontales en place. **Réserve : les deux barres de sécurité restent à mi-cuisse**, pas au niveau de la barre. Deux retouches successives (v4, v5) n'ont pas fait remonter les barres d'un pixel : mesuré, la barre de sécurité est au même y que sur v3. Le modèle ignore « remonte les sécurités ». Pour la vidéo, la consigne est à écrire dans un prompt neuf avec « contact avec la barre, à hauteur des épaules ». La coloration des quadriceps est peu visible de dos.
6. **Fentes barre — coloration corrigée (v3)** : v3 colore les **deux quadriceps** en rouge-orangé et **plus aucun fessier** (v2 colorait la fesse gauche). Athlète et salle conformes, barre sur le haut du dos, vue de trois quarts arrière. Le reste est inchangé : vue de dos, la fente arrière se lit bien.
7. **Fentes contrôlées** : v2 est bonne (mains aux hanches, pied avant à plat, orteils arrière au sol, genou arrière au-dessus du sol).

## Prompts vidéo à coller

Tous les prompts vidéo doivent **joindre l'image retenue de la fiche** comme référence, jamais repartir d'un texte seul.

### 1. Presse à cuisses pieds hauts

Image de référence disponible (`qua-05-presse-pieds-hauts-v8.jpg`). Prompt vidéo :

```
Même athlète, même salle, même lumière et même presse que l'image de référence.

Athlète assis, dos et bassin contre le dossier incliné, les deux mains sur les poignées latérales, visibles.

Les deux pieds sont posés hauts et écartés de la largeur des épaules sur la plaque, entièrement à plat, sans dépasser le bord et sans se toucher : remonter les pieds plus haut que sur l'image.

Départ jambes presque tendues : plier en trois secondes jusqu'à une profondeur confortable sans décoller le bassin, puis pousser en une seconde sans verrouiller les genoux.

Vue de trois quarts avant, athlète et machine entiers dans le cadre, deux chaussures distinctes.

Coloration : quadriceps seulement, en rouge-orangé. Aucun disque dans le vide, aucune deuxième personne, aucun texte.
```

### 2. Front squat

```
Même athlète, même salle et même lumière que l'image de référence.

Front squat, barre droite posée sur le haut des pectoraux sous le menton, cou dégagé, les deux mains refermées sur la barre, coudes hauts pointés vers l'avant.

Descendre en trois secondes jusqu'à cuisses proches de l'horizontale, talons au sol, buste vertical ; pause de deux secondes en bas ; remonter en deux secondes sans élan.

Vue de trois quarts avant, athlète entier, deux chaussures distinctes, deux mains et toute la barre avec ses deux disques visibles.

Coloration : quadriceps seulement, en rouge-orangé. Aucun texte, aucune deuxième personne, aucune barre qui traverse le cou.
```

### 3. Fente bulgare haltères, pied avant surélevé

```
Même athlète, même salle et même lumière que l'image de référence.

Pied avant à plat sur la marche basse, pied arrière sur le banc, un haltère dans chaque main, bras légèrement écartés : les deux haltères restent visibles à l'extérieur des cuisses pendant tout le mouvement.

Descendre en trois secondes, genou arrière vers le sol sans le toucher, buste droit ; remonter en une seconde sans pousser sur le banc.

Vue de trois quarts avant, athlète entier avec la marche, le banc, les deux chaussures et les deux haltères dans le cadre.

Coloration : quadriceps seulement, en rouge-orangé. Aucun haltère caché, aucune deuxième personne.
```

### 4. Back squat avec pause sur les barres de sécurité

```
Même athlète, même salle, même rack et même lumière que l'image de référence.

La barre reste posée sur les trapèzes, sous la base du cou, les deux mains la tiennent, les coudes sous la barre : elle ne passe jamais devant la poitrine.

Descendre en quatre secondes jusqu'à poser la barre sur les deux barres de sécurité, pause complète d'une seconde, puis remonter sous contrôle, genoux dans l'axe.

Vue de trois quarts arrière, athlète et rack entiers dans le cadre, deux chaussures distinctes.

Coloration : quadriceps seulement, en rouge-orangé. Aucun texte, aucune deuxième personne.
```

### 5. Fentes barre

```
Même athlète, même salle et même lumière que l'image de référence.

Barre posée sur le haut du dos et les trapèzes, sous la base du cou, cou dégagé, les deux mains sur la barre.

Depuis la position basse : pousser dans le pied avant pour remonter en une seconde et ramener le pied arrière ; reculer une jambe, poser les orteils et descendre en deux secondes, genou arrière vers le sol sans le toucher.

Vue de trois quarts arrière, athlète entier, deux chaussures distinctes, toute la barre et ses deux disques visibles.

Coloration : quadriceps seulement, en rouge-orangé. Aucun saut, aucune deuxième personne, aucune barre qui traverse le cou.
```

### 6. Fentes contrôlées au poids du corps

```
Même athlète, même salle et même lumière que l'image de référence.

Fente au poids du corps, mains sur les hanches, sans haltère, sans banc et sans saut.

Depuis la position basse : remonter en une seconde en poussant dans le pied avant, pieds côte à côte ; reculer une jambe, poser les orteils et descendre en deux secondes, genou arrière vers le sol sans le toucher.

Vue de profil trois quarts, athlète entier avec de la marge au-dessus de la tête et sous les pieds.

Coloration : quadriceps seulement, en rouge-orangé. Aucun saut, aucune deuxième personne.
```

## Réserves à inscrire dans les fiches lors de la réception

- **Presse pieds hauts** : la vidéo #09 (`leg-press.mp4`) ne convient pas, elle montre une presse bilatérale pieds à largeur de hanches et coupe une main. Ne pas la recycler.
- **Front squat** : le back squat existant n'est **pas** un front squat. Ne pas partager.
- **Fente bulgare haltères** : distincte de `bulgarian-split-squat-halteres` (pied arrière sur banc, pied avant au sol) et de la fente au poids du corps.
- **Back squat sécurités** : distinct de `back-squat`, la pause sur les barres de sécurité est un autre geste. Les sécurités doivent être visibles et en contact.
- **Fentes contrôlées** : distincte de `drop-lunges-fentes-sautees-controlees` (le geste sauté est déjà couvert). Pas de saut ici, et l'alternance des côtés doit être montrée.


## Réception du 29/11/2026 — 5 clips sur 6 fiches

Yanis a déposé **cinq clips** sur la branche (commit `748e0cf`). Vérifiés image par image, puis raccordés en `coached` avec leurs réserves.

| Fiche | Source reçue | Format | SHA-256 du fichier rangé |
| --- | --- | --- | --- |
| Presse à cuisses pieds hauts | `1795967368239.mp4` | 640×496, 121 images, 5,04 s | `23b2a0a6737763e480ec964f21a79f60bf89960d733d91436bfd640fe087a75a` |
| Fente bulgare haltères, pied avant surélevé | `1795967386375.mp4` | 640×496, 121 images, 5,04 s | `b381df5a388fbd396ecb9ec7df5be847da1f10015f4c64df502448a62f69aad4` |
| Back squat pause complète | `1795967505722.mp4` | 640×496, 121 images, 5,04 s | `0e767754e6d0e3affb6a6d57a9ea17d5b5d45dca7d35177da8d6b7b5fb02d5cf` |
| Fentes barre | `1795967671162.mp4` | 640×496, **27 images, 1,10 s** | `b272909365b1d5bcae9e4c4fbe08817799a0b70666e3aa664cf263ca2dd8de7f` |
| Drop lunges, fentes contrôlées | `1795967872017.mp4` | 640×496, 121 images, 5,04 s | `b2adab9e965aab1cbf9deba391c505e8de6f1fe81d71832343dc10411cb20a67` |

Ce qui est en place : les cinq MP4 dans `public/videos/` **et** `release/videos/`, un poster par clip dans les deux dossiers, les dix fichiers ajoutés à `media-index.json`, les cinq fiches passées en `coached` avec consignes et voix propres, **GIF d'origine conservés**. Un test dédié contrôle les empreintes, la présence dans les deux dossiers, la conservation des GIF et les réutilisations interdites : `tests/quadriceps-six-fiches.test.js`. `npm test` : **329 pass / 0 fail**.

### Réserves écrites dans chaque fiche et dites en voix

- **Presse pieds hauts** : les pieds sont **plus bas et plus rapprochés** que la fiche. Consigne : remonter les pieds sur le plateau, écartés. Le tempo exact n'est pas démontré.
- **Fente bulgare haltères** : le clip accélère et **l'athlète sort du cadre vers le haut** à la remontée ; l'haltère du côté extérieur est parfois masqué par la cuisse. Consigne : buste droit, tempo de la fiche.
- **Back squat pause complète** : un seul passage, **sans pause marquée ni sécurités visibles**, vue de dos qui masque le contact central de la barre. Consigne : marquer la pause, ne pas chercher l'inertie.
- **Fentes barre** : clip **très court (1,1 s)**, un seul aller-retour, **alternance des côtés non montrée**. Consigne : travailler les deux jambes.
- **Fentes contrôlées** : clip rapide, **buste penché en bas**, alternance peu lisible. Consigne : buste haut, deux jambes.

Ces cinq clips portent le filigrane PixVerse, comme les précédents.

## Reste : le front squat

Le sixième clip **n'est pas dans le lot** : `front-squat` reste sans vidéo et n'est pas déclaré `coached`. La fiche a son GIF, sa prescription et ses consignes ; il ne manque que le clip.

Après intégration : quadriceps **27/28**, total **191 fiches sur 209**.

## Suite

Il reste **un seul clip** pour clore les quadriceps : le front squat. Avec lui, ils passeraient à **28/28** et le total à **192 fiches sur 209**. Un seul lot à la fois : je n'ouvre pas les triceps avant ça.

### Images de référence du lot — état au 29/11/2026

Trois corrections demandées ont été traitées. Fichiers conservés dans `docs/videos-3d/`, avec leur empreinte :

| Fiche | Fichier | SHA-256 | État |
| --- | --- | --- | --- |
| Front squat | `qua-11-front-squat-v10.jpg` | `0e2dab5ff7eaddd0efac6a7f0bb56eed542ad5572aff710e822d3e364575d7ad` | prise **validée** (mains au-dessus de la barre, doigts par-dessus, pouces dessous, coudes hauts) · réserve : debout, coudes un peu bas |
| Back squat sécurités | `qua-16-back-squat-securites-v5.jpg` | `dd6bac04b056559b05b7da71c5141aef829be44ae177481c3f4fb83d23a246fe` | rack réparé, athlète entier · **réserve : sécurités à mi-cuisse, pas au niveau de la barre** |
| Fentes barre | `qua-fentes-barre-v3.jpg` | `8e7a8a26630baec7dde9779a10830c9d6603f030b1580e709f98ebf19bf2e5e3` | **corrigé** : deux quadriceps colorés, aucun fessier coloré |

Les versions rejetées ont été supprimées du dossier (`qua-11-front-squat-v5/v11`, `qua-16-back-squat-securites-v3/v4`, `qua-fentes-barre-v2` et ses recadrages).

### Ce qu'il reste à faire sur ces images

1. **Front squat, position basse** : régénérer une image neuve depuis `vague1-biceps-01-curl-ez.jpg` avec la pose basse décrite d'emblée (cuisses proches de l'horizontale, fesses sous les genoux, talons au sol, buste vertical), en gardant la prise de v10. La retouche d'une image debout ne fonctionne pas.
2. **Back squat, sécurités à hauteur de barre** : régénérer une image neuve depuis `vague1-biceps-01-curl-ez.jpg` en imposant « les deux barres de sécurité exactement à la hauteur de la barre, à hauteur des épaules, à quelques centimètres sous elle ». La retouche ne fonctionne pas non plus.

Tant que le clip `front-squat` n'existe pas, la fiche reste **sans vidéo** et n'est pas passée en `coached` : une image de référence correcte ne remplace pas un clip.
