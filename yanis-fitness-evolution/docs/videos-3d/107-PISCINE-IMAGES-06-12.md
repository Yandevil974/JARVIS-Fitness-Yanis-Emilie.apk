# Piscine : images de référence produites le 06/12

Reprise de la production après la correction de l'échauffement. Référence de départ verrouillée : `docs/videos-3d/pool-reference-video.jpg` (plan du clip validé de marche aquatique). Jamais de GIF comme point de départ.

| Mouvement | Fichier | Verdict |
| --- | --- | --- |
| Nage à l'élastique (nage statique, nage douce) | `pool-nage-elastique-v2.jpg` | **Retenue.** |
| Nage à l'élastique — essai 1 | `pool-nage-elastique-v1.jpg` | Rejetée : jambes écartées et bras qui plonge vers le fond, corps cassé. |
| Récupération complète au bord | `pool-recuperation-au-bord-v1.jpg` | **À refaire** : la main ne tient pas vraiment la margelle, elle flotte au-dessus, et le bras traverse l'eau pour l'atteindre. |

## Nage à l'élastique — prompt retenu

```
Reprendre exactement le lieu, la lumière, le bassin et l'athlète de l'image de référence : même piscine, même carrelage bleu-vert, même eau translucide où l'on voit le fond, même carrure, même peau claire et lisse au ton argenté, même casquette noire à visière.

Il porte un short de bain noir couvrant tout le bassin et les fesses. Aucune partie du corps n'est nue sous la taille. La ligne d'eau est une fine ondulation claire.

Vue de PROFIL STRICT, caméra à hauteur de la ligne d'eau, athlète entier dans le cadre, de la casquette aux pieds, aucun membre coupé.

Le nageur est allongé à plat, à l'horizontale, le corps entier juste sous la surface, aligné de la tête aux talons, comme une planche. Les deux jambes sont TENDUES et SERRÉES l'une contre l'autre, cuisses collées, et battent à peine, amplitude de vingt centimètres ; elles ne s'écartent jamais, ne se plient jamais, ne descendent jamais vers le fond.

Un seul bras travaille sous l'eau : la main entre devant l'épaule et tire le long du corps. L'autre bras revient au-dessus de la surface, coude levé plus haut que la main, main visible hors de l'eau.

La tête est dans l'axe du corps, le visage tourné sur le côté, la joue au ras de l'eau, la bouche hors de l'eau, visible.

Un élastique orange relie sa taille à un point fixe sur le bord derrière lui : tendu, en ligne droite, il ne passe pas entre les jambes et ne s'enroule pas.

Ce qui ne bouge pas : les hanches restent hautes à la surface, le corps reste rigoureusement droit, aucune cambrure, aucun écartement des jambes.

Coloration : une teinte ROUGE FRANCHE et saturée sur un côté du dos, sous l'omoplate, qui s'estompe en halo doux, arrêt net à la taille. Rien sur les bras, rien sur les jambes, rien sur le short.
```

Ce qui a changé entre v1 et v2, et qui a débloqué le rendu : « les deux jambes TENDUES et SERRÉES l'une contre l'autre, cuisses collées » et « elles ne s'écartent jamais, ne se plient jamais, ne descendent jamais vers le fond ». Nommer l'erreur à éviter, au présent, fonctionne mieux que décrire seulement la bonne position.

## Ce qui reste à produire

1. **Récupération complète au bord** : refaire l'image (main réellement posée sur la margelle, corps collé au bord).
2. **Mobilité épaules dans l'eau**, **mobilité hanches et chevilles dans l'eau**, **étirements au bord** : images à produire, prompts prêts dans `106-PISCINE-PROMPTS-PRETS.md`.
3. **Retour au calme** : même famille que la nage à l'élastique et la nage en continu ; décider s'il justifie son propre clip.
4. **Elliptique** : 5 étapes, indépendantes, référence salle et non piscine.
