# Lot 103 — Les 4 dernières fiches sans clip

État vérifié dans le code (`videoFor`), pas de mémoire, après la 1.25.0 : **196 fiches filmées sur 209**. Les quatre restantes, et rien d'autre :

| Fiche | Muscle | Matériel | Prescription | Image de référence |
| --- | --- | --- | --- | --- |
| `abduction-hanche-debout-a-la-poulie` et ses 8 variantes | moyen fessier | poulie, élastique, machine | 15/côté · `2011` · 45 s | lot 98, 5 images déjà produites |
| `back-extension-45-prise-snatch` | lombaires | poids du corps | 3 × 10-12 · `3010` · 60 s | **`lom-back-extension-45-v3.jpg`** (ce lot) |
| `developpe-halteres-assis-prise-neutre` | épaules avant | haltères, banc | 4 × 8-10 · `3210` · 90 s · 1¼ en bas | **`epa-20-developpe-assis-prise-neutre-v1.jpg`** (ce lot) |
| `developpe-militaire-inertie-depuis-les-pins` | épaules avant | poids du corps | 5 × 6-8 · `3210` · 120 s | **aucune image utilisable** |
| `respiration-diaphragmatique` | transverse | poids du corps | 60 s · lent | à définir |

Le moyen fessier n'attend plus que les clips : ses 9 fiches sont couvertes par 5 images, documentées dans `98-MOYEN-FESSIER.md`. Rien à regénérer.

## Décision : réutilisation des clips déjà livrés (1.26.0)

Yanis l'a dit et le code le confirme : les deux clips sont déjà dans la bibliothèque de l'APK, sous les fiches voisines. Aucune génération, aucune réutilisation inventée.

| Fiche | Clip réutilisé | Ce que le clip ne montre pas (réserve lue et écrite) |
| --- | --- | --- |
| `developpe-halteres-assis-prise-neutre` | `developpe-halteres-assis-neutre-pronation.mp4` | les mains peu lisibles, la prise neutre tenue du début à la fin, le quart d'amplitude en bas, le tempo 3210 |
| `developpe-militaire-inertie-depuis-les-pins` | `developpe-militaire-debout.mp4` | la barre posée sur les deux sécurités, le contact contrôlé en bas, la pause de deux secondes, le tempo 3210 |

Vérifié image par image avant de raccorder : le clip du développé assis est bien un développé haltères assis, deux haltères courts, paumes qui pivotent en fin de poussée ; le clip du militaire est bien un développé militaire debout, barre en pronation. Dans les deux cas le **contact barre-sécurités** et la **prise neutre tenue** ne sont pas démontrables, d'où la réserve.

Les GIF d'origine (`5d87213f7a64c97e`, `2e64bf2629810e52`) restent sur le disque : ils ne servent plus de démonstration, mais `gif-overrides.js` et les contrôles les exigent encore comme référence du programme.

Couverture après raccordement : **198/209**. Il reste le moyen fessier (9 fiches, 5 images prêtes), la back extension 45 (image prête) et la respiration diaphragmatique.

## Livraison 1.26.0 (commit `f1c485b`)

APK : `https://github.com/Yandevil974/JARVIS-Fitness-Yanis-Emilie.apk/releases/download/v1.26.0-epaules-reutilisees-20261201/yanis-fitness-evolution-1.26.0.apk`
Version **1.26.0 / 209**, 216 Mo, SHA-256 `0b45ca541b0dd2f62f9fd12d4e153e4d29de8a8ae010e43a3a5264894c3cfc1a`.

Nouveau contrôle `scripts/verify-126-apk.mjs` : les deux fiches doivent porter le clip réutilisé, un statut `coached`, une consigne lue de plus de 200 caractères et une réserve qui nomme ce qui n'est pas démontré (`sécurité` pour le militaire, `prise neutre` pour l'assis). Le compte est verrouillé à 198 fiches filmées et 11 au GIF. `verify-current-apk.mjs` a été retourné : il exigeait que ces deux fiches restent **sans** clip, il exige désormais la réutilisation avec le GIF d'origine conservé sur le disque.

## Respiration diaphragmatique — image retenue

Décision prise faute de réponse : la fiche a une image, mais **pas** l'athlète en salle de charge. Assis au sol sur un tapis, jambes croisées, dos droit et détendu, une main à plat sur le bas du ventre, l'autre sur le haut de la poitrine. La coloration marque le bas du ventre, la zone qui se gonfle, pas un muscle à contracter.

| Fiche | Fichier | SHA-256 |
| --- | --- | --- |
| Respiration diaphragmatique | `tra-respiration-diaphragmatique-v1.jpg` | `ec43b33879e646505e8cabb949bfe47e41316c89ee53a4c8c3884d5e3e172749` |

Si cette image ne convient pas, la fiche peut vivre sans : la consigne écrite et lue suffit, et le GIF d'origine reste en repli.

```
Même athlète, même tapis, même salle et même lumière que l'image de référence. Pars exactement de cette position, ne redessine ni le tapis ni la salle.

Respiration diaphragmatique : inspirer par le nez en quatre secondes, le ventre se gonfle sous la main, la poitrine reste presque immobile ; expirer par la bouche en six secondes, le ventre redescend.

Les deux mains ne bougent pas de place, les épaules ne montent pas, le dos reste droit sans se cambrer.

Vue de trois quarts face, athlète entier et tapis dans le cadre.

Coloration : bas du ventre seulement, sous le nombril, en rouge-orangé discret. Rien sur la poitrine, les bras, les cuisses.
```

## Moyen fessier — ce qui reste à filmer

Les cinq images sont prêtes depuis le lot 98, avec leurs prompts courts : `98-MOYEN-FESSIER.md`. Rien à générer. Neuf fiches sont couvertes par cinq clips :

| Clip à tourner | Fiches couvertes |
| --- | --- |
| Clamshell à l'élastique | Clamshell à l'élastique |
| Abduction debout à la poulie | Abduction hanche debout à la poulie, Abduction hanche à la poulie, Abduction poulie myo-reps |
| Abduction assise sur machine | Abduction assise machine, Abduction assise (machine ou élastique), Abduction assise en 1,5 reps |
| Abduction hanche à l'élastique | Abduction hanche à l'élastique |
| Fire hydrant à l'élastique | Fire hydrant à l'élastique |

À vérifier sur chaque clip : le bassin ne roule pas en arrière, la jambe ne monte pas au-delà de 30 à 45 degrés, les mains ne tirent pas la jambe, le buste ne se penche pas pour gagner de l'amplitude.

**Le kickback à la poulie et à l'élastique ne couvre aucune de ces fiches** : c'est une extension de hanche, pas une abduction. Vérifié image par image, la jambe part vers l'arrière, pas sur le côté. Ne pas s'en servir comme substitut.

## Ce qui bloque deux fiches, et pourquoi je ne force pas

**#22 — Développé militaire, inertie depuis les pins.** C'était déjà le point d'arrêt en 1.16.0 : les essais plaçaient les sécurités trop bas ou ne montraient pas le contact barre-pins. Deux essais de plus ce jour donnent le même résultat : le générateur place la barre **dans les mains de l'athlète, à hauteur du menton**, avec les sécurités libres en dessous. L'image ne démontre donc pas l'exercice, et une vidéo construite dessus répéterait le défaut. Les deux fichiers sont supprimés.

Deux issues possibles, à trancher :

1. **Réutilisation** : la trajectoire du développé militaire debout existe déjà (clip #10, partagé avec le test 1RM #23). La fiche garde sa prescription, sa consigne et une réserve disant que l'inertie depuis les pins n'est pas montrée — comme pour le myo-reps et le test 1RM. Aucune nouvelle génération.
2. **Ton clip** : un plan fixe de trois secondes, barre posée sur les deux sécurités à hauteur du front, poussée sans élan, contact contrôlé en bas. C'est le seul cadrage qui prouve le protocole.

**Respiration diaphragmatique.** Aucune image de référence : ce n'est pas un mouvement de charge, la démonstration utile est une main sur le ventre et un buste qui monte, pas un athlète chromé en salle. À décider avant de générer : fiche illustrée (silhouette assise, main sur le ventre) ou fiche sans image, la consigne écrite et lue suffisant.

## Images retenues

| Fiche | Fichier | SHA-256 |
| --- | --- | --- |
| Développé haltères assis, prise neutre | `epa-20-developpe-assis-prise-neutre-v1.jpg` | `322ae089bfaabf10150810d7a31f07fe704dd1783356bdb65c101a77e22278ac` |
| Back extension 45°, prise snatch | `lom-back-extension-45-v3.jpg` | `176fee396fb301df6e4e8ad60127fb09f0eb6ad1eeb88e63b1119f89d1b1a0ca` |

**#20 retenue du premier coup.** Dos plaqué au dossier vertical, deux pieds à plat, deux haltères courts en prise neutre **paumes face à face**, coudes sous les poings, les deux masses nettement séparées, coloration nette sur les deux épaules avant avec arrêt à la clavicule. C'est exactement ce que les tentatives de 1.16.0 rataient (pronation, haltères à axe vertical).

**Back extension v3.** Buste descendu, dos droit sans arrondi, tête dans le prolongement, deux bras croisés, chevilles sous les rouleaux, banc complet. Coloration sur les lombaires seulement, arrêt au-dessus du bassin. Réserve : un seul pied est lisible, l'autre est caché par le banc.

## Prompts vidéo à coller

Prompts courts, règle du lot 98 : une info par ligne, pas de chapitre, pas de liste d'interdits.

### Développé haltères assis, prise neutre

Image de référence : `epa-20-developpe-assis-prise-neutre-v1.jpg`.

```
Même athlète, même banc, même salle et même lumière que l'image de référence. Pars exactement de cette position.

Développé haltères assis, prise neutre : les paumes restent face à face du début à la fin, aucun poignet ne tourne.

Descendre d'un quart d'amplitude sous la position de départ, remonter à la position, puis pousser jusqu'aux bras tendus sans verrouiller les coudes.

Dos plaqué au dossier, fesses sur l'assise, deux pieds à plat, aucune cambrure ajoutée.

Les deux haltères restent séparés, les poings restent fermés, les cinq doigts visibles.

Vue de trois quarts face, athlète, banc et les deux haltères entiers dans le cadre.

Coloration : épaules avant seulement, en rouge-orangé, arrêt à la clavicule et au haut du bras. Rien d'autre de coloré.
```

### Back extension 45°, prise snatch

Image de référence : `lom-back-extension-45-v3.jpg`.

```
Même athlète, même banc, même salle et même lumière que l'image de référence. Pars exactement de cette position.

Descente lente du buste jusqu'à l'étirement du bas du dos, sans arrondir la colonne, puis remontée jusqu'à la ligne du dos, jamais au-dessus de l'horizontale.

La tête reste dans le prolongement de la colonne, les deux bras restent croisés sur la poitrine.

Les deux chevilles ne bougent pas sous les rouleaux, les deux pieds restent sur la plaque, les fesses restent sur le coussin.

Vue de profil, banc entier, les deux rouleaux, athlète et pieds dans le cadre.

Coloration : lombaires seulement, de chaque côté de la colonne au-dessus du bassin, en rouge-orangé. Rien sur les fessiers, les trapèzes, les cuisses ni les bras.
```

## Décompte

Après réception : **198/209** si le moyen fessier est livré (9 fiches d'un coup), **199/209** avec la back extension, **200/209** avec le développé assis. Le développé depuis les pins et la respiration restent à trancher.
