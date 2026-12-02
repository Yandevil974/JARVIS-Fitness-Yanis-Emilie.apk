# Lot 104 — Natation : état réel avant de produire des clips

Relevé fait dans le code le 02/12/2026, pas de mémoire. Ce lot s'ouvre après la clôture des 5 clips de musculation.

## Ce qui existe déjà

Le module piscine n'est pas vide, il est même bien fourni en démonstrations courtes :

- **19 guides illustrés** dans `POOL_GUIDES` (`library.js`), chacun avec 4 consignes écrites : pompes au bord, gainage au bord, mobilité épaules, mobilité hanches et chevilles, étirements au bord, battements au bord, nage statique à l'élastique, nage douce, marche aquatique, fractionné, sprint, récupération complète, récupération entre tabatas, retour au calme, aqua-jogging, montées de genoux, ciseaux, déplacements latéraux, talons-fesses.
- **Aucun guide sans image**, aucune image manquante sur le disque : les 19 GIF sont présents dans `public/media`.
- **10 protocoles** (`POOL_PROTOCOLS`) sur 3 niveaux : Swim Endurance, Swim Interval, Swim Sprint, Aqua HIIT, Aqua Recovery, Aqua Tabata, METCON Piscine, METCON Aqua Tabata, Pyramide piscine, Circuit aqua à intervalles variables.
- **140 étapes distinctes**, dont **116 trouve déjà son guide** par correspondance de nom (`ProtocolModals.jsx`, `Movement.jsx`).

## Le trou réel : 24 étapes de structure sans image

Les 24 étapes qui n'ont aucun guide ne sont pas des mouvements, ce sont des **annonces de tour** : « Tour 1/2 — en place », « Tabata 3/4 — en place », « Repos ». Elles apparaissent 2 à 5 fois par protocole et tombent donc sur un écran sans démonstration.

Deux façons de régler ça, sans produire un seul clip :

1. **Rattacher ces annonces au guide du tour.** Un « Tour 2/4 — en place » doit montrer le même guide que le tour 1, puisque le contenu est identique. C'est un travail de rendu, pas de production.
2. **Un visuel de tour générique.** Une image unique « début de tour » pour toutes ces annonces, réutilisée partout.

La première solution est préférable : elle évite d'inventer une image qui ne démontre rien.

## Ce qu'il faudra décider avant de filmer

Un clip de natation ne se construit pas comme une fiche de musculation : pas de charge, pas de muscle coloré, un cadre différent (bassin, ligne d'eau, vue de profil ou de dessus). Trois questions à trancher avant toute génération :

1. **Quelles étapes méritent un vrai clip ?** Les 19 guides suffisent peut-être, et seules les quatre nages (crawl, dos, brasse, battements) mériteraient une vidéo de 5 secondes.
2. **Faut-il une voix ?** Les protocoles piscine sont chronométrés : la consigne lue doit annoncer le temps restant, pas commenter le geste par-dessus le chrono.
3. **Quel cadrage ?** Bassin vu de côté avec ligne d'eau visible, ou vue de dessus ? Un athlète argenté en salle n'a pas sa place ici : la référence de personnage des lots musculation ne s'applique pas.

## Ce qui ne change pas

- Un seul média par étape : la vidéo quand elle existe, sinon son guide, jamais les deux.
- Aucun GIF ne disparaît tant qu'il est la seule image de son étape.
- Les consignes écrites restent, quitte à ce qu'une vidéo les illustre.
