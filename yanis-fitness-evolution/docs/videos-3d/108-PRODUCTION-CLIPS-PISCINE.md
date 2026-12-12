# Production des clips piscine — le dossier de travail

**Une ligne par mouvement : l'image à utiliser, le prompt à coller, le fichier à rendre.**
Rien d'autre à chercher. Les essais rejetés sont en fin de document, ne pas les reprendre.

Référence de départ de toutes les images : `pool-reference-video.jpg` (plan du clip de marche aquatique validé par Yanis). Jamais un GIF.

## Le tableau à suivre

Règle de coloration (rappelée le 09/12 par Yanis) : **les cinq mouvements portent une coloration rouge, mobilité et étirements compris.** Les images de référence sont argentées, sans couleur : c'est le prompt qui doit ajouter la teinte rouge à l'endroit qui travaille. Même rouge franc partout, pour que l'app se lise d'un seul coup d'œil.

| # | Mouvement | Image de référence retenue | Fichier vidéo à rendre | Coloration | État |
| --- | --- | --- | --- | --- |
| 1 | Nage à l'élastique (nage statique + nage douce) | `pool-nage-elastique-v2.jpg` | `nage-elastique.mp4` | **rouge** sur les côtés du dos | **livré le 09/12**, intégré |
| 2 | Mobilité épaules dans l'eau | `pool-mobilite-epaules-eau-v2.jpg` | `pool-mobilite-epaules.mp4` | **rouge** sur les deux épaules | **livré le 12/12**, intégré |
| 3 | Mobilité hanches et chevilles dans l'eau | `pool-mobilite-hanches-eau-v2.jpg` | `pool-mobilite-hanches.mp4` | **rouge** sur la cuisse et la cheville | **livré le 12/12**, intégré |
| 4 | Étirements au bord | `pool-etirements-au-bord-v2.jpg` | `pool-etirements-au-bord.mp4` | **rouge** sur le mollet étiré | **livré le 12/12**, intégré |
| 5 | Retour au calme | `pool-retour-au-calme-v4.jpg` | `pool-retour-au-calme.mp4` | **rouge** sur le dos et les épaules | **livré le 12/12**, intégré |
| 6 | Récupération complète au bord | — | — | aucune | **abandonné**, guide illustré conservé |
| 7 | Crawl sur place | réutiliser `nager-en-continu.mp4` | — | rouge (clip existant) | raccordement au code |
| 8 | Tour aqua — départ | réutiliser `aqua-jogging.mp4` | — | rouge (clip existant) | raccordement au code |

Les 5 fichiers vidéo vont dans `public/videos/`. Le poster est extrait de la première image du clip.

## Réglages communs aux 5 clips

**Rien ne peut dépasser du cadre, et c'est garanti par l'app, pas par le clip.**
Toutes les vidéos sont affichées en `object-fit: contain` (carte d'exercice, chrono, échauffement, visionneuse) : l'app réduit le clip pour le faire tenir en entier, elle ne rogne jamais les bords. Un clip carré reste carré, un clip large reste large, aucun membre ne sort.

Le seul vrai risque est l'inverse : un clip trop allongé ou trop large devient petit dans la carte du chrono. Les clips piscine déjà en production donnent les gabarits à respecter :

| Clip existant | Dimensions |
| --- | --- |
| marche-aquatique, aqua-jogging | 640×496 |
| nager-en-continu | 640×608 |
| ciseaux-au-bord | 576×640 |

- **Format** : l'un de ces trois gabarits, au choix selon le cadrage. Portrait serré (576×640) pour les plans buste, paysage (640×496) pour les plans larges. H.264, **sans son**.
- **Durée** : 5 secondes, comme les clips existants. Boucle propre : le dernier plan doit enchaîner sur le premier.
- **Compter les répétitions dans ces 5 secondes.** Un cycle lent de bras ou une poussée d'étirement prend environ 1,5 à 2 secondes : on ne peut donc pas demander « huit secondes de tenue », « trois fois » ou « quatre cercles » dans un clip de 5 secondes. Tout prompt qui promet plus que ce que 5 secondes contiennent produit un clip accéléré ou un clip qui ne boucle pas. Chaque prompt ci-dessous est déjà calibré sur 5 secondes.
- Une seule prise, pas de montage, pas de coupe, pas de texte à l'écran.
- Le mouvement doit être visible en entier : **animation, pas une pose tenue**.
- **Cadrage** : laisser une marge de dix centimètres autour du corps. C'est cette marge qui protège des arrondis de la carte, pas le format.

Contrôle automatique avant intégration : `node scripts/verifier-clips-piscine.mjs` lit les dimensions, la durée et la piste audio de chaque clip déposé dans `public/videos/` et signale tout écart.

---

## 1. Nage à l'élastique

Image : `pool-nage-elastique-v2.jpg`

```
Reprendre exactement le lieu, la lumière, le bassin et l'athlète de l'image de référence : même piscine, même carrelage bleu-vert, même eau translucide où l'on voit le fond, même carrure, même peau claire et lisse au ton argenté, même casquette noire à visière.

Il porte un short de bain noir couvrant tout le bassin et les fesses. La ligne d'eau est une fine ondulation claire.

Vue de PROFIL STRICT, caméra à hauteur de la ligne d'eau, athlète entier dans le cadre, de la casquette aux pieds, aucun membre coupé.

Le nageur est allongé à plat, à l'horizontale, le corps entier juste sous la surface, aligné de la tête aux talons, comme une planche. Les deux jambes sont TENDUES et SERRÉES l'une contre l'autre, cuisses collées, pieds tendus, chevilles souples. Elles ne s'écartent jamais, ne se plient jamais, ne descendent jamais vers le fond.

Un seul bras travaille sous l'eau : la main entre devant l'épaule et tire le long du corps. L'autre bras revient au-dessus de la surface, coude levé plus haut que la main, main visible hors de l'eau.

La tête est dans l'axe du corps, le visage tourné sur le côté, la joue au ras de l'eau, la bouche hors de l'eau, visible.

Un élastique orange relie sa taille à un point fixe sur le bord derrière lui : tendu, en ligne droite, il ne passe pas entre les jambes et ne s'enroule pas.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Deux mouvements en même temps, jamais l'un sans l'autre :

1. Les JAMBES BATTENT SANS INTERRUPTION, du début à la fin du clip, sans jamais s'arrêter. Battement continu et régulier, six battements par seconde environ, amplitude bien visible de trente centimètres : une jambe monte, l'autre descend, puis l'inverse, en alternance. Le mouvement part de la hanche, les genoux restent presque tendus, les pieds fouettent légèrement. Les cuisses restent serrées, les jambes ne s'écartent pas, ne s'ouvrent pas en ciseaux, ne se plient pas.
2. Quatre cycles de bras complets, en boucle.

Le nageur n'avance pas d'un centimètre : les pieds restent au même endroit malgré le battement.

Ce qui ne bouge pas : les hanches restent hautes à la surface, le corps reste rigoureusement droit, aucune cambrure, les cuisses restent collées.

Ce qu'il ne fait pas : il ne cesse pas de battre des jambes, il ne fait pas de ciseaux avec les jambes, il ne plie pas les genoux, il ne donne pas de coup de pied de brasse.

Coloration : une teinte ROUGE FRANCHE et saturée sur un côté du dos, sous l'omoplate, qui s'estompe en halo doux, arrêt net à la taille. Rien sur les bras, rien sur les jambes, rien sur le short.
```

## 1 bis. Le clip livré, contrôlé le 09/12

Yanis a déposé `1796789487176.mp4` à la racine du dépôt. Renommé `public/videos/nage-elastique.mp4`, sans son (l'original en avait une piste AAC), poster extrait de la première image.

Mesures et vérifications faites image par image :

| Contrôle | Résultat |
| --- | --- |
| Format | **640×608**, gabarit existant (`nager-en-continu`), H.264, 24 fps |
| Durée | **5,04 s**, boucle : l'écart première/dernière image est du même ordre que sur les clips déjà en service |
| Son | piste AAC présente dans le fichier déposé → **retirée** |
| Jambes | battement **continu et alterné** sur tout le clip, amplitude mesurée **62 px** (≈ 37 cm à l'échelle du bassin), cuisses serrées, genoux quasi tendus |
| Bras | quatre cycles complets, retour au-dessus de l'eau visible, coude levé |
| Tête | joue au ras de l'eau, bouche hors de l'eau, casquette noire |
| Élastique | orange, tendu en ligne droite, visible sur 119 images sur 121 |
| Rouge | **dos, sous l'omoplate**, halo doux, arrêt net à la taille. Cadre du rouge : y 258-359, donc au-dessus de la ligne d'eau. Rien sur les bras, rien sur les jambes |
| Marges | corps entier dans le cadre, **aucun membre coupé**. À deux instants (0,50 s et 1,83 s), la main effleure les 8 dernières colonnes sans être tronquée : voir la réserve ci-dessous |

Réserves à écrire dans la consigne (fait dans `step-videos.js`) :

- **un seul bras visible à la fois** : le retour de l'autre bras passe sous le corps, on ne le voit pas remonter hors de l'eau ;
- **battement lent** : environ une jambe qui monte pendant que l'autre descend, 37 cm d'amplitude, pas un battement de sprint ;
- la main avant **effleure le bord droit du cadre** à deux reprises, sans être coupée.

Mouvements du programme couverts par ce clip (vérifié par test) : `Nage statique (à l'élastique)`, `Nage statique douce`, `Nage statique Z2`, `Nage statique Z2/Z3`.

## 2. Mobilité épaules dans l'eau

Image : `pool-mobilite-epaules-eau-v2.jpg`

```
Reprendre exactement le lieu, la lumière, le bassin et l'athlète de l'image de référence : même piscine, même carrelage bleu-vert, même eau translucide où l'on voit le fond, même carrure, même peau claire et lisse au ton argenté, même casquette noire à visière.

Il porte un short de bain noir couvrant tout le bassin et les fesses. La ligne d'eau est une fine ondulation claire.

Vue de FACE, caméra à hauteur de poitrine, athlète entier jusqu'à la taille dans le cadre.

L'athlète est debout dans l'eau, de face, buste droit, épaules basses et relâchées. Ses deux bras sont tendus et écartés sur les côtés, à hauteur d'épaule, les coudes tendus, les paumes vers le bas, les mains ouvertes, les doigts allongés. Les deux bras sont parfaitement symétriques, à la même hauteur. L'eau arrive au niveau des pectoraux et les avant-bras sont sous la surface.

ANIMATION À FAIRE, PAS UNE POSE TENUE : trois cercles complets de chaque bras, lents, trente centimètres de rayon, toujours vers l'avant, les deux bras ensemble et parfaitement symétriques, sans jamais s'arrêter entre deux cercles. Le troisième cercle se termine exactement là où le premier a commencé, pour que le clip boucle. En cinq secondes.

Ce qui ne bouge pas : le buste reste droit et immobile, il ne se balance pas, les épaules ne montent pas, les coudes restent tendus, la tête reste droite.

Ce qu'il ne fait pas : il ne lève pas les bras au-dessus de la tête, il ne plie pas les coudes, il ne touche pas le bord, il ne nage pas, il ne fait pas un bras puis l'autre, il ne change pas de sens en cours de route.

Coloration : une teinte ROUGE FRANCHE et saturée sur les DEUX ÉPAULES en même temps — le sommet de l'épaule et le deltoïde, des deux côtés, en halo doux qui s'estompe vers le bras et vers le cou. C'est là que le travail se fait quand les bras tournent. Rien sur les pectoraux, rien sur les avant-bras, rien sur le ventre, rien sur les jambes, rien sur le short.
```

## 3. Mobilité hanches et chevilles dans l'eau

Image : `pool-mobilite-hanches-eau-v2.jpg`

```
Reprendre exactement le lieu, la lumière, le bassin et l'athlète de l'image de référence : même piscine, même carrelage bleu-vert, même eau translucide où l'on voit le fond, même carrure, même peau claire et lisse au ton argenté, même casquette noire à visière.

Il porte un short de bain noir couvrant tout le bassin et les fesses. La ligne d'eau est une fine ondulation claire.

Vue de PROFIL, caméra à hauteur de taille, athlète entier dans le cadre, de la casquette aux PIEDS, les pieds bien visibles parce que les cercles de cheville font partie du mouvement.

L'athlète est debout dans l'eau sur la jambe gauche, tendue, le pied au sol. La jambe droite est levée devant lui, genou plié à angle droit, cuisse à l'horizontale, tibia vertical, pied relâché. Le buste est droit et immobile, les bras le long du corps, les épaules basses, la tête droite.

ANIMATION À FAIRE, PAS UNE POSE TENUE, en deux temps qui s'enchaînent dans les cinq secondes :
1. Le genou levé décrit DEUX cercles lents de vingt centimètres de rayon vers l'extérieur.
2. La jambe se pose, puis la même jambe se tend devant, pied décollé du sol, et le pied décrit TROIS cercles de cheville complets, pointe vers le sol puis vers le haut.
Puis on revient exactement à la position de départ, pour que le clip boucle.

Ce qui ne bouge pas : le buste reste droit, la jambe d'appui reste tendue, le bassin ne bascule pas, les bras ne bougent pas.

Ce qu'il ne fait pas : il ne touche pas le bord, il ne s'accroupit pas, il ne nage pas, il ne lève pas les bras.

Coloration : une teinte ROUGE FRANCHE et saturée à DEUX endroits seulement — 1. la HANCHE de la jambe levée, sur le côté extérieur, là où le genou décrit ses cercles ; 2. la CHEVILLE et le mollet de la jambe tendue, là où le pied décrit ses cercles. En halo doux. Rien sur le buste, rien sur les bras, rien sur l'autre jambe, rien sur le short.
```

## 4. Étirements au bord

Image : `pool-etirements-au-bord-v2.jpg`
Réserve de l'image : une seule main est sur la margelle, l'autre est le long du corps. Ce n'est pas gênant pour un étirement du mollet, la consigne ne parle que du talon contre la paroi.

```
Reprendre exactement le lieu, la lumière, le bassin et l'athlète de l'image de référence : même piscine, même carrelage bleu-vert, même eau translucide où l'on voit le fond, même carrure, même peau claire et lisse au ton argenté, même casquette noire à visière.

Il porte un short de bain noir couvrant tout le bassin et les fesses. La ligne d'eau est une fine ondulation claire.

Vue de TROIS QUARTS, caméra à hauteur de l'eau, athlète entier dans le cadre.

Étirement du mollet, au bord : l'athlète est debout dans l'eau, à côté de la paroi, tourné vers elle. Son pied droit est posé à plat contre le carrelage de la paroi, talon contre la paroi, la jambe droite tendue devant lui. Sa jambe gauche est fléchie, pied au sol. Sa main droite est posée à plat sur la margelle, bras tendu, épaules basses. Le buste est légèrement penché vers l'avant, vers la paroi.

ANIMATION À FAIRE, PAS UNE POSE TENUE, dans les cinq secondes : la position de départ est tenue une seconde, puis le talon pousse doucement contre la paroi pendant deux secondes, puis il relâche pendant une seconde, puis il repousse une dernière fois. Le mouvement est lent et continu, jamais saccadé, et le talon ne quitte jamais le mur. Le clip boucle sur la position de départ.

Ce qui ne bouge pas : la jambe droite reste tendue, le talon reste collé à la paroi, la main ne lâche pas la margelle, le dos reste droit.

Ce qu'il ne fait pas : il ne plie pas la jambe tendue, il ne tire pas sur son pied avec la main, il ne nage pas.

Coloration : une teinte ROUGE FRANCHE et saturée uniquement sur l'arrière du MOLLET de la jambe tendue contre la paroi, du talon jusqu'au-dessous du genou, en halo doux qui s'estompe sur les côtés. C'est le muscle qui travaille. Rien sur l'autre jambe, rien sur les fesses, rien sur le dos, rien sur les bras, rien sur le short.
```

## 5. Retour au calme

Image : `pool-retour-au-calme-v4.jpg` (refaite le 09/12 : vraie **glisse de brasse**, jambes tendues, bras devant, rouge sur le dos seulement)

```
Reprendre exactement le lieu, la lumière, le bassin et l'athlète de l'image de référence : même piscine, même carrelage bleu-vert, même eau translucide où l'on voit le fond, même carrure, même peau claire et lisse au ton argenté, même casquette noire à visière.

Il porte un short de bain noir couvrant tout le bassin et les fesses. La ligne d'eau est une fine ondulation claire, elle ne coupe pas le personnage en deux.

Vue de TROIS QUARTS depuis le côté, caméra à hauteur de la ligne d'eau, athlète entier dans le cadre, de la casquette aux pieds.

Le nageur est à plat sur l'eau, à l'horizontale, aligné de la tête aux talons. Le torse et le visage sont hors de l'eau. Les bras sont TENUS DEVANT, tendus, parallèles, mains jointes paume contre paume, collés près des oreilles comme une flèche : c'est la glisse de la brasse. Les jambes sont TENDUES et SERRÉES, cuisses collées, genoux presque droits, pieds pointés vers l'arrière. La tête est basse entre les bras, dans l'axe, le visage détendu et visible.

ANIMATION À FAIRE, PAS UNE POSE TENUE, un seul cycle de brasse très lent dans les cinq secondes :
1. Depuis la glisse, les mains s'écartent vers l'extérieur et les bras s'ouvrent jusqu'à la largeur des épaules, paumes qui s'orientent vers l'extérieur.
2. Les coudes se plient, les mains se rapprochent sous la poitrine, tandis que les genoux se fléchissent et remontent légèrement vers le bassin.
3. Les bras repartent devant et se rejoignent, les jambes se tendent et se serrent de nouveau : retour exact à la position de l'image, pour que le clip boucle.

Ce qui ne bouge pas : aucun effort, aucune accélération, les épaules restent basses, le visage reste hors de l'eau et détendu, le corps reste à l'horizontale.

Ce qu'il ne fait pas : il ne tourne pas la tête sur le côté pour respirer, il ne fait pas de crawl, il n'a jamais les jambes écartées, il ne s'éclabousse pas, il ne s'arrête pas au bord.

Coloration : la teinte ROUGE FRANCHE de l'image de référence sur le dos et l'arrière des épaules reste EXACTEMENT la même place pendant tout le cycle, sans scintiller ni s'effacer, avec un arrêt net à la taille. Rien sur les bras tendus devant, rien sur les mains, rien sur le ventre, rien sur les jambes, rien sur le short.
```



---

## Les images colorées (09/12)

Les images d'origine sont argentées : le rouge n'existe pas dessus. Les quatre images ci-dessous sont les versions **colorées**, retouchées une par une et contrôlées à l'œil avant livraison.

| Mouvement | Image à utiliser | Rouge posé sur | Réserve |
| --- | --- | --- | --- |
| Mobilite épaules | `pool-mobilite-epaules-eau-v2.jpg` | sommet des deux épaules | 🟢 propre, rien d'autre touché |
| Mobilité hanches | `pool-mobilite-hanches-eau-v2.jpg` | cuisse de la jambe levée + bas du mollet d'appui | la hanche elle-même est sous le short : le rouge est sur la cuisse, c'est le même travail |
| Étirements au bord | `pool-etirements-au-bord-v2.jpg` | arrière du mollet tendu | 🟢 propre |
| Retour au calme | `pool-retour-au-calme-v4.jpg` | dos et arrière des épaules | rouge posé sur l'épaule visible, le bras tendu reste argenté |

Essais écartés pour le retour au calme : `pool-retour-au-calme-v1.jpg` et `-v2.jpg` (jambes pliées, position de brasse peu lisible), `pool-retour-au-calme-v3.jpg` (genoux pliés et rouge qui débordait sur le bras tendu).

Essais écartés : `pool-mobilite-epaules-eau-v1-rouge.jpg` (rouge débordant sur les pectoraux et halo brun sur le haut du dos), `pool-mobilite-hanches-eau-v1-rouge.jpg` et `-rouge-v2.jpg` (le rouge bavait sur le short noir).

## Les quatre clips du 12/12, contrôlés

Fichiers déposés à la racine du dépôt, renommés, **piste AAC retirée** (les quatre en avaient une, l'app est muette), poster extrait de la première image.

| Mouvement | Fichier reçu | Dimensions | Ce que montre le clip | Réserve écrite dans la consigne |
| --- | --- | --- | --- | --- |
| Mobilité épaules | `1797058992621` | 592×640 | Cercles de bras complets, épaules rouges, corps dans l'eau jusqu'aux pectoraux | cercles **courts et rapides**, à élargir soi-même |
| Mobilité hanches | `1797059621745` | 592×640 | Genou levé qui décrit ses cercles, puis cheville | reste sur **une seule jambe** |
| Étirements au bord | `1797059793453` | 416×640 | Talon contre la paroi, poussée lente, mollet rouge | poussée **courte**, à amplifier |
| Retour au calme | `1797060101079` | 640×624 | Un cycle de brasse complet, dos rouge | **genoux très fléchis** au milieu du cycle |

Formats hors des trois gabarits historiques (640×496, 640×608, 576×640) mais l'app les affiche en `object-fit: contain` : aucun membre n'est coupé. Le 416×640 est le plus étroit, il apparaîtra un peu plus petit dans la carte.

Réserve commune : le filigrane **PixVerse.ai** est présent en haut de chaque clip, comme sur tous les clips existants de l'app.

## Essais rejetés — ne pas reprendre

| Fichier | Pourquoi il est rejeté |
| --- | --- |
| `pool-nage-elastique-v1.jpg` | Jambes écartées, bras qui plonge vers le fond : le corps est cassé. |
| `pool-recuperation-au-bord-v1.jpg` | La main flotte au-dessus de la margelle, le bras traverse l'eau pour l'atteindre. |
| `pool-recuperation-au-bord-v2.jpg` | Un bras traverse la poitrine, une main en trop sur le ventre. |
| `pool-recuperation-au-bord-v3.jpg` | Les mains reposent sur l'eau, la margelle reste derrière l'athlète. |

Trois passes sur la récupération au bord, trois échecs de prise : le générateur ne tient pas « avant-bras à plat sur la margelle » sur un plan buste. Le guide illustré reste la démonstration de ce mouvement.

## Ce qui se fait dans le code, sans image

- **Crawl sur place** → `nager-en-continu.mp4`, avec réserve écrite : le clip ne montre pas la résistance de l'élastique.
- **Tour aqua — départ** → le clip du mouvement qui suit (aqua-jogging, montées de genoux…), avec réserve : le clip ne montre pas le départ.

## L'elliptique, à part

5 étapes, référence salle et non piscine : mise en route, fractionné, récupération active, retour au calme, transition. Aucune image faite à ce jour.
