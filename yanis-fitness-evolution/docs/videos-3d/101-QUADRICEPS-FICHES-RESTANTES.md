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
| Front squat | `qua-11-front-squat-v12.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/b68d32b/yanis-fitness-evolution/docs/videos-3d/qua-11-front-squat-v12.jpg |
| Fente bulgare haltères | `qua-12-fente-bulgare-halteres-pied-avant-v3.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/38bf34f/yanis-fitness-evolution/docs/videos-3d/qua-12-fente-bulgare-halteres-pied-avant-v3.jpg |
| Back squat sur sécurités | `qua-16-back-squat-securites-v10.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/b68d32b/yanis-fitness-evolution/docs/videos-3d/qua-16-back-squat-securites-v10.jpg |
| Fentes barre | `qua-fentes-barre-v3.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/b68d32b/yanis-fitness-evolution/docs/videos-3d/qua-fentes-barre-v3.jpg |
| Fentes contrôlées | `qua-25-drop-lunges-controlees-v2.jpg` | https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/38bf34f/yanis-fitness-evolution/docs/videos-3d/qua-25-drop-lunges-controlees-v2.jpg |

Fiche **presse à cuisses pieds hauts** : `qua-05-presse-pieds-hauts-v8.jpg`. Athlète et salle conformes, presse inclinée à 45° avec sa plaque et ses rails cohérents, les deux baskets posées à plat sur la plaque et visibles, les deux mains refermées sur les poignées. Les disques sont fixés sur la machine, pas dans le vide. **Réserve** : les deux pieds sont un peu bas sur la plaque (la fiche demande hauts et écartés) et paraissent légèrement rapprochés ; c'est une consigne à rappeler dans le prompt vidéo, pas un motif de refus.

Télécharger : https://raw.githubusercontent.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/38bf34f/yanis-fitness-evolution/docs/videos-3d/qua-05-presse-pieds-hauts-v8.jpg

## Défauts constatés sur mes propres essais

1. **Tous les essais du premier jet** (fond blanc, athlète plus sombre, machines inventées) : cause ci-dessus, formule « salle claire, sol gris ». Ils ont été supprimés du dossier.
2. **Presse pieds hauts** : trois machines fausses avant la bonne. v3 : hybride presse/hack squat avec des disques sur des bras latéraux. v5 et v6 : les pieds passaient **derrière** la plaque. v7 : bonne machine et bons pieds, mais la main droite était couverte de plis comme un bandage. **v8 retenue** : les deux mains refermées sur les poignées, les deux baskets à plat sur la plaque, disques fixés sur la machine.
3. **Front squat** : corrigé en deux temps. La v5 avait une prise qui se lisait comme une **supination** (paume sous la barre), refusée par Yanis. La **v12** règle les deux points d'un coup : **position basse** (cuisses horizontales, fesses sous les genoux, talons à plat, buste vertical) et **prise en pronation** (les deux mains au-dessus de la barre, doigts en crochet par-dessus, pouces dessous, coudes hauts, avant-bras verticaux). Une retouche « descends en position basse » appliquée à une image debout n'avait rien changé (écart moyen 11,6/255) : la position basse devait être demandée dans un prompt neuf.
4. **Fente bulgare haltères** : v3 est bonne (les deux haltères hexagonaux visibles de part et d'autre, pied avant sur la marche, pied arrière sur le banc, athlète et salle conformes). Le pied avant est posé un peu à l'avant de la marche : à surveiller dans la vidéo.
5. **Back squat sécurités** : corrigé par la **v10**. Les deux barres de sécurité sont enfin **au niveau de la barre** : les disques posent dessus, à hauteur des épaules, avec les crochets fixés dans les trous des montants à cette hauteur. Athlète entier, rack complet jusqu'au sol, coloration des quadriceps lisible. Trois retouches avaient échoué avant (barres restées à mi-cuisse, au même y à chaque essai) ; c'est un prompt neuf décrivant le **contact** qui a débloqué.
6. **Fentes barre — coloration corrigée (v3)** : v3 colore les **deux quadriceps** en rouge-orangé et **plus aucun fessier** (v2 colorait la fesse gauche). Athlète et salle conformes, barre sur le haut du dos, vue de trois quarts arrière. Le reste est inchangé : vue de dos, la fente arrière se lit bien.
7. **Fentes contrôlées** : v2 est bonne (mains aux hanches, pied avant à plat, orteils arrière au sol, genou arrière au-dessus du sol).

## Prompts vidéo à coller

Tous les prompts vidéo doivent **joindre l'image retenue de la fiche** comme référence, jamais repartir d'un texte seul.

Les deux fiches dont l'image vient d'être refaite ont leur prompt réécrit ci-dessous pour **partir de la position de l'image** (front squat en position basse, back squat barre posée sur les sécurités) : le clip doit montrer le mouvement depuis cette position, pas une position debout.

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

Image de référence : **`qua-11-front-squat-v12.jpg`** (position basse et prise en pronation déjà conformes). Prompt vidéo :

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position basse de l'image et garde exactement la même prise.

Front squat, barre droite posée devant le haut de la poitrine juste sous le menton, cou dégagé.

Les deux mains restent AU-DESSUS de la barre pendant tout le mouvement : quatre doigts repliés par-dessus la barre en crochet, pouce dessous, poignets cassés vers l'arrière, coudes hauts pointés vers l'avant, avant-bras verticaux. Les mains ne passent jamais sous la barre et ne s'ouvrent pas.

Depuis la position basse de l'image : remonter en deux secondes sans élan jusqu'à jambes presque tendues, puis redescendre en trois secondes jusqu'à cuisses à l'horizontale, fesses sous les genoux, talons collés au sol, buste vertical. Une seule répétition aller-retour, tempo lent et régulier.

Vue de trois quarts avant, athlète entier, deux chaussures distinctes, deux mains et toute la barre avec ses deux disques visibles.

Coloration : quadriceps seulement, en rouge-orangé. Aucun texte, aucune deuxième personne, aucune barre qui traverse le cou, aucun doigt en plus.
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

Image de référence : **`qua-16-back-squat-securites-v10.jpg`** (les barres de sécurité sont au niveau de la barre, disques en appui dessus). Prompt vidéo :

```
Même athlète, même salle, même rack et même lumière que l'image de référence. Les deux barres de sécurité restent exactement à la hauteur où elles sont sur l'image : au niveau de la barre, à hauteur des épaules, jamais plus bas.

La barre reste posée sur les trapèzes, sous la base du cou, les deux mains la tiennent, les coudes sous la barre : elle ne passe jamais devant la poitrine.

Depuis la position basse de l'image, où la barre est en appui sur les deux barres de sécurité : pause complète d'une seconde, sans rebond, puis remonter sous contrôle en deux secondes genoux dans l'axe jusqu'à jambes presque tendues ; redescendre en quatre secondes jusqu'à reposer la barre sur les deux barres de sécurité. Le contact entre la barre et les deux barres de sécurité est net et visible à chaque descente.

Vue de profil trois quarts, athlète et rack entiers dans le cadre, les deux barres de sécurité visibles de bout en bout, deux chaussures distinctes.

Coloration : quadriceps seulement, en rouge-orangé. Aucun texte, aucune deuxième personne, aucune barre qui flotte.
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

## Réception du 22/10/2026 — 3 clips, les 6 fiches sont couvertes

Yanis a déposé trois clips (`206393d`) : le front squat qui manquait, et les **remakes** des deux fiches dont l'image de référence venait d'être corrigée. Vérifiés image par image avant raccordement.

| Fiche | Source reçue | Format | Ce qui est corrigé | SHA-256 du fichier rangé |
| --- | --- | --- | --- | --- |
| `front-squat` | `1796037649754.mp4` | 640×360, 121 images, 5,04 s | **fiche qui était sans vidéo** ; position basse, prise en pronation | `38b3ad469db4ab17ff5f93ee334f9d58c31c8512692e74fab026c8b9f72561ce` |
| `back-squat-inertie-pause-complete` | `1796037664277.mp4` | 640×360, 121 images, 5,04 s | **sécurités à hauteur de la barre** (remplace `0e767754…`) | `ea0637ad4434958ed72903fdc14254ff82046c6ab4d2bc2baf4c8d598ca7cdec` |
| `fentes-barre` | `1796037802777.mp4` | 640×496, 121 images, 5,04 s | **5,04 s au lieu de 1,10 s**, fentes alternées, deux quadriceps colorés (remplace `b2729093…`) | `a0870d40d8d0f8cf823bf4574b98f4414a3f5523992676eaaf063ad97e4eb823` |

Ce qui est en place : les trois MP4 dans `public/videos/` **et** `release/videos/`, trois posters, deux chemins ajoutés à `media-index.json` (1229 → 1231), `front-squat` passé en `coached` avec consignes et voix propres, `back-squat-inertie-pause-complete` et `fentes-barre` **remplacés** (même identifiant, nouveau fichier), **GIF d'origine conservés**. Le test `tests/quadriceps-six-fiches.test.js` contrôle les six empreintes et l'absence de recyclage. `npm test` : **329 pass / 0 fail**.

### Réserves à dire en voix

- **Front squat** : le mouvement est rapide, la descente s'arrête un peu **au-dessus de l'horizontale**, et sur une main les doigts se fondent dans la barre en zoom. Consigne : descendre plus bas, buste vertical, coudes hauts.
- **Back squat pause** : les sécurités sont bien **au niveau de la barre**, mais la **pause en bas est très courte** et le rack passe devant le buste à la descente. Consigne : marquer une seconde sans rebond.
- **Fentes barre** : plusieurs fentes alternées, les deux jambes travaillent, coloration correcte ; le **temps d'arrêt en bas reste court**. Consigne : deux secondes en bas, buste haut.

### Décompte

**Quadriceps : 28 fiches sur 28.** Total de la bibliothèque : **192 fiches sur 209**.

Il ne reste donc plus rien à faire sur les quadriceps. Restent, hors lot : triceps 13/17, épaules antérieures 9/11, trapèzes 8/9, lombaires 0/1, transverse 0/9, respiration 0/1.

### Images de référence — état final

| Fiche | Fichier | SHA-256 |
| --- | --- | --- |
| Front squat | `qua-11-front-squat-v12.jpg` | `fc4f8b7f6a9ce580a8ee367ffb215cbc895ee7f340b249b9b4179a61563e67d3` |
| Back squat sécurités | `qua-16-back-squat-securites-v10.jpg` | `1db680dcc4fd7edef32fbecf6149ab11d547c9803dca3b818aab139c11d22210` |
| Fentes barre | `qua-fentes-barre-v3.jpg` | `8e7a8a26630baec7dde9779a10830c9d6603f030b1580e709f98ebf19bf2e5e3` |

Un seul fichier par fiche : toutes les versions d'essai rejetées ont été supprimées. La méthode qui a débloqué (prompt neuf depuis `vague1-biceps-01-curl-ez.jpg` + géométrie mesurable + contact décrit) est consignée plus haut.

