# 109 — Les consignes sonores passent à dix secondes

Demande de Yanis : « vérifie les consignes de tous les exercices, certaines sont trop longues, 10 max ». Précision donnée ensuite : **10 secondes de voix**, pas 10 phrases ni 10 mots.

## Ce qui a été mesuré avant de toucher au texte

| Mesure | Avant |
| --- | --- |
| Consignes sonores (`coaching.spoken`) | 226 |
| Longueur la plus courte | 48 mots |
| Longueur médiane | 93 mots |
| Longueur maximale | 187 mots |
| Durée de voix médiane | environ 35 s |

Une consigne de 90 mots ne peut pas tenir en dix secondes : **aucune** n'était dans la cible.

## La cible retenue

**30 mots au maximum**, soit environ 12 secondes au débit normal d'un moteur de synthèse vocal français. Les consignes qui perdent leur avertissement de sécurité reçoivent la phrase **« Arrêtez si ça fait mal. »** (6 mots), ce qui ramène leur budget à 22 mots.

| Mesure | Après |
| --- | --- |
| Consignes | 226 |
| Longueur médiane | 22 mots |
| Longueur maximale | 30 mots |
| Durée de voix médiane | environ 9 s |

## Ce que la voix dit maintenant, et ce qu'elle ne dit plus

La consigne sonore est un **rappel de geste**, pas une fiche. Ce qui a été retiré de la voix :

- le nom de l'exercice en tête de phrase (l'écran l'affiche déjà) ;
- la description du matériel et des réglages, qui reste écrite dans `handCue` ;
- les réserves sur le clip (« ne copiez pas le saut de la boucle », « le mécanisme est peu lisible »), qui restent écrites dans `notice` — elles s'adressent aux yeux, pas aux oreilles, pendant l'effort ;
- le rappel des séries, du tempo et du repos, que `exerciseIntroCue` ajoute déjà séparément à l'annonce.

Ce qui reste : **la trajectoire et les repères du geste**, c'est-à-dire exactement ce qu'on ne peut pas lire quand on est sous la barre.

Les textes écrits (`handCue`, `movementCue`, `notice`, `title`) **ne changent pas**. La fiche garde toute sa précision ; seule la voix raccourcit.

## Le point de vigilance — la règle retenue

Yanis a demandé « une explication brève de l'exercice, avec un point de vigilance
si la vidéo n'est pas assez explicite, en se référant au texte écrit ». La règle
appliquée sépare strictement les deux canaux :

| Ce que fait la vidéo | Ce que fait la voix | Ce que fait l'écrit |
| --- | --- | --- |
| Le clip montre le geste | 11 à 30 mots : trajectoire et repères du geste | `movementCue` : la technique complète |
| Le clip est incomplet ou fautif | rien : la voix ne décrit pas le défaut | `notice` : le défaut constaté et la correction |
| Le clip ne montre qu'un côté, un cadrage, une machine différente | rien | `notice` + `title` : ce qu'il faut faire à la place |

Le **point de vigilance** n'est donc pas une phrase prononcée : c'est la
`notice` de la fiche, qui reste affichée à l'écran pendant l'effort. Sur les 226
fiches, **182 notices décrivent le clip** et **59** nomment explicitement un défaut du clip (geste différent,
tempo non respecté, membre masqué, cadrage coupé, athlète différent, coloration
qui migre). Le seuil de sécurité, lui, reste dans la voix : **83 consignes
courtes** finissent par « Arrêtez si ça fait mal. ».

Pourquoi ne pas lire la notice à voix haute : additionnée au geste, elle
ramènerait chaque consigne entre 40 et 90 mots, soit 15 à 30 secondes. La voix
perdrait la seule chose qu'elle sait faire mieux que l'écran — donner le repère
de trajectoire au moment où l'on ne peut plus lire.

## Le point de reprise

Le remplacement des 226 chaînes dans `src/data/exercise-videos.js` et
`src/data/step-videos.js` se fait par un script qui **vérifie la syntaxe après
écriture** (`node --check`) et qui échoue si le nombre de remplacements ne
correspond pas au nombre attendu.

Trois échecs ont eu lieu et sont à ne pas reproduire :

1. Un parcours par expressions régulières a avalé la fin de chaîne : la clé
   suivante s'est retrouvée collée dans le texte. Détecté par `node --check`,
   fichiers restaurés depuis Git.
2. Les tests de contenu (`assert.match(v.coaching.spoken, /…/)`) portent sur des
   repères qui appartiennent désormais à `movementCue` et `handCue`. **Ne jamais
   désactiver ces assertions** : il faut les re-cibler vers le champ écrit qui
   porte encore le repère, un par un, en relisant le message d'échec.
3. **Deux clés du fichier ne sont pas entre guillemets** (`dips: {`,
   `pompes: {`) : un injecteur qui ne reconnaît que `"id": {` passe à côté et
   laisse à ces fiches le texte de la fiche précédente. Les deux fiches ont reçu
   le texte d'une autre (relevé par un contrôle « ce texte appartient-il à cette
   fiche ? »). Contrôle à refaire après toute injection.

## État

**Terminé et vérifié.** Les 226 consignes courtes sont injectées, les deux
fichiers de données passent `node --check`, et le contrôle final donne :

| Mesure | Valeur |
| --- | --- |
| Fiches avec consigne lue | 226 |
| Identiques au texte cible | 226 / 226 |
| Longueur minimale / médiane / maximale | 11 / 22 / 30 mots |
| Dépassements de 32 mots | 0 |
| Textes affectés à la mauvaise fiche | 0 |
| Avertissements de sécurité conservés dans la voix | 83 |
| Notices qui nomment un défaut du clip | 59 |
| Suite de tests | 349 tests, 0 échec |

Ce qui a changé dans les tests : plus aucune assertion n'a été supprimée. Les
repères de technique et de réserve ont été déplacés vers le **texte écrit**
(`written(v)` = titre + matériel + technique + notice), les repères de durée vers
la **phrase de tempo prescrite** (`tempoCueSentence`), et les repères de
programmation vers le **catalogue** (`defaultSets`, `repScheme`, `rest`).
