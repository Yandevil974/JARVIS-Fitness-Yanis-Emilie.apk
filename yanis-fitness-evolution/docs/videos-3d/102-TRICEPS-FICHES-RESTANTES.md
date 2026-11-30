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
| Extensions haltères incliné | `tri-11-extensions-halteres-incline-v3.jpg` | `58da7faddd3092217b78eb9bb2267823e35704eb8ebcc5a9f8d12b81cee44ceb` |
| Développé décliné prise serrée | `tri-14-developpe-decline-prise-serree-v2.jpg` | `8f189fef5e35fd48a20e4abff1bd6f122d033620f4b1d6ea579d39fa63249f47` |
| Extensions haltères plat | `tri-15-extensions-halteres-plat-v2.jpg` | `012cffcb0dfa4ae68cb379a202f1b0ce6fec2f5eec7543747e9ec648b5441400` |
| Extensions triceps poulie | `tri-17-extensions-triceps-poulie-v2.jpg` | `9bdec64f1c2fdb152c4b731d4d96523d1143e7c1ec8f3f400bc11b4f586c287b` |

## Défauts constatés sur mes propres essais

1. **Extensions haltères incliné** :
   - v1 : haltères à vis avec longue tige filetée qui traverse les mains, disques flottants au-dessus des poignées.
   - v2 : même défaut de tige, et un haltère passe devant le visage.
   - **v3 retenue** : haltères courts à deux disques ronds, visibles en entier de chaque côté de la tête, cinq doigts lisibles sur chaque main, coloration des deux triceps uniquement.
2. **Développé décliné prise serrée** :
   - v1 : **la barre était sous le banc**, dans le vide, et les mains semblaient pousser le banc par en dessous. Rejetée.
   - **v2 retenue** : barre au-dessus de la poitrine, à l'aplomb des épaules, deux disques visibles, dos plaqué, pieds sous le rouleau, coloration des triceps.
3. **Extensions haltères plat** :
   - v1 : un seul bras tient l'haltère, l'autre main est vide et l'haltère est décentré. Rejetée.
   - **v2 retenue** : un haltère court tenu à deux mains au-dessus du front, les deux coudes à angle droit, coloration des deux triceps.
4. **Extensions triceps poulie** :
   - v1 : la poignée est tenue mais le câble remonte vers la gauche du cadre sans logique et le bras est tendu, pas fléchi. Rejetée.
   - **v2 retenue** : coude collé au corps et plié à angle droit, avant-bras vers l'arrière, câble tendu et visible depuis la poulie, mains à cinq doigts, coloration d'un seul triceps.

## Règle de continuité visuelle

Identique aux lots précédents. Ne jamais écrire « salle claire » ni « sol gris » seul : cette formule fait dériver le générateur vers un studio blanc et un autre athlète. Toujours joindre `vague1-biceps-01-curl-ez.jpg` en image 1, écrire « garde exactement le même athlète / la même salle et la même lumière que la référence » puis décrire le geste seulement.

Deux ajouts tirés de ce lot :

- **Décrire les mains dans le prompt.** Sans « cinq doigts fins et séparés, aucun doigt ne fusionne avec la charge », le générateur fond la main dans la barre ou l'haltère.
- **Décrire le matériel.** « Haltère court avec un disque à chaque extrémité, sans longue tige filetée » évite les vis qui traversent les mains.

## Prompts vidéo à coller

Chaque prompt doit **joindre l'image retenue de la fiche** comme référence, jamais repartir d'un texte seul.

### 1. Extensions triceps haltères incliné

Image de référence : `tri-11-extensions-halteres-incline-v3.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Extensions de triceps assis sur banc incliné à 30 degrés, dos plaqué au dossier, deux pieds à plat au sol.

Les deux mains tiennent chacune un haltère court au-dessus de la tête, coudes pliés à angle droit et pointés vers le plafond : plier les coudes en trois secondes pour descendre les haltères derrière la tête, sans bouger les bras, puis tendre en une seconde sans verrouiller les coudes. Les deux haltères restent à côté de la tête, jamais devant le visage.

Vue de trois-quarts face, athlète entier, banc, tête, les deux haltères et les deux chaussures dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 2. Développé couché décliné prise serrée

Image de référence : `tri-14-developpe-decline-prise-serree-v2.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Développé couché décliné prise serrée : allongé sur le banc décliné, tête plus basse que les hanches, deux pieds calés sous le rouleau, dos plaqué au banc.

La barre reste au-dessus de la poitrine, à l'aplomb des épaules, parallèle au sol, avec les deux disques visibles ; elle ne passe jamais sous le banc ni derrière la tête. Mains rapprochées à largeur d'épaules, coudes serrés près du corps.

Descendre la barre en trois secondes jusqu'à environ vingt centimètres des pectoraux, sans la poser, puis pousser en une seconde sans verrouiller les coudes.

Vue de profil, banc décliné, barre, ses deux disques, tête et pieds entièrement dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 3. Extensions triceps haltères plat

Image de référence : `tri-15-extensions-halteres-plat-v2.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Extensions de triceps allongé sur un banc plat, dos plaqué, deux pieds à plat au sol de chaque côté du banc.

Les deux mains tiennent un seul haltère court au-dessus du front, coudes pliés à angle droit : plier les coudes en trois secondes pour descendre l'haltère vers la tête, puis marquer un quart de répétition en bas, puis tendre en une seconde sans verrouiller les coudes. L'haltère reste tenu à deux mains tout le long du mouvement.

Vue de trois-quarts face, athlète entier, banc, tête, haltère et les deux chaussures dans le cadre.

Coloration : triceps seulement, à l'arrière des deux bras, en rouge-orangé. Aucun texte, aucune deuxième personne, aucun doigt en plus.
```

### 4. Extensions triceps poulie

Image de référence : `tri-17-extensions-triceps-poulie-v2.jpg`.

```
Même athlète, même salle et même lumière que l'image de référence. Pars de la position de l'image.

Extension de triceps à la poulie haute, debout de profil, la poulie derrière l'athlète.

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
