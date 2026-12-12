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

**27 mots au maximum**, soit environ 11 secondes au débit normal d'un moteur de synthèse vocal français. Les consignes qui perdent leur avertissement de sécurité reçoivent la phrase **« Arrêtez si ça fait mal. »** (6 mots), ce qui ramène leur budget à 22 mots.

| Mesure | Après |
| --- | --- |
| Consignes | 226 |
| Longueur médiane | 22 mots |
| Longueur maximale | 27 mots |
| Durée de voix médiane | environ 9 s |

## Ce que la voix dit maintenant, et ce qu'elle ne dit plus

La consigne sonore est un **rappel de geste**, pas une fiche. Ce qui a été retiré de la voix :

- le nom de l'exercice en tête de phrase (l'écran l'affiche déjà) ;
- la description du matériel et des réglages, qui reste écrite dans `handCue` ;
- les réserves sur le clip (« ne copiez pas le saut de la boucle », « le mécanisme est peu lisible »), qui restent écrites dans `notice` — elles s'adressent aux yeux, pas aux oreilles, pendant l'effort ;
- le rappel des séries, du tempo et du repos, que `exerciseIntroCue` ajoute déjà séparément à l'annonce.

Ce qui reste : **la trajectoire et les repères du geste**, c'est-à-dire exactement ce qu'on ne peut pas lire quand on est sous la barre.

Les textes écrits (`handCue`, `movementCue`, `notice`, `title`) **ne changent pas**. La fiche garde toute sa précision ; seule la voix raccourcit.

## Le point de reprise

Le remplacement des 226 chaînes dans `src/data/exercise-videos.js` et `src/data/step-videos.js` doit se faire par un script qui **vérifie la syntaxe après écriture** (`node --check`) et qui échoue si le nombre de remplacements ne correspond pas au nombre attendu.

Deux échecs ont eu lieu le 12/12 et sont à ne pas reproduire :

1. Un parcours par expressions régulières a avalé la fin de chaîne : la clé suivante s'est retrouvée collée dans le texte. Détecté par `node --check`, fichiers restaurés depuis Git.
2. Les tests de contenu (`assert.match(v.coaching.spoken, /…/)`) portent sur des repères qui appartiennent désormais à `movementCue` et `handCue`. **Ne jamais désactiver ces assertions** : il faut les re-cibler vers le champ écrit qui porte encore le repère, un par un, en relisant le message d'échec.

## État

Les 226 textes courts sont calculés et vérifiés (médiane 22 mots, maximum 27, aucune phrase restée en suspens, aucune consigne sans avertissement de sécurité). Leur injection dans les sources et la mise à jour des tests sont **la prochaine étape**, avec la procédure ci-dessus.
