# Piscine, cardio et chronos : les clips à produire

**Commande de Yanis, 03/12/2026 :** tout doit avoir sa vidéo, dans le programme comme dans l'onglet Cardio & piscine, **y compris les exercices chronométrés**. Ce document liste tout ce qui n'en a pas encore, et les prompts de clip pour chaque démonstration.

## État au 03/12 : 2 clips sur 42, 111 noms d'étapes sur 188 couverts

| Livré | Clip | Étapes couvertes |
| --- | --- | --- |
| ✅ | Marche aquatique (`marche-aquatique.mp4`) | 9 noms : échauffement, récupération active, entre les tours, entre les pyramides |
| ✅ | Aqua-jogging (`aqua-jogging.mp4`, de profil) | 20 noms : aqua-jogging, sur place, EFFORT |

Restent 29 familles dont 25 sont des annonces de tour, de tabata, de repos ou des variantes de récupération, qui se rattacheront aux clips déjà produits ou à venir. Les vraies démonstrations encore à produire : déplacements latéraux, montées de genoux, ciseaux au bord, battements de jambes, gainage vertical, talons-fesses, pompes au bord, nage en continu, nage statique, retour au calme, mobilités, étirements et elliptique.

Réserve de ce clip : l'eau est à la taille sur la vidéo, pas à la poitrine. La consigne le dit et demande de chercher un bassin plus profond.

## 1. Ce qui est déjà filmé

| Famille | État |
| --- | --- |
| Bibliothèque d'exercices | 209 fiches sur 209, toutes filmées depuis la 1.30.0 |
| Échauffement guidé (5 étapes) | Filmé, `WARMUP_OVERVIEW` compris |
| Étirements (7 mouvements) | Filmé, `STEP_VIDEOS` |
| Natation : 19 guides (`POOL_GUIDES`) | Illustrés par un GIF, **aucun clip** |
| Cardio : 5 étapes elliptique | Illustrées par un GIF, **aucun clip** |

## 2. Pourquoi 189 noms ne demandent pas 189 clips

Les protocoles comptent 189 noms d'étapes différents, mais 108 d'entre eux sont des **annonces de tour, de palier ou de repos** : « Tour 2/4 — en place », « Tabata 3/3 — en place », « Repos », « Nage en pyramide 1/2 — palier 3/5 », « Récupération — marche aquatique ». Ce ne sont pas des gestes : ils appartiennent au même mouvement que l'étape d'effort qui les précède ou les suit.

Après regroupement, il reste **42 démonstrations réelles**. C'est le nombre de clips à produire. Chaque clip couvre ensuite toutes les étapes qui le nomment, par correspondance de nom, sans modifier le programme.

Les 42 se répartissent en trois familles :

- **28 mouvements de piscine et d'aqua-gym** : sections 4 et 5.
- **5 étapes d'elliptique** : section 6.
- **4 mouvements déjà présents dans la bibliothèque filmée** : fentes, gainage, pompes. Ils seront raccordés par correspondance, sans nouveau clip (section 7).

## 2 bis. Référence visuelle piscine

**Décision du 03/12 : on garde le même athlète et la même piscine que la vidéo validée.** Yanis a validé le lieu et l'athlète par son clip de marche aquatique : c'est **lui** la référence, pas une image générée.

Image de référence extraite de la vidéo validée : `pool-reference-video.jpg` (Marche aquatique, image à 1,2 s). Elle sert de base à tous les prompts piscine.

**Règle absolue, corrigée le 03/12 : on ne joint jamais une image générée comme référence pour un nouveau clip.** Sinon chaque génération redessine le bassin, l'éclairage et le maillot. On joint l'image extraite de la vidéo validée.

Quatre points à écrire dans chaque prompt piscine :

1. **Le short est nommé, avec l'interdiction inverse.** « Short de bain noir couvrant tout le bassin et les fesses, aucune partie du corps n'est nue sous la taille. » Sans cette phrase, le générateur supprime le short et rend l'athlète nu de dos. C'est arrivé le 03/12 sur l'aqua-jogging.
2. **La casquette est exigée, le bonnet interdit.** « Sa casquette de baseball noire à visière, et surtout pas un bonnet de bain. » Sans ça, il change d'identité entre deux clips.
3. **La ligne d'eau est nommée en repère anatomique** (« au niveau des pectoraux »), jamais en pourcentage de cadre.
4. **Le profil est le meilleur cadrage** pour tout mouvement de jambe dans l'eau : il montre le genou levé, l'extension arrière et l'arrière des cuisses en même temps. Le trois quarts ne sert que si le mouvement se fait sur le côté (abduction, déplacements latéraux).
5. **La coloration sous l'eau se lit de profil ou de dos.** Vue de face, l'arrière des cuisses est caché et la couleur glisse sur le devant de la cuisse et le mollet.

## 3. Règle de rédaction## 3. Règle de rédaction, valable pour tous les prompts

Reprise de la règle du 02/12, étendue aux mouvements chronométrés :

1. **ANIMATION À FAIRE, PAS UNE POSE TENUE.** Un mouvement répété montre au moins deux allers-retours complets, avec le retour explicite au point de départ. Un mouvement tenu (gainage, planche, étirement) montre la position, puis 2 secondes de respiration visible, et le relâchement.
2. **Degrés et repères de position**, jamais « montez la jambe » tout court.
3. **Ce qui ne bouge pas** : buste, bassin, épaules. C'est ce qui distingue un geste propre d'un geste approximatif.
4. **Cadrage et plan d'eau** : hauteur d'eau, de face ou de profil, ce qui doit rester dans le cadre.
5. **Coloration** : un seul muscle, arrêt net aux insertions. Rien pour les mouvements d'aqua-gym globaux.
6. **Pas de description du personnage** : l'image de référence s'en charge.

## 4. Natation : les 6 nages et positions dans l'eau

| # | Mouvement | Étapes couvertes |
| --- | --- | --- |
| 1 | Crawl sur place à l'élastique | Nage statique douce, Z2, Z2/Z3, Nage douce, Nage douce sur place |
| 2 | Nager en continu (fractionné, sprint, pyramide) | Nager — fractionné, Nager sprint, Nage en pyramide |
| 3 | Retour au calme | Retour au calme, Retour au calme — nage très douce, Retour au calme + respiration, Retour au calme + mobilité |
| 4 | Battements de jambes au bord | Échauffement — battements au bord, Battements de jambes |
| 5 | Ciseaux au bord | Ciseaux au bord, Ciseaux — mains au bord |
| 6 | Récupération complète au bord | Récup complète — souffler au bord, Récup entre tabatas |

### 4.1 Crawl sur place à l'élastique

```
Piscine, eau calme, bassin vu de profil depuis le bord, hauteur d'eau à mi-bras. Caméra à hauteur de l'eau.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre au moins quatre cycles de bras complets en boucle, sans que le nageur avance d'un centimètre : l'élastique le retient.

Position : corps allongé à l'horizontale, juste sous la surface, tête dans l'axe, regard vers le fond.
Bras droit : entrée de la main devant l'épaule, puis traction sous le corps jusqu'à la cuisse, puis retour aérien coude haut. Le bras gauche fait exactement l'inverse, décalé d'un demi-cycle.
Jambes : battement continu, six battements par cycle de bras, jambes tendues, chevilles souples, amplitude de 30 cm maximum.
Respiration : la tête tourne sur le côté pour souffler tous les trois cycles, puis revient dans l'axe.

Un élastique orange relie la taille du nageur à un point fixe hors de l'eau, sur le bord, derrière lui. Il est tendu en ligne droite, ne passe pas entre les jambes et ne s'enroule pas.

Ce qui ne bouge pas : les hanches restent hautes, à la surface, et le corps reste aligné de la tête aux talons. Aucune cambrure, aucun battement de jambes qui casse l'alignement.

Coloration : les dorsaux des deux côtés seulement, en rouge-orangé, arrêt net à la taille. Rien sur les bras, rien sur les jambes.
```

### 4.2 Nager en continu (fractionné, sprint, pyramide)

```
Piscine, ligne d'eau dégagée, bassin vu de trois quarts depuis le bord, caméra à hauteur de l'eau.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre la nage en déplacement, deux longueurs de cadre, en boucle, à allure soutenue constante.

Position : corps allongé à l'horizontale juste sous la surface, tête dans l'axe.
Bras : traction complète sous le corps, retour aérien coude haut, alternance régulière des deux bras.
Jambes : battement continu, six battements par cycle, chevilles souples.
Respiration : tête qui tourne sur le côté tous les trois cycles, sans relever le menton.

Ce qui ne bouge pas : les hanches restent à la surface, le corps reste aligné, le rythme reste identique du début à la fin du clip. L'allure est soutenue mais propre : aucune dégradation de la technique en fin de clip.

Coloration : les dorsaux et l'arrière des épaules, en rouge-orangé, arrêt net à la taille. Rien sur les bras.
```

### 4.3 Retour au calme

```
Piscine, bassin vu de trois quarts depuis le bord, caméra à hauteur de l'eau, plan large.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre deux longueurs de cadre en nage très lente, puis le nageur s'arrête au bord et respire.

Position : nage sur le dos ou brasse très lente, corps allongé, mouvements amples et lents.
Puis, au bord : une main sur la margelle, épaules basses, trois respirations lentes visibles, épaules qui montent à l'inspiration et descendent à l'expiration.

Ce qui ne bouge pas : aucun effort, aucune accélération. Le rythme respiratoire ralentit visiblement entre le début et la fin du clip.

Coloration : aucune. C'est un retour au calme, pas un exercice musculaire.
```

### 4.4 Battements de jambes au bord

```
Piscine, vu de trois quarts depuis le bord, caméra à hauteur de l'eau, jambes entières dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre vingt secondes de battement continu, en boucle.

Position : allongé sur le ventre, avant-bras posés sur la margelle, tête au-dessus de l'eau, épaules basses.
Jambes : tendues juste sous la surface, battement alterné continu, amplitude de 30 cm, chevilles souples et pointes de pieds relâchées. Le pied droit monte pendant que le pied gauche descend, sans jamais sortir de l'eau.

Ce qui ne bouge pas : le bassin reste à la surface, le dos reste plat, les coudes ne glissent pas sur la margelle, la tête ne se relève pas.

Coloration : les fessiers et l'arrière des cuisses, en rouge-orangé, arrêt net à l'arrière du genou. Rien sur les mollets.
```

### 4.5 Ciseaux au bord

```
Piscine, vu de face depuis le bord opposé, caméra à hauteur de l'eau, jambes entières dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre au moins quatre ouvertures-fermetures complètes en boucle.

Position : dos contre la paroi, deux mains en appui sur la margelle de chaque côté du bassin, buste droit, tête hors de l'eau.
Jambes : tendues devant, à 30 cm sous la surface. Elles s'écartent latéralement sur 60 cm en deux secondes, puis se croisent en repassant par le point de départ, en deux secondes. Chaque jambe repasse par le centre à chaque cycle.

Ce qui ne bouge pas : le buste reste vertical et collé à la paroi, les épaules restent basses, les coudes ne se plient pas, le bassin ne remonte pas vers la surface.

Coloration : les adducteurs et le bas du ventre, en rouge-orangé. Rien sur les cuisses ni sur les bras.
```

### 4.6 Récupération complète au bord

```
Piscine, vu de face depuis le bord, caméra à hauteur de l'eau, plan buste.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre trois respirations complètes, puis le relâchement.

Position : debout ou accroché au bord, une main sur la margelle, épaules sous l'eau.
Inspiration par le nez en deux secondes : les épaules montent légèrement, la poitrine s'ouvre.
Expiration longue par la bouche en quatre secondes : les épaules redescendent, le visage se relâche, la tête s'incline un peu.
Puis le nageur lâche la margelle et laisse les bras flotter.

Ce qui ne bouge pas : aucun mouvement de jambes, aucune nage. Le rythme respiratoire ralentit visiblement entre la première et la troisième respiration.

Coloration : aucune.
```

## 5. Aqua-gym : les mouvements d'effort

| # | Mouvement | Étapes couvertes |
| --- | --- | --- |
| 7 | Marche aquatique | Marche aquatique et toutes ses variantes de récupération |
| 8 | Aqua-jogging | Aqua-jogging, Aqua-jogging sur place, Aqua-jogging — effort |
| 9 | Montées de genoux | Montées de genoux, Montées de genoux — effort |
| 10 | Talons-fesses | Talons-fesses, Talons-fesses — effort |
| 11 | Déplacements latéraux | Déplacements latéraux (4 m) et toutes ses variantes |
| 12 | Gainage vertical au bord | Gainage vertical, Gainage vertical au bord |
| 13 | Pompes au bord | Pompes au bord |
| 14 | Mobilité épaules dans l'eau | Mobilité épaules aquatique |
| 15 | Mobilité hanches et chevilles dans l'eau | Mobilité hanches / chevilles |
| 16 | Étirements au bord | Étirements au bord |
| 17 | Tour aqua — départ | Tour aqua 1/4 à 4/4 — départ |

### 5.1 Marche aquatique

```
Piscine à eau opaque, vue de trois quarts arrière depuis le bord. La ligne d'eau passe au niveau des pectoraux ; tout ce qui est au-dessous est immergé. Short de bain noir couvrant tout le bassin, aucune partie du corps nue sous la taille. Athlète entier dans le cadre, caméra à hauteur de la ligne d'eau.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre six pas complets en boucle, en avançant dans le bassin.

Position : buste droit, épaules basses, regard devant.
Jambes : à chaque pas, le genou monte à hauteur de hanche, la jambe se tend devant puis pousse l'eau vers l'arrière. Le pied se pose à plat, sans glisser.
Bras : opposition franche, coudes pliés à 90 degrés, mains ouvertes qui poussent l'eau.

Ce qui ne bouge pas : le buste ne se penche pas en avant, les épaules ne remontent pas, le bassin reste dans l'axe.

Coloration : les deux fessiers et l'arrière des deux cuisses seulement, en rouge-orangé, arrêt net au pli du genou. Aucune couleur sur le devant des cuisses, aucune sur les mollets, aucune sur le short.
```

### 5.2 Aqua-jogging

**Image** : `pool-aqua-jogging-v4.jpg` — SHA-256 `e4e746f396e98e0c8d571c0324150028022abee588356483b3a327be73658e97`. Générée depuis `pool-reference-video.jpg`, l'image extraite de la vidéo validée par Yanis. **Cadrage de profil** (choix de Yanis, 03/12) : c'est le seul qui montre à la fois le genou levé devant, l'extension arrière de l'autre jambe et l'arrière des cuisses.

```
Reprendre exactement le lieu, la lumière, le bassin et l'athlète de l'image de référence : même piscine, même carrelage, même eau bleu-vert, même carrure, même casquette noire à visière.

Vue de PROFIL, athlète tourné sur le côté, caméra à hauteur de la ligne d'eau.

L'athlète porte un short de bain noir couvrant tout le bassin et les fesses. Aucune partie du corps n'est nue sous la taille.

La ligne d'eau passe au niveau des pectoraux. L'eau est opaque.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre six foulées complètes en boucle, sur place.

Aqua-jogging de profil : le genou droit monte devant jusqu'à hauteur de hanche, la jambe gauche se déroule complètement vers l'arrière et se tend, pied relâché. Les pieds ne touchent pas le fond. Le bras opposé avance, coude plié à quatre-vingt-dix degrés. Buste droit, très légèrement penché en avant, regard à l'horizontale, épaules basses.

Ce qui ne bouge pas : le buste ne bascule pas en arrière, le corps ne s'assied pas dans l'eau, les jambes ne pédalent pas devant.

Athlète entier dans le cadre, de la casquette aux pieds.

Coloration : l'arrière des deux cuisses en rouge-orangé, arrêt net au pli du genou, visible de profil sur l'arrière de la jambe. Aucune couleur sur les fesses, aucune sur le short, aucune sur le devant des cuisses, aucune sur les mollets, aucune sur le dos, aucune sur les bras.
```
### 5.3 Montées de genoux

```
Piscine, eau à hauteur de poitrine, vu de face, caméra à hauteur de taille, athlète entier dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre huit montées alternées en boucle, sur place.

Position : buste droit, épaules basses.
Jambes : le genou droit monte jusqu'à hauteur de hanche en une seconde, redescend au sol en une seconde ; le genou gauche monte quand le droit descend. Le genou monte devant, pas sur le côté.
Bras : opposés aux jambes, coudes pliés, la main droite monte quand le genou gauche monte.

Ce qui ne bouge pas : le buste ne se penche pas, les épaules ne remontent pas, le bassin ne tourne pas.

Coloration : le bas du ventre et les fléchisseurs de hanche, en rouge-orangé, arrêt net à la hanche. Rien sur les cuisses.
```

### 5.4 Talons-fesses

```
Piscine, eau à hauteur de poitrine, vu de trois quarts arrière, caméra à hauteur de taille.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre huit alternances en boucle, sur place.

Position : buste droit, léger penchement avant, épaules basses.
Jambes : le talon droit remonte vers la fesse droite en une seconde, le genou reste sous la hanche et ne part pas devant ; le talon redescend en une seconde, puis c'est le gauche.
Bras : va-et-vient de course, coudes pliés.

Ce qui ne bouge pas : le buste ne se redresse pas en arrière, le bassin ne bascule pas, les genoux ne montent pas devant.

Coloration : l'arrière des cuisses, en rouge-orangé, arrêt net au pli du genou. Rien sur les fessiers ni les mollets.
```

### 5.5 Déplacements latéraux

```
Piscine, eau à hauteur de poitrine, vu de face, caméra fixe, plan large pour voir le déplacement.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre un aller-retour complet en boucle : quatre pas chassés vers la droite, puis quatre pas chassés vers la gauche.

Position : demi-squat, genoux fléchis à 30 degrés, buste droit, pieds largeur de bassin.
Déplacement : le pied droit s'écarte de 60 cm, le pied gauche le rejoint sans se croiser ; le buste reste à la même hauteur pendant tout le déplacement, sans rebond.
Bras : légèrement écartés pour l'équilibre, coudes souples.

Ce qui ne bouge pas : la hauteur du bassin, l'orientation du buste, la largeur des appuis. Les pieds ne se croisent jamais.

Coloration : le moyen fessier des deux côtés, en rouge-orangé. Rien sur les cuisses.
```

### 5.6 Gainage vertical au bord

```
Piscine, vu de profil depuis le bord, caméra à hauteur d'eau, athlète entier dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Position tenue, puis relâchement : le clip montre la position tenue dix secondes avec deux respirations visibles, puis le relâchement complet, puis la remise en place, en boucle.

Position : dos contre la paroi, avant-bras posés sur la margelle, coudes sous les épaules, corps à la verticale dans l'eau, jambes tendues devant à 30 cm sous la surface.
Respiration : deux respirations lentes et visibles pendant la tenue.

Ce qui ne bouge pas : le corps reste droit, les hanches ne remontent pas vers la surface, le bassin ne se plie pas, les coudes ne glissent pas.

Coloration : le ventre et les obliques, en rouge-orangé, arrêt net à la taille. Rien sur les bras.
```

### 5.7 Pompes au bord

```
Piscine, vu de profil depuis le bord, caméra à hauteur d'eau, buste entier dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre trois pompes complètes en boucle.

Position : face à la margelle, mains posées dessus largeur d'épaules, bras tendus, corps légèrement incliné vers le bord.
Descente : les coudes se plient en deux secondes jusqu'à ce que la poitrine approche de la margelle, coudes à 45 degrés du buste.
Remontée : les bras se tendent en deux secondes, sans verrouiller brutalement les coudes.

Ce qui ne bouge pas : le corps reste gainé et dans l'axe, les hanches ne montent pas, les épaules ne remontent pas vers les oreilles.

Coloration : les pectoraux et l'arrière des bras, en rouge-orangé, arrêt net au coude et à l'aisselle. Rien sur les épaules.
```

### 5.8 Mobilité épaules dans l'eau

```
Piscine, eau à hauteur de poitrine, vu de face, caméra à hauteur de poitrine.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre quatre cercles complets de chaque bras en boucle.

Position : buste droit, bras tendus sur le côté à hauteur d'épaule, sous la surface.
Mouvement : chaque bras décrit un cercle complet de 30 cm de rayon, vers l'avant, en trois secondes. Les deux bras tournent en même temps, puis en opposition.

Ce qui ne bouge pas : les épaules restent basses, le buste ne se balance pas, les coudes restent tendus.

Coloration : aucune.
```

### 5.9 Mobilité hanches et chevilles dans l'eau

```
Piscine, eau à hauteur de poitrine, vu de profil, caméra à hauteur de taille.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre deux mouvements enchaînés, en boucle.

Premier mouvement : une jambe se lève, genou plié à 90 degrés, puis décrit trois cercles de hanche de 20 cm de rayon, vers l'extérieur.
Deuxième mouvement : debout sur une jambe, l'autre jambe tendue devant, le pied décrit cinq cercles de cheville complets, pointe vers le sol, puis vers le haut.

Ce qui ne bouge pas : le buste reste droit et immobile, la jambe d'appui reste tendue, le bassin ne bascule pas.

Coloration : aucune.
```

### 5.10 Étirements au bord

```
Piscine, vu de trois quarts depuis le bord, caméra à hauteur d'eau.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre trois étirements tenus, chacun huit secondes, puis le relâchement, en boucle.

Étirement 1 : mollet, une jambe tendue derrière, talon au sol, jambe avant fléchie, buste droit penché vers l'avant.
Étirement 2 : cuisse avant, main sur la cheville, talon vers la fesse, genoux serrés, bassin en avant.
Étirement 3 : épaule, un bras tendu devant la poitrine, l'autre main le ramène doucement.

Ce qui ne bouge pas : chaque position est tenue sans à-coup, la respiration reste lente et visible, aucun rebond.

Coloration : aucune.
```

### 5.11 Tour aqua — départ

Ce n'est pas un mouvement : c'est l'annonce du début d'un tour. Le clip doit montrer **la position de départ du tour**, immobile, pour que l'écran ne soit jamais vide entre deux efforts.

```
Piscine, eau à hauteur de poitrine, vu de face, caméra à hauteur de taille, athlète entier dans le cadre.

POSITION TENUE, PAS UN MOUVEMENT. Le clip montre l'athlète en place, prêt à partir, pendant cinq secondes, en boucle.

Position : debout, pieds largeur de bassin, genoux légèrement fléchis, buste droit, bras le long du corps, regard devant.
Deux respirations lentes et visibles : les épaules montent à l'inspiration, descendent à l'expiration.

Ce qui ne bouge pas : aucun pas, aucun geste de bras, aucune rotation. Seule la respiration est visible.

Coloration : aucune.
```

## 6. Cardio : l'elliptique

| # | Mouvement | Étapes couvertes |
| --- | --- | --- |
| 18 | Elliptique — mise en route | Elliptique — mise en route |
| 19 | Elliptique — fractionné | Elliptique — fractionné |
| 20 | Elliptique — récupération active | Elliptique — récupération active |
| 21 | Elliptique — retour au calme | Elliptique — retour au calme |
| 22 | Transition | Transition |

### 6.1 Elliptique — mise en route

```
Salle de sport, vu de trois quarts face, caméra à hauteur de taille, machine entière dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE.Le clip montre huit foulées complètes en boucle, à allure facile.

Position : debout sur les pédales, buste droit, épaules basses, regard devant, pieds à plat sur les pédales.
Jambes : les pédales montent et descendent en alternance, genoux légèrement fléchis, amplitude moyenne.
Bras : les poignées mobiles vont d'avant en arrière en opposition avec les jambes, coudes souples.

Ce qui ne bouge pas : le buste reste vertical, les épaules ne remontent pas, les hanches ne balancent pas d'un côté à l'autre.

Coloration : aucune, c'est un échauffement.
```

### 6.2 Elliptique — fractionné

```
Salle de sport, vu de trois quarts face, caméra à hauteur de taille, machine entière dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre dix foulées rapides en boucle, à cadence élevée.

Position : debout sur les pédales, buste légèrement penché en avant, épaules basses, regard devant.
Jambes : cadence rapide, amplitude moyenne, genoux qui restent dans l'axe des pieds.
Bras : tirage franc sur les poignées mobiles, coudes pliés à 90 degrés.

Ce qui ne bouge pas : le buste reste dans l'axe, les épaules ne remontent pas, les pieds ne décollent pas des pédales.

Coloration : aucune.
```

### 6.3 Elliptique — récupération active

```
Salle de sport, vu de trois quarts face, caméra à hauteur de taille, machine entière dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre six foulées lentes en boucle.

Position : debout sur les pédales, buste droit, épaules relâchées, regard devant.
Jambes : cadence lente, amplitude courte, mouvement continu sans à-coup.
Bras : les poignées suivent sans forcer, coudes très souples, épaules qui descendent visiblement.

Ce qui ne bouge pas : la cadence reste lente du début à la fin, aucune accélération, aucun arrêt net.

Coloration : aucune.
```

### 6.4 Elliptique — retour au calme

```
Salle de sport, vu de trois quarts face, caméra à hauteur de taille, machine entière dans le cadre.

ANIMATION À FAIRE, PAS UNE POSE TENUE. Le clip montre quatre foulées très lentes, puis l'arrêt des pédales, en boucle.

Position : debout sur les pédales, buste droit, épaules descendues, tête relâchée.
Jambes : quatre foulées très lentes, puis les pédales s'immobilisent.
Respiration : deux respirations lentes et visibles à l'arrêt, les mains posées sur les poignées fixes.

Ce qui ne bouge pas : aucune accélération, aucun mouvement brusque, le corps se relâche progressivement.

Coloration : aucune.
```

### 6.5 Transition

Ce n'est pas un mouvement : c'est le passage d'une machine ou d'un atelier à l'autre.

```
Salle de sport, plan large, caméra fixe à hauteur de taille.

POSITION TENUE, PAS UN MOUVEMENT. Le clip montre un déplacement calme de trois pas vers le poste suivant, puis l'arrêt, en boucle.

Position : debout, buste droit, bras le long du corps, démarche normale.
Trois pas vers la droite, puis arrêt, épaules relâchées, une respiration visible.

Ce qui ne bouge pas : aucun geste sportif, aucune accélération. C'est un déplacement, pas un exercice.

Coloration : aucune.
```

## 7. Mouvements déjà filmés dans la bibliothèque, à raccorder sans nouveau clip

Ces mouvements d'aqua-gym existent déjà sous un autre nom dans la bibliothèque des 209 fiches filmées. Le raccordement se fait par correspondance de nom dans `step-videos.js`, sans produire de clip.

| Mouvement cherché | Fiche filmée à réutiliser | Réserve à écrire dans la consigne |
| --- | --- | --- |
| Fentes dans l'eau | `fentes-avant-halteres` ou équivalent | La charge n'existe pas dans l'eau : mouvement identique, sans haltères. |
| Gainage dans l'eau | `gainage-planche` | Planche au sol montrée ; dans l'eau, la planche se tient au bord. |
| Pompes | `pompes` si elle existe sous un autre nom | Appui sur la margelle et non au sol. |
| Respiration | `respiration-diaphragmatique` | Déjà filmée et raccordée. |

## 8. Ordre de production conseillé

Pour que chaque livraison se voie tout de suite dans l'app, l'ordre suivant évite les allers-retours :

1. **Marche aquatique, aqua-jogging, montées de genoux, talons-fesses** : ce sont les quatre mouvements les plus utilisés des protocoles. Ils couvrent à eux seuls la majorité des étapes d'effort.
2. **Crawl sur place et nager en continu** : les deux mouvements de natation proprement dite.
3. **Ciseaux, battements, gainage vertical, pompes au bord** : les appuis au bord.
4. **Retour au calme, récupération, tour aqua, étirements** : les annonces et les récupérations.
5. **Mobilités et déplacements latéraux** : les mouvements de début de séance.
6. **Elliptique** : les cinq étapes cardio, indépendantes du reste.

## 9 bis. Prompts prêts à coller

Tous les prompts à jour, avec le préambule commun et les neuf corrections intégrées : `106-PISCINE-PROMPTS-PRETS.md`. C'est ce fichier qu'il faut utiliser pour produire, pas les sections 4 à 6 ci-dessous qui gardent l'historique des premières versions.

## 9. Ce qui reste à décider

Deux points, et deux seulement :

1. **La voix sur les protocoles chronométrés.** Une consigne lue pendant un sprint de trente secondes n'est pas écoutable. Proposition : consigne écrite toujours visible, voix uniquement sur les étapes de plus de quarante-cinq secondes et sur les récupérations.
2. **Le cadrage de la natation.** L'image de référence athlète en salle ne s'applique pas : il faut un bassin. Les prompts ci-dessus décrivent un bassin de piscine vu du bord, personnage en maillot. À valider avant la première image.

Tout le reste est prêt : les 42 prompts, la règle de rédaction, et le fait que les 42 clips couvrent les 189 noms d'étapes sans modifier le programme.

## 10. Images piscine : état au 03/12

**Retours de Yanis et corrections, dans l'ordre où ils sont arrivés :**

| Défaut signalé | Cause | Correction appliquée |
| --- | --- | --- |
| Athlète nu de dos | short non nommé | « short de bain noir couvrant tout le bassin et les fesses, aucune partie du corps nue sous la taille » |
| Bonnet de bain au lieu de la casquette | casquette non nommée | « sa casquette de baseball noire à visière, et surtout pas un bonnet de bain » |
| Piscine et athlète différents | référence = image générée | référence = plan extrait du clip validé (`pool-reference-video.jpg`) |
| Jambes invisibles | consigne « eau opaque » | eau translucide, jambes et carreaux du fond visibles |
| Jambes et ventre en écorché | mots « stries », « fibres » | décrire « peau claire et lisse, même ton argenté » ; ne jamais nommer l'anatomie |
| Personnage coupé en deux | ligne d'eau décrite comme une bande | « fine ondulation claire, elle ne coupe pas le personnage en deux » |
| Mains qui ne tiennent rien | « avant-bras posés à plat » | « doigts repliés en crochet par-dessus l'arête, on voit le dos des mains » |
| Couleur trop pâle | « orange translucide » | **« ROUGE FRANCHE et saturée, pas orange pâle, pas jaune »** |
| Coloration en aplat | pas de nuance | « qui s'estompe en halo doux vers le muscle » |

**Images au 03/12 :**

| Mouvement | Image | Verdict |
| --- | --- | --- |
| Montées de genoux | `pool-montees-de-genoux-v5.jpg` | **Bon.** Peau argentée homogène, ligne d'eau fine, genou à l'horizontale, rouge franc. Réserve : le rouge est un peu latéral, sur le côté de la hanche, et mord légèrement sur la ceinture du short. |
| Talons-fesses | `pool-talons-fesses-v3.jpg` | Pose juste. À reprendre avec le rouge franc. |
| Gainage vertical | `pool-gainage-vertical-v5.jpg` | **Mauvais.** Les bras sont descendus le long du corps au lieu de rester sur la margelle, et le rouge a glissé sur l'arrière du bras. Le générateur ne tient pas la consigne « avant-bras sur la margelle, coudes à 90° ». |

**Piste pour le gainage, à essayer une seule fois :** passer en vue de trois quarts face plutôt que de profil, et décrire la position par ce qu'on voit du corps (« les deux coudes posés sur le bord, les avant-bras couchés vers l'extérieur, les mains vers l'intérieur, la poitrine sous le niveau du bord ») au lieu de nommer les segments. Si cette passe échoue encore, garder le guide illustré pour ce mouvement et le retirer de la liste des clips à produire : un clip faux coûte plus cher qu'un guide juste.
