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
| Extensions haltères incliné | `tri-11-extensions-halteres-incline-v9.jpg` | `21eb8bf5557b1b7018e80f4b927d1136c48366fb4e15ac4fd692ee4723bad0a6` |
| Développé décliné prise serrée | `tri-14-developpe-decline-prise-serree-v11.jpg` | `1300120d9d4115241e629da14df4839c9d7558eec847b5ab4d2a6f206ad50cd6` |
| Extensions haltères plat | `tri-15-extensions-halteres-plat-v5.jpg` | `f74a288bd16774f59e4797aaea1d62c103d09c20ea7ca26401541d6c0558dc7b` |
| Extensions triceps poulie | `tri-17-extensions-triceps-poulie-v6.jpg` | `3f0d6b9ba9a434531d7afaa294334dd529ea214d7ca30272ce1a706c8dfed2e0` |

## Défauts constatés sur mes propres essais

1. **Extensions haltères incliné** :
   - v1 à v4 : tiges filetées visibles, puis **les deux haltères se superposent** en profil.
   - v5 : trois-quarts, mais **athlète assis**, dossier trop droit, pas de cage.
   - v6 : cage et barre derrière les coudes, mais **assis à 75 degrés**. Yanis : « combien de degrés ? car là il est assis ».
   - v7 : angle annoncé 30 degrés, rendu encore à 55-60 degrés, **haltères posés sur la barre**.
   - v8 : torse **presque allongé** à 30 degrés au-dessus de l'horizontale, dans la cage. Presque bon, mais Yanis : **« on dirait un développé couché »** — les bras poussaient vers le plafond, la barre passait devant les avant-bras.
   - **v9 retenue** : même banc et même cadre que la v8, mais l'athlète est **au milieu du mouvement d'extension** — coudes pliés à angle droit, **avant-bras partant vers l'arrière**, haltères **derrière la tête**, coudes serrés et pointés vers l'avant. La barre de la cage reste **derrière les coudes**. Coloration des deux triceps.
   - **Leçon** : pour cet exercice il faut décrire **la position des avant-bras**, pas seulement le banc. Sinon le modèle produit un développé.
2. **Développé couché décliné prise serrée** :
   - v1 : barre **sous le banc**. v2 : pas de cage. v3 : disques confondus, main sur le disque, coloration pectoral. v4 : coloration aisselle. v5 : retouche couleur ignorée.
   - v6 : **fesses décollées**, dos en bosse. Yanis : « c'est au niveau du dos que la planche se décline, pas les fesses ».
   - v7 à v9 : bassin à plat mais **décliné peu lisible**, ou **un seul bras levé**.
   - v10 : construite sur une capture de Yanis, mais **inversion de sens** : sa capture est un banc INCLINÉ (tête en haut), et l'image a produit un **développé incliné**. Yanis : « tu fais toujours un développé incliné alors que c'est décliné qui est demandé ».
   - **v11 retenue** : construite **à partir du GIF de la fiche dans l'app** (`public/media/0684d5408ba6e6d2.gif`, copié en `ref-app-decline-barre.jpg`) — même banc décliné, **tête plus basse que les hanches**, rouleau sous les chevilles, même salle, même cadrage de profil — avec l'athlète chromé, la barre tenue à deux mains, les montants de cage ajoutés, coloration des deux triceps.
   - **Règles définitives** : décliné = **tête plus basse que les hanches** ; incliné = tête plus haute. Vérifier le sens du banc **avant** de générer, et partir du GIF de la fiche (`0684d5408ba6e6d2`) qui est la référence juste.
   - **Réserve** : la coloration du bras du fond est large, elle se prolonge un peu sous le bras.

## Règle de continuité visuelle

Identique aux lots précédents. Ne jamais écrire « salle claire » ni « sol gris » seul : cette formule fait dériver le générateur vers un studio blanc et un autre athlète. Toujours joindre `vague1-biceps-01-curl-ez.jpg` en image 1, écrire « garde exactement le même athlète / la même salle et la même lumière que la référence » puis décrire le geste seulement.

Deux ajouts tirés de ce lot :

- **Décrire les mains dans le prompt.** Sans « cinq doigts fins et séparés, aucun doigt ne fusionne avec la charge », le générateur fond la main dans la barre ou l'haltère.
- **Décrire le matériel.** « Haltère court avec un disque à chaque extrémité, sans longue tige filetée » évite les vis qui traversent les mains.

## Prompts vidéo à coller

Chaque prompt doit **joindre l'image retenue de la fiche** comme référence, jamais repartir d'un texte seul.

### 1. Extensions triceps haltères incliné

Image de référence : `tri-11-extensions-halteres-incline-v9.jpg`.

```
Même athlète, même salle, même cage et même lumière que l'image de référence. Pars de la position de l'image.

Extensions de triceps assis sur banc incliné à 30 degrés, dossier presque droit, dos plaqué, deux pieds à plat au sol et écartés. Le banc reste dans la cage à squat, et la barre horizontale reste fixée entre les montants juste derrière les coudes : les coudes ne passent jamais derrière cette barre, ils restent devant elle pendant tout le mouvement.

Les deux mains tiennent chacune un haltère court, coudes pointés vers le plafond : plier les coudes en trois secondes pour descendre les deux haltères derrière la tête, sans bouger les bras, puis tendre en une seconde sans verrouiller les coudes. Les deux haltères restent séparés de part et d'autre de la tête, jamais devant le visage.

Vue de trois-quarts face, cage et barre visibles, athlète entier, banc, les deux haltères et les deux chaussures dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 2. Développé couché décliné prise serrée

Image de référence : `tri-14-developpe-decline-prise-serree-v11.jpg`.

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
