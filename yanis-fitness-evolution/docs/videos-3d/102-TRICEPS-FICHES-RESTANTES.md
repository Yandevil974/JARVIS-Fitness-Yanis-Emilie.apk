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

Aucune n'est déclarée `coached` : une vidéo n'existe pas, je ne change pas les statuts avant d'avoir le fichier.

## Images de référence — état au 22/10/2026

Toutes générées depuis `vague1-biceps-01-curl-ez.jpg` (athlète chromé, casquette noire, short noir, baskets blanches, salle grise à machines). Un seul fichier par fiche, toutes les versions d'essai supprimées.

| Fiche | Fichier | SHA-256 |
| --- | --- | --- |
| Extensions haltères incliné | `tri-11-extensions-halteres-incline-v8.jpg` | `e5694c0b0a5e22b2d607eab68dd433ac132c6e45024b7d6f74cfa67ebb51354f` |
| Développé décliné prise serrée | `tri-14-developpe-decline-prise-serree-v9.jpg` | `03c5a8e62d25c05fbc4d352ad1dfb12ee8011b7bc480e53ba962be235190691a` |
| Extensions haltères plat | `tri-15-extensions-halteres-plat-v5.jpg` | `f74a288bd16774f59e4797aaea1d62c103d09c20ea7ca26401541d6c0558dc7b` |
| Extensions triceps poulie | `tri-17-extensions-triceps-poulie-v6.jpg` | `3f0d6b9ba9a434531d7afaa294334dd529ea214d7ca30272ce1a706c8dfed2e0` |

## Défauts constatés sur mes propres essais

1. **Extensions haltères incliné** :
   - v1 à v2 : haltères à longue tige filetée, disques flottants.
   - v3 : vue de face.
   - v4 : profil, **les deux haltères se superposent en un bloc**.
   - v5 : trois-quarts, haltères séparés, mais **l'athlète est assis**, dossier trop redressé, pas de cage.
   - v6 : cage ajoutée, barre derrière les coudes, mais **dossier à 75 degrés = assis**. Yanis : « combien de degrés ? car là il est assis ».
   - v7 : angle annoncé à 30 degrés, rendu encore à 55-60 degrés, **haltères posés sur la barre**.
   - **v8 retenue** : **30 degrés au-dessus de l'horizontale**, donc torse **presque allongé vers l'arrière**, pas assis ; dans la cage avec **barre fixée derrière les coudes** ; deux haltères courts **en l'air**, cinq doigts, coloration des deux triceps.
   - **Cause de l'erreur, à ne jamais refaire** : j'avais lu « 30 degrés » comme 30 degrés **par rapport à la verticale**, d'où un athlète assis. La convention des salles et des sites est **par rapport à l'horizontale**.
2. **Développé couché décliné prise serrée** :
   - v1 : barre **sous le banc**. v2 : pas de cage.
   - v3 : disques confondus, main sur le disque, coloration pectoral.
   - v4 : coloration aisselle. v5 : recoloration par retouche **ignorée** par le modèle.
   - v6 : **fesses décollées** formant une bosse. Yanis : « c'est au niveau du dos que la planche se décline, pas les fesses ».
   - v7 : bassin à plat, mais **tête pas assez basse**, décliné peu lisible.
   - v8 : **un seul bras levé**, une main manquante.
   - **v9 retenue** : bassin **à plat sur le rembourrage**, pente continue du bassin vers la tête, **deux bras et deux mains sur la barre**, cinq doigts, disques séparés, cage complète, coloration des deux triceps.
   - **Réserve assumée** : l'inclinaison se lit par la pente du banc et le rouleau sous les pieds, mais la tête n'est pas très basse. Les sites demandent 15 à 30 degrés de décliné. Une v10 plus marquée n'a pas pu être générée (limite de 10 images dans le tour).
3. **Extensions haltères plat** :
   - v1 : un seul bras. v2 : vue de face.
   - v3 : haltère unique, pas de cage.
   - v4 : montant **derrière la tête** au lieu des coudes.
   - v6 puis v7 : montant et barre passés derrière les coudes, mais **barre devant les avant-bras**.
   - v8 : barre encore devant les coudes, **photo de face** au lieu du profil.
   - v9 : barre correctement derrière les coudes mais **un seul haltère visible**.
   - v10 : **deux haltères bien séparés**, jambes correctes, bras corrects, mais **coloration qui remonte sur le pectoral et l'épaule**.
   - **v5 reste le fichier de la fiche** tant que la retouche n'est pas faite : c'est la seule qui soit **propre anatomiquement** (profil du clip, un haltère par main, cinq doigts, deux triceps colorés). Ses défauts : la barre passe devant l'avant-bras et le montant est un peu loin des coudes.
4. **Extensions triceps poulie** :
   - v1 : bras tendu, câble incohérent. v2 : **câble partant du vide**.
   - v3 : machine complète mais **athlète plus petit que la machine** — Yanis avait demandé l'inverse à ce moment-là.
   - v4 : athlète plus grand que la machine.
   - v5 : athlète plus grand, mais **coloration débordant sur l'épaule** et petits doigts en surnombre.
   - **v6 retenue** : **machine plus grande que l'athlète** (consigne finale de Yanis), **poulie au-dessus de sa tête**, câble tendu jusqu'à la poignée, coude collé au flanc, coloration **uniquement sur le ventre du triceps**.
   - **Consigne inversée à retenir** : la demande finale est **machine plus grande que l'athlète**, pas l'inverse.

## Règle de continuité visuelle

Identique aux lots précédents. Ne jamais écrire « salle claire » ni « sol gris » seul : cette formule fait dériver le générateur vers un studio blanc et un autre athlète. Toujours joindre `vague1-biceps-01-curl-ez.jpg` en image 1, écrire « garde exactement le même athlète / la même salle et la même lumière que la référence » puis décrire le geste seulement.

Deux ajouts tirés de ce lot :

- **Décrire les mains dans le prompt.** Sans « cinq doigts fins et séparés, aucun doigt ne fusionne avec la charge », le générateur fond la main dans la barre ou l'haltère.
- **Décrire le matériel.** « Haltère court avec un disque à chaque extrémité, sans longue tige filetée » évite les vis qui traversent les mains.

## Prompts vidéo à coller

Chaque prompt doit **joindre l'image retenue de la fiche** comme référence, jamais repartir d'un texte seul.

### 1. Extensions triceps haltères incliné

Image de référence : `tri-11-extensions-halteres-incline-v8.jpg`.

```
Même athlète, même salle, même cage et même lumière que l'image de référence. Pars de la position de l'image.

Extensions de triceps assis sur banc incliné à 30 degrés, dossier presque droit, dos plaqué, deux pieds à plat au sol et écartés. Le banc reste dans la cage à squat, et la barre horizontale reste fixée entre les montants juste derrière les coudes : les coudes ne passent jamais derrière cette barre, ils restent devant elle pendant tout le mouvement.

Les deux mains tiennent chacune un haltère court, coudes pointés vers le plafond : plier les coudes en trois secondes pour descendre les deux haltères derrière la tête, sans bouger les bras, puis tendre en une seconde sans verrouiller les coudes. Les deux haltères restent séparés de part et d'autre de la tête, jamais devant le visage.

Vue de trois-quarts face, cage et barre visibles, athlète entier, banc, les deux haltères et les deux chaussures dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 2. Développé couché décliné prise serrée

Image de référence : `tri-14-developpe-decline-prise-serree-v9.jpg`.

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

Image de référence : `tri-15-extensions-halteres-plat-v5.jpg` (fichier de la fiche, en attente de la retouche décrite plus haut).

```
Même athlète, même salle, même cage et même lumière que l'image de référence. Pars de la position de l'image.

Extensions de triceps allongé sur un banc plat, vu de profil légèrement décalé, la tête vers la gauche, une jambe fléchie et l'autre presque tendue, les deux pieds au sol. La barre horizontale de la cage reste fixée derrière les coudes, à hauteur de coude ; les coudes restent devant elle et ne passent jamais derrière.

Chaque main tient son propre haltère court. Les deux haltères restent nettement séparés et ne se touchent jamais.

Pliage des coudes en trois secondes pour descendre les deux haltères vers la tête, quart de répétition en bas, puis extension en une seconde sans verrouiller les coudes. Les bras restent verticaux, les coudes ne s'écartent pas.

Vue de profil légèrement décalée, banc entier, les deux haltères distincts, la tête et les deux pieds dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orange ; rien sur les pectoraux, rien sur le torse. Aucun texte, aucune deuxième personne, aucun doigt en plus.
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

## Réserves à inscrire dans les fiches lors de la réception

- **Extensions haltères incliné** : le banc de l'image est à environ 45 degrés, la fiche demande 30. Consigne à rappeler dans la voix.
- **Développé décliné** : la charge et la largeur de prise exactes ne sont pas mesurables sur l'image ; rappeler « prise serrée, largeur d'épaules ».
- **Extensions haltères plat** : le quart de répétition en bas (méthode 1 1/4) ne peut pas être montré par une image fixe, seulement demandé dans le prompt vidéo.
- **Extensions poulie** : la fiche ne précise pas la poignée ; garder la même que sur l'image pour rester cohérent.
- Aucune de ces fiches ne doit recycler une vidéo existante : `extension-triceps-a-la-poulie` et `pushdown-triceps-cable` ont déjà leur clip, ne pas les partager.
