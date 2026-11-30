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
| Extensions haltères incliné | `tri-11-extensions-halteres-incline-v5.jpg` | `5be7bf8a0ce546d3dc39f3b39fd6bdea42b59749471fd66e87eced2d45a0ba9a` |
| Développé décliné prise serrée | `tri-14-developpe-decline-prise-serree-v6.jpg` | `6085171cd25a0754647d74d0ad9ea97420b7a42b301a0e73fe8410516e7a1151` |
| Extensions haltères plat | `tri-15-extensions-halteres-plat-v3.jpg` | `8aa7f8fe11e0544c8af20b88f50a883af76739f6e3f0c46496f43ec86c1cc4b8` |
| Extensions triceps poulie | `tri-17-extensions-triceps-poulie-v3.jpg` | `1807962de697c41e2a7127905a2347204ff3bca80f4fc73fae9412b7e1677961` |

## Défauts constatés sur mes propres essais

1. **Extensions haltères incliné** :
   - v1 : haltères à vis avec longue tige filetée qui traverse les mains, disques flottants au-dessus des poignées.
   - v2 : même défaut de tige, et un haltère passe devant le visage.
   - v3 : haltères corrects et cinq doigts lisibles, mais vue de face et tiges encore visibles. Yanis a demandé de la refaire.
   - v4 : passage en **profil** — les deux haltères se superposent en un seul bloc et la main se fond dedans. Rejetée.
   - **v5 retenue** : trois-quarts face, **deux haltères nettement séparés** de part et d'autre de la tête, un disque rond à chaque extrémité, cinq doigts lisibles sur la main du premier plan, coloration des deux triceps. Réserve : la main du bras du fond est en partie masquée par le triceps, et le dossier paraît plus redressé que les 30 degrés de la fiche.
2. **Développé décliné prise serrée** :
   - v1 : **la barre était sous le banc**, dans le vide. Rejetée.
   - v2 : barre correcte, mais **aucune cage** autour du banc. Rejetée après la demande de Yanis.
   - v3 : cage ajoutée et barre longue correcte, mais **les deux disques se chevauchaient en un bloc**, une main tenait le disque au lieu de la barre, et la coloration était posée sur le pectoral. Rejetée par Yanis.
   - v4 : barre longue, deux disques bien séparés, deux mains sur la barre, cage complète. **Seul défaut : coloration sur l'aisselle et le grand dorsal.**
   - v5 : tentative de recoloration par retouche de v4. **La coloration n'a pas bougé** : le modèle ignore une consigne de couleur seule. Rejetée.
   - **v6 retenue** : angle changé (trois-quarts côté tête) pour que **l'arrière des bras soit visible**, coloration posée sur les triceps, barre longue, deux disques séparés, deux mains à cinq doigts sur la barre, cage complète avec ses trous de réglage.
3. **Extensions haltères plat** :
   - v1 : un seul bras tient l'haltère, l'autre main est vide. Rejetée.
   - v2 : un haltère à deux mains, mais **vue de face**. Yanis a demandé **le profil**. Rejetée.
   - **v3 retenue** : **vue de profil complète**, tête à gauche, une seule épaule et un seul bras au premier plan, haltère compact tenu à deux mains au-dessus du front, l'autre bras visible derrière.
4. **Extensions triceps poulie** :
   - v1 : bras tendu, câble qui remonte sans logique. Rejetée.
   - v2 : coude fléchi et câble visible, mais **le câble venait du vide**, sans machine : l'athlète semblait tirer une ficelle suspendue. Yanis l'a refusée.
   - **v3 retenue** : **la machine est complète et construite** — bâti à montants verticaux, colonne de charges empilées avec goupilles, poulie ronde en haut du bâti, câble tendu qui suit le bâti jusqu'à la poignée. Le pied du bâti touche le sol.
## Règle de continuité visuelle

Identique aux lots précédents. Ne jamais écrire « salle claire » ni « sol gris » seul : cette formule fait dériver le générateur vers un studio blanc et un autre athlète. Toujours joindre `vague1-biceps-01-curl-ez.jpg` en image 1, écrire « garde exactement le même athlète / la même salle et la même lumière que la référence » puis décrire le geste seulement.

Deux ajouts tirés de ce lot :

- **Décrire les mains dans le prompt.** Sans « cinq doigts fins et séparés, aucun doigt ne fusionne avec la charge », le générateur fond la main dans la barre ou l'haltère.
- **Décrire le matériel.** « Haltère court avec un disque à chaque extrémité, sans longue tige filetée » évite les vis qui traversent les mains.

## Prompts vidéo à coller

Chaque prompt doit **joindre l'image retenue de la fiche** comme référence, jamais repartir d'un texte seul.

### 1. Extensions triceps haltères incliné

Image de référence : `tri-11-extensions-halteres-incline-v5.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Extensions de triceps assis sur banc incliné à 30 degrés, dos plaqué au dossier, deux pieds à plat au sol.

Les deux mains tiennent chacune un haltère court au-dessus de la tête, coudes pliés à angle droit et pointés vers le plafond : plier les coudes en trois secondes pour descendre les haltères derrière la tête, sans bouger les bras, puis tendre en une seconde sans verrouiller les coudes. Les deux haltères restent à côté de la tête, jamais devant le visage.

Vue de trois-quarts face, athlète entier, banc, tête, les deux haltères et les deux chaussures dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 2. Développé couché décliné prise serrée

Image de référence : `tri-14-developpe-decline-prise-serree-v6.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Développé couché décliné prise serrée, le banc décliné est installé à l'intérieur d'une cage à squat en acier : deux montants verticaux avec leurs trous de réglage de chaque côté, embases au sol. Garde la cage entière et cohérente dans le cadre.

Allongé sur le banc décliné, tête vers la gauche, tête plus basse que les hanches, deux pieds calés sous le rouleau, dos plaqué au banc.

La barre reste au-dessus de la poitrine, à l'aplomb des épaules, parallèle au sol, avec un disque à chaque extrémité, les deux disques bien séparés ; elle ne passe jamais sous le banc ni derrière la tête. Mains rapprochées à largeur d'épaules, coudes serrés près du corps, de sorte que l'arrière des bras reste visible.

Descendre la barre en trois secondes jusqu'à environ vingt centimètres des pectoraux, sans la poser, puis pousser en une seconde sans verrouiller les coudes.

Vue de trois-quarts côté tête, cage entière, banc décliné, barre, ses deux disques séparés, tête et pieds entièrement dans le cadre.

Coloration : triceps seulement, le muscle de l'arrière du bras entre le coude et l'épaule, en rouge-orangé ; rien sur l'aisselle, rien sur le pectoral, rien sur le torse. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 3. Extensions triceps haltères plat

Image de référence : `tri-15-extensions-halteres-plat-v3.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Extensions de triceps allongé sur un banc plat, vu de PROFIL : la tête vers la gauche de l'image, les pieds vers la droite, une seule épaule et un seul bras au premier plan. Dos plaqué, deux pieds à plat au sol.

Les deux mains tiennent un seul haltère court au-dessus du front, coudes pliés à angle droit : plier les coudes en trois secondes pour descendre l'haltère vers la tête, puis marquer un quart de répétition en bas, puis tendre en une seconde sans verrouiller les coudes. L'haltère reste tenu à deux mains tout le long du mouvement.

Vue de profil, athlète entier, banc entier, profil de la tête, haltère et les deux chaussures dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 4. Extensions triceps poulie

Image de référence : `tri-17-extensions-triceps-poulie-v3.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Extension de triceps à la poulie haute, debout de profil, la machine derrière l'athlète à sa gauche dans l'image.

La machine est une vraie poulie haute, entière et construite : bâti en acier à montants verticaux posés au sol sur une embase large, colonne de charges empilées avec ses goupilles, poulie ronde fixée en haut du bâti. Le câble part de cette poulie, reste tendu le long du bâti et va jusqu'à la poignée tenue par la main. Le câble ne part jamais du vide.

Le coude reste collé au corps et immobile, plié à angle droit au départ, l'avant-bras vers l'arrière : tendre le bras en deux secondes vers le bas jusqu'à l'extension complète, sans verrouiller, puis remonter en trois secondes. Le câble reste tendu et visible de la poulie jusqu'à la main. L'autre bras reste le long du corps.

Vue de profil, la poulie, le câble entier, l'athlète entier et ses deux chaussures dans le cadre.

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
