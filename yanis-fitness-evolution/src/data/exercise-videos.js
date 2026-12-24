// Bibliothèque des démonstrations vidéo 3D (projet « vidéos anatomiques »).
// ---------------------------------------------------------------------------
// ASSOCIATION : chaque entrée lie l'identifiant unique d'un exercice
// (voir EXERCISE_MAP dans library.js) à sa vidéo de démonstration validée.
//
// STATUTS :
//   "pending"   — vidéo prévue mais pas encore générée / validée.
//                 Le lecteur bascule automatiquement sur le GIF existant.
//   "validated" — vidéo vérifiée (anatomie, trajectoire, continuité) et
//                 intégrée. Le lecteur affiche la vidéo EN PREMIER.
//   "coached"   — vidéo IA jouable comme support de trajectoire, avec un
//                 défaut connu : le descriptif audio et l'avertissement de
//                 `coaching` sont obligatoires et priment sur l'image.
//   "disabled"  — vidéo écartée (défaut constaté) : repli sur le GIF.
//
// RÈGLES :
// - Ne JAMAIS supprimer le GIF d'origine : il reste la solution de repli.
// - Ne JAMAIS marquer "validated" une vidéo dont la prise ou le geste est faux.
//   Une vidéo IA imparfaite reste "coached", avec consigne corrective explicite.
// - Formats acceptés : .mp4 (H.264, recommandé Android) puis .webm.
// - Fichiers dans /public/videos/<id-exercice>.mp4 (+ poster .jpg).
// - Les vidéos lourdes (> 8 Mo) ne sont PAS commitées : voir
//   public/videos/README.md (stockage externe + URL).
export const EXERCISE_VIDEOS = {
  // Lot ischios : clips reçus avec réserves, GIF sources inchangés.
  "leg-curl-debout": {
    src: "/videos/leg-curl-debout.mp4", poster: "/videos/posters/leg-curl-debout.jpg", label: "Vidéo IA · Leg curl debout", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Une jambe à la fois, bassin stable.",
      handCue: "Réglez la machine, tenez les poignées et placez le rouleau derrière le bas de la jambe travaillée, juste au-dessus du talon.",
      movementCue: "Pied d'appui stable, pliez le genou de la jambe travaillée jusqu'à environ 90 degrés sans balancer le bassin ni la cuisse, puis redescendez sous contrôle.",
      notice: "Le rouleau, le levier et le pied sont peu lisibles et semblent se déformer ; la vidéo se termine jambe fléchie, puis la boucle saute au départ. Vérifiez votre machine et effectuez une descente complète sous contrôle ; suivez le tempo de la fiche.",
      spoken: "Pied d'appui stable, pliez le genou de la jambe travaillée jusqu'à environ 90 degrés sans balancer le bassin ni la cuisse, puis redescendez sous contrôle.",
    },
  },
  "souleve-de-terre": {
    src: "/videos/souleve-de-terre-conventionnel.mp4", poster: "/videos/posters/souleve-de-terre-conventionnel.jpg", label: "Vidéo IA · Soulevé de terre", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Dos neutre, barre près des jambes.",
      handCue: "Pieds à plat, tenez une barre avec les deux mains juste à l'extérieur des jambes ; gardez les bras tendus.",
      movementCue: "Genoux et hanches fléchissent pour amener la barre près des tibias, dos neutre. Remontez sous contrôle en poussant dans le sol et en tendant hanches et genoux.",
      notice: "La prise, l'horizontalité de la barre et le contact des deux disques au sol sont difficiles à vérifier ; la coloration est un halo. La pause de deux secondes à environ cinq centimètres du sol prévue dans certaines séances n'est pas clairement démontrée : suivez la consigne et le tempo de votre séance, pas le rythme de la vidéo.",
      spoken: "Genoux et hanches fléchissent pour amener la barre près des tibias, dos neutre. Remontez sous contrôle en poussant dans le sol et en tendant hanches et genoux.",
    },
  },
  "souleve-de-terre-test-1rm": {
    src: "/videos/souleve-de-terre-conventionnel.mp4", poster: "/videos/posters/souleve-de-terre-conventionnel.jpg", label: "Vidéo IA · Soulevé de terre — test 1RM", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Même geste à la barre : ne déduisez pas la charge de la vidéo.",
      handCue: "Pieds à plat, tenez une barre avec les deux mains juste à l'extérieur des jambes ; gardez les bras tendus.",
      movementCue: "Pliez genoux et hanches, dos neutre, barre près des tibias ; poussez dans le sol pour revenir droit, sans cambrer.",
      notice: "Cette vidéo illustre le geste, pas une charge maximale ni le protocole d'un test 1RM. La prise, l'horizontalité de la barre et le contact des deux disques au sol restent difficiles à vérifier ; suivez votre fiche et faites-vous encadrer pour un test maximal.",
      spoken: "Pliez genoux et hanches, dos neutre, barre près des tibias ; poussez dans le sol pour revenir droit, sans cambrer.",
    },
  },
  "glute-ham-raise": {
    src: "/videos/glute-ham-raise.mp4", poster: "/videos/posters/glute-ham-raise.jpg", label: "Vidéo IA · Glute ham raise", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Genoux et chevilles stabilisés, hanches alignées.",
      handCue: "Réglez une machine glute ham developer stable : genoux soutenus, chevilles bien maintenues ; prenez une assistance si nécessaire.",
      movementCue: "Gardez épaules, hanches et genoux alignés ; ouvrez lentement les genoux pour incliner le corps en bloc, puis repliez-les pour revenir droit. Limitez l'amplitude à ce que vous contrôlez.",
      notice: "En bas, l'alignement des hanches est difficile à apprécier ; les jambes se superposent et les appuis des deux genoux et chevilles sont difficiles à vérifier. Réglez la machine, gardez les hanches alignées et utilisez une amplitude contrôlée, avec assistance si besoin. Le tempo exact n'est pas démontré.",
      spoken: "Gardez épaules, hanches et genoux alignés ; ouvrez lentement les genoux pour incliner le corps en bloc, puis repliez-les pour revenir droit.",
    },
  },
  "leg-curl-allonge-pieds-pointes": {
    src: "/videos/leg-curl-allonge-pieds-pointes.mp4", poster: "/videos/posters/leg-curl-allonge-pieds-pointes.jpg", label: "Vidéo IA · Leg curl allongé, pieds pointés", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bassin stable, pointes éloignées des tibias.",
      handCue: "Réglez la machine, placez le rouleau derrière le bas des jambes au-dessus des talons et tenez les poignées.",
      movementCue: "Face contre le banc, bassin et cuisses en appui, gardez les pieds pointés, pointes éloignées des tibias ; pliez les genoux puis redescendez sous contrôle sans verrouiller.",
      notice: "Les pieds et les jambes se superposent ; leur angle et la liaison du rouleau au levier sont difficiles à vérifier. Ne copiez pas le mécanisme : réglez votre machine et gardez les pieds pointés. Suivez le tempo de la fiche.",
      spoken: "Face contre le banc, bassin et cuisses en appui, gardez les pieds pointés, pointes éloignées des tibias ; pliez les genoux puis redescendez sous contrôle sans verrouiller.",
    },
  },
  "leg-curl-allonge-1-1-4-en-haut": {
    src: "/videos/leg-curl-allonge-un-quart-en-haut.mp4", poster: "/videos/posters/leg-curl-allonge-un-quart-en-haut.jpg", label: "Vidéo IA · Leg curl 1¼, démonstration incomplète", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Méthode 1¼ : l'amplitude partielle reste à confirmer.",
      handCue: "Réglez la machine, placez le rouleau derrière le bas des jambes et tenez les poignées ; bassin et cuisses en appui.",
      movementCue: "La méthode prévoit une portion partielle supplémentaire en haut. Les indications du programme divergent sur son amplitude : vérifiez la méthode avec votre coach avant de l'exécuter.",
      notice: "La vidéo montre deux montées et descentes complètes, pas clairement la portion partielle en haut : ne la copiez pas pour la méthode 1¼. La fiche mentionne une demi-répétition et un autre conseil un quart de descente ; confirmez l'amplitude avant de commencer. Les jambes se superposent et le levier reste peu clair.",
      spoken: "La méthode prévoit une portion partielle supplémentaire en haut. Les indications du programme divergent sur son amplitude : vérifiez la méthode avec votre coach avant de l'exécuter.",
    },
  },
  "leg-curl-allonge-pieds-flechis": {
    src: "/videos/leg-curl-allonge-pieds-flechis.mp4", poster: "/videos/posters/leg-curl-allonge-pieds-flechis.jpg", label: "Vidéo IA · Leg curl allongé, pieds fléchis", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bassin stable, pointes des pieds vers les tibias.",
      handCue: "Réglez la machine, placez le rouleau derrière le bas des jambes, au-dessus des talons, et tenez les poignées.",
      movementCue: "Face contre le banc, bassin et cuisses en appui, gardez les pieds fléchis vers les tibias ; pliez les genoux puis redescendez sous contrôle, sans verrouiller.",
      notice: "Les pieds et les jambes se superposent et leur angle change ou devient difficile à vérifier ; le rouleau semble se détacher du levier en mouvement. Ne copiez pas le mécanisme : réglez votre machine et gardez les pointes vers les tibias. Suivez le tempo de la fiche.",
      spoken: "Face contre le banc, bassin et cuisses en appui, gardez les pieds fléchis vers les tibias ; pliez les genoux puis redescendez sous contrôle, sans verrouiller.",
    },
  },
  "souleve-de-terre-roumain-unilateral-haltere": {
    src: "/videos/roumain-unilateral-un-haltere.mp4", poster: "/videos/posters/roumain-unilateral-un-haltere.jpg", label: "Vidéo IA · Roumain unilatéral avec haltère", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Une jambe d'appui, un haltère et le dos neutre.",
      handCue: "Tenez un haltère dans la main opposée à la jambe d'appui, bras tendu ; vérifiez votre prise et prenez un appui pour l'équilibre si nécessaire.",
      movementCue: "Pied d'appui à plat, genou souple : reculez les hanches et inclinez le buste, dos neutre ; l'autre jambe part en arrière. Revenez debout sous contrôle.",
      notice: "La prise est peu visible et l'haltère n'est plus clairement visible à la fin ; le mouvement commence incliné et la boucle saute. La jambe libre et la coloration ne sont pas des repères de technique. Suivez la consigne et le tempo de la fiche.",
      spoken: "Pied d'appui à plat, genou souple : reculez les hanches et inclinez le buste, dos neutre ; l'autre jambe part en arrière. Revenez debout sous contrôle.",
    },
  },
  // Derniers ischios sans vidéo : roumain unilatéral au poids du corps et les
  // deux soulevés de terre partiels. Les clips reçus sont des supports
  // accompagnés ; leurs réserves sont écrites dans la fiche et dans la voix.
  "souleve-de-terre-roumain-unilateral": {
    src: "/videos/roumain-unilateral-sans-charge.mp4", poster: "/videos/posters/roumain-unilateral-sans-charge.jpg", label: "Vidéo IA · Roumain unilatéral sans charge", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Jambe d'appui presque tendue, jambe libre derrière.",
      handCue: "Aucune charge : laissez les bras pendre vers le sol. Prenez un appui léger à côté de vous si l'équilibre est difficile au début.",
      movementCue: "Appui sur une jambe, genou souple mais jambe presque tendue, pied entier au sol. Reculez les hanches, inclinez le buste dos neutre et laissez l'autre jambe partir derrière, dans l'axe du buste, bassin tourné vers le sol. Remontez en poussant dans le talon. Faites les deux côtés.",
      notice: "La vidéo ne montre pas toujours clairement le bassin face au sol et le clip ne démontre pas les deux côtés. La jambe libre part bien derrière, alors que le conseil de la fiche parle de « jambe tendue devant » : c'est la jambe d'appui, celle sur laquelle vous vous tenez. Suivez la consigne et faites les deux jambes.",
      spoken: "Appui sur une jambe, genou souple mais jambe presque tendue, pied entier au sol. Reculez les hanches.",
    },
  },
  "souleve-de-terre-partiel": {
    src: "/videos/souleve-de-terre-partiel.mp4", poster: "/videos/posters/souleve-de-terre-partiel.jpg", label: "Vidéo IA · Soulevé de terre partiel", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Barre sur les sécurités, dos neutre, pas de rebond.",
      handCue: "Barre dans une cage stable, mains juste à l'extérieur des jambes, bras tendus. Réglez les deux barres de sécurité à la hauteur prévue par votre séance.",
      movementCue: "Barre posée sur les deux sécurités, devant les tibias : poussez le sol, redressez hanches et genoux jusqu'à la station droite sans cambrer, puis redescendez la barre près des jambes jusqu'au contact et reposez-la. Marquez la pause complète prévue avant la répétition suivante.",
      notice: "La vidéo ne montre pas clairement la barre en appui sur les deux sécurités ni la pause de deux secondes, et la coloration déborde sur l'avant des cuisses. Réglez les sécurités à la bonne hauteur pour vous et suivez la consigne plutôt que l'image. Ne rebondissez pas sur les barres.",
      spoken: "Barre posée sur les deux sécurités, devant les tibias : poussez le sol, redressez hanches et genoux jusqu'à la station droite sans cambrer.",
    },
  },
  "souleve-de-terre-partiel-prise-snatch": {
    src: "/videos/souleve-de-terre-partiel-prise-snatch.mp4", poster: "/videos/posters/souleve-de-terre-partiel-prise-snatch.jpg", label: "Vidéo IA · Soulevé de terre partiel, prise snatch", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Prise large, barre sur les sécurités, pause complète.",
      handCue: "Saisissez la barre à deux mains, beaucoup plus écartées que les épaules et à l'intérieur des disques. Cage stable et sécurités réglées selon votre séance.",
      movementCue: "Barre posée sur les sécurités, devant les tibias, bras tendus : redressez en poussant le sol, buste gainé, jusqu'à la station droite. Redescendez près des jambes jusqu'au contact, puis marquez une pause complète de deux secondes avant de repartir.",
      notice: "L'écartement de la prise et l'appui de la barre sur les deux sécurités restent difficiles à vérifier, et la pause n'est pas démontrée. Placez vos mains largement mais sans serrer au-delà du confortable, réglez les sécurités et suivez la consigne.",
      spoken: "Barre posée sur les sécurités, devant les tibias, bras tendus : redressez en poussant le sol, buste gainé, jusqu'à la station droite.",
    },
  },
  "back-extension-horizontal": {
    src: "/videos/back-extension-horizontal.mp4", poster: "/videos/posters/back-extension-horizontal.jpg", label: "Vidéo IA · Extension horizontale", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Hanches libres et buste aligné, sans cambrer.",
      handCue: "Réglez une chaise romaine horizontale stable : avant des cuisses sur le coussin, hanches libres et deux chevilles correctement maintenues ; croisez les bras sur la poitrine.",
      movementCue: "Abaissez le buste en pivotant aux hanches dans une amplitude confortable, puis remontez seulement jusqu'à l'alignement avec les jambes, sans cambrer.",
      notice: "Le buste semble dépasser légèrement l'alignement en fin de remontée ; le coussin sous le bassin, les mains et la fixation des deux chevilles restent difficiles à vérifier. Ne copiez pas l'extension en haut : réglez le matériel et suivez la consigne.",
      spoken: "Abaissez le buste en pivotant aux hanches dans une amplitude confortable, puis remontez seulement jusqu'à l'alignement avec les jambes, sans cambrer.",
    },
  },
  // Abdos : crunch à la poulie (deux fiches) et relevés suspendus. Clips reçus
  // accompagnés de réserves ; GIF et prescriptions conservés.
  "crunch-a-la-poulie": {
    src: "/videos/crunch-poulie-corde.mp4", poster: "/videos/posters/crunch-poulie-corde.jpg", label: "Vidéo IA · Crunch à la poulie", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Buste enroulé, bassin au-dessus des genoux.",
      handCue: "Agenouillé sur un tapis face à la poulie haute, tenez la corde à deux mains derrière la tête, coudes vers l'avant.",
      movementCue: "Gardez le bassin au-dessus des genoux, pas assis sur les talons, et enroulez le buste vers le bassin en expirant ; revenez lentement sans relâcher la tension, sans tirer avec les bras.",
      notice: "La corde est tenue très haut, près de la casquette, et la prise des mains est peu lisible ; le contact avec la tête paraît approximatif. Ne copiez pas cette prise : gardez les mains derrière la tête, coudes vers l'avant, et suivez la consigne écrite.",
      spoken: "Gardez le bassin au-dessus des genoux, pas assis sur les talons, et enroulez le buste vers le bassin en expirant ; revenez lentement sans relâcher la tension.",
    },
  },
  "crunch-a-la-poulie-ou-au-sol": {
    src: "/videos/crunch-poulie-corde.mp4", poster: "/videos/posters/crunch-poulie-corde.jpg", label: "Vidéo IA · Crunch à la poulie", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Buste enroulé, bassin au-dessus des genoux.",
      handCue: "À la poulie haute, agenouillé sur un tapis, corde tenue à deux mains derrière la tête, coudes vers l'avant. Au sol, sans poulie, gardez les mêmes mains derrière la tête.",
      movementCue: "Gardez le bassin au-dessus des genoux, pas assis sur les talons, et enroulez le buste vers le bassin en expirant ; revenez lentement sans relâcher la tension, sans tirer avec les bras.",
      notice: "La vidéo montre la version à la poulie : la corde est tenue très haut, près de la casquette, et la prise est peu lisible. La variante au sol n'est pas démontrée. Ne copiez pas cette prise et suivez la version choisie dans votre séance.",
      spoken: "Gardez le bassin au-dessus des genoux, pas assis sur les talons, et enroulez le buste vers le bassin en expirant ; revenez lentement sans relâcher la tension.",
    },
  },
  "releves-de-jambes-suspendu": {
    src: "/videos/releves-jambes-suspendu.mp4", poster: "/videos/posters/releves-jambes-suspendu.jpg", label: "Vidéo IA · Relevés de jambes suspendu", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Suspendu sans balancer, jambes ensemble.",
      handCue: "Barre de traction solide, prise en pronation, bras tendus, épaules légèrement engagées.",
      movementCue: "Corps allongé sans balancer : montez les deux jambes ensemble devant, genoux légèrement souples, dans une amplitude confortable, puis redescendez lentement sans élan.",
      notice: "La barre se raccorde à des montants hors cadre, la fixation complète n'est pas vérifiable ; le bassin reste haut sur presque tout le clip et les genoux restent fléchis. Ne copiez pas l'amplitude : partez jambes tendues et remontez sans balancier.",
      spoken: "Corps allongé sans balancer : montez les deux jambes ensemble devant, genoux légèrement souples, dans une amplitude confortable, puis redescendez lentement sans élan.",
    },
  },
  "ab-wheel-roulette": {
    src: "/videos/ab-wheel-roulette.mp4", poster: "/videos/posters/ab-wheel-roulette.jpg", label: "Vidéo IA · Roue abdominale", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bassin engagé, dos sous contrôle.",
      handCue: "À genoux sur un tapis, deux mains sur les poignées de la roue posée devant vous, bras tendus.",
      movementCue: "Faites rouler la roue vers l'avant en gardant le bassin engagé et sans creuser les lombaires ; arrêtez-vous à une amplitude confortable, puis revenez en tirant la roue vers les genoux avec les abdominaux, sans élan.",
      notice: "Le bassin paraît haut et le dos peu arrondi ; l'amplitude paraît grande et le retour n'est pas clairement contrôlé. Ne poussez pas jusqu'à creuser le bas du dos : réduisez l'amplitude et suivez la consigne écrite.",
      spoken: "Faites rouler la roue vers l'avant en gardant le bassin engagé et sans creuser les lombaires ; arrêtez-vous à une amplitude confortable.",
    },
  },
  "reverse-crunch": {
    src: "/videos/reverse-crunch.mp4", poster: "/videos/posters/reverse-crunch.jpg", label: "Vidéo IA · Reverse crunch", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bassin enroulé, haut du dos au sol.",
      handCue: "Allongé sur le dos, bras le long du corps, paumes au sol : ne poussez pas avec les mains.",
      movementCue: "Genoux fléchis vers la poitrine, pieds décollés : en expirant, enroulez le bassin vers la poitrine en décollant légèrement les fesses, puis redescendez lentement sans poser les pieds.",
      notice: "Les jambes montent haut et le bassin décolle nettement ; le retour n'est pas clairement montré. Gardez un mouvement court et contrôlé, sans élan, et ne creusez pas les lombaires en redescendant.",
      spoken: "Genoux fléchis vers la poitrine, pieds décollés : en expirant, enroulez le bassin vers la poitrine en décollant légèrement les fesses.",
    },
  },
  "releves-de-jambes-incline": {
    src: "/videos/releves-jambes-incline.mp4", poster: "/videos/posters/releves-jambes-incline.jpg", label: "Vidéo IA · Relevés de jambes incliné", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Dos au dossier, jambes ensemble.",
      handCue: "Assis sur le banc incliné, dos plaqué contre le dossier, deux mains agrippées à l'arête du banc derrière les hanches.",
      movementCue: "Jambes tendues devant, légèrement au-dessus de l'horizontale : descendez-les ensemble sans décoller le dos ni bouger les mains, puis remontez sans élan.",
      notice: "Sur la vidéo, les deux jambes se confondent presque de profil et une seule chaussure est bien nette. Gardez les deux pieds séparés d'une largeur de bassin et suivez la consigne écrite plutôt que l'image.",
      spoken: "Jambes tendues devant, légèrement au-dessus de l'horizontale : descendez-les ensemble sans décoller le dos ni bouger les mains, puis remontez sans élan.",
    },
  },
  "crunch-sur-swiss-ball": {
    src: "/videos/crunch-sur-swiss-ball.mp4", poster: "/videos/posters/crunch-sur-swiss-ball.jpg", label: "Vidéo IA · Crunch sur swiss ball", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Ballon sous le milieu du dos.",
      handCue: "Deux mains de chaque côté de la tête, coudes ouverts : ne tirez pas sur la nuque.",
      movementCue: "Bassin sur le bord du ballon, pieds à plat écartés d'une largeur de bassin : enroulez le haut du dos vers l'avant en expirant, puis redescendez jusqu'à reposer les omoplates sur le ballon.",
      notice: "La vidéo montre le ballon sous le milieu du dos et les pieds bien à plat : position conforme. Le ballon ne doit pas rouler ; si vous sentez qu'il se dérobe, avancez les pieds d'un ou deux centimètres.",
      spoken: "Bassin sur le bord du ballon, pieds à plat écartés d'une largeur de bassin : enroulez le haut du dos vers l'avant en expirant.",
    },
  },
  "jackknife-sur-swiss-ball": {
    src: "/videos/jackknife-sur-swiss-ball.mp4", poster: "/videos/posters/jackknife-sur-swiss-ball.jpg", label: "Vidéo IA · Jackknife sur swiss ball", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Ballon sous les tibias, hanches hautes.",
      handCue: "Deux mains à plat au sol devant, bras tendus, épaules à l'aplomb des mains ; les tibias et le dessus des pieds reposent sur le ballon.",
      movementCue: "En expirant, enroulez le bassin vers le haut en pliant les hanches et en tirant le ballon vers les mains jusqu'à former un V inversé, puis revenez lentement en planche sans laisser les hanches s'affaisser.",
      notice: "Le bassin monte très haut et le dos s'arrondit fortement dans la vidéo. Réduisez l'amplitude si vous sentez le bas du dos travailler ou si les hanches retombent : mieux vaut un V moins marqué et contrôlé.",
      spoken: "En expirant, enroulez le bassin vers le haut en pliant les hanches et en tirant le ballon vers les mains jusqu'à former un V inversé.",
    },
  },
  "wood-chop-poulie-haute": {
    src: "/videos/wood-chop-poulie-haute.mp4", poster: "/videos/posters/wood-chop-poulie-haute.jpg", label: "Vidéo IA · Wood chop poulie", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "C'est le buste qui tourne, pas les bras qui tombent.",
      handCue: "Deux mains jointes sur la poignée, bras tendus, à hauteur de poitrine ; le bassin reste face à la machine.",
      movementCue: "Tirez la poignée en arc de cercle de la gauche vers la droite devant le corps, en tournant le buste d'environ quatre-vingt-dix degrés ; les bras restent tendus et ne descendent pas le long du corps.",
      notice: "Le câble est arrivé à hauteur de poitrine sur cette version, et non en haut de la colonne : le tirage est donc plus horizontal que vertical. Gardez les bras tendus et la poignée devant vous ; ne transformez pas le geste en simple abaissement de bras.",
      spoken: "Tirez la poignée en arc de cercle de la gauche vers la droite devant le corps, en tournant le buste d'environ quatre-vingt-dix degrés. Arrêtez si ça fait mal.",
    },
  },
  "dead-bug": {
    src: "/videos/dead-bug.mp4", poster: "/videos/posters/dead-bug.jpg", label: "Vidéo IA · Dead bug", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bas du dos collé au sol.",
      handCue: "Bras tendus vers le plafond : c'est un bras qui descend, jamais les deux.",
      movementCue: "Allongé sur le dos, bras verticaux, jambes fléchies à 90 degrés : descendez lentement un bras tendu derrière la tête et la jambe opposée, sans décoller le bas du dos, puis revenez et changez de côté.",
      notice: "Sur la vidéo, le bras et la jambe descendent près du sol et le rythme est rapide. Ralentissez et réduisez l'amplitude : le bas du dos doit rester collé au tapis pendant tout le mouvement.",
      spoken: "Allongé sur le dos, bras verticaux, jambes fléchies à 90 degrés : descendez lentement un bras tendu derrière la tête et la jambe opposée.",
    },
  },
  "dead-bug-avec-rotation": {
    src: "/videos/dead-bug.mp4", poster: "/videos/posters/dead-bug.jpg", label: "Vidéo IA · Dead bug (base du mouvement)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "La vidéo montre le dead bug classique.",
      handCue: "Même position de départ que le dead bug : bras vers le plafond, jambes à 90 degrés.",
      movementCue: "La différence est la rotation : en tendant le bras, tournez doucement le haut du dos du côté du bras tendu, puis revenez au centre avant de changer de côté.",
      notice: "La vidéo ne montre pas la rotation : elle illustre la position et le mouvement de base du dead bug. Suivez la consigne écrite pour la rotation, sans élan, et tournez uniquement le haut du dos, jamais le bassin.",
      spoken: "La différence est la rotation : en tendant le bras, tournez doucement le haut du dos du côté du bras tendu.",
    },
  },
  "gainage-lateral": {
    src: "/videos/gainage-lateral.mp4", poster: "/videos/posters/gainage-lateral.jpg", label: "Vidéo IA · Gainage latéral", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Avant-bras au sol, hanches hautes.",
      handCue: "Coude directement sous l'épaule, avant-bras à plat : le bras d'appui est plié, pas tendu.",
      movementCue: "Hanches décollées, corps aligné de l'épaule à la cheville, bras libre vers le plafond : tenez la position sans laisser les hanches descendre.",
      notice: "La vidéo montre un appui sur la main, bras tendu, et non sur l'avant-bras comme dans la consigne écrite. Suivez la consigne : posez l'avant-bras au sol, coude sous l'épaule, et gardez les hanches hautes.",
      spoken: "Hanches décollées, corps aligné de l'épaule à la cheville, bras libre vers le plafond : tenez la position sans laisser les hanches descendre.",
    },
  },
  "gainage-lateral-dynamique": {
    src: "/videos/gainage-lateral.mp4", poster: "/videos/posters/gainage-lateral.jpg", label: "Vidéo IA · Gainage latéral (base du mouvement)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "La vidéo montre le maintien, pas la variante.",
      handCue: "Même appui que le gainage latéral : avant-bras au sol, coude sous l'épaule.",
      movementCue: "La différence est le mouvement : montez et descendez les hanches lentement et sur une petite amplitude, sans poser le bassin et sans tourner le buste.",
      notice: "La vidéo illustre le maintien statique, pas la version dynamique. Suivez la consigne écrite : petite amplitude, tempo lent, bassin qui ne touche pas le sol.",
      spoken: "La différence est le mouvement : montez et descendez les hanches lentement et sur une petite amplitude, sans poser le bassin et sans tourner le buste.",
    },
  },
  // Lot mollets (vidéos déposées le 26/11/2026). Défauts connus : charge en
  // « flottement » dans la cage pour le mollet debout, et appui des mains sur les
  // poignées en position haute pour le mollet assis. Consignes correctives écrites.
  "mollets-debout": {
    src: "/videos/mollets-debout.mp4", poster: "/videos/posters/mollets-debout.jpg", label: "Vidéo IA · Mollets debout sur machine", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Machine à mollets debout, genoux tendus.",
      handCue: "Placez les deux bandes rembourrées sur le haut du dos, une de chaque côté, et posez les deux pieds à plat, écartés d'une largeur de bassin.",
      movementCue: "Montez sur la pointe des deux pieds en poussant derrière le gros orteil, tenez une seconde en haut, puis redescendez lentement jusqu'aux talons au sol. Les genoux restent tendus et ne se plient pas.",
      notice: "La charge de la machine flotte et les rails sont peu lisibles ; ne cherchez pas à reproduire l'à-coup de la boucle. Si vous placez l'avant des pieds sur un bloc bas, restez sur la même machine et descendez les talons sous le niveau des orteils.",
      spoken: "Montez sur la pointe des deux pieds en poussant derrière le gros orteil, tenez une seconde en haut, puis redescendez lentement jusqu'aux talons au sol.",
    },
  },
  "mollets-assis": {
    src: "/videos/mollets-assis.mp4", poster: "/videos/posters/mollets-assis.jpg", label: "Vidéo IA · Mollets assis sur machine", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Coussin sur les cuisses, genoux à 90 degrés.",
      handCue: "Asseyez-vous dos au dossier, calez le coussin rembourré juste au-dessus des genoux, puis tenez les poignées latérales. Sans machine : asseyez-vous sur un banc et posez un haltère en travers des cuisses.",
      movementCue: "Montez sur la pointe des deux pieds avec les cuisses, tenez une seconde en haut, puis redescendez lentement jusqu'aux talons au sol. Les genoux et les cuisses ne bougent pas.",
      notice: "La machine à levier est celle de votre salle. Ne poussez pas avec les bras et ne soulevez pas les cuisses : la charge vient du coussin posé sur les cuisses.",
      spoken: "Montez sur la pointe des deux pieds avec les cuisses, tenez une seconde en haut, puis redescendez lentement jusqu'aux talons au sol.",
    },
  },
  "mollets-unilateraux": {
    src: "/videos/mollets-unilateraux.mp4", poster: "/videos/posters/mollets-unilateraux.jpg", label: "Vidéo IA · Mollets unilatéraux à l'haltère", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Un pied au sol, appui de la main, haltère de l'autre côté.",
      handCue: "Tenez d'une main une poignée fixe à hauteur de poitrine pour l'équilibre, et de l'autre un haltère lourd, bras tendu le long du corps.",
      movementCue: "Debout sur un seul pied, montez sur la pointe du pied d'appui, tenez une seconde en haut, puis redescendez lentement jusqu'au talon au sol, sans poser l'autre pied.",
      notice: "La vidéo se termine sans retour complet et la boucle repart : effectuez toujours la descente entière. La main d'appui sert uniquement à l'équilibre, elle ne tire pas.",
      spoken: "Debout sur un seul pied, montez sur la pointe du pied d'appui, tenez une seconde en haut, puis redescendez lentement jusqu'au talon au sol.",
    },
  },
  "mollets-debout-unilateraux": {
    src: "/videos/mollets-unilateraux.mp4", poster: "/videos/posters/mollets-unilateraux.jpg", label: "Vidéo IA · Mollets unilatéraux (base du mouvement)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Même mouvement, une jambe à la fois.",
      handCue: "Une main sur un appui fixe à hauteur de poitrine, un haltère dans l'autre main, bras tendu.",
      movementCue: "Un seul pied au sol, montez sur la pointe, une seconde en haut, puis descente lente jusqu'au talon. Changez de jambe à la fin de la série.",
      notice: "La vidéo montre la version avec appui et haltère : elle illustre le mouvement d'une seule jambe. La consigne écrite de votre fiche reste prioritaire.",
      spoken: "Un seul pied au sol, montez sur la pointe, une seconde en haut, puis descente lente jusqu'au talon. Changez de jambe à la fin de la série.",
    },
  },
  "mollets-a-la-presse": {
    src: "/videos/mollets-unilateraux.mp4", poster: "/videos/posters/mollets-unilateraux.jpg", label: "Vidéo IA · Mollets unilatéraux (remplace la presse)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Pas de presse : la variante unilatérale la remplace.",
      handCue: "Un appui fixe à hauteur de poitrine d'une main, un haltère lourd dans l'autre.",
      movementCue: "Un seul pied au sol, montez sur la pointe, tenez une seconde en haut, puis descente lente. Faites toutes les répétitions d'un côté avant de changer.",
      notice: "Vous n'avez pas de presse à cuisses : cette variante sur une jambe, avec haltère et appui, remplace l'exercice. La vidéo illustre ce mouvement.",
      spoken: "Un seul pied au sol, montez sur la pointe, tenez une seconde en haut, puis descente lente. Faites toutes les répétitions d'un côté avant de changer.",
    },
  },
  // Lot moyen fessier (27/11/2026) : les cinq images de référence sont validées
  // (voir docs/videos-3d/98-MOYEN-FESSIER.md), mais AUCUNE VIDÉO n'a encore été
  // déposée. Les neuf fiches restent donc sans entrée ici : le GIF d'origine
  // s'affiche. Ajouter les entrées en « coached » le jour où les clips arrivent.
  // Lot fessiers (28/11/2026). Un seul clip couvre les trois variantes
  // unilatérales du hip thrust : même mouvement, seules la charge et la
  // présentation changent. Défauts constatés sur le clip et écrits en réserve :
  // en bas du mouvement la fesse s'enroule autour du banc, et la barre appuie
  // sur le haut du ventre au lieu du pli des hanches.
  "hip-thrust-unilateral": {
    src: "/videos/fessiers-hip-thrust-unilateral.mp4", poster: "/videos/posters/fessiers-hip-thrust-unilateral.jpg", label: "Vidéo IA · Hip thrust unilatéral", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Une jambe d'appui, bassin aligné.",
      handCue: "Haut du dos sur un banc, une seule jambe fléchie pied à plat, l'autre jambe tendue en l'air.",
      movementCue: "Montez le bassin jusqu'à l'alignement des épaules et du genou, serrez la fesse, puis redescendez sans poser complètement.",
      notice: "En bas du mouvement, la fesse s'enroule légèrement autour du banc et la barre appuie sur le haut du ventre : ne descendez pas si bas, gardez la barre dans le pli des hanches et arrêtez la descente dès que le bassin perd son alignement.",
      spoken: "Montez le bassin jusqu'à l'alignement des épaules et du genou, serrez la fesse, puis redescendez sans poser complètement.",
    },
  },
  "hip-thrust-unilateral-1-jambe": {
    src: "/videos/fessiers-hip-thrust-unilateral.mp4", poster: "/videos/posters/fessiers-hip-thrust-unilateral.jpg", label: "Vidéo IA · Hip thrust sur une jambe", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Même mouvement, tout le poids sur une jambe.",
      handCue: "Une jambe d'appui au sol, l'autre tendue, barre dans le pli des hanches.",
      movementCue: "Montez le bassin avec la seule jambe d'appui, sans pousser avec la jambe libre, puis redescendez lentement.",
      notice: "La jambe libre reste tendue et immobile, le bassin monte droit sans rotation. Comme sur la vidéo, la barre appuie sur le haut du ventre : replacez-la dans le pli des hanches avant de commencer.",
      spoken: "Montez le bassin avec la seule jambe d'appui, sans pousser avec la jambe libre, puis redescendez lentement.",
    },
  },
  "hip-thrust-unilateral-leste": {
    src: "/videos/fessiers-hip-thrust-unilateral.mp4", poster: "/videos/posters/fessiers-hip-thrust-unilateral.jpg", label: "Vidéo IA · Hip thrust unilatéral lesté", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "La charge reste dans le pli des hanches.",
      handCue: "Barre chargée avec coussin dans le pli des hanches, une jambe d'appui au sol.",
      movementCue: "Montez le bassin en contrôlant la charge, arrêt d'une seconde en haut, descente lente.",
      notice: "Avec la charge, la barre glisse si le coussin est mal placé : gardez-la dans le pli des hanches, pas sur le ventre, les mains dessus. Réduisez la charge si le bassin s'affaisse ou s'enroule en bas.",
      spoken: "Montez le bassin en contrôlant la charge, arrêt d'une seconde en haut, descente lente.",
    },
  },
  // Lot abdominaux (28/11/2026). Deux clips couvrent les six fiches restantes :
  // la planche (et les deux circuits, où elle est l'exercice tenu) et les relevés
  // de jambes allongé (deux fiches au même geste).
  "gainage-planche": {
    src: "/videos/gainage-planche.mp4", poster: "/videos/posters/gainage-planche.jpg", label: "Vidéo IA · Gainage planche sur avant-bras", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Avant-bras au sol, corps aligné.",
      handCue: "Deux avant-bras au sol, coudes directement sous les épaules, mains à plat devant.",
      movementCue: "Jambes tendues, pointes de pied au sol, corps aligné des épaules aux talons : tenez la position sans laisser les hanches descendre.",
      notice: "Sur la vidéo, les deux mains se rejoignent devant le visage et les talons sont un peu hauts : gardez les deux mains à plat, écartées sous les épaules, et les talons dans l'axe du corps.",
      spoken: "Jambes tendues, pointes de pied au sol, corps aligné des épaules aux talons : tenez la position sans laisser les hanches descendre.",
    },
  },
  "circuit-gainage-planche-lateral-bird-dog": {
    src: "/videos/gainage-planche.mp4", poster: "/videos/posters/gainage-planche.jpg", label: "Vidéo IA · Gainage planche (base du circuit)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "La vidéo montre la planche du circuit.",
      handCue: "Avant-bras au sol, coudes sous les épaules, comme sur la vidéo.",
      movementCue: "Tenez la planche, puis enchaînez le gainage latéral et le bird dog selon votre fiche, sans repos entre les postes.",
      notice: "La vidéo ne montre que le premier poste du circuit, la planche, et les deux mains s'y rejoignent devant le visage. Gardez les mains à plat, écartées, puis suivez la consigne écrite pour le gainage latéral et le bird dog, qui ont leurs propres vidéos.",
      spoken: "Tenez la planche, puis enchaînez le gainage latéral et le bird dog selon votre fiche, sans repos entre les postes.",
    },
  },
  "circuit-abdominaux-crunch-releves-gainage": {
    src: "/videos/gainage-planche.mp4", poster: "/videos/posters/gainage-planche.jpg", label: "Vidéo IA · Gainage planche (poste du circuit)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "La vidéo montre le poste de gainage.",
      handCue: "Avant-bras au sol, coudes sous les épaules, comme sur la vidéo.",
      movementCue: "Enchaînez crunch, relevés de jambes puis gainage selon votre fiche, sans repos. Les deux premiers postes ont leurs propres vidéos.",
      notice: "La vidéo ne montre que le poste de gainage, avec les deux mains rejointes devant le visage : gardez-les à plat, écartées. Pour le crunch et les relevés de jambes, ouvrez leurs fiches : elles ont leur propre vidéo.",
      spoken: "Enchaînez crunch, relevés de jambes puis gainage selon votre fiche, sans repos. Les deux premiers postes ont leurs propres vidéos.",
    },
  },
  "releves-de-jambes-allongee": {
    src: "/videos/releves-de-jambes-allonge.mp4", poster: "/videos/posters/releves-de-jambes-allonge.jpg", label: "Vidéo IA · Relevés de jambes allongée", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bassin au sol, jambes parallèles.",
      handCue: "Allongé sur le dos, bras le long du corps paumes au sol, les deux jambes tendues vers le plafond.",
      movementCue: "Descendez les deux jambes ensemble sans décoller le bassin, puis remontez sans élan. Arrêtez avant que le bas du dos ne se creuse.",
      notice: "Sur la vidéo, une jambe monte plus haut que l'autre et la descente n'est pas montrée : gardez les deux jambes parallèles et arrêtez la descente dès que le bas du dos se creuse.",
      spoken: "Descendez les deux jambes ensemble sans décoller le bassin, puis remontez sans élan. Arrêtez avant que le bas du dos ne se creuse.",
    },
  },
  "releves-de-jambes": {
    src: "/videos/releves-de-jambes-allonge.mp4", poster: "/videos/posters/releves-de-jambes-allonge.jpg", label: "Vidéo IA · Relevés de jambes", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Même geste, même contrôle.",
      handCue: "Allongé sur le dos, bras le long du corps, jambes tendues vers le plafond.",
      movementCue: "Descente lente des deux jambes ensemble, remontée sans élan, bas du dos plaqué au sol.",
      notice: "La vidéo illustre le même geste : une jambe monte un peu plus haut que l'autre et la descente n'est pas montrée. Gardez les deux jambes parallèles et suivez la consigne écrite.",
      spoken: "Descente lente des deux jambes ensemble, remontée sans élan, bas du dos plaqué au sol.",
    },
  },
  "releves-de-jambes-allonge": {
    src: "/videos/releves-de-jambes-allonge.mp4", poster: "/videos/posters/releves-de-jambes-allonge.jpg", label: "Vidéo IA · Relevés de jambes allongé", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bassin au sol, jambes parallèles.",
      handCue: "Allongé sur le dos, bras le long du corps paumes au sol, les deux jambes tendues vers le plafond.",
      movementCue: "Descente lente et contrôlée des deux jambes, remontée sans élan, sans décoller le bassin.",
      notice: "Sur la vidéo, une jambe monte plus haut que l'autre et la descente n'est pas montrée : gardez les deux jambes parallèles et suivez la consigne écrite.",
      spoken: "Descente lente et contrôlée des deux jambes, remontée sans élan, sans décoller le bassin.",
    },
  },
  "bird-dog": {
    src: "/videos/bird-dog.mp4", poster: "/videos/posters/bird-dog.jpg", label: "Vidéo IA · Bird dog", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Bras et jambe opposés, dos plat.",
      handCue: "Deux mains à plat sous les épaules, deux genoux au sol écartés d'une largeur de bassin.",
      movementCue: "Tendez en même temps la jambe droite en arrière et le bras gauche en avant, à l'horizontale, sans creuser le dos ; puis changez de côté.",
      notice: "Sur la vidéo, la jambe tendue monte un peu haut et le dos se creuse légèrement à la fin du geste. Arrêtez la jambe à hauteur de hanche et gardez le dos plat.",
      spoken: "Tendez en même temps la jambe droite en arrière et le bras gauche en avant, à l'horizontale, sans creuser le dos ; puis changez de côté.",
    },
  },
  "mountain-climbers": {
    src: "/videos/mountain-climbers.mp4", poster: "/videos/posters/mountain-climbers.jpg", label: "Vidéo IA · Mountain climbers", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Le buste ne bouge pas.",
      handCue: "Deux mains à plat sous les épaules, bras tendus : les mains ne bougent pas.",
      movementCue: "Ramenez un genou sous la poitrine, reposez-le, puis l'autre, en alternance et à rythme régulier, sans faire monter les hanches.",
      notice: "Sur la vidéo, le genou est ramené très loin sous la poitrine et les hanches montent un peu. Gardez le dos plat et les hanches à la même hauteur que dans la planche.",
      spoken: "Ramenez un genou sous la poitrine, reposez-le, puis l'autre, en alternance et à rythme régulier, sans faire monter les hanches.",
    },
  },
  "pallof-press-a-la-poulie": {
    src: "/videos/wood-chop-poulie-haute.mp4", poster: "/videos/posters/wood-chop-poulie-haute.jpg", label: "Vidéo IA · Pallof press (poulie)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Le corps résiste, le buste ne tourne pas.",
      handCue: "Deux mains sur la poignée devant le sternum, coudes serrés contre les côtes, buste face à la machine.",
      movementCue: "Poussez la poignée droit devant jusqu'à tendre les bras, sans laisser les épaules ni le bassin tourner, puis ramenez lentement contre le sternum.",
      notice: "La vidéo est celle de la poulie déjà validée pour le wood chop : on y voit un tirage en arc de cercle, pas une poussée droit devant. Utilisez-la comme repère de matériel et de hauteur de poulie, et suivez la consigne écrite : poussez devant, sans rotation du buste.",
      spoken: "Poussez la poignée droit devant jusqu'à tendre les bras, sans laisser les épaules ni le bassin tourner, puis ramenez lentement contre le sternum.",
    },
  },
  "pallof-press-a-l-elastique": {
    src: "/videos/wood-chop-poulie-haute.mp4", poster: "/videos/posters/wood-chop-poulie-haute.jpg", label: "Vidéo IA · Pallof press (repère matériel)", status: "coached", avoidSilentPreview: true,
    coaching: {
      title: "Même geste, avec un élastique.",
      handCue: "Élastique fixé à hauteur de poitrine sur un montant, deux mains devant le sternum, coudes serrés.",
      movementCue: "Poussez droit devant jusqu'à tendre les bras, sans rotation du buste, puis revenez lentement contre le sternum.",
      notice: "La vidéo montre une poulie, pas un élastique : elle sert seulement de repère pour la position de résistance et la tenue du buste. Fixez l'élastique à hauteur de poitrine et gardez les épaules horizontales.",
      spoken: "Poussez droit devant jusqu'à tendre les bras, sans rotation du buste, puis revenez lentement contre le sternum.",
    },
  },
  // Good morning reçu : démonstration accompagnée, GIF conservé en repli.
  "good-morning-debout": {
    src: "/videos/good-morning-debout.mp4", poster: "/videos/posters/good-morning-debout.jpg", label: "Vidéo IA · Good morning debout", status: "coached",
    coaching: {
      title: "Barre sur les trapèzes, hanches en arrière.",
      handCue: "Tenez la barre à deux mains sur les trapèzes, sous la base du cou, sans la poser sur la nuque ; commencez léger.",
      movementCue: "Pieds à plat et genoux souples, reculez les hanches en inclinant le buste d'un bloc, dos neutre ; revenez debout sans vous cambrer.",
      notice: "Le corps et la barre sont entiers sur les images contrôlées ; l'angle arrière masque partiellement le contact précis de la barre avec le haut du dos. L'inclinaison paraît prononcée et le tempo exact n'est pas démontré : utilisez une amplitude confortable et suivez la fiche.",
      spoken: "Pieds à plat et genoux souples, reculez les hanches en inclinant le buste d'un bloc, dos neutre ; revenez debout sans vous cambrer.",
    },
  },
  // Ischios : les vidéos reçues sont des supports accompagnés, pas des modèles parfaits.
  "souleve-de-terre-roumain-halteres": {
    src: "/videos/souleve-terre-roumain-halteres.mp4", poster: "/videos/posters/souleve-terre-roumain-halteres.jpg", label: "Vidéo IA · Roumain avec haltères", status: "coached",
    coaching: {
      title: "Hanches en arrière, dos neutre et deux haltères.",
      handCue: "Tenez un haltère dans chaque main, bras tendus devant les cuisses.",
      movementCue: "Pieds à plat, genoux souples, reculez les hanches et inclinez le buste en gardant le dos neutre ; les haltères restent près des jambes, puis remontez par les hanches.",
      notice: "Une main et son haltère sont partiellement masqués, la coloration déborde sur le dos et les fessiers, et le tempo exact n'est pas démontré. Suivez la fiche.",
      spoken: "Pieds à plat, genoux souples, reculez les hanches et inclinez le buste en gardant le dos neutre ; les haltères restent près des jambes.",
    },
  },
  // La vidéo montre le leg curl couché sur machine, et non la version suisse-ball.
  "leg-curl-allonge": {
    src: "/videos/leg-curl-allonge.mp4", poster: "/videos/posters/leg-curl-allonge.jpg", label: "Vidéo IA · Leg curl allongé", status: "coached",
    coaching: {
      title: "Bassin sur le banc, pliez les genoux.",
      handCue: "Réglez la machine, placez le rouleau derrière les chevilles et tenez les poignées.",
      movementCue: "Face contre le banc, bassin et cuisses en appui, fléchissez les deux genoux jusqu'à environ 90 degrés puis redescendez sous contrôle.",
      notice: "Les jambes et chaussures se superposent ; le rouleau semble se détacher du mécanisme pendant le mouvement. Le tempo et la position des pieds ne sont pas clairement démontrés. Suivez votre fiche.",
      spoken: "Face contre le banc, bassin et cuisses en appui, fléchissez les deux genoux jusqu'à environ 90 degrés puis redescendez sous contrôle.",
    },
  },
  "leg-curl-machine": {
    src: "/videos/leg-curl-allonge.mp4", poster: "/videos/posters/leg-curl-allonge.jpg", label: "Vidéo IA · Leg curl machine allongé", status: "coached",
    coaching: {
      title: "Bassin sur le banc, pliez les genoux.",
      handCue: "Réglez la machine, placez le rouleau derrière les chevilles et tenez les poignées.",
      movementCue: "Face contre le banc, bassin et cuisses en appui, fléchissez les deux genoux jusqu'à environ 90 degrés puis redescendez sous contrôle.",
      notice: "Les jambes et chaussures se superposent ; le rouleau semble se détacher du mécanisme pendant le mouvement. Le tempo et la position des pieds ne sont pas clairement démontrés. Suivez votre fiche.",
      spoken: "Face contre le banc, bassin et cuisses en appui, fléchissez les deux genoux jusqu'à environ 90 degrés puis redescendez sous contrôle.",
    },
  },
  "leg-curl-machine-ou-swiss-ball-leg-curl": {
    src: "/videos/leg-curl-allonge.mp4", poster: "/videos/posters/leg-curl-allonge.jpg", label: "Vidéo IA · Leg curl machine allongé", status: "coached",
    coaching: {
      title: "Bassin sur le banc, pliez les genoux.",
      handCue: "Réglez la machine, placez le rouleau derrière les chevilles et tenez les poignées.",
      movementCue: "Face contre le banc, bassin et cuisses en appui, fléchissez les deux genoux jusqu'à environ 90 degrés puis redescendez sous contrôle.",
      notice: "Les jambes et chaussures se superposent ; le rouleau semble se détacher du mécanisme pendant le mouvement. Le tempo et la position des pieds ne sont pas clairement démontrés. Pour la variante swiss-ball, cette vidéo de machine ne la démontre pas. Suivez votre fiche.",
      spoken: "Face contre le banc, bassin et cuisses en appui, fléchissez les deux genoux jusqu'à environ 90 degrés puis redescendez sous contrôle.",
    },
  },
  // Cadrage coupé : vidéo conservée telle quelle à la demande de Yanis, avec réserve.
  "souleve-de-terre-roumain-barre": {
    src: "/videos/souleve-terre-roumain-barre-provisoire.mp4", poster: "/videos/posters/souleve-terre-roumain-barre-provisoire.jpg", label: "Vidéo IA · Roumain barre avec consignes", status: "coached",
    coaching: {
      title: "Barre proche des jambes, hanches en arrière.",
      handCue: "Saisissez la barre à deux mains à l'extérieur des jambes, bras tendus.",
      movementCue: "Pieds à plat et genoux souples, reculez les hanches, dos neutre ; gardez la barre près des jambes puis revenez debout sans cambrer.",
      notice: "La tête est coupée lorsque l'athlète se redresse ; Yanis conserve cette vidéo en l'état. La coloration concerne l'avant des cuisses, le tempo exact n'est pas démontré et la boucle saute. Suivez la fiche.",
      spoken: "Pieds à plat et genoux souples, reculez les hanches, dos neutre ; gardez la barre près des jambes puis revenez debout sans cambrer.",
    },
  },
  // Cadrage coupé : vidéo conservée telle quelle à la demande de Yanis, avec réserve.
  "souleve-de-terre-roumain-barre-test-3-5-reps": {
    src: "/videos/souleve-terre-roumain-barre-provisoire.mp4", poster: "/videos/posters/souleve-terre-roumain-barre-provisoire.jpg", label: "Vidéo IA · Roumain barre avec consignes", status: "coached",
    coaching: {
      title: "Barre proche des jambes, hanches en arrière.",
      handCue: "Saisissez la barre à deux mains à l'extérieur des jambes, bras tendus.",
      movementCue: "Pieds à plat et genoux souples, reculez les hanches, dos neutre ; gardez la barre près des jambes puis revenez debout sans cambrer.",
      notice: "La tête est coupée lorsque l'athlète se redresse ; Yanis conserve cette vidéo en l'état. La coloration concerne l'avant des cuisses, le tempo exact n'est pas démontré et la boucle saute. Suivez la fiche.",
      spoken: "Pieds à plat et genoux souples, reculez les hanches, dos neutre ; gardez la barre près des jambes puis revenez debout sans cambrer.",
    },
  },
  // Quadriceps #23 : presse unilatérale, clip reçu.
  "leg-press-unilateral": {
    src: "/videos/leg-press-unilateral.mp4",
    poster: "/videos/posters/leg-press-unilateral.jpg",
    label: "Vidéo IA · Presse unilatérale",
    status: "coached",
    coaching: {
      title: "Une seule jambe pousse le plateau.",
      handCue: "Réglez la machine et tenez les poignées ; gardez le pied libre à l'écart du chariot et des rails.",
      movementCue: "Dos et bassin en appui, un seul pied à plat sur le plateau ; fléchissez puis tendez la jambe sans verrouiller le genou. Travaillez les deux côtés.",
      notice: "La seconde main est masquée, la coloration rouge s'étend aussi à la jambe libre et au bras et le tempo exact n'est pas démontré. La position du pied libre dépend de la machine ; gardez-le hors de toute pièce mobile.",
      spoken: "Dos et bassin en appui, un seul pied à plat sur le plateau ; fléchissez puis tendez la jambe sans verrouiller le genou. Travaillez les deux côtés.",
    },
  },
  // Quadriceps #09 : vidéo reçue, provisoire car main au bord du cadre.
  "leg-press": {
    src: "/videos/leg-press.mp4",
    poster: "/videos/posters/leg-press.jpg",
    label: "Vidéo IA · Presse à cuisses, cadrage à vérifier",
    status: "coached",
    coaching: {
      title: "Dos en appui, pieds parallèles sur le plateau.",
      handCue: "Réglez la machine, gardez le dos et le bassin contre le dossier et tenez les poignées.",
      movementCue: "Pieds à plat à largeur de hanches, fléchissez les genoux jusqu'à une amplitude confortable proche de 90 degrés, puis poussez sans les verrouiller.",
      notice: "La main visible touche le bord inférieur et paraît partiellement coupée à la fin du clip ; l'autre est masquée. La vidéo est provisoire et doit être refaite avec l'athlète entier. La flexion semble plus profonde que la consigne de la fiche et le tempo exact n'est pas démontré.",
      spoken: "Pieds à plat à largeur de hanches, fléchissez les genoux jusqu'à une amplitude confortable proche de 90 degrés, puis poussez sans les verrouiller.",
    },
  },
  // Quadriceps #19 : vidéo reçue, provisoire car chaussures coupées.
  "split-squat-poulie-basse": {
    src: "/videos/split-squat-poulie-basse.mp4",
    poster: "/videos/posters/split-squat-poulie-basse.jpg",
    label: "Vidéo IA · Split squat poulie basse, cadrage à refaire",
    status: "coached",
    coaching: {
      title: "Fente statique face à la poulie basse.",
      handCue: "Tenez une poignée de poulie basse dans une main, bras allongé près du corps, sans tirer avec le bras.",
      movementCue: "Pied avant à plat, pied arrière sur les orteils, gardez les deux pieds à leur place ; fléchissez les genoux puis remontez sous contrôle.",
      notice: "Les chaussures sont coupées en haut du mouvement dans la vidéo source : elle est provisoire et doit être refaite. Le câble se confond avec la jambe et le tempo exact n'est pas démontré. Suivez les consignes de la fiche.",
      spoken: "Pied avant à plat, pied arrière sur les orteils, gardez les deux pieds à leur place ; fléchissez les genoux puis remontez sous contrôle.",
    },
  },
  // Lot quadriceps 6 fiches (29/11/2026) : cinq clips reçus, un seul par fiche.
  // Chaque fiche garde sa prescription, ses consignes et son GIF d'origine.
  "presse-a-cuisses-pieds-hauts": {
    src: "/videos/presse-a-cuisses-pieds-hauts.mp4",
    poster: "/videos/posters/presse-a-cuisses-pieds-hauts.jpg",
    label: "Vidéo IA · Presse à cuisses, pieds hauts",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Pieds hauts et écartés, dos plaqué au dossier.",
      handCue: "Dos et bassin contre le dossier incliné, les deux mains sur les poignées latérales.",
      movementCue: "Les deux pieds à plat, hauts et écartés sur le plateau, genoux dans l'axe des orteils : fléchissez en trois secondes sans décoller le bassin, puis poussez sans verrouiller les genoux.",
      notice: "Sur la vidéo, les pieds sont placés plus bas et plus rapprochés que sur cette fiche, et le tempo exact n'est pas démontré. Remontez-les sur le plateau et suivez votre prescription.",
      spoken: "Les deux pieds à plat, hauts et écartés sur le plateau, genoux dans l'axe des orteils : fléchissez en trois secondes sans décoller le bassin.",
    },
  },
  "fentes-bulgares-halteres-pied-avant-sureleve": {
    src: "/videos/fentes-bulgares-halteres-pied-avant.mp4",
    poster: "/videos/posters/fentes-bulgares-halteres-pied-avant.jpg",
    label: "Vidéo IA · Fente bulgare haltères, pied avant surélevé",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Pied avant sur la marche, un haltère par main.",
      handCue: "Un haltère dans chaque main, bras le long du corps et légèrement écartés pour que les deux charges restent visibles.",
      movementCue: "Pied avant à plat sur la marche, dessus du pied arrière sur le banc : descendez en trois secondes, genou arrière vers le sol sans le toucher, puis remontez en poussant dans le pied avant.",
      notice: "La vidéo se déroule vite, l'athlète sort du cadre vers le haut à la remontée et l'haltère du côté extérieur est parfois masqué par la cuisse. Gardez le buste droit et suivez le tempo de la fiche.",
      spoken: "Pied avant à plat sur la marche, dessus du pied arrière sur le banc : descendez en trois secondes, genou arrière vers le sol sans le toucher.",
    },
  },
  "back-squat-inertie-pause-complete": {
    // Source remplacée le 22/10/2026 : sécurités à hauteur de la barre.
    src: "/videos/back-squat-inertie-pause-complete.mp4",
    poster: "/videos/posters/back-squat-inertie-pause-complete.jpg",
    label: "Vidéo IA · Back squat, pause complète",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Descente contrôlée et pause en bas.",
      handCue: "Barre sur les trapèzes, sous la base du cou, les deux mains refermées dessus et les sécurités réglées juste sous la position basse.",
      movementCue: "Descendez sous contrôle jusqu'à la position basse, marquez une pause complète sans rebond, puis remontez en poussant dans les pieds.",
      notice: "Depuis le 22/10/2026, le clip montre les deux barres de sécurité à hauteur de la barre, comme demandé. Il reste deux réserves : la pause en bas est très courte et le rack passe devant le buste pendant la descente. Marquez une vraie pause d'une seconde, sans rebond.",
      spoken: "Descendez sous contrôle jusqu'à la position basse, marquez une pause complète sans rebond, puis remontez en poussant dans les pieds.",
    },
  },
  "fentes-barre": {
    // Source remplacée le 22/10/2026 : cinq secondes, fentes alternées.
    src: "/videos/fentes-barre.mp4",
    poster: "/videos/posters/fentes-barre.jpg",
    label: "Vidéo IA · Fentes barre",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Barre sur le haut du dos, fente arrière.",
      handCue: "Barre posée sur les trapèzes, sous la base du cou, les deux mains refermées dessus ; le cou reste dégagé.",
      movementCue: "Pied avant à plat, reculez une jambe sur les orteils : descendez en deux secondes, genou arrière vers le sol sans le heurter, puis remontez en poussant dans le pied avant. Alternez les côtés.",
      notice: "Depuis le 22/10/2026, le clip dure cinq secondes et montre plusieurs fentes alternées, avec les deux quadriceps colorés et aucun fessier. Réserve : le temps d'arrêt en bas est très court et la vue de dos limite la lecture du contact de la barre. Marquez deux secondes en bas et gardez le buste haut.",
      spoken: "Pied avant à plat, reculez une jambe sur les orteils : descendez en deux secondes, genou arrière vers le sol sans le heurter.",
    },
  },
  "drop-lunges-fentes-controlees": {
    src: "/videos/drop-lunges-fentes-controlees.mp4",
    poster: "/videos/posters/drop-lunges-fentes-controlees.jpg",
    label: "Vidéo IA · Fentes contrôlées, au poids du corps",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Fente au poids du corps, sans saut.",
      handCue: "Mains sur les hanches, aucun haltère, aucun banc.",
      movementCue: "Depuis la position basse, remontez en poussant dans le pied avant, ramenez le pied arrière, puis reculez l'autre jambe et descendez en deux secondes, genou arrière au-dessus du sol.",
      notice: "Le clip se déroule vite, le buste est penché vers l'avant en bas du mouvement et l'alternance des côtés n'est pas nettement montrée. Gardez le buste haut et travaillez les deux jambes.",
      spoken: "Depuis la position basse, remontez en poussant dans le pied avant, ramenez le pied arrière, puis reculez l'autre jambe et descendez en deux secondes.",
    },
  },
  // Lot 102 (22/10/2026) : clip reçu, comble la fiche restée sans vidéo.
  "front-squat": {
    src: "/videos/front-squat.mp4",
    poster: "/videos/posters/front-squat.jpg",
    label: "Vidéo IA · Front squat",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Barre devant, sous le menton, coudes hauts.",
      handCue: "Les deux mains au-dessus de la barre, quatre doigts repliés par-dessus en crochet, pouce dessous ; les coudes restent hauts, pointés devant.",
      movementCue: "Barre posée devant le haut de la poitrine, talons au sol : descendez en trois secondes jusqu'à cuisses proches de l'horizontale, buste vertical, puis remontez en deux secondes sans élan.",
      notice: "Sur la vidéo, le mouvement est rapide et la descente s'arrête un peu au-dessus de l'horizontale ; la prise se lit de trois quarts avant et les doigts sont fondus dans la barre sur une main. Descendez plus bas, gardez le buste vertical et les coudes hauts, comme sur votre fiche.",
      spoken: "Barre posée devant le haut de la poitrine, talons au sol : descendez en trois secondes jusqu'à cuisses proches de l'horizontale, buste vertical.",
    },
  },
  // Quadriceps #20 : fentes sautées contrôlées, vidéo déposée.
  "drop-lunges-fentes-sautees-controlees": {
    src: "/videos/drop-lunges-fentes-sautees.mp4",
    poster: "/videos/posters/drop-lunges-fentes-sautees.jpg",
    label: "Vidéo IA · Fentes sautées contrôlées",
    status: "coached",
    coaching: {
      title: "Petit saut et réception souple en fente.",
      handCue: "Mains aux hanches ou libres pour l'équilibre ; choisissez un espace stable et dégagé.",
      movementCue: "Décollez légèrement, placez un pied devant et l'autre derrière, puis amortissez la réception en fléchissant les deux genoux dans une amplitude confortable.",
      notice: "La vidéo montre un saut et une fente ; l'alternance des côtés et le tempo 2010 ne sont pas clairement démontrés. Suivez la prescription et contrôlez chaque réception.",
      spoken: "Décollez légèrement, placez un pied devant et l'autre derrière, puis amortissez la réception en fléchissant les deux genoux dans une amplitude confortable.",
    },
  },
  // Quadriceps #15 : hack squat machine, vidéo reçue accompagnée.
  "hack-squat": {
    src: "/videos/hack-squat.mp4",
    poster: "/videos/posters/hack-squat.jpg",
    label: "Vidéo IA · Hack squat machine",
    status: "coached",
    coaching: {
      title: "Dos en appui, pieds à plat sur la plateforme.",
      handCue: "Réglez la machine à votre taille, gardez le dos contre le dossier et les épaules sous les coussins ; tenez les poignées.",
      movementCue: "Pieds stables sur la plateforme, descendez sous contrôle à une profondeur confortable, genoux dans l'axe des pieds, puis remontez sans verrouiller brutalement.",
      notice: "La vidéo descend plus bas que les 90° indiqués par la fiche ; adaptez la profondeur à votre mobilité et suivez votre prescription. Le tempo exact et le drop set ne sont pas démontrés ; la tête passe près du bord supérieur.",
      spoken: "Pieds stables sur la plateforme, descendez sous contrôle à une profondeur confortable, genoux dans l'axe des pieds, puis remontez sans verrouiller brutalement.",
    },
  },
  // Quadriceps #24 : vidéo reçue, fente statique avec pied avant surélevé.
  "split-squat-barbell-pied-avant-sureleve": {
    src: "/videos/split-squat-barbell-pied-avant-sureleve.mp4",
    poster: "/videos/posters/split-squat-barbell-pied-avant-sureleve.jpg",
    label: "Vidéo IA · Split squat barre, pied avant surélevé",
    status: "coached",
    coaching: {
      title: "Pied avant surélevé, barre sur le haut du dos.",
      handCue: "Tenez la barre à deux mains sur les trapèzes, sous la base du cou ; gardez le cou dégagé.",
      movementCue: "Gardez le pied avant à plat sur la marche et le pied arrière sur ses orteils au sol ; fléchissez les genoux sans déplacer les pieds, puis remontez sous contrôle.",
      notice: "Le corps et les appuis sont visibles sur les images contrôlées. La vidéo ne démontre pas fidèlement le tempo 3210 ni une pause complète de deux secondes en bas ; sa boucle repart de la position basse. Suivez la fiche, pas le rythme ou le saut de la boucle.",
      spoken: "Gardez le pied avant à plat sur la marche et le pied arrière sur ses orteils au sol ; fléchissez les genoux sans déplacer les pieds.",
    },
  },
  // Vidéo déposée pour la fiche Jarvis ; sans cale ni charge.
  "squat-au-poids-du-corps": {
    src: "/videos/squat-au-poids-du-corps.mp4",
    poster: "/videos/posters/squat-au-poids-du-corps.jpg",
    label: "Vidéo IA · Squat au poids du corps",
    status: "coached",
    coaching: {
      title: "Pieds à plat, descendez à une profondeur confortable.",
      handCue: "Gardez les bras devant vous pour l'équilibre, sans charge.",
      movementCue: "Reculez les hanches et pliez les genoux dans l'axe des pieds, puis poussez dans les deux pieds pour remonter.",
      notice: "La vidéo repart brusquement en position basse lorsqu'elle boucle et ne démontre pas précisément le tempo de la fiche. Réalisez chaque descente et remontée sous contrôle.",
      spoken: "Reculez les hanches et pliez les genoux dans l'axe des pieds, puis poussez dans les deux pieds pour remonter.",
    },
  },
  // Même fente marchée observée dans la vidéo existante : pas de nouvelle génération.
  "fentes-marchees": {
    src: "/videos/fentes-avant-alternees.mp4",
    poster: "/videos/posters/fentes-avant-alternees.jpg",
    label: "Vidéo IA · Fentes marchées au poids du corps",
    status: "coached",
    coaching: {
      title: "Avancez en alternant les jambes.",
      handCue: "Mains aux hanches ou libres pour l'équilibre ; gardez un espace dégagé devant vous.",
      movementCue: "Après chaque fente, poussez dans le pied avant puis passez l'autre jambe devant pour continuer à avancer.",
      notice: "La vidéo montre une fente suivie d'un pas vers l'avant, mais s'arrête pendant la fente suivante ; l'alternance complète et le tempo exact ne sont pas entièrement démontrés. Continuez à avancer et alternez les jambes selon la fiche.",
      spoken: "Après chaque fente, poussez dans le pied avant puis passez l'autre jambe devant pour continuer à avancer.",
    },
  },
  // Vidéos déposées : machine leg extension et fente bulgare avec haltères.
  "leg-extension": {
    src: "/videos/leg-extension.mp4",
    poster: "/videos/posters/leg-extension.jpg",
    label: "Vidéo IA · Leg extension avec consignes",
    status: "coached",
    coaching: {
      title: "Dos en appui, extension contrôlée des genoux.",
      handCue: "Réglez la machine à votre morphologie ; placez le rouleau sur l'avant des tibias au-dessus des chevilles et tenez les poignées.",
      movementCue: "Tendez les deux jambes sous contrôle, sans verrouiller brutalement, puis redescendez doucement.",
      notice: "Le contact du rouleau et la liaison du mécanisme sont partiellement masqués en haut, les muscles rouges disparaissent en fin de clip et le tempo exact n'est pas démontré. Réglez la machine et suivez la fiche.",
      spoken: "Tendez les deux jambes sous contrôle, sans verrouiller brutalement, puis redescendez doucement.",
    },
  },
  "bulgarian-split-squat-halteres": {
    src: "/videos/bulgarian-split-squat-halteres.mp4",
    poster: "/videos/posters/bulgarian-split-squat-halteres.jpg",
    label: "Vidéo IA · Fente bulgare avec haltères",
    status: "coached",
    coaching: {
      title: "Pied arrière au banc, un haltère dans chaque main.",
      handCue: "Tenez un haltère dans chaque main, bras le long du corps, avec une charge maîtrisée.",
      movementCue: "Pied avant à plat au sol, pied arrière au banc ; descendez sous contrôle puis poussez sur le pied avant.",
      notice: "De profil, la seconde main et son haltère sont en grande partie masqués ; le pied arrière est petit et le tempo exact n'est pas démontré. Vérifiez la prise et les appuis et suivez la fiche.",
      spoken: "Pied avant à plat au sol, pied arrière au banc ; descendez sous contrôle puis poussez sur le pied avant.",
    },
  },
  // Les clips déposés servent aux fiches de même mouvement ; chaque fiche garde ses consignes.
  "step-up-sur-banc-hauteur-du-genou": {
    src: "/videos/step-up-banc-poids-du-corps.mp4",
    poster: "/videos/posters/step-up-banc-poids-du-corps.jpg",
    label: "Vidéo IA · Step-up sur banc au poids du corps", status: "coached",
    coaching: {
      title: "Banc stable, appui sur la jambe haute.",
      handCue: "Choisissez un banc stable à hauteur adaptée et un support si nécessaire.",
      movementCue: "Pied entier sur le banc, poussez sur la jambe haute sans élan et redescendez sous contrôle.",
      notice: "Les pieds se superposent en haut de la vidéo et le tempo exact n'est pas démontré. Gardez un appui stable, suivez la fiche et adaptez la hauteur du banc à votre maîtrise.",
      spoken: "Pied entier sur le banc, poussez sur la jambe haute sans élan et redescendez sous contrôle.",
    },
  },
  "step-up-haut": {
    src: "/videos/step-up-banc-poids-du-corps.mp4",
    poster: "/videos/posters/step-up-banc-poids-du-corps.jpg",
    label: "Vidéo IA · Step-up haut au poids du corps", status: "coached",
    coaching: {
      title: "Même step-up, contrôle de la jambe haute.",
      handCue: "Choisissez un banc stable à hauteur adaptée et un support si nécessaire.",
      movementCue: "Poussez sur la jambe haute sans élan et redescendez en contrôlant l'appui.",
      notice: "Les pieds se superposent en haut de la vidéo et le tempo exact n'est pas démontré. Gardez un appui stable, suivez la fiche et adaptez la hauteur du banc à votre maîtrise.",
      spoken: "Poussez sur la jambe haute sans élan et redescendez en contrôlant l'appui.",
    },
  },
  "squat-cycliste-squat-complet": {
    src: "/videos/squat-cycliste-poids-du-corps.mp4",
    poster: "/videos/posters/squat-cycliste-poids-du-corps.jpg",
    label: "Vidéo IA · Squat cycliste complet au poids du corps", status: "coached",
    coaching: {
      title: "Squat cycliste : cale stable et amplitude maîtrisée.",
      handCue: "Posez les pieds sur une cale stable, talons surélevés ; tenez un support au besoin.",
      movementCue: "Pieds stables et genoux dans l'axe, descendez dans votre amplitude confortable puis remontez.",
      notice: "Le clip est accéléré par rapport au tempo de la fiche ; la profondeur dépend de votre mobilité. Ne forcez pas l'amplitude et gardez les pieds en appui.",
      spoken: "Pieds stables et genoux dans l'axe, descendez dans votre amplitude confortable puis remontez.",
    },
  },
  "squat-cycliste": {
    src: "/videos/squat-cycliste-poids-du-corps.mp4",
    poster: "/videos/posters/squat-cycliste-poids-du-corps.jpg",
    label: "Vidéo IA · Squat cycliste au poids du corps", status: "coached",
    coaching: {
      title: "Même squat cycliste, descente contrôlée.",
      handCue: "Posez les pieds sur une cale stable, talons surélevés ; tenez un support au besoin.",
      movementCue: "Pieds stables et genoux dans l'axe, descendez dans votre amplitude confortable puis remontez.",
      notice: "Le clip est accéléré par rapport au tempo de la fiche ; la profondeur dépend de votre mobilité. Ne forcez pas l'amplitude et gardez les pieds en appui.",
      spoken: "Pieds stables et genoux dans l'axe, descendez dans votre amplitude confortable puis remontez.",
    },
  },
  // Vidéo déposée par Yanis : goblet squat avec haltère tenu à la poitrine.
  "goblet-squat": {
    src: "/videos/goblet-squat.mp4",
    poster: "/videos/posters/goblet-squat.jpg",
    label: "Vidéo IA · Goblet squat, consignes prioritaires",
    status: "coached",
    coaching: {
      title: "Haltère à la poitrine, squat contrôlé.",
      handCue: "Tenez un haltère vertical près de la poitrine avec les deux mains.",
      movementCue: "Gardez les pieds stables, les genoux dans l'axe des orteils et le dos neutre ; descendez puis remontez sous contrôle.",
      notice: "La tête est coupée en position haute ; le tempo exact n'est pas démontré et les appuis bougent légèrement. Gardez les pieds stables et suivez la fiche.",
      spoken: "Gardez les pieds stables, les genoux dans l'axe des orteils et le dos neutre ; descendez puis remontez sous contrôle.",
    },
  },
  // #21 autorise explicitement la barre classique : même back squat, sans prétendre montrer une safety bar.
  "safety-bar-squat-ou-barre-classique": {
    src: "/videos/back-squat.mp4", poster: "/videos/posters/back-squat.jpg",
    label: "Vidéo IA · Squat à la barre classique", status: "coached",
    coaching: {
      title: "Squat avec la barre classique autorisée par la fiche.",
      handCue: "Avec une barre classique, placez-la sur les trapèzes sous la base du cou, mains fermées et sécurités adaptées.",
      movementCue: "Pieds stables, descendez sous contrôle, genoux dans l'axe des orteils, puis remontez sans verrouiller brutalement.",
      notice: "La vidéo montre la variante à barre classique, pas une safety bar ; le contact central de la barre est masqué de face et le tempo ainsi que le back-off ne sont pas démontrés. Suivez la fiche.",
      spoken: "Pieds stables, descendez sous contrôle, genoux dans l'axe des orteils, puis remontez sans verrouiller brutalement.",
    },
  },
  // Squats arrière : même mouvement, prescriptions et consignes distinctes.
  "back-squat-charge-moderee": {
    src: "/videos/back-squat.mp4", poster: "/videos/posters/back-squat.jpg",
    label: "Vidéo 3D · Back squat, charge modérée", status: "coached",
    coaching: {
      title: "Squat arrière contrôlé, charge modérée.",
      handCue: "Barre stable sur les trapèzes, mains fermées ; utilisez une installation sécurisée.",
      movementCue: "Descendez sous contrôle, genoux dans l'axe des pieds et talons au sol, puis remontez.",
      notice: "Vidéo de back squat réutilisée : la charge modérée et le tempo exact ne sont pas démontrés ; le contact central de la barre est masqué de face. Suivez la fiche et votre amplitude confortable.",
      spoken: "Descendez sous contrôle, genoux dans l'axe des pieds et talons au sol, puis remontez.",
    },
  },
  "back-squat-barre-haute": {
    src: "/videos/back-squat.mp4", poster: "/videos/posters/back-squat.jpg",
    label: "Vidéo 3D · Back squat barre haute", status: "coached",
    coaching: {
      title: "Barre haute sur les trapèzes, descente contrôlée.",
      handCue: "Barre sur les trapèzes, mains fermées et installation sécurisée.",
      movementCue: "Descendez sous contrôle, genoux dans l'axe et pieds stables, puis remontez.",
      notice: "Vidéo de back squat réutilisée : le contact central de la barre est masqué de face et le tempo exact n'est pas démontré. Placez-la sur les trapèzes et suivez la fiche.",
      spoken: "Descendez sous contrôle, genoux dans l'axe et pieds stables, puis remontez.",
    },
  },
  "back-squat-test-1rm": {
    src: "/videos/back-squat.mp4", poster: "/videos/posters/back-squat.jpg",
    label: "Vidéo 3D · Back squat, test avec précautions", status: "coached",
    coaching: {
      title: "Même mouvement : test de force en sécurité.",
      handCue: "Installez les barres de sécurité à la bonne hauteur ; demandez un pareur compétent pour une charge lourde.",
      movementCue: "Échauffez-vous progressivement, puis descendez sous contrôle avec la barre stable sur le haut du dos.",
      notice: "La vidéo montre le geste, pas un test maximal : elle ne démontre ni sécurités correctement réglées ni pareur, et son tempo n'est pas celui de la fiche. Ne testez pas une charge lourde sans installation et aide adaptées.",
      spoken: "Échauffez-vous progressivement, puis descendez sous contrôle avec la barre stable sur le haut du dos.",
    },
  },
  // Fessiers 02/14 et 13 : les fichiers déposés servent aux mouvements identiques.
  "hip-thrust-barre": {
    src: "/videos/hip-thrust-barre.mp4",
    poster: "/videos/posters/hip-thrust-barre.jpg",
    label: "Vidéo IA · Hip thrust barre, consignes prioritaires",
    status: "coached",
    coaching: {
      title: "Haut du dos au banc, barre stabilisée sur les hanches.",
      handCue: "Stabilisez la barre avec les deux mains et gardez le haut du dos en appui sur un banc stable.",
      movementCue: "Pieds à plat, descendez sous contrôle puis montez les hanches sans cambrer.",
      notice: "Le bas des chaussures est coupé au début et les mains sont partiellement masquées par le disque ; la stabilité de la barre et le tempo exact ne sont pas clairement démontrés. Suivez la fiche.",
      spoken: "Pieds à plat, descendez sous contrôle puis montez les hanches sans cambrer.",
    },
  },
  "hip-thrust-barre-test-de-charge-max-3-5-reps": {
    src: "/videos/hip-thrust-barre.mp4",
    poster: "/videos/posters/hip-thrust-barre.jpg",
    label: "Vidéo IA · Hip thrust barre, test de charge encadré",
    status: "coached",
    coaching: {
      title: "Même geste : test de trois à cinq répétitions propres.",
      handCue: "Banc stable, deux pieds au sol, barre stabilisée avec les deux mains ; ne testez pas seule une charge lourde.",
      movementCue: "Descendez sans perdre l'appui du haut du dos et remontez les hanches sans cambrer.",
      notice: "Le bas des chaussures est coupé au début et les mains sont partiellement masquées par le disque ; la vidéo ne démontre ni le tempo exact ni les conditions d'un test lourd. Suivez la fiche, jamais à l'échec total et jamais seule si la charge est lourde.",
      spoken: "Descendez sans perdre l'appui du haut du dos et remontez les hanches sans cambrer.",
    },
  },
  "fentes-bulgares-pied-arriere-sureleve": {
    src: "/videos/fentes-bulgares-poids-du-corps.mp4",
    poster: "/videos/posters/fentes-bulgares-poids-du-corps.jpg",
    label: "Vidéo IA · Fente bulgare au poids du corps",
    status: "coached",
    coaching: {
      title: "Pied arrière au banc, pied avant ancré.",
      handCue: "Mains aux hanches ou sur un support stable si nécessaire ; pied arrière sur le banc.",
      movementCue: "Inclinez légèrement le buste, descendez sous contrôle puis poussez sur le pied avant.",
      notice: "Le pied arrière reste petit dans ce cadre large et le tempo exact n'est pas démontré. Gardez-le en appui sur le banc, le pied avant au sol, et suivez la fiche.",
      spoken: "Inclinez légèrement le buste, descendez sous contrôle puis poussez sur le pied avant.",
    },
  },
  "bulgarian-split-squat": {
    src: "/videos/fentes-bulgares-poids-du-corps.mp4",
    poster: "/videos/posters/fentes-bulgares-poids-du-corps.jpg",
    label: "Vidéo IA · Bulgarian split squat au poids du corps",
    status: "coached",
    coaching: {
      title: "Pied arrière sur le banc, talon avant ancré.",
      handCue: "Mains aux hanches ou sur un support stable ; appuyez le pied arrière sur le banc.",
      movementCue: "Buste légèrement incliné, descendez puis remontez en poussant sur le pied avant.",
      notice: "Le pied arrière reste petit dans ce cadre large et le tempo exact n'est pas démontré. Gardez-le en appui sur le banc et suivez la prescription propre à cette fiche.",
      spoken: "Buste légèrement incliné, descendez puis remontez en poussant sur le pied avant.",
    },
  },
  // Fessiers #07, #09 et #10 : vidéos remises, avec réserves propres.
  "kickback-a-l-elastique": {
    src: "/videos/kickback-a-l-elastique.mp4",
    poster: "/videos/posters/kickback-a-l-elastique.jpg",
    label: "Vidéo IA · Kickback élastique à quatre pattes",
    status: "coached",
    coaching: {
      title: "Poussez le talon vers l'arrière, bassin stable.",
      handCue: "Mains au sol, genou d'appui stable ; vérifiez l'élastique autour des deux pieds.",
      movementCue: "Genou fléchi, poussez le talon vers l'arrière sans cambrer puis revenez lentement.",
      notice: "Le cadrage large rend les attaches de l'élastique petites et le tempo exact n'est pas garanti. Vérifiez le matériel et suivez les consignes de la fiche.",
      spoken: "Genou fléchi, poussez le talon vers l'arrière sans cambrer puis revenez lentement.",
    },
  },
  "fentes-avant-alternees": {
    src: "/videos/fentes-avant-alternees.mp4",
    poster: "/videos/posters/fentes-avant-alternees.jpg",
    label: "Vidéo IA · Fente avant, consignes d'alternance prioritaires",
    status: "coached",
    coaching: {
      title: "Avancez puis revenez au point de départ.",
      handCue: "Bras libres ou mains aux hanches ; utilisez un support stable si nécessaire.",
      movementCue: "Avancez une jambe, descendez sous contrôle puis repoussez le pied avant pour revenir et alterner.",
      notice: "La vidéo montre le pas vers l'avant mais progresse aussi vers l'avant ; le retour au point de départ et l'alternance ne sont pas clairement démontrés. Suivez la consigne de la fiche et son tempo.",
      spoken: "Avancez une jambe, descendez sous contrôle puis repoussez le pied avant pour revenir et alterner.",
    },
  },
  "glute-bridge-en-1-5-reps": {
    src: "/videos/glute-bridge-en-1-5-reps.mp4",
    poster: "/videos/posters/glute-bridge-en-1-5-reps.jpg",
    label: "Vidéo IA · Pont fessier, demi-répétition à suivre en consigne",
    status: "coached",
    coaching: {
      title: "Montée complète, demi-descente et remontée.",
      handCue: "Tête, épaules et bras au sol ; gardez les deux pieds à plat.",
      movementCue: "Montez les hanches, redescendez à mi-course puis remontez avant la descente complète.",
      notice: "La vidéo montre le pont au sol mais ne démontre pas clairement la demi-répétition ; la couleur disparaît et la tête se soulève. Suivez la consigne 1,5, deux pieds et tête au sol.",
      spoken: "Montez les hanches, redescendez à mi-course puis remontez avant la descente complète.",
    },
  },
  // Fessiers #05 et #06, et fiche Jarvis du même mouvement que #05.
  "fentes-arriere-alternees": {
    src: "/videos/fentes-arriere-alternees.mp4",
    poster: "/videos/posters/fentes-arriere-alternees.jpg",
    label: "Vidéo IA · Fente arrière, consignes d'alternance prioritaires",
    status: "coached",
    coaching: {
      title: "Grand pas en arrière et buste légèrement incliné.",
      handCue: "Bras libres ou mains aux hanches ; utilisez un support si nécessaire pour garder l'équilibre.",
      movementCue: "Reculez une jambe, descendez sans heurter le sol puis poussez sur le pied avant et alternez.",
      notice: "La démonstration montre une fente arrière, mais l'alternance des jambes et le tempo exact ne sont pas clairement démontrés. Suivez la fiche et alternez à chaque répétition.",
      spoken: "Reculez une jambe, descendez sans heurter le sol puis poussez sur le pied avant et alternez.",
    },
  },
  "fentes-arriere-au-poids-du-corps": {
    src: "/videos/fentes-arriere-alternees.mp4",
    poster: "/videos/posters/fentes-arriere-alternees.jpg",
    label: "Vidéo IA · Fente arrière au poids du corps",
    status: "coached",
    coaching: {
      title: "Fente arrière sans charge, avec appui si nécessaire.",
      handCue: "Si l'équilibre est difficile, tenez un support stable.",
      movementCue: "Reculez une jambe, descendez de façon contrôlée puis repoussez le sol pour revenir debout.",
      notice: "Vidéo de fente arrière réutilisée : l'alternance et le tempo exact ne sont pas clairement démontrés. Tenez un support stable si nécessaire et suivez cette fiche.",
      spoken: "Reculez une jambe, descendez de façon contrôlée puis repoussez le sol pour revenir debout.",
    },
  },
  "glute-bridge-pieds-sur-banc": {
    src: "/videos/glute-bridge-pieds-sur-banc.mp4",
    poster: "/videos/posters/glute-bridge-pieds-sur-banc.jpg",
    label: "Vidéo IA · Pont fessier, pieds sur banc",
    status: "coached",
    coaching: {
      title: "Deux pieds stables sur le banc, deux secondes en haut.",
      handCue: "Bras au sol, tête et épaules posées, pieds ancrés sur le banc stable.",
      movementCue: "Poussez par les talons, montez sans cambrer, maintenez deux secondes puis redescendez lentement.",
      notice: "Les pieds se superposent en partie et bougent sur le banc ; la pause de deux secondes n'est pas clairement démontrée. Gardez les deux pieds stables et suivez le tempo de la fiche.",
      spoken: "Poussez par les talons, montez sans cambrer, maintenez deux secondes puis redescendez lentement.",
    },
  },
  // Fessiers #03 et #11 : même geste, prescriptions distinctes.
  "kickback-a-la-poulie": {
    src: "/videos/kickback-a-la-poulie.mp4",
    poster: "/videos/posters/kickback-a-la-poulie.jpg",
    label: "Vidéo IA · Kickback poulie, consignes prioritaires",
    status: "coached",
    coaching: {
      title: "Extension de hanche contrôlée, bassin stable.",
      handCue: "Tenez le montant, pied d'appui stable et sangle bien fixée à l'autre cheville.",
      movementCue: "Ramenez la jambe sans élan, puis poussez vers l'arrière sans cambrer, genou légèrement fléchi.",
      notice: "Le câble est masqué par moments et le genou se fléchit au retour ; le tempo exact n'est pas démontré. Gardez le câble libre de la jambe d'appui et suivez les consignes de la fiche.",
      spoken: "Ramenez la jambe sans élan, puis poussez vers l'arrière sans cambrer, genou légèrement fléchi.",
    },
  },
  "kickback-a-la-poulie-drop-set-final": {
    src: "/videos/kickback-a-la-poulie.mp4",
    poster: "/videos/posters/kickback-a-la-poulie.jpg",
    label: "Vidéo IA · Kickback poulie, drop set à appliquer séparément",
    status: "coached",
    coaching: {
      title: "Même kickback : réduction de charge sur la dernière série.",
      handCue: "Tenez le montant, pied d'appui stable et sangle bien fixée à l'autre cheville.",
      movementCue: "Poussez la jambe vers l'arrière sans cambrer ; revenez lentement, bassin stable.",
      notice: "La vidéo montre le geste mais pas la réduction de charge. Le câble est masqué par moments et le genou se fléchit au retour ; le tempo exact n'est pas démontré. Gardez le câble libre de la jambe d'appui et suivez la fiche.",
      spoken: "Poussez la jambe vers l'arrière sans cambrer ; revenez lentement, bassin stable.",
    },
  },
  // Vidéos d'échauffement réutilisées sans nouvelle génération : mêmes gestes.
  "pont-fessier-au-sol-activation": {
    src: "/videos/warmup-pont-fessier.mp4",
    poster: "/videos/posters/warmup-pont-fessier.jpg",
    label: "Vidéo IA · Pont fessier, consignes d'activation prioritaires",
    status: "coached",
    coaching: {
      title: "Pont au sol : pieds ancrés et deux secondes de contraction en haut.",
      handCue: "Bras détendus au sol de chaque côté, pieds à plat à largeur de hanches.",
      movementCue: "Soulevez le bassin sans cambrer, maintenez deux secondes en haut puis redescendez lentement.",
      notice: "Vidéo d'échauffement réutilisée : la couleur du muscle disparaît et le rythme, dont la pause de deux secondes, n'est pas clairement démontré. Suivez les consignes de cette fiche et gardez tête et épaules au sol.",
      spoken: "Soulevez le bassin sans cambrer, maintenez deux secondes en haut puis redescendez lentement.",
    },
  },
  "mobilite-des-epaules": {
    src: "/videos/warmup-mobilite-epaules.mp4",
    poster: "/videos/posters/warmup-mobilite-epaules.jpg",
    label: "Vidéo IA · Cercles d'épaules, mouvements lents",
    status: "coached",
    coaching: {
      title: "Faites de petits cercles lents et indolores.",
      handCue: "Bras ouverts sur les côtés, coudes souples et mains détendues.",
      movementCue: "Dessinez de petits cercles sans hausser les épaules, en restant dans une amplitude confortable.",
      notice: "Vidéo courte d'échauffement réutilisée : elle ne mesure pas les trente secondes de cette fiche. Gardez une cadence lente et une amplitude sans douleur.",
      spoken: "Dessinez de petits cercles sans hausser les épaules, en restant dans une amplitude confortable. Arrêtez si ça fait mal.",
    },
  },
  // ---- LOT PILOTE (3 exercices) ----
  "curl-halteres": {
    // Pilote 1 — haltères.
    // VALIDÉE le 21/10/2026 : curl alterné (4,7 s, FLUX, sans filigrane),
    // biceps rouges stables, coudes fixes, anatomie OK. Alterné plutôt que
    // simultané : variante d'exécution légitime du « Curl haltères ».
    src: "/videos/curl-halteres.mp4",
    poster: "/videos/posters/curl-halteres.jpg",
    label: "Vidéo 3D · Curl haltères",
    status: "validated",
  },
  "extension-triceps-a-la-poulie": {
    // Pilote 2 — poulie / triceps (demande prioritaire de Yanis).
    // VALIDÉE le 20/10/2026 : mannequin + casquette, pushdown 4 reps,
    // triceps orange, compteur de phase FR, sans filigrane (8,6 s).
    // Style v1 (mannequin gris, pas chromé) — remplaçable par une version
    // chromée sans toucher au lecteur.
    src: "/videos/extension-triceps-a-la-poulie.mp4",
    poster: "/videos/posters/extension-triceps-a-la-poulie.jpg",
    label: "Vidéo 3D · Extension triceps à la poulie",
    status: "validated",
  },
  "back-squat": {
    // Source remplacée : corps entier sur les images échantillonnées.
    src: "/videos/back-squat.mp4",
    poster: "/videos/posters/back-squat.jpg",
    label: "Vidéo IA · Back squat, consignes prioritaires",
    status: "coached",
    coaching: {
      title: "Squat arrière, barre sur le haut du dos.",
      handCue: "Placez la barre sur les trapèzes, sous la base du cou, avec les deux mains et des sécurités adaptées.",
      movementCue: "Pieds stables, descendez avec les genoux dans l'axe puis remontez sous contrôle.",
      notice: "Le contact central de la barre est masqué de face et le tempo exact n'est pas démontré. Suivez la prescription de votre séance.",
      spoken: "Pieds stables, descendez avec les genoux dans l'axe puis remontez sous contrôle.",
    },
  },
  // ---- VAGUE 1 LOT 1 (biceps, validé le 22/10/2026) ----
  "curl-barre-debout": {
    // B1 (catalogue bic #08). VALIDÉE : montée/descente complète (10 s,
    // FLUX, sans filigrane), prise supination, coudes au corps.
    // NOTE : la vidéo montre une barre EZ alors que le catalogue dit
    // juste « barre » — à régénérer avec une barre droite si Yanis veut
    // l'exactitude stricte.
    src: "/videos/curl-barre-debout.mp4",
    poster: "/videos/posters/curl-barre-debout.jpg",
    label: "Vidéo 3D · Curl barre debout",
    status: "validated",
  },
  "curl-scott-barre-ez-pronation": {
    // B2 (catalogue bic #02). Vidéo PixVerse fournie par Yanis le 23/10.
    // La rotation des poignets reste visible : la vidéo sert uniquement de
    // support de trajectoire. Le poster v9 et la consigne ci-dessous définissent
    // la prise à reproduire ; ne pas copier la supination de la vidéo IA.
    src: "/videos/curl-scott-barre-ez-pronation.mp4",
    poster: "/videos/posters/curl-scott-barre-ez-pronation.jpg",
    label: "Vidéo IA · Curl Scott EZ, consigne de prise prioritaire",
    status: "coached",
    coaching: {
      handCue:
        "Prise inversée : paumes vers le sol, dos des mains vers le haut, poignets verrouillés.",
      movementCue:
        "Haut des bras posé sur le pupitre. Montez et descendez la barre EZ en pliant puis en dépliant seulement les coudes, sans élan et sans rotation des mains.",
      notice:
        "La vidéo IA fait tourner les poignets : ne reproduisez pas cette rotation. Suivez le descriptif audio et gardez les paumes vers le sol du début à la fin.",
      spoken: "Haut des bras posé sur le pupitre. Montez et descendez la barre EZ en pliant puis en dépliant seulement les coudes. Arrêtez si ça fait mal.",
    },
  },
  "curl-marteau-assis": {
    // B3 (catalogue bic #03). VALIDÉE : marteau assis ALTERNE (4 s,
    // PixVerse), prise neutre, coudes fixes. Réserve : filigrane bref.
    src: "/videos/curl-marteau-assis.mp4",
    poster: "/videos/posters/curl-marteau-assis.jpg",
    label: "Vidéo 3D · Curl marteau assis",
    status: "validated",
  },
  "curl-halteres-incline": {
    // B4 (catalogue bic #04). VALIDÉE : montée/descente complète sur
    // banc incliné (4 s, PixVerse), dos sur le dossier. Réserve :
    // filigrane bref.
    src: "/videos/curl-halteres-incline.mp4",
    poster: "/videos/posters/curl-halteres-incline.jpg",
    label: "Vidéo 3D · Curl haltères incliné",
    status: "validated",
  },
  // ---- VAGUE 1 LOT 2 (validé le 22/10/2026, #09 en attente) ----
  "curl-scott-barre-ez-supination": {
    // B5 (catalogue bic #05). VALIDÉE : curl au pupitre bas→haut (4 s,
    // PixVerse), prise supination (paumes haut, vérifiée en zoom), bras
    // sur le plan. Réserves : filigrane bref + angle dérivant (côté→face).
    src: "/videos/curl-scott-barre-ez-supination.mp4",
    poster: "/videos/posters/curl-scott-barre-ez-supination.jpg",
    label: "Vidéo 3D · Curl Scott EZ supination",
    status: "validated",
  },
  "curl-scott-haltere-prise-neutre": {
    // B6 (catalogue bic #06). VALIDÉE : curl marteau au pupitre bas→haut
    // (4 s, PixVerse), prise neutre paumes face à face (vérifiée en zoom),
    // bras sur le plan. Réserves : filigrane bref + angle dérivant.
    src: "/videos/curl-scott-haltere-prise-neutre.mp4",
    poster: "/videos/posters/curl-scott-haltere-prise-neutre.jpg",
    label: "Vidéo 3D · Curl Scott haltère neutre",
    status: "validated",
  },
  "curl-poulie-basse-supination": {
    // B7 (catalogue bic #07). VALIDÉE : montée/descente complète face à
    // la poulie basse (4 s, PixVerse), barre droite, supination (vérifiée
    // en zoom), câble tendu. Réserve : filigrane bref.
    src: "/videos/curl-poulie-basse-supination.mp4",
    poster: "/videos/posters/curl-poulie-basse-supination.jpg",
    label: "Vidéo 3D · Curl poulie basse supination",
    status: "validated",
  },
  "curl-haltere-supination-banc-scott-90": {
    // B9 (catalogue bic #09). Vidéo PixVerse fournie par Yanis le 23/10.
    // Comme pour #02, l'IA tourne les poignets pendant la répétition. Le statut
    // reste donc "coached", jamais "validated" : l'audio impose la prise fixe.
    src: "/videos/curl-haltere-supination-banc-scott-90.mp4",
    poster: "/videos/posters/curl-haltere-supination-banc-scott-90.jpg",
    label: "Vidéo IA · Curl Scott 90°, consigne de prise prioritaire",
    status: "coached",
    coaching: {
      handCue:
        "Deux haltères en prise inversée : paumes vers le sol, dos des mains vers le haut, poignets verrouillés.",
      movementCue:
        "Gardez les deux haltères horizontaux et le haut des bras sur le pupitre. Descendez puis remontez en pliant seulement les coudes, ensemble et sans rotation des mains.",
      notice:
        "La vidéo IA fait tourner les poignets : ne reproduisez pas cette rotation. Gardez les paumes vers le sol et les deux haltères horizontaux pendant toute la répétition.",
      spoken: "Gardez les deux haltères horizontaux et le haut des bras sur le pupitre. Descendez puis remontez en pliant seulement les coudes. Arrêtez si ça fait mal.",
    },
  },
  // ---- VAGUE 1 LOT 3 (#10/#12 validés par Yanis le 23/10) ----
  "curl-scott-haltere-neutre": {
    // B10. VALIDÉE par Yanis : une haltère au pupitre, prise neutre,
    // haut du bras supporté et cycle complet (4,04 s, PixVerse).
    // Réserve : filigrane PixVerse.ai, remplaçable sans toucher au lecteur.
    src: "/videos/curl-scott-haltere-neutre.mp4",
    poster: "/videos/posters/curl-scott-haltere-neutre.jpg",
    label: "Vidéo 3D · Curl Scott haltère neutre",
    status: "validated",
  },
  "curl-poulie-basse": {
    // B12. VALIDÉE par Yanis : barre droite reliée à la poulie basse,
    // prise pronation et cycle bas→haut→bas (4,04 s, PixVerse).
    // Réserve : filigrane PixVerse.ai, remplaçable sans toucher au lecteur.
    src: "/videos/curl-poulie-basse.mp4",
    poster: "/videos/posters/curl-poulie-basse.jpg",
    label: "Vidéo 3D · Curl poulie basse pronation",
    status: "validated",
  },
  // ---- #11/#13 fournis et validés pour intégration par Yanis le 23/10 ----
  "curl-zottman-assis": {
    // B11. Yanis a validé l'intégration du MP4 malgré sa séquence accélérée
    // et ses prises hautes imparfaites. Le statut reste donc "coached" :
    // le poster et le descriptif audio définissent le geste à reproduire.
    src: "/videos/curl-zottman-assis.mp4",
    poster: "/videos/posters/curl-zottman-assis.jpg",
    label: "Vidéo IA · Curl Zottman assis, consigne prioritaire",
    status: "coached",
    coaching: {
      handCue:
        "Départ haut avec deux haltères : paumes vers le sol, dos des mains vers le haut, doigts retombant autour des poignées.",
      movementCue:
        "Pliez et dépliez seulement les coudes. Descendez en pronation, tournez en supination à l’arrêt en bas, remontez en supination, puis revenez en pronation à l’arrêt en haut.",
      notice:
        "Vidéo IA accélérée : les rotations et la prise haute ne sont pas fidèles. Suivez le poster et le descriptif audio ; ne reproduisez ni la vitesse ni les doigts redressés visibles dans la vidéo.",
      spoken: "Pliez et dépliez seulement les coudes. Descendez en pronation, tournez en supination à l’arrêt en bas, remontez en supination. Arrêtez si ça fait mal.",
    },
  },
  "curl-zottman-un-bras-banc-scott": {
    // B13. Intégration validée par Yanis malgré l'amplitude courte, la
    // vitesse et la prise haute de la vidéo IA. Consigne corrective obligatoire.
    src: "/videos/curl-zottman-un-bras-banc-scott.mp4",
    poster: "/videos/posters/curl-zottman-un-bras-banc-scott.jpg",
    label: "Vidéo IA · Zottman un bras au banc Scott, consigne prioritaire",
    status: "coached",
    coaching: {
      handCue:
        "Une seule haltère, départ haut : paume vers le sol, dos de la main vers le haut, doigts retombant autour de la poignée.",
      movementCue:
        "Haut du bras posé sur le pupitre. Pliez et dépliez seulement le coude : descente pronée, rotation à l’arrêt en bas, montée supinée, puis rotation à l’arrêt en haut.",
      notice:
        "Vidéo IA accélérée et amplitude incomplète : ne copiez ni la vitesse, ni la prise haute redressée, ni le mouvement de caméra. Gardez le haut du bras posé et suivez le descriptif audio.",
      spoken: "Haut du bras posé sur le pupitre. Pliez et dépliez seulement le coude : descente pronée, rotation à l’arrêt en bas. Arrêtez si ça fait mal.",
    },
  },
  // ---- #14→#17 intégration acceptée par Yanis le 25/10 ----
  // Yanis valide l'utilisation des meilleures sources disponibles, sans les
  // déclarer techniquement parfaites. Elles restent donc toutes "coached" :
  // posters, notices et descriptifs audio priment sur les défauts visuels.
  "curl-halteres-incline-supination": {
    // B14. Réserve acceptée : la source termine en bas, sans le retour haut.
    src: "/videos/curl-halteres-incline-supination.mp4",
    poster: "/videos/posters/curl-halteres-incline-supination.jpg",
    label: "Vidéo IA · Curl incliné supination, consigne prioritaire",
    status: "coached",
    coaching: {
      title:
        "Le retour en haut est obligatoire, même si la vidéo IA s’arrête en bas.",
      handCue:
        "Deux haltères sur banc incliné : départ haut en supination, paumes vers le haut, puis prise neutre en bas.",
      movementCue:
        "Descendez en trois secondes vers la prise neutre, puis remontez en une seconde en supinant progressivement. Gardez le haut des bras immobile et le dos appuyé.",
      notice:
        "La vidéo IA termine en bas et ne montre pas le retour complet. Suivez le poster et le descriptif audio : chaque répétition doit se terminer en haut, en supination.",
      spoken: "Descendez en trois secondes vers la prise neutre, puis remontez en une seconde en supinant progressivement. Arrêtez si ça fait mal.",
    },
  },
  "curl-marteau": {
    // B15. Réserves acceptées : rendu instable, chiffres et prise parfois perdue.
    src: "/videos/curl-marteau.mp4",
    poster: "/videos/posters/curl-marteau.jpg",
    label: "Vidéo IA · Curl marteau, consigne prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez la prise marteau neutre, quels que soient les changements de la vidéo IA.",
      handCue:
        "Deux haltères verticaux : paumes face à face, pouces vers le haut et poignets droits.",
      movementCue:
        "Descendez en trois secondes puis remontez en une seconde avec les deux bras ensemble, sans rotation des avant-bras et sans élan.",
      notice:
        "La vidéo IA change d’athlète, de cadrage et parfois de prise, avec des chiffres incrustés. Suivez le poster : les haltères restent verticaux et les paumes neutres pendant toute la répétition.",
      spoken: "Descendez en trois secondes puis remontez en une seconde avec les deux bras ensemble, sans rotation des avant-bras et sans élan. Arrêtez si ça fait mal.",
    },
  },
  "curl-scott-90-haltere-supination": {
    // B16. Réserves acceptées : caméra instable et coloration sur la cuisse.
    src: "/videos/curl-scott-90-haltere-supination.mp4",
    poster: "/videos/posters/curl-scott-90-haltere-supination.jpg",
    label: "Vidéo IA · Curl Scott 90° supination, consigne prioritaire",
    status: "coached",
    coaching: {
      title:
        "Le geste cible le biceps du bras posé ; ignorez la coloration sur la cuisse.",
      handCue:
        "Un seul haltère au pupitre : paume vers le haut et l’épaule, poignet droit, supination fixe.",
      movementCue:
        "Haut du bras posé sur le coussin. Descendez en trois secondes puis remontez en une seconde en pliant et dépliant seulement le coude, sans rotation.",
      notice:
        "La caméra dérive et la coloration musculaire migre sur la cuisse : c’est un défaut de la vidéo IA. Le geste cible le biceps du bras posé ; gardez la supination fixe et suivez le poster.",
      spoken: "Haut du bras posé sur le coussin. Descendez en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "curl-zottman": {
    // B17. Réserves acceptées : remontée supplémentaire et cadrage instable.
    src: "/videos/curl-zottman.mp4",
    poster: "/videos/posters/curl-zottman.jpg",
    label: "Vidéo IA · Curl Zottman debout, consigne prioritaire",
    status: "coached",
    coaching: {
      title:
        "Terminez en bas après le retour en supination, sans la remontée supplémentaire.",
      handCue:
        "Deux haltères : départ bas supiné, montée supinée, descente pronée, puis retour en supination à l’arrêt en bas.",
      movementCue:
        "Montez en une seconde. Haltères immobiles en haut, tournez en pronation. Descendez en trois secondes. Haltères immobiles en bas, revenez en supination.",
      notice:
        "La vidéo IA ajoute une remontée et termine en haut, avec un cadrage instable. Arrêtez la répétition en bas après le retour en supination ; ne copiez pas cette dernière montée.",
      spoken: "Montez en une seconde. Haltères immobiles en haut, tournez en pronation. Descendez en trois secondes. Haltères immobiles en bas, revenez en supination. Arrêtez si ça fait mal.",
    },
  },
  // ---- #18→#20 intégration acceptée par Yanis le 25/10 ----
  // L'accord porte sur l'utilisation des trois sources malgré leurs défauts
  // documentés. Elles restent toutes "coached" : posters, notices et audio
  // priment sur l'image ; aucune n'est déclarée techniquement "validated".
  "curl-concentration": {
    // B18. Réserves acceptées : pauses, descente rapide et rendu fluctuant.
    src: "/videos/curl-concentration.mp4",
    poster: "/videos/posters/curl-concentration.jpg",
    label: "Vidéo IA · Curl concentration, consigne prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez le bras contre la cuisse et respectez le tempo, sans copier les pauses de la vidéo IA.",
      handCue:
        "Un seul haltère en supination : paume vers le haut au départ, poignet droit, autre main sur la cuisse opposée.",
      movementCue:
        "Haut du bras contre l’intérieur de la cuisse. Montez en une seconde puis descendez en trois secondes, sans pause et en pliant seulement le coude.",
      notice:
        "La vidéo IA marque des pauses, descend trop vite et fait varier l’haltère et le halo. Suivez le poster et le descriptif audio : un seul haltère, supination fixe, montée en une seconde et descente en trois secondes.",
      spoken: "Haut du bras contre l’intérieur de la cuisse. Montez en une seconde puis descendez en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "curl-halteres-incline-prise-neutre": {
    // B19. Réserve acceptée : le quart ne redescend pas et un cycle est ajouté.
    src: "/videos/curl-halteres-incline-prise-neutre.mp4",
    poster: "/videos/posters/curl-halteres-incline-prise-neutre.jpg",
    label: "Vidéo IA · Curl incliné neutre 1¼, consigne prioritaire",
    status: "coached",
    coaching: {
      title: "Après le quart en bas, redescendez avant la remontée complète.",
      handCue:
        "Deux haltères sur banc incliné : prise neutre fixe, paumes face à face, pouces vers le haut et poignets droits.",
      movementCue:
        "Descendez en trois secondes. En bas, montez d’un quart en une seconde, redescendez en une seconde, puis remontez complètement en une seconde. Une seule répétition.",
      notice:
        "La vidéo IA ne redescend pas après le quart et ajoute une répétition. Suivez le poster et le descriptif audio : bas, quart, bas, puis haut ; ne copiez pas l’enchaînement visible.",
      spoken: "Descendez en trois secondes. En bas, montez d’un quart en une seconde, redescendez en une seconde, puis remontez complètement en une seconde. Arrêtez si ça fait mal.",
    },
  },
  "curl-barre": {
    // B20. Le 24/12/2026, la fin hors curl (départ vers un banc) a été coupée.
    src: "/videos/curl-barre.mp4",
    poster: "/videos/posters/curl-barre.jpg",
    label: "Vidéo IA · Curl barre droite, consigne prioritaire",
    status: "coached",
    coaching: {
      title:
        "Restez sur place et terminez en haut.",
      handCue:
        "Une barre droite en supination : paumes sous la barre, mains à la largeur des épaules, poignets droits.",
      movementCue:
        "Debout et gainé, descendez en trois secondes puis remontez en une seconde en pliant seulement les coudes. Barre horizontale et buste fixe.",
      notice:
        "La vidéo IA est trop rapide pour le tempo 3010 de la fiche : ne copiez pas son rythme. Elle commence avant-bras à mi-hauteur : faites des répétitions complètes, bras presque tendus en bas, et suivez la consigne écrite.",
      spoken: "Debout et gainé, descendez en trois secondes puis remontez en une seconde en pliant seulement les coudes. Barre horizontale et buste fixe. Arrêtez si ça fait mal.",
    },
  },

  // ---- VAGUE 2 TRICEPS (#02→#04), dépôts et accord de Yanis le 25/10 ----
  // Le dépôt des sources sur la branche par Yanis vaut accord d'exploitation.
  // Les défauts visibles restent documentés : ces vidéos sont "coached",
  // avec posters, notices et audio correctifs, et non techniquement "validated".
  "triceps-dips": {
    // T02. Réserves acceptées : buste incliné, texte IA parasite et filigrane.
    src: "/videos/triceps-dips.mp4",
    poster: "/videos/posters/triceps-dips.jpg",
    label: "Vidéo IA · Triceps dips, posture et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez le buste droit et descendez à 90°, sans copier l’inclinaison de la vidéo IA.",
      handCue:
        "Une main sur chaque barre parallèle, poignets alignés, épaules basses et pieds décollés.",
      movementCue:
        "Descendez en trois secondes jusqu’à environ 90° de flexion des coudes, buste droit, puis remontez en une seconde sans balancement.",
      notice:
        "La vidéo IA incline le buste et ajoute du texte parasite ainsi qu’un filigrane. Suivez le poster et le descriptif audio : buste droit, coudes près du corps, descente contrôlée et tempo 3010 du programme.",
      spoken: "Descendez en trois secondes jusqu’à environ 90° de flexion des coudes, buste droit, puis remontez en une seconde sans balancement. Arrêtez si ça fait mal.",
    },
  },
  "triceps-extensions-halteres-banc-plat": {
    // T03. Appui des coudes et prise neutre lisibles ; réserve : tempo/pause.
    src: "/videos/triceps-extensions-halteres-banc-plat.mp4",
    poster: "/videos/posters/triceps-extensions-halteres-banc-plat.jpg",
    label:
      "Vidéo IA · Extensions triceps banc plat, appui et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez les coudes appuyés et descendez en trois secondes, sans pause en bas.",
      handCue:
        "Deux haltères en prise neutre, paumes face à face et poignets droits ; la barre fixe du banc soutient les coudes, elle n’est pas tenue.",
      movementCue:
        "Allongé, coudes appuyés sur la barre fixe. Descendez les haltères à côté de la tête en trois secondes puis remontez en une seconde, sans bouger les hauts des bras.",
      notice:
        "La vidéo IA conserve l’appui des coudes et la famille du geste, mais elle descend trop vite et marque une pause en bas. Suivez le tempo 3010 : trois secondes de descente, une seconde de remontée, sans pause, avec un espace sûr autour de la tête.",
      spoken: "Allongé, coudes appuyés sur la barre fixe. Descendez les haltères à côté de la tête en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "french-press-poulie-basse": {
    // T04. Réserves acceptées : un coude part vers l'avant, l'avant-bras passe
    // devant le visage et la corde est peu lisible en bas. L'audio prime.
    src: "/videos/french-press-poulie-basse.mp4",
    poster: "/videos/posters/french-press-poulie-basse.jpg",
    label: "Vidéo IA · French press poulie basse, coudes prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez les deux coudes hauts près de la tête, sans copier le coude qui part vers l’avant.",
      handCue:
        "Une corde reliée à la poulie basse, une extrémité dans chaque main, poignets neutres.",
      movementCue:
        "Dos à la poulie, descendez les mains derrière la tête en trois secondes puis remontez en une seconde en pliant et dépliant seulement les coudes.",
      notice:
        "La vidéo IA laisse un coude partir vers l’avant, place parfois l’avant-bras devant le visage et rend la corde peu lisible en bas. Suivez le poster et le descriptif audio : coudes hauts, mains derrière la tête et tempo 3010 du programme.",
      spoken: "Dos à la poulie, descendez les mains derrière la tête en trois secondes. Arrêtez si ça fait mal.",
    },
  },

  // ---- VAGUE 2 TRICEPS (#05→#09), dépôts et accord de Yanis le 25/10 ----
  // Dérogation explicite et limitée : #05/#06/#09 peuvent utiliser le MÊME MP4.
  // La source commune reste "coached" : barre près du cou, coudes ouverts et
  // cycles accélérés. Les trois notices imposent des trajectoires différentes ;
  // cette mutualisation ne s'étend à aucun autre exercice.
  "french-press-barre-ez": {
    // T05. La consigne « barre vers le front » prime sur la source commune.
    src: "/videos/extensions-triceps-ez-commune-05-06-09.mp4",
    poster: "/videos/posters/french-press-barre-ez.jpg",
    label:
      "Vidéo IA · French press barre EZ, trajectoire et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Amenez la barre vers le front, jamais vers le cou comme dans la vidéo IA.",
      handCue:
        "Une barre EZ en pronation rapprochée, mains sur les poignées intérieures et poignets alignés.",
      movementCue:
        "Allongé, hauts des bras fixes et coudes à largeur stable. Descendez en quatre secondes vers le front, puis remontez en une seconde en dépliant seulement les coudes.",
      notice:
        "La vidéo IA est partagée avec #06 et #09 à votre demande. Elle descend trop près du cou, ouvre les coudes et va trop vite : ne copiez ni cette trajectoire ni ce tempo. Pour #05, la barre vient vers le front.",
      spoken: "Allongé, hauts des bras fixes et coudes à largeur stable. Descendez en quatre secondes vers le front. Arrêtez si ça fait mal.",
    },
  },
  "extensions-triceps-barre-ez": {
    // T06. Extension derrière la tête, sans transformer le geste en pullover.
    src: "/videos/extensions-triceps-ez-commune-05-06-09.mp4",
    poster: "/videos/posters/extensions-triceps-ez-commune-05-06-09.jpg",
    label: "Vidéo IA · Extensions triceps barre EZ, coudes prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez les hauts des bras fixes et la barre derrière la tête, avec un espace sûr.",
      handCue:
        "Une barre EZ en pronation rapprochée, mains sur les poignées intérieures et poignets alignés.",
      movementCue:
        "Allongé, coudes à largeur d’épaules. Descendez en quatre secondes derrière le sommet de la tête, puis remontez en une seconde sans pullover.",
      notice:
        "La vidéo IA est partagée avec #05 et #09 à votre demande : elle amène la barre près du cou, ouvre les coudes et accélère le cycle. Ne copiez pas ces défauts ; pour #06, la barre passe derrière la tête, sans mouvement de pullover.",
      spoken: "Allongé, coudes à largeur d’épaules. Descendez en quatre secondes derrière le sommet de la tête, puis remontez en une seconde sans pullover. Arrêtez si ça fait mal.",
    },
  },
  "barre-au-front-pushdown-triceps": {
    // T07. Matériel et trajectoire lisibles ; réserve principale : tempo 3010.
    src: "/videos/barre-au-front-pushdown-triceps.mp4",
    poster: "/videos/posters/barre-au-front-pushdown-triceps.jpg",
    label: "Vidéo IA · Pushdown barre droite, tempo prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez les coudes contre le buste et ralentissez la montée à trois secondes.",
      handCue:
        "Une barre droite à la poulie haute, prise en pronation, paumes vers le sol et poignets alignés.",
      movementCue:
        "Montez la barre vers le bas de la poitrine en trois secondes puis descendez près des cuisses en une seconde, sans bouger les épaules ni le buste.",
      notice:
        "La vidéo IA accélère le cycle et marque une pause. La barre, la poulie et les coudes restent lisibles, mais le tempo 3010 et le drop set 10/8/6 du programme priment ; ne copiez pas la vitesse.",
      spoken: "Montez la barre vers le bas de la poitrine en trois secondes puis descendez près des cuisses en une seconde. Arrêtez si ça fait mal.",
    },
  },
  "french-press-haltere-un-bras": {
    // T08. Un haltère et main libre au coude ; rotation et tempo corrigés par l'audio.
    src: "/videos/french-press-haltere-un-bras.mp4",
    poster: "/videos/posters/french-press-haltere-un-bras.jpg",
    label: "Vidéo IA · French press haltère un bras, prise prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez le poignet neutre et le haut du bras fixe, sans copier la rotation de l’haltère.",
      handCue:
        "Un seul haltère dans la main de travail, prise neutre et poignet droit ; l’autre main soutient légèrement le coude.",
      movementCue:
        "Allongé, descendez l’haltère à côté de la tête en trois secondes puis remontez en une seconde en pliant et dépliant seulement le coude.",
      notice:
        "La vidéo IA change l’orientation du poignet et de l’haltère, accélère le cycle et termine sa deuxième descente en bas sans remontée contrôlée. Ne copiez ni cette rotation, ni cette vitesse, ni ce raccord de boucle ; chaque répétition revient en haut avec le tempo 3010.",
      spoken: "Allongé, descendez l’haltère à côté de la tête en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  // Même geste, même matériel et même GIF que T09 ; chaque fiche garde ses séries.
  // Lot triceps 102 — quatre clips Pixverse déposés par Yanis (5 s, 640 px,
  // filigrane PixVerse.ai comme les clips déjà acceptés). Statut `coached` :
  // défauts connus listés dans `notice`, consigne audio obligatoire.
  "extensions-triceps-halteres-plat": {
    src: "/videos/extensions-triceps-halteres-plat.mp4",
    poster: "/videos/posters/extensions-triceps-halteres-plat.jpg",
    label: "Vidéo IA · Extensions triceps haltères, banc plat",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Barre matelassée derrière les coudes, seuls les avant-bras bougent.",
      handCue: "Un haltère court dans chaque main, prise neutre, les deux haltères séparés de part et d'autre de la tête.",
      movementCue: "Les coudes restent appuyés contre la barre matelassée du banc et ne passent jamais derrière : pliez en trois secondes pour descendre les haltères vers la tête, quart de répétition en bas, puis tendez en une seconde.",
      notice: "La vidéo descend vite et marque une pause en bas ; la barre matelassée reste en arrière du crâne. Suivez l'audio et le tempo 3210 de cette fiche.",
      spoken: "Les coudes restent appuyés contre la barre matelassée du banc et ne passent jamais derrière : pliez en trois secondes pour descendre les haltères vers la tête.",
    },
  },
  "extensions-triceps-poulie": {
    src: "/videos/extensions-triceps-poulie.mp4",
    poster: "/videos/posters/extensions-triceps-poulie.jpg",
    label: "Vidéo IA · Extension triceps à la poulie, un bras",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Coude collé au corps, seul l'avant-bras tend vers l'avant.",
      handCue: "Poignée tenue d'une main, prise neutre, poignet dans l'axe de l'avant-bras ; l'autre main reste libre le long du corps.",
      movementCue: "Le coude reste fixe contre le flanc : tendez l'avant-bras vers l'avant en une seconde, puis revenez en trois secondes jusqu'à environ quatre-vingt-dix degrés, sans laisser le coude reculer.",
      notice: "La vidéo travaille un bras à la fois et le buste pivote légèrement ; le coude s'écarte un peu du corps. Une animation d'interface apparaît en haut à droite. Suivez l'audio et le tempo 3010 de cette fiche.",
      spoken: "Le coude reste fixe contre le flanc : tendez l'avant-bras vers l'avant en une seconde, puis revenez en trois secondes jusqu'à environ quatre-vingt-dix degrés.",
    },
  },
  "extensions-triceps-halteres-incline": {
    src: "/videos/extensions-triceps-halteres-incline.mp4",
    poster: "/videos/posters/extensions-triceps-halteres-incline.jpg",
    label: "Vidéo IA · Extensions triceps haltères, banc incliné",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Coudes posés sur le rouleau, seuls les avant-bras descendent.",
      handCue: "Un haltère dans chaque main, prise neutre, poignets droits, les deux haltères séparés de part et d'autre de la tête.",
      movementCue: "Gardez les bras supérieurs immobiles et appuyés sur le rouleau du banc : pliez seulement les coudes en trois secondes pour descendre les haltères derrière la tête, puis tendez en une seconde.",
      notice: "La vidéo montre plusieurs répétitions enchaînées et le buste se soulève légèrement ; un coude peut quitter le rouleau. Une animation d'interface apparaît en haut à droite. Suivez l'audio et le tempo 3010 de cette fiche.",
      spoken: "Gardez les bras supérieurs immobiles et appuyés sur le rouleau du banc : pliez seulement les coudes en trois secondes pour descendre les haltères derrière la tête.",
    },
  },
  "developpe-couche-decline-prise-serree": {
    src: "/videos/developpe-couche-decline-prise-serree.mp4",
    poster: "/videos/posters/developpe-couche-decline-prise-serree.jpg",
    label: "Vidéo IA · Développé couché décliné, prise serrée",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Tête plus basse que les hanches, pieds bloqués sous les rouleaux.",
      handCue: "Barre tenue à largeur d'épaules, poings fermés autour du tube, poignets dans l'axe des avant-bras.",
      movementCue: "Descendez la barre en trois secondes à une vingtaine de centimètres des pectoraux sans la poser, puis poussez en une seconde sans verrouiller les coudes.",
      notice: "La vidéo se lit en vue de trois-quarts et la pente du banc paraît plus douce qu'elle ne l'est ; les fesses restent collées, la barre reste horizontale. Suivez la consigne audio et le tempo 3010.",
      spoken: "Descendez la barre en trois secondes à une vingtaine de centimètres des pectoraux sans la poser, puis poussez en une seconde sans verrouiller les coudes.",
    },
  },
  "extensions-triceps-barre-ez-pullover": {
    src: "/videos/extensions-triceps-ez-commune-05-06-09.mp4",
    poster: "/videos/posters/extensions-triceps-ez-commune-05-06-09.jpg",
    label: "Vidéo IA · Extensions triceps et pullover, arc prioritaire",
    status: "coached",
    coaching: {
      title: "Combinez pullover et extension dans un arc derrière la tête, jamais vers le cou.",
      handCue: "Une barre EZ en pronation rapprochée, mains sur les poignées intérieures et poignets alignés.",
      movementCue: "Allongé, descendez en trois secondes dans un arc derrière la tête en associant épaules et coudes, puis remontez en une seconde au-dessus de la poitrine.",
      notice: "Vidéo partagée avec les extensions et le pullover déjà acceptés : la descente est trop proche du cou, les coudes s’ouvrent et le cycle est accéléré. Suivez l'audio et la prescription de cette fiche.",
      spoken: "Allongé, descendez en trois secondes dans un arc derrière la tête en associant épaules et coudes, puis remontez en une seconde au-dessus de la poitrine.",
    },
  },
  "extensions-triceps-pullover-barre-ez": {
    // T09. La combinaison pullover + extension est dictée, pas la descente au cou.
    src: "/videos/extensions-triceps-ez-commune-05-06-09.mp4",
    poster: "/videos/posters/extensions-triceps-ez-commune-05-06-09.jpg",
    label: "Vidéo IA · Extensions triceps et pullover, arc prioritaire",
    status: "coached",
    coaching: {
      title:
        "Combinez pullover et extension dans un arc derrière la tête, jamais vers le cou.",
      handCue:
        "Une barre EZ en pronation rapprochée, mains sur les poignées intérieures et poignets alignés.",
      movementCue:
        "Allongé, descendez en trois secondes dans un arc derrière la tête en associant épaules et coudes, puis remontez en une seconde au-dessus de la poitrine.",
      notice:
        "La vidéo IA est partagée avec #05 et #06 à votre demande : la descente est trop proche du cou, les coudes s’ouvrent et le cycle est accéléré. Suivez l’audio : arc derrière la tête et mouvement volontaire des épaules.",
      spoken: "Allongé, descendez en trois secondes dans un arc derrière la tête en associant épaules et coudes. Arrêtez si ça fait mal.",
    },
  },

  // ---- VAGUE 2 TRICEPS (#10/#12/#13), dépôts de Yanis le 25/10 ----
  // Le dépôt des trois sources sur la branche vaut accord d'exploitation.
  // Elles restent "coached" : #10 a un tempo approximatif, #12 part en
  // trajectoire croisée et #13 zoome tout en passant près du cou. Les posters,
  // notices et descriptifs audio ci-dessous priment sur ces défauts.
  "developpe-couche-prise-serree": {
    // T10. Barre et prise lisibles ; arrêts et tempo corrigés par l'audio.
    src: "/videos/developpe-couche-prise-serree.mp4",
    poster: "/videos/posters/developpe-couche-prise-serree.jpg",
    label: "Vidéo IA · Développé couché prise serrée, tempo prioritaire",
    status: "coached",
    coaching: {
      title:
        "Descendez en trois secondes vers le bas de la poitrine, sans copier la vitesse de la vidéo IA.",
      handCue:
        "Une barre droite en prise pronée rapprochée, mains à largeur d’épaules ou légèrement moins et poignets empilés.",
      movementCue:
        "Allongé sur banc plat, coudes à 30-45° du buste. Poussez en une seconde puis descendez en trois secondes vers le bas de la poitrine, sans rebond.",
      notice:
        "La barre et la prise sont lisibles, mais la vidéo IA marque des arrêts et ne respecte pas strictement le tempo 3010. Suivez le poster et le descriptif audio : trois secondes de descente, une seconde de montée, sans pause, et jamais de barre vers le cou.",
      spoken: "Allongé sur banc plat, coudes à 30-45° du buste. Poussez en une seconde. Arrêtez si ça fait mal.",
    },
  },
  "pushdown-triceps-cable": {
    // T12. Matériel unilatéral lisible ; trajectoire croisée interdite.
    src: "/videos/pushdown-triceps-cable.mp4",
    poster: "/videos/posters/pushdown-triceps-cable.jpg",
    label: "Vidéo IA · Pushdown unilatéral, coude fixe prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez le coude contre les côtes et ne traversez pas le buste avec la main.",
      handCue:
        "Une seule poignée D dans la main droite à la poulie haute, prise pronée et poignet aligné ; la main gauche reste libre.",
      movementCue:
        "Coude droit fixe contre les côtes. Laissez l’avant-bras monter à 90° en trois secondes puis poussez près de la cuisse en une seconde, sans bouger l’épaule ni le buste.",
      notice:
        "La vidéo IA fait monter la main vers l’épaule opposée et traverse le buste en déplaçant le coude et l’épaule. Ne reproduisez pas cette trajectoire croisée : le poster et le descriptif audio imposent un coude fixe, le mouvement de l’avant-bras seul et le tempo 3010.",
      spoken: "Coude droit fixe contre les côtes. Laissez l’avant-bras monter à 90° en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "california-press-barre-au-cou": {
    // T13. Trajectoire au cou et espace visibles ; zoom et tempo en réserve.
    src: "/videos/california-press-barre-au-cou.mp4",
    poster: "/videos/posters/california-press-barre-au-cou.jpg",
    label: "Vidéo IA · California press au cou, sécurité prioritaire",
    status: "coached",
    coaching: {
      title:
        "Utilisez une charge légère et conservez un espace réel entre la barre et le cou.",
      handCue:
        "Une barre droite légère en prise pronée rapprochée, pouces enroulés et poignets alignés.",
      movementCue:
        "Allongé sur banc plat, poussez en une seconde puis descendez en trois secondes vers la base du cou, coudes proches, sans contact et sans aller au front ou à la poitrine.",
      notice:
        "La trajectoire au cou est visible et un espace subsiste aux instants contrôlés, mais la caméra zoome, le cycle est approximatif et la barre reste très proche du visage. Suivez le poster et le descriptif audio : charge légère, espace constant, aucun contact et tempo 3010.",
      spoken: "Allongé sur banc plat, poussez en une seconde puis descendez en trois secondes vers la base du cou, coudes proches. Arrêtez si ça fait mal.",
    },
  },

  // ---- VAGUE 3 PECTORAUX (#01→#08), dépôts de Yanis les 25 et 27/10 ----
  // #01 utilise uniquement la NOUVELLE source remise par Yanis ; l'ancienne
  // reste une preuve de comparaison. Toutes les vidéos de cette vague restent
  // "coached" : les notices et descriptifs audio priment sur les défauts IA.
  // #07 réutilise exactement la source #03, mais avec le tempo 4010 du catalogue.
  "pompes-inclinees-mains-surelevees": {
    // P01. Support et alignement lisibles ; pause haute corrigée par l'audio.
    src: "/videos/pompes-inclinees-mains-surelevees.mp4",
    poster: "/videos/posters/pompes-inclinees-mains-surelevees.jpg",
    label: "Vidéo IA · Pompes inclinées sur barre, tempo prioritaire",
    status: "coached",
    coaching: {
      title:
        "Enchaînez une seconde de montée et deux secondes de descente, sans la pause haute de la vidéo IA.",
      handCue:
        "Mains sur une barre fixe surélevée, légèrement plus larges que les épaules et poignets alignés.",
      movementCue:
        "Corps gainé en ligne tête–hanches–talons et coudes à 45°. Poussez en une seconde puis descendez en deux secondes vers la barre.",
      notice:
        "La nouvelle source remise conserve mieux l’appui et le retour que l’ancienne, mais elle marque une pause en haut. Suivez le poster et le descriptif audio : une seconde de montée, deux secondes de descente, sans pause et toujours avec les mains surélevées.",
      spoken: "Corps gainé en ligne tête–hanches–talons et coudes à 45°. Poussez en une seconde puis descendez en deux secondes vers la barre. Arrêtez si ça fait mal.",
    },
  },
  "developpe-couche-halteres": {
    // P02. Deux haltères et banc plat confirmés ; synchronisation en réserve.
    src: "/videos/developpe-couche-halteres.mp4",
    poster: "/videos/posters/developpe-couche-halteres.jpg",
    label: "Vidéo IA · Développé couché haltères, synchronisation prioritaire",
    status: "coached",
    coaching: {
      title:
        "Poussez les deux haltères ensemble et gardez-les synchronisés jusqu’au retour en bas.",
      handCue:
        "Deux haltères indépendants en prise pronée, paumes vers les pieds et poignets empilés au-dessus des avant-bras.",
      movementCue:
        "Sur banc plat, poussez en une seconde, contractez une seconde en haut puis descendez les deux haltères ensemble en deux secondes.",
      notice:
        "Le banc plat et les deux haltères sont lisibles, mais la vidéo IA désynchronise les bras vers la fin. Suivez le poster et le descriptif audio : les deux charges descendent et remontent ensemble, coudes à environ 45°, avec une contraction d’une seconde en haut et le tempo 2011.",
      spoken: "Sur banc plat, poussez en une seconde, contractez une seconde en haut puis descendez les deux haltères ensemble en deux secondes. Arrêtez si ça fait mal.",
    },
  },
  "developpe-incline-halteres": {
    // P03. Cycle et banc incliné lisibles ; tête et proximité en réserve.
    src: "/videos/developpe-incline-halteres.mp4",
    poster: "/videos/posters/developpe-incline-halteres.jpg",
    label: "Vidéo IA · Développé incliné haltères, tête appuyée prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez la tête appuyée et descendez les deux haltères à côté du haut de la poitrine.",
      handCue:
        "Deux haltères indépendants en prise pronée, paumes vers les pieds et poignets alignés.",
      movementCue:
        "Sur le banc incliné à 30°, contractez une seconde en haut, descendez en deux secondes puis poussez en une seconde.",
      notice:
        "La vidéo IA redresse légèrement la tête et rapproche les haltères du visage en bas. Suivez le poster et le descriptif audio : tête posée sur le dossier, haltères à côté du haut de la poitrine et tempo 2011, sans devenir un développé épaules.",
      spoken: "Sur le banc incliné à 30°, contractez une seconde en haut, descendez en deux secondes puis poussez en une seconde. Arrêtez si ça fait mal.",
    },
  },
  "developpe-incline-barre": {
    // P04. Banc incliné et barre droite confirmés ; trajectoire vers le visage en réserve.
    src: "/videos/developpe-incline-barre.mp4",
    poster: "/videos/posters/developpe-incline-barre.jpg",
    label:
      "Vidéo IA · Développé incliné barre, trajectoire sternum prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez la barre sur la ligne du sternum, jamais devant le visage ni au cou.",
      handCue:
        "Une barre droite en prise pronée, mains légèrement plus larges que les épaules, pouces enroulés et poignets empilés.",
      movementCue:
        "Sur banc incliné, descendez la barre en trois secondes vers le haut ou le milieu du sternum, puis poussez en une seconde.",
      notice:
        "La vidéo IA rapproche la barre du visage et du cou. Suivez le poster et le descriptif audio : barre au-dessus puis vers le sternum, tête appuyée et tempo 3010.",
      spoken: "Sur banc incliné, descendez la barre en trois secondes vers le haut ou le milieu du sternum, puis poussez en une seconde. Arrêtez si ça fait mal.",
    },
  },
  "developpe-halteres-plat-prise-neutre": {
    // P05. Banc plat et prise neutre confirmés ; appuis et synchronisation en réserve.
    src: "/videos/developpe-halteres-plat-prise-neutre.mp4",
    poster: "/videos/posters/developpe-halteres-plat-prise-neutre.jpg",
    label:
      "Vidéo IA · Développé plat neutre, appuis et synchronisation prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez la tête et les hanches appuyées, et poussez les deux haltères ensemble.",
      handCue:
        "Deux haltères en prise neutre, paumes face à face et poignets alignés, sans rotation des avant-bras.",
      movementCue:
        "Sur banc plat, descendez les deux haltères ensemble en trois secondes à côté du milieu de la poitrine, puis poussez en une seconde.",
      notice:
        "La vidéo IA redresse le buste, soulève les appuis et désynchronise les bras. Ne copiez pas ce redressement : suivez le poster et le descriptif audio, avec les paumes face à face et le tempo 3010.",
      spoken: "Sur banc plat, descendez les deux haltères ensemble en trois secondes à côté du milieu de la poitrine. Arrêtez si ça fait mal.",
    },
  },
  "ecartes-halteres-decline": {
    // P06. Décliné et grand arc confirmés ; coudes, paumes et synchronisation en réserve.
    src: "/videos/ecartes-halteres-decline.mp4",
    poster: "/videos/posters/ecartes-halteres-decline.jpg",
    label:
      "Vidéo IA · Écartés déclinés, paumes au plafond et grand arc prioritaires",
    status: "coached",
    coaching: {
      title:
        "Ouvrez et refermez les deux bras ensemble, coudes fixes et paumes vers le plafond.",
      handCue:
        "Deux haltères légers, paumes vers le plafond, dos des mains vers le sol et poignets alignés.",
      movementCue:
        "Sur banc décliné, refermez le grand arc en une seconde puis ouvrez en trois secondes, sans changer le léger angle des coudes.",
      notice:
        "La vidéo IA désynchronise les bras et plie les coudes comme dans une presse. Suivez le poster et le descriptif audio : paumes vers le plafond, grand arc simultané, coudes fixes et tempo 3010.",
      spoken: "Sur banc décliné, refermez le grand arc en une seconde puis ouvrez en trois secondes, sans changer le léger angle des coudes. Arrêtez si ça fait mal.",
    },
  },
  "developpe-halteres-incline-30": {
    // P07. Source strictement identique à P03 ; le tempo 4010 prime sur sa vitesse.
    src: "/videos/developpe-halteres-incline-30.mp4",
    poster: "/videos/posters/developpe-halteres-incline-30.jpg",
    label: "Vidéo IA · Développé incliné 30°, tempo 4010 prioritaire",
    status: "coached",
    coaching: {
      title:
        "Allongez la descente à quatre secondes et gardez la tête appuyée.",
      handCue:
        "Deux haltères en prise pronée, paumes vers les pieds et poignets alignés.",
      movementCue:
        "Sur banc à 30°, descendez les deux haltères ensemble en quatre secondes à côté du haut de la poitrine, puis poussez en une seconde.",
      notice:
        "La source est identique à celle du développé incliné #03 et trop rapide pour le tempo 4010 ; elle rapproche aussi les haltères du visage. Suivez le poster et le descriptif audio : quatre secondes de descente, une seconde de poussée et tête appuyée.",
      spoken: "Sur banc à 30°, descendez les deux haltères ensemble en quatre secondes à côté du haut de la poitrine. Arrêtez si ça fait mal.",
    },
  },
  "developpe-halteres-decline-prise-neutre": {
    // P08. Décliné, prise neutre et cycle confirmés ; vitesse en réserve.
    src: "/videos/developpe-halteres-decline-prise-neutre.mp4",
    poster: "/videos/posters/developpe-halteres-decline-prise-neutre.jpg",
    label: "Vidéo IA · Développé décliné neutre, tempo 4010 prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez la prise neutre et allongez la descente à quatre secondes.",
      handCue:
        "Deux haltères en prise neutre, paumes face à face et poignets alignés, sans rotation des avant-bras.",
      movementCue:
        "Sur banc décliné, descendez les deux haltères ensemble en quatre secondes à côté du bas de la poitrine, puis poussez en une seconde.",
      notice:
        "Le décliné et la prise neutre sont lisibles, mais la vidéo IA est trop rapide pour le tempo 4010. Suivez le poster et le descriptif audio : quatre secondes de descente, une seconde de poussée et deux haltères synchronisés.",
      spoken: "Sur banc décliné, descendez les deux haltères ensemble en quatre secondes à côté du bas de la poitrine. Arrêtez si ça fait mal.",
    },
  },

  // ---- VAGUE 3 PECTORAUX (#09→#13), dépôts de Yanis le 29/10 ----
  // Les cinq sources restent "coached" : les notices et l'audio corrigent les
  // prises, appuis, trajectoires et tempos sans déclarer les MP4 validés.
  // #09 est octet pour octet la source P05 ; #11 celle du triceps T10.
  // #13 est conservé tel quel à la demande expresse de Yanis, sans régénération.
  "developpe-halteres-plat": {
    // P09. Source identique à P05 : la pronation et les appuis priment sur l'image.
    src: "/videos/developpe-halteres-plat.mp4",
    poster: "/videos/posters/developpe-halteres-plat.jpg",
    label: "Vidéo IA · Développé haltères plat, pronation prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez la prise pronée et le buste allongé, sans copier la prise neutre ni le redressement de la vidéo IA.",
      handCue:
        "Deux haltères en prise pronée, paumes vers les pieds, dos des mains vers la tête et poignets alignés.",
      movementCue:
        "Sur banc plat, descendez les deux haltères ensemble en trois secondes à côté du milieu de la poitrine, puis poussez en une seconde.",
      notice:
        "La source est strictement identique à celle du #05 en prise neutre : elle redresse aussi le buste, soulève les appuis et désynchronise les bras. Suivez le poster et le descriptif audio : paumes vers les pieds, appuis stables et tempo 3010.",
      spoken: "Sur banc plat, descendez les deux haltères ensemble en trois secondes à côté du milieu de la poitrine. Arrêtez si ça fait mal.",
    },
  },
  "cables-croises": {
    // P10. Poulies hautes et grand arc visibles ; coudes et tempo corrigés par l'audio.
    src: "/videos/cables-croises.mp4",
    poster: "/videos/posters/cables-croises.jpg",
    label: "Vidéo IA · Câbles croisés, grand arc et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez les coudes souples fixes et ouvrez les bras en trois secondes, sans copier la vitesse de la vidéo IA.",
      handCue:
        "Une poignée D dans chaque main entre deux poulies hautes, paumes vers l’avant et poignets alignés.",
      movementCue:
        "Un pied légèrement devant l’autre, refermez le grand arc en une seconde devant le bas des pectoraux puis ouvrez en trois secondes, sans changer l’angle des coudes.",
      notice:
        "Les poulies hautes et le croisement sont lisibles, mais la vidéo IA fait varier l’angle des coudes et dure 5,042 secondes au lieu des quatre secondes du tempo. Suivez le poster et le descriptif audio : une seconde pour fermer, trois secondes pour ouvrir, sans presse.",
      spoken: "Un pied légèrement devant l’autre, refermez le grand arc en une seconde devant le bas des pectoraux puis ouvrez en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "developpe-couche-barre-plat": {
    // P11. Source identique à T10 : prise standard et tempo 4010 obligatoires.
    src: "/videos/developpe-couche-barre-plat.mp4",
    poster: "/videos/posters/developpe-couche-barre-plat.jpg",
    label: "Vidéo IA · Développé couché barre plat, prise standard prioritaire",
    status: "coached",
    coaching: {
      title:
        "Écartez les mains pour la prise pectorale standard et descendez en quatre secondes.",
      handCue:
        "Une barre droite en prise pronée standard, mains légèrement plus larges que les épaules, pouces enroulés et poignets empilés.",
      movementCue:
        "Sur banc plat, descendez la barre en quatre secondes vers le milieu du sternum puis poussez en une seconde, sans rebond ni trajectoire vers le cou.",
      notice:
        "La source est strictement identique à celle du développé couché prise serrée triceps #10 : elle montre une prise rapprochée et un tempo 3010. Pour cet exercice pectoral, suivez le poster et le descriptif audio : prise standard, descente en quatre secondes et poussée en une seconde.",
      spoken: "Sur banc plat, descendez la barre en quatre secondes vers le milieu du sternum puis poussez en une seconde. Arrêtez si ça fait mal.",
    },
  },
  "developpe-halteres-incline-45-prise-neutre": {
    // P12. Inclinaison et deux haltères lisibles ; 45°, neutre et tempo imposés.
    src: "/videos/developpe-halteres-incline-45-prise-neutre.mp4",
    poster: "/videos/posters/developpe-halteres-incline-45-prise-neutre.jpg",
    label: "Vidéo IA · Développé incliné 45° neutre, tempo prioritaire",
    status: "coached",
    coaching: {
      title:
        "Réglez le banc à 45°, gardez la prise neutre et descendez en trois secondes.",
      handCue:
        "Deux haltères en prise neutre, paumes face à face et poignets alignés, sans rotation des avant-bras.",
      movementCue:
        "Sur banc à 45°, poussez les deux haltères ensemble en une seconde puis descendez en trois secondes à côté du haut de la poitrine, loin du visage.",
      notice:
        "Le banc incliné et les deux haltères sont lisibles, mais l’angle visuel ne permet pas de certifier 45°, les charges se rapprochent du visage et la durée de 5,042 secondes ne respecte pas le tempo. Suivez le poster et le descriptif audio : banc à 45°, prise neutre et tempo 3010.",
      spoken: "Sur banc à 45°, poussez les deux haltères ensemble en une seconde. Arrêtez si ça fait mal.",
    },
  },
  "ecartes-halteres": {
    // P13. MP4 de Yanis conservé tel quel ; grand arc, symétrie et retour haut par l'audio.
    src: "/videos/ecartes-halteres.mp4",
    poster: "/videos/posters/ecartes-halteres.jpg",
    label: "Vidéo IA · Écartés haltères, grand arc symétrique prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez les deux bras symétriques, les coudes fixes et remontez toujours en haut.",
      handCue:
        "Deux haltères légers sur banc plat, paumes face à face, poignets alignés et coudes légèrement fléchis.",
      movementCue:
        "Depuis le haut, ouvrez les deux bras ensemble en trois secondes dans un grand arc puis refermez en une seconde, sans changer l’angle des coudes.",
      notice:
        "La vidéo fournie par Yanis est conservée telle quelle. Les bras se désynchronisent, les coudes changent d’angle et le cycle de 5,042 secondes finit en bas. Suivez le poster et le descriptif audio : grand arc symétrique, coudes souples fixes et retour complet en haut.",
      spoken: "Depuis le haut, ouvrez les deux bras ensemble en trois secondes dans un grand arc puis refermez en une seconde. Arrêtez si ça fait mal.",
    },
  },

  // ---- VAGUE 3 PECTORAUX (#14→#18), dépôts de Yanis le 29/10 ----
  // Dérogation explicite : #15 et #17 utilisent le MÊME MP4 canonique.
  // Leurs posters, angles de banc, notices et descriptifs audio restent distincts.
  // Toutes les entrées restent "coached" : les consignes prioritaires corrigent
  // les trajectoires, inclinaisons et tempos visibles sans déclarer les MP4 validés.
  dips: {
    // P14. Dips sur appuis confirmés ; inclinaison pectorale et tempo imposés.
    src: "/videos/dips.mp4",
    poster: "/videos/posters/dips.jpg",
    label: "Vidéo IA · Dips pectoraux, inclinaison et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez le buste penché vers l’avant et descendez en quatre secondes.",
      handCue:
        "Une main sur chaque appui parallèle, pouces enroulés, épaules basses et poignets alignés.",
      movementCue:
        "Corps suspendu, jambes fléchies vers l’arrière et buste penché : descendez en quatre secondes puis poussez en une seconde.",
      notice:
        "La vidéo montre bien des dips sur appuis, mais le buste se redresse et le cycle visible ne respecte pas exactement le tempo 4010. Suivez le poster et le descriptif audio : buste incliné vers l’avant pour les pectoraux, descente en quatre secondes et poussée en une seconde.",
      spoken: "Corps suspendu, jambes fléchies vers l’arrière et buste penché : descendez en quatre secondes puis poussez en une seconde.",
    },
  },
  "developpe-halteres-incline-pronation": {
    // P15. Source commune avec P17 ; pour cette fiche, banc à environ 30°.
    src: "/videos/developpe-halteres-incline-commun-15-17.mp4",
    poster: "/videos/posters/developpe-halteres-incline-pronation.jpg",
    label: "Vidéo IA · Développé incliné 30° proné, tempo prioritaire",
    status: "coached",
    coaching: {
      title:
        "Pour #15, réglez le banc à environ 30° et gardez les paumes vers les pieds.",
      handCue:
        "Deux haltères en prise pronée, paumes vers les pieds, dos des mains vers la tête et poignets alignés.",
      movementCue:
        "Tête et dos appuyés sur un banc à environ 30°, descendez les deux haltères en quatre secondes à côté du haut des pectoraux puis poussez en une seconde.",
      notice:
        "Le banc incliné et le développé sont lisibles, mais le cycle visible ne respecte pas exactement le tempo 4010. Cette source est partagée avec #17 à votre demande ; pour #15, suivez le poster et l’audio : banc à environ 30°, prise pronée, descente en quatre secondes et poussée en une seconde.",
      spoken: "Tête et dos appuyés sur un banc à environ 30°. Arrêtez si ça fait mal.",
    },
  },
  "ecartes-cables-incline": {
    // P16. Banc et poulies basses lisibles ; hauteur des poignées et coudes corrigés.
    src: "/videos/ecartes-cables-incline.mp4",
    poster: "/videos/posters/ecartes-cables-incline.jpg",
    label: "Vidéo IA · Écartés câbles incliné, hauteur et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Arrêtez les poignées au-dessus du haut des pectoraux, pas au-dessus de la tête.",
      handCue:
        "Une poignée par main entre deux poulies basses, poignets alignés et coudes souples avec un angle constant.",
      movementCue:
        "Allongé sur banc incliné, refermez le grand arc en une seconde jusqu’au-dessus du haut des pectoraux puis ouvrez en trois secondes.",
      notice:
        "Le banc et les deux poulies basses sont visibles, mais la vidéo IA amène les poignées au-dessus de la tête et plie davantage les coudes. Suivez le poster et le descriptif audio : grand arc jusqu’au-dessus du haut des pectoraux, coudes fixes, une seconde pour fermer et trois pour ouvrir.",
      spoken: "Allongé sur banc incliné, refermez le grand arc en une seconde jusqu’au-dessus du haut des pectoraux puis ouvrez en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "developpe-halteres-incline-45": {
    // P17. Même source que P15, mais banc à 45° et programmation propres.
    src: "/videos/developpe-halteres-incline-commun-15-17.mp4",
    poster: "/videos/posters/developpe-halteres-incline-45.jpg",
    label: "Vidéo IA · Développé incliné 45° proné, inclinaison prioritaire",
    status: "coached",
    coaching: {
      title:
        "Pour #17, réglez le banc à 45° : ne copiez pas l’inclinaison plus faible de la vidéo partagée.",
      handCue:
        "Deux haltères en prise pronée, paumes vers les pieds, dos des mains vers la tête et poignets alignés.",
      movementCue:
        "Sur banc à 45°, tête et dos appuyés, descendez les deux haltères en quatre secondes à côté du haut des pectoraux puis poussez en une seconde.",
      notice:
        "La source est strictement la même que pour #15 à votre demande et montre un banc moins incliné. Pour #17, le poster et le descriptif audio priment : réglez le banc à 45°, gardez la prise pronée et le tempo 4010 ; ne reproduisez pas l’angle visible de la source.",
      spoken: "Sur banc à 45°, tête et dos appuyés, descendez les deux haltères en quatre secondes à côté du haut des pectoraux. Arrêtez si ça fait mal.",
    },
  },
  "developpe-halteres-incline": {
    // P18. Départ bas et banc incliné lisibles ; tempo 3010 et back-off dictés.
    src: "/videos/developpe-halteres-incline.mp4",
    poster: "/videos/posters/developpe-halteres-incline.jpg",
    label: "Vidéo IA · Développé incliné, descente trois secondes prioritaire",
    status: "coached",
    coaching: {
      title:
        "Depuis le bas, poussez en une seconde puis descendez pendant trois secondes sans pause.",
      handCue:
        "Deux haltères en prise pronée, paumes vers les pieds, dos des mains vers la tête et poignets alignés.",
      movementCue:
        "Sur banc à environ 30°, poussez les deux haltères en une seconde puis descendez en trois secondes à côté du haut des pectoraux.",
      notice:
        "La position basse, le banc incliné et les deux haltères sont lisibles, mais la vidéo IA marque un temps haut et ne respecte pas la descente de trois secondes. Suivez le poster et l’audio : prise pronée, banc à environ 30°, une seconde de poussée et trois secondes de descente.",
      spoken: "Sur banc à environ 30°, poussez les deux haltères en une seconde. Arrêtez si ça fait mal.",
    },
  },

  // ---- Pectoraux #19 à #23 : sources déposées par Yanis ----
  // #21 : dépôt identique à P11 et T10 ; prise standard et tempo corrigés.
  "cables-croises-rotation-externe": {
    src: "/videos/cables-croises-rotation-externe.mp4",
    poster: "/videos/posters/cables-croises-rotation-externe.jpg",
    label: "Vidéo IA · Câbles croisés, rotation et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez les coudes souples fixes et vérifiez la rotation externe des épaules en ouverture.",
      handCue:
        "Une poignée dans chaque main, poignets alignés et deux câbles tendus.",
      movementCue:
        "Refermez les bras en une seconde, puis ouvrez en trois secondes avec une rotation externe douce des épaules.",
      notice:
        "La rotation externe des épaules n'est pas clairement démontrée et l'angle des coudes change pendant la fermeture. Ne copiez ni ces coudes ni la vitesse de la vidéo : suivez le poster et l'audio.",
      spoken: "Refermez les bras en une seconde, puis ouvrez en trois secondes avec une rotation externe douce des épaules. Arrêtez si ça fait mal.",
    },
  },
  "developpe-couche-plat-inertie-depuis-les-pins": {
    src: "/videos/developpe-couche-plat-inertie-depuis-les-pins.mp4",
    poster: "/videos/posters/developpe-couche-plat-inertie-depuis-les-pins.jpg",
    label: "Vidéo IA · Développé depuis les pins, pause obligatoire",
    status: "coached",
    coaching: {
      title:
        "À chaque répétition, posez la barre sur les deux pins et marquez un arrêt complet sans rebond.",
      handCue:
        "Barre droite, prise pronée standard et pouces enroulés, poignets alignés.",
      movementCue:
        "Barre immobile supportée par les deux pins, poussez en une seconde puis descendez en quatre secondes jusqu'à l'arrêt complet.",
      notice:
        "Le contact et le support de la barre par les deux pins ne sont pas démontrés clairement dans la vidéo. Ne copiez pas sa vitesse : réglez des pins de travail solides, posez la barre sur les deux et arrêtez-la complètement à chaque répétition.",
      spoken: "Barre immobile supportée par les deux pins, poussez en une seconde puis descendez en quatre secondes jusqu'à l'arrêt complet. Arrêtez si ça fait mal.",
    },
  },
  "developpe-couche-barre": {
    src: "/videos/developpe-couche-barre.mp4",
    poster: "/videos/posters/developpe-couche-barre.jpg",
    label: "Vidéo IA · Développé couché, prise standard prioritaire",
    status: "coached",
    coaching: {
      title:
        "Prenez la barre en prise pectorale standard et descendez en trois secondes.",
      handCue:
        "Barre droite en pronation, mains légèrement plus larges que les épaules, pouces enroulés et poignets alignés.",
      movementCue:
        "Sur banc plat, descendez la barre en trois secondes vers le milieu des pectoraux puis poussez en une seconde sans rebond.",
      notice:
        "La source déposée est identique à celle du pectoral #11 et du triceps #10 : la prise visible est trop rapprochée pour cette fiche. Ne copiez pas cette prise ; suivez le poster et le descriptif audio en prise standard et tempo 3010.",
      spoken: "Sur banc plat, descendez la barre en trois secondes vers le milieu des pectoraux puis poussez en une seconde sans rebond. Arrêtez si ça fait mal.",
    },
  },
  "developpe-couche-test-1rm": {
    src: "/videos/developpe-couche-test-1rm.mp4",
    poster: "/videos/posters/developpe-couche-test-1rm.jpg",
    label: "Vidéo IA · Test 1RM, sécurités et pareur prioritaires",
    status: "coached",
    coaching: {
      title:
        "Pour un test maximal, vérifiez les sécurités avec un pareur compétent avant de charger.",
      handCue:
        "Prise pronée standard, pouces enroulés ; le pareur reste prêt sans toucher la barre si elle progresse.",
      movementCue:
        "Descendez en quatre secondes vers la poitrine puis poussez en une seconde, sans poser la barre sur les sécurités pendant une répétition réussie.",
      notice:
        "La vidéo montre un pareur et des supports mais ne permet pas de vérifier leur réglage sûr ni l'absence de contact en bas ; le tempo est trop rapide. Ne copiez pas le réglage illustré : faites vérifier les sécurités et le rôle du pareur avant tout test.",
      spoken: "Descendez en quatre secondes vers la poitrine puis poussez en une seconde. Arrêtez si ça fait mal.",
    },
  },
  pompes: {
    src: "/videos/pompes.mp4",
    poster: "/videos/posters/pompes.jpg",
    label: "Vidéo IA · Pompes au sol, alignement et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Mains sous les épaules et corps aligné, descendez en trois secondes.",
      handCue:
        "Paumes au sol sous les épaules, doigts vers l'avant et appui sur les pointes des pieds.",
      movementCue:
        "Gardez une ligne tête, hanches et talons ; descendez en trois secondes et poussez en une seconde.",
      notice:
        "La pompe au sol est lisible, mais la vidéo marque un arrêt en bas et ne reproduit pas exactement le tempo 3010. Ne copiez pas la pause ni la vitesse.",
      spoken: "Gardez une ligne tête, hanches et talons ; descendez en trois secondes et poussez en une seconde. Arrêtez si ça fait mal.",
    },
  },

  // ---- Dos #01 à #04 : vidéos déposées par Yanis, avec consignes ----
  "tirage-vertical-prise-neutre": {
    src: "/videos/tirage-vertical-prise-neutre.mp4",
    poster: "/videos/posters/tirage-vertical-prise-neutre.jpg",
    label: "Vidéo IA · Tirage vertical neutre, prise et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez les paumes face à face, tirez vers le haut de la poitrine et revenez en deux secondes.",
      handCue:
        "Deux poignées parallèles, paumes face à face et poignets neutres ; câble relié à la poulie haute.",
      movementCue:
        "Tirez en une seconde, maintenez une seconde, puis remontez les bras en deux secondes sans balancer le buste.",
      notice:
        "La prise et le tirage sont visibles, mais la continuité exacte des mains et du câble est difficile à certifier et la vidéo marque un arrêt prolongé. Suivez la prise neutre et le tempo 2011, sans copier la pause.",
      spoken: "Tirez en une seconde, maintenez une seconde, puis remontez les bras en deux secondes sans balancer le buste. Arrêtez si ça fait mal.",
    },
  },
  "rowing-haltere-un-bras": {
    src: "/videos/rowing-haltere-un-bras.mp4",
    poster: "/videos/posters/rowing-haltere-un-bras.jpg",
    label: "Vidéo IA · Rowing un bras, bassin et coude prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez le bassin immobile et le bras naturel, sans exagérer la hauteur du coude.",
      handCue:
        "Un seul haltère dans la main libre, poignet neutre ; l'autre main et le genou du même côté sont appuyés sur le banc.",
      movementCue:
        "Tirez l'haltère vers la taille en une seconde, maintenez une seconde puis redescendez en deux secondes, sans rotation du bassin.",
      notice:
        "La vidéo déforme le bras et monte le coude très haut ; l'haltère paraît passer près du banc et le tempo est approximatif. Ne reproduisez pas ces défauts : gardez un trajet naturel et une distance libre avec le banc.",
      spoken: "Tirez l'haltère vers la taille en une seconde, maintenez une seconde puis redescendez en deux secondes, sans rotation du bassin. Arrêtez si ça fait mal.",
    },
  },
  "tirage-horizontal-a-la-poulie": {
    src: "/videos/tirage-horizontal-a-la-poulie.mp4",
    poster: "/videos/posters/tirage-horizontal-a-la-poulie.jpg",
    label: "Vidéo IA · Tirage horizontal, buste fixe et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez le dos neutre et le buste fixe ; tirez la poignée vers le nombril.",
      handCue:
        "Deux mains sur la poignée neutre, paumes face à face ; câble relié à la poulie basse et dégagé des pieds.",
      movementCue:
        "Tirez vers le nombril en une seconde, maintenez une seconde puis tendez les bras en deux secondes sans arrondir le dos.",
      notice:
        "La trajectoire générale est lisible, mais la continuité du câble près des appuis et la durée de la pause ne sont pas parfaitement claires. Gardez le câble libre, le buste fixe et suivez le tempo 2011.",
      spoken: "Tirez vers le nombril en une seconde, maintenez une seconde puis tendez les bras en deux secondes sans arrondir le dos. Arrêtez si ça fait mal.",
    },
  },
  "tirage-vertical-prise-large": {
    src: "/videos/tirage-vertical-prise-large.mp4",
    poster: "/videos/posters/tirage-vertical-prise-large.jpg",
    label:
      "Vidéo IA · Tirage vertical large, trajectoire et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez la prise pronée large et tirez la barre devant vous vers le haut de la poitrine.",
      handCue:
        "Une barre longue en pronation, mains plus larges que les épaules et pouces enroulés.",
      movementCue:
        "Tirez devant la tête en une seconde, maintenez une seconde puis remontez en deux secondes sans balancer le buste.",
      notice:
        "La barre descend bas sur le buste et la pause visible est prolongée. Ne copiez ni cette amplitude ni la vitesse : arrêtez au haut de la poitrine et suivez le tempo 2011.",
      spoken: "Tirez devant la tête en une seconde, maintenez une seconde puis remontez en deux secondes sans balancer le buste. Arrêtez si ça fait mal.",
    },
  },
  // Dos #06 à #08 : sources déposées et contrôlées, avec réserves.
  "rowing-barre-buste-penche-test-3-5-reps": {
    src: "/videos/rowing-barre-buste-penche-test-3-5-reps.mp4",
    poster: "/videos/posters/rowing-barre-buste-penche-test-3-5-reps.jpg",
    label: "Vidéo IA · Rowing test, buste fixe et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez le buste incliné et fixe, sans vous redresser pendant le tirage.",
      handCue:
        "Deux mains en pronation sur une barre, poignets neutres et bras naturels.",
      movementCue:
        "Tirez vers le nombril en une seconde, maintenez une seconde puis redescendez en trois secondes.",
      notice:
        "Le buste se redresse pendant le tirage et le tempo n'est pas fidèlement démontré. Ne copiez ni le redressement ni la vitesse : gardez le dos neutre et le buste incliné stable.",
      spoken: "Tirez vers le nombril en une seconde, maintenez une seconde puis redescendez en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "rowing-barre-buste-penche-pronation": {
    src: "/videos/rowing-barre-buste-penche-pronation.mp4",
    poster: "/videos/posters/rowing-barre-buste-penche-pronation.jpg",
    label: "Vidéo IA · Rowing pronation, buste fixe et tempo prioritaires",
    status: "coached",
    coaching: {
      title: "Gardez le buste incliné et fixe, les mains en pronation.",
      handCue:
        "Deux mains en pronation sur une seule barre, poignets neutres et bras naturels.",
      movementCue:
        "Tirez vers le nombril en une seconde puis redescendez en trois secondes sans pause.",
      notice:
        "Le buste se redresse pendant le tirage et une pause apparaît en haut. Ne copiez ni le redressement ni la pause : gardez le buste incliné fixe et suivez le tempo 3010.",
      spoken: "Tirez vers le nombril en une seconde puis redescendez en trois secondes sans pause. Arrêtez si ça fait mal.",
    },
  },
  "rowing-assis-prise-neutre": {
    src: "/videos/rowing-assis-prise-neutre.mp4",
    poster: "/videos/posters/rowing-assis-prise-neutre.jpg",
    label: "Vidéo IA · Rowing assis neutre, prise et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Buste droit et fixe, tirez la poignée vers le ventre, paumes face à face.",
      handCue:
        "Poignée neutre tenue à deux mains, paumes face à face ; câble relié et dégagé des appuis.",
      movementCue:
        "Tirez en une seconde puis tendez les bras en trois secondes sans pause.",
      notice:
        "La vidéo marque une pause en contraction ; la forme de la poignée et la continuité des mains et du câble ne sont pas toujours faciles à vérifier. Gardez la prise neutre et suivez le tempo 3010 sans pause.",
      spoken: "Tirez en une seconde puis tendez les bras en trois secondes sans pause. Arrêtez si ça fait mal.",
    },
  },
  // Dos #05 et #09 à #13 : six sources déposées, avec réserves.
  "rowing-barre-buste-penche": {
    src: "/videos/rowing-barre-buste-penche.mp4",
    poster: "/videos/posters/rowing-barre-buste-penche.jpg",
    label: "Vidéo IA · Rowing barre, buste fixe prioritaire",
    status: "coached",
    coaching: {
      title:
        "Gardez le buste incliné à 45 degrés et immobile sans vous redresser.",
      handCue:
        "Deux mains en pronation sur une barre, bras naturels et poignets neutres.",
      movementCue:
        "Tirez vers le nombril en une seconde, maintenez une seconde, puis descendez en deux secondes.",
      notice:
        "La vidéo déposée est identique au rowing pronation numéro 7 et le buste se redresse au tirage. Ce défaut signalé n'est pas corrigé : ne le reproduisez pas ; maintenez le dos neutre et le buste fixe à 45 degrés.",
      spoken: "Tirez vers le nombril en une seconde, maintenez une seconde, puis descendez en deux secondes. Arrêtez si ça fait mal.",
    },
  },
  "tirage-vertical-prise-pronation": {
    src: "/videos/tirage-vertical-prise-pronation.mp4",
    poster: "/videos/posters/tirage-vertical-prise-pronation.jpg",
    label: "Vidéo IA · Tirage pronation, amplitude et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Partez bras tendus et tirez la barre devant la tête vers le haut de la poitrine.",
      handCue:
        "Une barre en pronation tenue à deux mains, câble relié et cuisses maintenues.",
      movementCue:
        "Tirez en une seconde puis remontez en trois secondes sans pause, buste droit.",
      notice:
        "Les bras commencent fléchis et la continuité du câble et de la barre est difficile à vérifier pendant le mouvement. Ne copiez pas ce départ : allongez les bras, gardez la barre devant la tête et suivez le tempo 3010.",
      spoken: "Tirez en une seconde puis remontez en trois secondes sans pause, buste droit. Arrêtez si ça fait mal.",
    },
  },
  "tractions-pull-up": {
    src: "/videos/tractions-pull-up.mp4",
    poster: "/videos/posters/tractions-pull-up.jpg",
    label: "Vidéo IA · Tractions pronation, pause et tempo prioritaires",
    status: "coached",
    coaching: {
      title: "Suspendez-vous bras tendus et marquez deux secondes en bas.",
      handCue: "Deux mains en pronation sur une barre stable, pieds décollés.",
      movementCue:
        "Pause de deux secondes en bas, montez en une seconde puis descendez en quatre secondes.",
      notice:
        "La vidéo dure environ cinq secondes : elle ne peut pas démontrer fidèlement le cycle de sept secondes demandé. L'angle ne permet pas de confirmer le passage du menton au-dessus de la barre. Suivez le tempo et ne copiez pas la vitesse.",
      spoken: "Pause de deux secondes en bas, montez en une seconde puis descendez en quatre secondes. Arrêtez si ça fait mal.",
    },
  },
  "tractions-prise-neutre-chin-up": {
    src: "/videos/tractions-prise-neutre-chin-up.mp4",
    poster: "/videos/posters/tractions-prise-neutre-chin-up.jpg",
    label: "Vidéo IA · Tractions neutres, prise et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Utilisez deux poignées parallèles, paumes face à face, et une pause en bas.",
      handCue:
        "Une poignée parallèle dans chaque main, paumes face à face, prises fixes et stables.",
      movementCue:
        "Bras tendus en bas, pause deux secondes, montée une seconde, descente quatre secondes.",
      notice:
        "La prise montrée ne démontre pas clairement deux poignées parallèles paumes face à face ; la vidéo est trop courte pour le tempo 4210. Ne copiez ni la prise ambiguë ni la vitesse : utilisez une vraie prise neutre.",
      spoken: "Bras tendus en bas, pause deux secondes, montée une seconde, descente quatre secondes. Arrêtez si ça fait mal.",
    },
  },
  "rowing-haltere-un-bras-coude-ouvert": {
    src: "/videos/rowing-haltere-un-bras-coude-ouvert.mp4",
    poster: "/videos/posters/rowing-haltere-un-bras-coude-ouvert.jpg",
    label: "Vidéo IA · Rowing un bras, coude ouvert et posture prioritaires",
    status: "coached",
    coaching: {
      title:
        "Ouvrez le coude sur le côté sans le forcer trop haut, bassin immobile.",
      handCue:
        "Un haltère dans la main libre ; l'autre main et le genou du même côté reposent sur le banc.",
      movementCue:
        "Tirez en une seconde coude ouvert confortablement, puis redescendez en quatre secondes sans pause.",
      notice:
        "La vidéo est identique au rowing un bras numéro 2 : elle déforme le bras, monte le coude excessivement et ne démontre pas clairement cette variante coude ouvert. Ne copiez pas la déformation ; gardez l'haltère dégagé du banc et le bassin stable.",
      spoken: "Tirez en une seconde coude ouvert confortablement, puis redescendez en quatre secondes sans pause. Arrêtez si ça fait mal.",
    },
  },
  "rowing-barre-ez-supination-buste-penche": {
    src: "/videos/rowing-barre-ez-supination-buste-penche.mp4",
    poster: "/videos/posters/rowing-barre-ez-supination-buste-penche.jpg",
    label: "Vidéo IA · Rowing EZ, supination et buste fixe prioritaires",
    status: "coached",
    coaching: {
      title:
        "Gardez la prise en supination et le buste incliné sans vous redresser.",
      handCue:
        "Une barre EZ tenue à deux mains en supination, paumes vers l'avant au départ et pouces enroulés.",
      movementCue:
        "Tirez vers le nombril en une seconde puis descendez en trois secondes sans pause.",
      notice:
        "La supination des mains est peu lisible, le buste se relève au tirage et la vidéo marque une pause. Ne copiez pas ces défauts : prenez la barre EZ en supination, restez incliné et suivez le tempo 3010.",
      spoken: "Tirez vers le nombril en une seconde puis descendez en trois secondes sans pause. Arrêtez si ça fait mal.",
    },
  },
  // Dos #14 et #16 à #18 : vidéos déposées, avec les consignes utiles.
  "rowing-assis-etirement": {
    src: "/videos/rowing-assis-etirement.mp4",
    poster: "/videos/posters/rowing-assis-etirement.jpg",
    label: "Vidéo IA · Rowing assis avec étirement contrôlé",
    status: "coached",
    coaching: {
      title:
        "Tirez vers le ventre puis revenez bras étendus dans une amplitude confortable.",
      handCue:
        "Tenez la poignée neutre à deux mains, paumes face à face ; câble bien relié et dégagé.",
      movementCue:
        "Tirez en une seconde puis revenez en trois secondes, sans pause ni arrondir exagérément le dos.",
      notice:
        "La vidéo ne montre pas clairement l'étirement complet et sa boucle reprend un tirage avant la fin. Suivez le tempo et l'amplitude confortables plutôt que le rythme de l'image.",
      spoken: "Tirez en une seconde puis revenez en trois secondes, sans pause ni arrondir exagérément le dos. Arrêtez si ça fait mal.",
    },
  },
  // Dos #15 : vidéo déposée par Yanis, conservée avec consignes correctives.
  "tractions-supination-chin-up": {
    src: "/videos/tractions-supination-chin-up.mp4",
    poster: "/videos/posters/tractions-supination-chin-up.jpg",
    label: "Vidéo IA · Tractions supination",
    status: "coached",
    coaching: {
      title:
        "Gardez les deux paumes vers vous et tirez avec les deux bras de façon symétrique.",
      handCue:
        "Saisissez la barre à largeur d'épaules, paumes vers le visage, pouces autour de la barre.",
      movementCue:
        "Tirez les deux coudes vers le bas près du buste, montez en une seconde et descendez en quatre secondes.",
      notice:
        "La prise en supination n'est pas nettement vérifiable sur les deux mains et le mouvement paraît asymétrique, avec un coude plus écarté. La descente est plus rapide que le tempo 4010. Suivez les consignes plutôt que de copier ces détails.",
      spoken: "Tirez les deux coudes vers le bas près du buste, montez en une seconde et descendez en quatre secondes. Arrêtez si ça fait mal.",
    },
  },
  "rowing-haltere-buste-penche": {
    src: "/videos/rowing-haltere-buste-penche.mp4",
    poster: "/videos/posters/rowing-haltere-buste-penche.jpg",
    label: "Vidéo IA · Rowing deux haltères, coudes vers les hanches",
    status: "coached",
    coaching: {
      title:
        "Tirez les coudes vers les hanches, près du buste, sans les écarter à 90 degrés.",
      handCue:
        "Un haltère dans chaque main, paumes vers les jambes, poignets neutres.",
      movementCue:
        "Tirez les deux haltères vers la taille en une seconde puis descendez en trois secondes, buste incliné fixe.",
      notice:
        "La vidéo écarte les coudes et ne montre pas un retour complet des deux haltères avant la boucle. Ne copiez pas cet écartement : gardez les coudes proches du buste et redescendez les deux bras.",
      spoken: "Tirez les deux haltères vers la taille en une seconde puis descendez en trois secondes, buste incliné fixe. Arrêtez si ça fait mal.",
    },
  },
  "tractions-prise-large": {
    src: "/videos/tractions-prise-large.mp4",
    poster: "/videos/posters/tractions-prise-large.jpg",
    label: "Vidéo IA · Tractions larges, amplitude et tempo prioritaires",
    status: "coached",
    coaching: {
      title:
        "Prise large confortable, partez bras tendus et contrôlez la descente.",
      handCue:
        "Mains en pronation plus larges que les épaules, sans forcer l'écartement, sur une barre stable.",
      movementCue:
        "Montez en une seconde, menton vers la barre, puis descendez en quatre secondes sans pause.",
      notice:
        "En haut de la vidéo, la barre semble passer derrière la tête et le passage du menton devant la barre n'est pas clair ; la descente est plus rapide que le tempo prescrit. Tirez vers l'avant dans une amplitude confortable et descendez en quatre secondes.",
      spoken: "Montez en une seconde, menton vers la barre, puis descendez en quatre secondes sans pause. Arrêtez si ça fait mal.",
    },
  },
  "rowing-assis-au-cou": {
    src: "/videos/rowing-assis-au-cou.mp4",
    poster: "/videos/posters/rowing-assis-au-cou.jpg",
    label: "Vidéo IA · Tirage vertical derrière la nuque, confort prioritaire",
    status: "coached",
    coaching: {
      title:
        "Derrière la nuque, gardez la tête neutre et ne forcez jamais l'amplitude.",
      handCue:
        "Une barre en pronation, prise confortable ; câble relié et cuisses maintenues.",
      movementCue:
        "Tirez en une seconde dans une amplitude confortable, maintenez une seconde puis remontez en trois secondes.",
      notice:
        "La vidéo commence bras fléchis, répète le mouvement et ne démontre pas fidèlement le tempo. Le tirage derrière la nuque peut être inconfortable : ne forcez pas, gardez la barre dégagée du cou et arrêtez en cas de douleur.",
      spoken: "Tirez en une seconde dans une amplitude confortable, maintenez une seconde puis remontez en trois secondes.",
    },
  }, // Dos #19 à #21 et #23 : dépôts conservés avec réserves et consignes.
  "lean-away-pull-ups": {
    src: "/videos/lean-away-pull-ups.mp4",
    poster: "/videos/posters/lean-away-pull-ups.jpg",
    label: "Vidéo IA · Lean away pull-ups",
    status: "coached",
    coaching: {
      title:
        "Montez en traction puis éloignez-vous légèrement et contrôlez la descente.",
      handCue:
        "Saisissez une barre stable en pronation, prise confortable et pouces autour de la barre.",
      movementCue:
        "Montez en une seconde, inclinez-vous légèrement en arrière puis descendez en trois secondes sans élan.",
      notice:
        "Cette vidéo est identique à celle du dos numéro 10 : elle montre une traction mais pas clairement l'inclinaison lean away. La descente ne démontre pas le tempo prescrit ; suivez les consignes plutôt que l'image.",
      spoken: "Montez en une seconde, inclinez-vous légèrement en arrière puis descendez en trois secondes sans élan. Arrêtez si ça fait mal.",
    },
  },
  "rowing-haltere-un-bras-prise-neutre": {
    src: "/videos/rowing-haltere-un-bras-prise-neutre.mp4",
    poster: "/videos/posters/rowing-haltere-un-bras-prise-neutre.jpg",
    label: "Vidéo IA · Rowing un bras, prise neutre",
    status: "coached",
    coaching: {
      title:
        "Un seul haltère, paume vers le corps, tirez le coude près de la hanche.",
      handCue:
        "Un haltère dans la main libre, paume face au buste ; main et genou opposés sur le banc.",
      movementCue:
        "Tirez en une seconde puis descendez en quatre secondes, buste fixe et dos neutre.",
      notice:
        "La vidéo est identique au dos numéro 2 et numéro 12 : le bras se déforme et le coude monte excessivement. La prise neutre et le tempo ne sont pas clairement démontrés. Ne copiez pas la déformation.",
      spoken: "Tirez en une seconde puis descendez en quatre secondes, buste fixe et dos neutre. Arrêtez si ça fait mal.",
    },
  },
  "pullover-cable-bras-tendus": {
    src: "/videos/pullover-cable-bras-tendus.mp4",
    poster: "/videos/posters/pullover-cable-bras-tendus.jpg",
    label: "Vidéo IA · Pullover câble bras tendus",
    status: "coached",
    coaching: {
      title:
        "Gardez les coudes souples presque tendus et balayez la barre vers les cuisses.",
      handCue:
        "Deux mains sur une barre, reliée à la poulie haute par un câble dégagé.",
      movementCue:
        "Descendez la barre en une seconde par les épaules et remontez en trois secondes sans pause.",
      notice:
        "La prise et l'attache de la barre deviennent peu visibles en bas ; la pause et le rythme de la vidéo ne correspondent pas clairement au tempo 3010. Suivez les consignes et gardez le câble dégagé.",
      spoken: "Descendez la barre en une seconde par les épaules et remontez en trois secondes sans pause. Arrêtez si ça fait mal.",
    },
  },
  "tirage-vertical-lean-away": {
    src: "/videos/tirage-vertical-lean-away.mp4",
    poster: "/videos/posters/tirage-vertical-lean-away.jpg",
    label: "Vidéo IA · Tirage vertical lean away, 1 et 1/4 en bas",
    status: "coached",
    coaching: {
      title:
        "Tirez devant, ajoutez un quart de répétition en bas puis revenez lentement.",
      handCue:
        "Deux mains en pronation sur une barre, cuisses maintenues et pieds au sol.",
      movementCue:
        "Tirez en une seconde ; remontez d'un quart, tirez de nouveau, maintenez deux secondes, puis remontez en trois secondes.",
      notice:
        "Cette vidéo est identique au tirage numéro 9 : elle ne démontre pas le quart de répétition en bas, le départ bras allongés ni clairement le tempo 3012. Appliquez les consignes de la fiche plutôt que le rythme de l'image.",
      spoken: "Tirez en une seconde ; remontez d'un quart, tirez de nouveau, maintenez deux secondes, puis remontez en trois secondes.",
    },
  },
  // Dos #22 et #25 : vidéos reçues avec consignes de geste et de tempo.
  "rowing-assis-cable-unilateral": {
    src: "/videos/rowing-assis-cable-unilateral.mp4",
    poster: "/videos/posters/rowing-assis-cable-unilateral.jpg",
    label: "Vidéo IA · Rowing assis câble unilatéral",
    status: "coached",
    coaching: {
      title: "Tirez une poignée vers la taille, avec le buste stable.",
      handCue:
        "Une seule main tient la poignée reliée à la poulie basse ; l'autre main reste libre sur la cuisse.",
      movementCue:
        "Tirez en une seconde, maintenez une seconde puis revenez en trois secondes.",
      notice:
        "La vidéo marque une pause prolongée et revient plus vite que le tempo 3011 ; la main libre est partiellement masquée et le buste tourne légèrement. Gardez le tronc stable et suivez le tempo de la fiche.",
      spoken: "Tirez en une seconde, maintenez une seconde puis revenez en trois secondes. Arrêtez si ça fait mal.",
    },
  },
  "rowing-a-l-elastique": {
    src: "/videos/rowing-a-l-elastique.mp4",
    poster: "/videos/posters/rowing-a-l-elastique.jpg",
    label: "Vidéo IA · Rowing à l'élastique",
    status: "coached",
    coaching: {
      title:
        "Fixez solidement l'élastique et tirez les deux poignées sans basculer.",
      handCue:
        "Vérifiez l'état de l'élastique et son ancrage ; tenez une poignée dans chaque main.",
      movementCue:
        "Tirez vers les côtes en une seconde puis revenez en trois secondes, sans pause ni lâcher les poignées.",
      notice:
        "Une main est masquée en fin de tirage et la symétrie est peu lisible. La pause est prolongée et le retour est plus rapide que le tempo 3010. Suivez les consignes plutôt que le rythme de l'image.",
      spoken: "Tirez vers les côtes en une seconde puis revenez en trois secondes, sans pause ni lâcher les poignées. Arrêtez si ça fait mal.",
    },
  },
  // Dos #24 : vidéo conservée telle que déposée, avec amplitude prudente.
  "pullover-haltere-plat": {
    src: "/videos/pullover-haltere-plat.mp4",
    poster: "/videos/posters/pullover-haltere-plat.jpg",
    label: "Vidéo IA · Pullover haltère plat",
    status: "coached",
    coaching: {
      title:
        "Abaissez l'haltère vers l'arrière uniquement dans une amplitude confortable.",
      handCue:
        "Tenez un seul haltère fermement à deux mains, avec une prise sûre adaptée à sa forme.",
      movementCue:
        "Abaissez vers l'arrière en trois secondes puis ramenez au-dessus de la poitrine en une seconde, coudes souples.",
      notice:
        "La vidéo ne descend pas nettement derrière la tête, les coudes changent d'angle et la prise des mains est peu lisible. Ne forcez jamais plus bas pour imiter une amplitude ; suivez les consignes et votre mobilité confortable.",
      spoken: "Abaissez vers l'arrière en trois secondes puis ramenez au-dessus de la poitrine en une seconde, coudes souples.",
    },
  },
  // Épaules #01 à #04 : sources déposées, conservées et accompagnées.
  "developpe-militaire-halteres-assis": {
    src: "/videos/developpe-militaire-halteres-assis.mp4",
    poster: "/videos/posters/developpe-militaire-halteres-assis.jpg",
    label: "Vidéo IA · Développé militaire haltères assis",
    status: "coached",
    coaching: {
      title: "Gardez le dos soutenu et contrôlez la montée et la descente.",
      handCue: "Tenez un haltère dans chaque main avec une prise ferme et les poignets alignés.",
      movementCue: "Poussez en une seconde, maintenez une seconde en haut puis redescendez en deux secondes, sans forcer l'amplitude.",
      notice: "Les haltères sont partiellement hors cadre en haut de la vidéo ; la prise et la position haute ne sont donc pas entièrement visibles. Le rythme ne montre pas clairement le tempo 2011. Suivez les consignes et arrêtez avant toute douleur.",
      spoken: "Poussez en une seconde, maintenez une seconde en haut puis redescendez en deux secondes, sans forcer l'amplitude.",
    },
  },
  // Le fichier élevations-laterales-halteres.mp4 ne montre pas d'haltères : il
  // montre une machine à poulie. La fiche garde sa prescription aux haltères,
  // mais la réserve dit la vérité sur l'image (constat du 03/12) pour que
  // personne ne compare la charge ni ne copie la position.
  "elevations-laterales-halteres": {
    src: "/videos/elevations-laterales-halteres.mp4",
    poster: "/videos/posters/elevations-laterales-halteres.jpg",
    label: "Vidéo IA · Élévations latérales, machine à poulie",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Levez les bras sans élan, au maximum à hauteur des épaules.",
      handCue: "Tenez un haltère léger dans chaque main, poignets confortables sans rotation forcée.",
      movementCue: "Montez en une seconde, maintenez une seconde, puis redescendez en deux secondes.",
      notice:
        "Le clip montre une machine à poulie, pas des haltères : la charge et la position de départ ne correspondent pas à cette fiche. Tenez un haltère léger dans chaque main, buste droit, et arrêtez-vous à hauteur d'épaule. Un clip haltères reste à produire.",
      spoken: "Montez en une seconde, maintenez une seconde, puis redescendez en deux secondes.",
    },
  },
  "face-pull-a-l-elastique": {
    src: "/videos/face-pull-a-l-elastique.mp4",
    poster: "/videos/posters/face-pull-a-l-elastique.jpg",
    label: "Vidéo IA · Face pull à l'élastique",
    status: "coached",
    coaching: {
      title: "Fixez solidement l'élastique et tirez vers le visage sans élan.",
      handCue: "Vérifiez l'état et l'ancrage de l'élastique ; tenez une poignée dans chaque main, jamais autour des poignets.",
      movementCue: "Tirez en une seconde vers le visage, maintenez une seconde et revenez en deux secondes, coudes confortablement hauts.",
      notice: "La prise, les attaches et la symétrie sont peu lisibles ; la vidéo ne montre pas clairement le tempo 2011. Vérifiez l'ancrage et suivez les consignes plutôt que le rythme de l'image.",
      spoken: "Tirez en une seconde vers le visage, maintenez une seconde et revenez en deux secondes, coudes confortablement hauts.",
    },
  },
  "face-pull-a-la-poulie": {
    src: "/videos/face-pull-a-la-poulie.mp4",
    poster: "/videos/posters/face-pull-a-la-poulie.jpg",
    label: "Vidéo IA · Face pull à la poulie",
    status: "coached",
    avoidSilentPreview: true, // Le retour imparfait nécessite la notice en vue complète.
    coaching: {
      title: "Tirez vers le visage et gardez le retour à hauteur confortable.",
      handCue: "À la poulie haute, tenez une extrémité de corde dans chaque main avec une prise ferme.",
      movementCue: "Tirez vers le visage, mains écartées et coudes confortablement hauts ; revenez vers la poulie sans abaisser les mains vers le ventre.",
      notice: "Cette nouvelle vidéo tire vers le visage, mais les mains redescendent vers le buste au retour et la corde se déforme. Ne copiez pas cette descente : gardez les mains à hauteur confortable et suivez le tempo 2011.",
      spoken: "Tirez vers le visage, mains écartées et coudes confortablement hauts ; revenez vers la poulie sans abaisser les mains vers le ventre.",
    },
  },
  // Épaules #05 à #08 : dépôts conservés avec consignes distinctes.
  "elevations-laterales-halteres-myo-reps": {
    src: "/videos/elevations-laterales-halteres-myo-reps.mp4",
    poster: "/videos/posters/elevations-laterales-halteres-myo-reps.jpg",
    label: "Vidéo IA · Élévations latérales myo-reps",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Attention : la vidéo montre le buste penché, pas la position debout de la fiche.",
      handCue: "Debout, tenez un haltère léger dans chaque main, poignets confortables, sans rotation forcée.",
      movementCue: "Gardez le buste droit et levez les bras sur les côtés jusqu'à hauteur des épaules au maximum.",
      notice: "La vidéo montre des élévations buste penché au lieu du mouvement debout demandé. Ne copiez pas cette position : restez droit, suivez la fiche et son tempo 2011. La méthode myo-reps n'est pas démontrée par ce clip.",
      spoken: "Gardez le buste droit et levez les bras sur les côtés jusqu'à hauteur des épaules au maximum.",
    },
  },
  "developpe-militaire-halteres-assis-test-3-5-reps": {
    src: "/videos/developpe-militaire-halteres-assis-test-3-5-reps.mp4",
    poster: "/videos/posters/developpe-militaire-halteres-assis-test-3-5-reps.jpg",
    label: "Vidéo IA · Développé militaire assis — test 3 à 5",
    status: "coached",
    coaching: {
      title: "Dos soutenu, pieds au sol, mouvement contrôlé sans cambrer.",
      handCue: "Tenez un haltère dans chaque main avec une prise ferme et les poignets alignés.",
      movementCue: "Poussez en une seconde, maintenez une seconde en haut puis descendez en deux secondes sans forcer.",
      notice: "Cette vidéo est identique à celle de l'exercice épaules 01 : les haltères sortent partiellement du cadre en haut et le tempo 2011 n'est pas clairement montré. La programmation du test reste distincte.",
      spoken: "Poussez en une seconde, maintenez une seconde en haut puis descendez en deux secondes sans forcer.",
    },
  },
  "elevations-laterales-assises": {
    src: "/videos/elevations-laterales-assises.mp4",
    poster: "/videos/posters/elevations-laterales-assises.jpg",
    label: "Vidéo IA · Élévations latérales assises",
    status: "coached",
    coaching: {
      title: "Assis et stable, montez au maximum à hauteur des épaules.",
      handCue: "Tenez un haltère léger dans chaque main, sans forcer les poignets.",
      movementCue: "Levez les bras sur les côtés en une seconde, coudes légèrement souples, puis redescendez en trois secondes sans pause.",
      notice: "La vidéo fléchit fortement les coudes au sommet, monte les haltères au-dessus des épaules et ne montre pas clairement le tempo 3010. Gardez les coudes légèrement souples et limitez la hauteur.",
      spoken: "Levez les bras sur les côtés en une seconde, coudes légèrement souples, puis redescendez en trois secondes sans pause.",
    },
  },
  "elevations-laterales-assises-variante": {
    src: "/videos/elevations-laterales-assises-variante.mp4",
    poster: "/videos/posters/elevations-laterales-assises-variante.jpg",
    label: "Vidéo IA · Élévations latérales assises — variante",
    status: "coached",
    coaching: {
      title: "Restez assis sans balancer et contrôlez la descente.",
      handCue: "Tenez un haltère léger dans chaque main, poignets confortables.",
      movementCue: "Montez les bras latéralement en une seconde, jusqu'à hauteur des épaules au maximum, puis redescendez en trois secondes.",
      notice: "La vidéo monte légèrement au-dessus de l'horizontale, marque une pause en haut et descend plus vite que le tempo 3010. Limitez la hauteur et suivez le rythme de la fiche.",
      spoken: "Montez les bras latéralement en une seconde, jusqu'à hauteur des épaules au maximum, puis redescendez en trois secondes.",
    },
  },
  // Épaules #09 et #12 : vidéos de Yanis conservées telles que déposées.
  "elevations-laterales-coude-a-90": {
    src: "/videos/elevations-laterales-coude-a-90.mp4",
    poster: "/videos/posters/elevations-laterales-coude-a-90.jpg",
    label: "Vidéo IA · Élévations latérales coudes à 90°",
    status: "coached",
    coaching: {
      title: "Gardez les coudes fléchis environ à 90° pendant l'élévation.",
      handCue: "Tenez un haltère léger dans chaque main, avec une prise sûre et des poignets confortables.",
      movementCue: "Montez les coudes latéralement en une seconde, sans dépasser la hauteur des épaules, puis redescendez en trois secondes.",
      notice: "L'angle des coudes change dans la vidéo : les bras s'allongent et le mouvement devient asymétrique. La hauteur et le rythme ne montrent pas clairement le geste et le tempo 3010 de la fiche. Suivez la consigne plutôt que ces détails.",
      spoken: "Montez les coudes latéralement en une seconde, sans dépasser la hauteur des épaules, puis redescendez en trois secondes.",
    },
  },
  "elevations-laterales-incline-30-face-au-banc": {
    src: "/videos/elevations-laterales-incline-30-face-au-banc.mp4",
    poster: "/videos/posters/elevations-laterales-incline-30-face-au-banc.jpg",
    label: "Vidéo IA · Élévations latérales face au banc 30°",
    status: "coached",
    coaching: {
      title: "Gardez le torse soutenu sur le banc à environ 30°.",
      handCue: "Tenez un haltère léger dans chaque main avec une prise sûre, sans contact avec le banc.",
      movementCue: "Écartez les bras en une seconde dans une amplitude confortable puis redescendez en trois secondes, sans lever le buste.",
      notice: "L'angle exact du banc et la prise ne sont pas clairement vérifiables ; une main est masquée pendant le mouvement et la vidéo marque une pause en haut. Ne copiez pas sa pause : respectez le banc à 30°, le maintien du torse et le tempo 3010.",
      spoken: "Écartez les bras en une seconde dans une amplitude confortable puis redescendez en trois secondes, sans lever le buste.",
    },
  },
  // Épaules #17 et #19 : vidéos déposées par Yanis, avec leurs réserves.
  "developpe-derriere-la-nuque": {
    src: "/videos/developpe-derriere-la-nuque.mp4",
    poster: "/videos/posters/developpe-derriere-la-nuque.jpg",
    label: "Vidéo IA · Développé derrière la nuque",
    status: "coached",
    coaching: {
      title: "Ne forcez pas la descente derrière la tête.",
      handCue: "Tenez une barre avec une prise confortable et des poignets alignés.",
      movementCue: "Poussez en une seconde, puis redescendez en quatre secondes seulement dans une amplitude confortable, sans toucher la tête ni la nuque.",
      notice: "La barre semble descendre au niveau de la nuque sur la vidéo ; ne copiez pas cette profondeur. La prise est petite à l'écran et le rythme ne démontre pas clairement le tempo 4010. Limitez l'amplitude à votre mobilité et arrêtez avant toute douleur.",
      spoken: "Poussez en une seconde, puis redescendez en quatre secondes seulement dans une amplitude confortable, sans toucher la tête ni la nuque.",
    },
  },
  "developpe-haltere-un-bras-debout": {
    src: "/videos/developpe-haltere-un-bras-debout.mp4",
    poster: "/videos/posters/developpe-haltere-un-bras-debout.jpg",
    label: "Vidéo IA · Développé haltère un bras debout",
    status: "coached",
    coaching: {
      title: "Gardez le buste stable et contrôlez la descente.",
      handCue: "Tenez un seul haltère dans la main active, poignet aligné et main libre sans charge.",
      movementCue: "Poussez en une seconde puis redescendez en quatre secondes vers l'épaule, sans vous pencher.",
      notice: "La vidéo montre un seul côté ; la main est petite à l'écran et le rythme ne démontre pas clairement le tempo 4010. Gardez le buste stable, contrôlez la descente et travaillez les deux côtés selon la fiche.",
      spoken: "Poussez en une seconde puis redescendez en quatre secondes vers l'épaule, sans vous pencher.",
    },
  },
  // Épaules #11 et #15 : vidéos déposées, avec les réserves de prise et d'angle.
  "developpe-halteres-assis-neutre-pronation": {
    src: "/videos/developpe-halteres-assis-neutre-pronation.mp4",
    poster: "/videos/posters/developpe-halteres-assis-neutre-pronation.jpg",
    label: "Vidéo IA · Développé haltères assis neutre vers pronation",
    status: "coached",
    coaching: {
      title: "En bas, paumes face à face ; en haut, paumes vers l'avant.",
      handCue: "Gardez les poignets alignés et utilisez une prise neutre, paumes face à face, au départ en bas.",
      movementCue: "Poussez en une seconde en tournant progressivement les paumes vers l'avant, puis descendez en trois secondes en revenant à la prise neutre.",
      notice: "La rotation vers la prise neutre n'est pas clairement visible et la vidéo semble garder les paumes vers l'avant en bas. Ne copiez pas la prise du bas : suivez la consigne et le tempo 3010, non démontré clairement.",
      spoken: "Poussez en une seconde en tournant progressivement les paumes vers l'avant, puis descendez en trois secondes en revenant à la prise neutre.",
    },
  },
  "elevations-laterales-incline-45": {
    src: "/videos/elevations-laterales-incline-45.mp4",
    poster: "/videos/posters/elevations-laterales-incline-45.jpg",
    label: "Vidéo IA · Élévations latérales incliné 45°",
    status: "coached",
    coaching: {
      title: "Torse soutenu, écartez les bras sans élan.",
      handCue: "Tenez un haltère léger dans chaque main, les bras libres de chaque côté du banc.",
      movementCue: "Écartez les bras en une seconde dans une amplitude confortable puis redescendez en trois secondes sans relever le torse.",
      notice: "La vidéo utilise un appui poitrine sur banc, interprétation de la fiche ; l'angle exact de 45 degrés et les mains sont peu lisibles, et le tempo n'est pas clairement démontré. Suivez la consigne sans élan.",
      spoken: "Écartez les bras en une seconde dans une amplitude confortable puis redescendez en trois secondes sans relever le torse.",
    },
  },
  // Épaules #18 et #21 : même élévation unilatérale inclinée au poteau.
  "elevations-laterales-incline": {
    src: "/videos/elevations-laterales-incline-au-poteau.mp4",
    poster: "/videos/posters/elevations-laterales-incline-au-poteau.jpg",
    label: "Vidéo IA · Élévation latérale inclinée au poteau",
    status: "coached",
    coaching: {
      title: "Gardez les pieds stables et le corps incliné sans balancer.",
      handCue: "Tenez un poteau fixe d'une main et un haltère léger de l'autre, avec une prise sûre.",
      movementCue: "Élevez le bras libre sur le côté en une seconde, sans dépasser l'épaule, puis redescendez en trois secondes sans pause.",
      notice: "La vidéo montre un seul côté ; la prise de l'haltère est peu lisible et la charge arrive près du bord de l'image. Le rythme ne démontre pas clairement 3010. Gardez le poteau bien fixe et respectez la fiche.",
      spoken: "Élevez le bras libre sur le côté en une seconde, sans dépasser l'épaule, puis redescendez en trois secondes sans pause.",
    },
  },
  // Fiche « Élévations latérales lean away » (programme 11, J1 #5).
  // Clip vérifié image par image : le corps est PENCHÉ DU CÔTÉ DE LA POULIE et
  // s'éloigne du poteau, d'où le nom lean away. La fiche disait l'inverse
  // (corps incliné en s'appuyant au poteau). Corrigé le 03/12.
  "elevations-laterales-lean-away": {
    src: "/videos/elevations-laterales-incline-au-poteau.mp4",
    poster: "/videos/posters/elevations-laterales-incline-au-poteau.jpg",
    label: "Vidéo IA · Élévation latérale lean away",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Le corps s'éloigne du poteau : ne restez pas droit contre lui.",
      handCue:
        "Haltère léger dans la main libre. L'autre main tient le poteau, bras tendu, et sert d'axe.",
      movementCue:
        "Pieds près du poteau, laissez le corps partir du côté opposé en restant gainé, puis montez le bras libre en une seconde, une seconde en haut, trois secondes de descente.",
      notice:
        "Le clip montre un seul côté et une charge peu lisible. Il ne démontre pas clairement la pause d'une seconde en haut ni le tempo 3011. Surtout, ne restez pas vertical : le corps part du côté opposé au poteau, sinon l'exercice devient une élévation latérale simple.",
      spoken: "Pieds près du poteau, laissez le corps partir du côté opposé en restant gainé, puis montez le bras libre en une seconde, une seconde en haut.",
    },
  },
  // Épaule #23 : même développé debout que #10, mais consignes et test propres.
  "developpe-militaire-test-1rm": {
    src: "/videos/developpe-militaire-debout.mp4",
    poster: "/videos/posters/developpe-militaire-debout.jpg",
    label: "Vidéo IA · Développé militaire debout, test de force",
    status: "coached",
    coaching: {
      title: "Test de force : échauffez-vous et sécurisez la barre.",
      handCue: "Tenez la barre en pronation, poignets alignés, avec une prise adaptée à votre mobilité.",
      movementCue: "Gardez les pieds stables et le buste gainé ; poussez sans élan puis descendez de façon contrôlée.",
      notice: "La vidéo de l'épaule 10 est réutilisée pour le même développé debout : elle ne démontre ni le test maximal ni le tempo 4010. Les mains sont peu lisibles. Suivez la fiche et ne déduisez pas la charge à utiliser de l'image.",
      spoken: "Gardez les pieds stables et le buste gainé ; poussez sans élan puis descendez de façon contrôlée.",
    },
  },
  // Moyen fessier : clips 1796178575296 (2) et 1796177813721 (3), 02/12/2026.
  // L'abduction est une abduction réelle, côté, buste droit ; le genou monte
  // par moments, d'où la réserve. La respiration gonfle bien le ventre.
  "abduction-hanche-a-la-poulie": {
    src: "/videos/abduction-hanche-a-la-poulie.mp4",
    poster: "/videos/posters/abduction-hanche-a-la-poulie.jpg",
    label: "Vidéo IA · Abduction hanche à la poulie",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Jambe tendue, le bassin ne tourne pas.",
      handCue: "Sangle à la cheville de la jambe éloignée de la machine, une main en appui sur le montant.",
      movementCue: "Écartez la jambe tendue sur le côté jusqu'à environ 35 degrés, une seconde en haut, puis redescendez en deux secondes sans laisser la charge toucher.",
      notice: "La jambe travailleuse se plie par moments et le genou monte plus haut que l'amplitude demandée ; le buste reste droit, c'est le point à garder. Gardez le genou déverrouillé mais tendu et arrêtez la montée à 35 degrés, sans dépasser la hauteur de la hanche. Le tempo 2011 n'est pas démontré.",
      spoken: "Écartez la jambe tendue sur le côté jusqu'à environ 35 degrés, une seconde en haut, puis redescendez en deux secondes sans laisser la charge toucher.",
    },
  },
  // Même abduction à la poulie que la fiche précédente : le clip est réutilisé,
  // avec la réserve propre à chaque prescription.
  "abduction-hanche-debout-a-la-poulie": {
    src: "/videos/abduction-hanche-a-la-poulie.mp4",
    poster: "/videos/posters/abduction-hanche-a-la-poulie.jpg",
    label: "Vidéo IA · Abduction hanche debout à la poulie",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Buste droit, le bassin ne tourne pas.",
      handCue: "Sangle à la cheville de la jambe éloignée de la machine, une main en appui sur le montant.",
      movementCue: "Écartez la jambe tendue sur le côté jusqu'à 35 degrés, une seconde en haut, puis redescendez en deux secondes.",
      notice: "Même clip que l'abduction à la poulie : la jambe travailleuse se plie par moments et le genou monte plus haut que l'amplitude demandée. Le buste droit est le point à garder. Quinze répétitions par côté, une seconde de tension en fin de course, tempo 2011 non démontré.",
      spoken: "Écartez la jambe tendue sur le côté jusqu'à 35 degrés, une seconde en haut, puis redescendez en deux secondes.",
    },
  },
  "abduction-hanche-a-la-poulie-myo-reps": {
    src: "/videos/abduction-hanche-a-la-poulie.mp4",
    poster: "/videos/posters/abduction-hanche-a-la-poulie.jpg",
    label: "Vidéo IA · Abduction hanche à la poulie, série simple",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "La vidéo montre la série simple, pas les myo-reps.",
      handCue: "Sangle à la cheville, main en appui sur le montant, même réglage que l'abduction simple.",
      movementCue: "Une série de 12 à 15 répétitions proche de l'échec, puis quatre mini-séries de 3 à 5 répétitions avec 15 secondes de repos.",
      notice: "Le clip ne montre qu'une série simple en continu : ni le travail proche de l'échec, ni les quatre mini-séries, ni les quinze secondes de repos. Le genou monte aussi parfois plus haut que l'amplitude demandée. Comptez vos répétitions vous-même.",
      spoken: "Une série de 12 à 15 répétitions proche de l'échec, puis quatre mini-séries de 3 à 5 répétitions avec 15 secondes de repos.",
    },
  },
  "respiration-diaphragmatique": {
    src: "/videos/respiration-diaphragmatique.mp4",
    poster: "/videos/posters/respiration-diaphragmatique.jpg",
    label: "Vidéo IA · Respiration diaphragmatique",
    status: "coached",
    coaching: {
      title: "Le ventre se gonfle, la poitrine reste immobile.",
      handCue: "Assis jambes croisées, une main à plat sur le bas du ventre, l'autre sur le haut de la poitrine.",
      movementCue: "Inspirez par le nez en quatre secondes en gonflant le ventre sous la main, puis expirez par la bouche en six secondes, sans apnée.",
      notice: "La vidéo montre la position des mains et le ventre qui se gonfle, mais pas le décompte exact ni l'expiration en six secondes. Suivez le chrono de la fiche : quatre secondes à l'inspiration, six à l'expiration, sans retenir l'air.",
      spoken: "Inspirez par le nez en quatre secondes en gonflant le ventre sous la main, puis expirez par la bouche en six secondes, sans apnée.",
    },
  },
  // Clips du 03/12 (1796307156639 abduction debout, 1796306669898 fire hydrant).
  "abduction-hanche-a-l-elastique": {
    src: "/videos/abduction-hanche-a-l-elastique.mp4",
    poster: "/videos/posters/abduction-hanche-a-l-elastique.jpg",
    label: "Vidéo IA · Abduction hanche à l'élastique",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "La jambe s'écarte puis revient au sol, à chaque répétition.",
      handCue: "Debout de côté, une main sur le montant, élastique accroché au montant et passé à la cheville de la jambe qui travaille.",
      movementCue: "Écartez la jambe tendue sur le côté jusqu'à 35 degrés en deux secondes, une seconde d'arrêt, puis ramenez-la en deux secondes près de l'autre pied, au sol. Vingt répétitions par côté, tempo 2011.",
      notice: "Sur la vidéo, l'élastique part du bas du montant et l'amplitude est un peu plus large que 35 degrés. Arrêtez-vous dès que le bassin commence à tourner. Le retour au sol est bien montré : le pied revient près de l'autre à chaque répétition.",
      spoken: "Écartez la jambe tendue sur le côté jusqu'à 35 degrés en deux secondes, une seconde d'arrêt. Arrêtez si ça fait mal.",
    },
  },
  "fire-hydrant-a-l-elastique": {
    src: "/videos/fire-hydrant-a-l-elastique.mp4",
    poster: "/videos/posters/fire-hydrant-a-l-elastique.jpg",
    label: "Vidéo IA · Fire hydrant à l'élastique",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Le genou remonte sur le côté, puis se repose au sol.",
      handCue: "À quatre pattes, mains à plat sous les épaules, élastique autour des deux cuisses juste au-dessus des genoux.",
      movementCue: "Montez le genou droit sur le côté en deux secondes jusqu'à hauteur de hanche, une seconde d'arrêt, puis reposez-le au sol en deux secondes. Quinze répétitions par côté, tempo 2011.",
      notice: "Sur la vidéo, l'élastique forme deux brins qui se croisent et le genou monte un peu plus haut que la hanche. Le dos reste plat, le bassin ne bascule pas. Le genou touche bien le sol à chaque répétition.",
      spoken: "Montez le genou droit sur le côté en deux secondes jusqu'à hauteur de hanche, une seconde d'arrêt. Arrêtez si ça fait mal.",
    },
  },
  // Clips du 02/12 (1796199600897, 1796200188433, 1796199217066).
  "abduction-assise-machine": {
    src: "/videos/abduction-assise-machine.mp4",
    poster: "/videos/posters/abduction-assise-machine.jpg",
    label: "Vidéo IA · Abduction assise machine",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Dos au dossier, les mains ne poussent pas.",
      handCue: "Assis, fesses au fond du siège, dos collé au dossier, mains sur les poignées latérales.",
      movementCue: "Écartez les deux genoux contre les coussins en deux secondes, une seconde d'arrêt, puis refermez en deux secondes sans laisser la charge toucher.",
      notice: "Sur la vidéo, l'ouverture des genoux est faible et les coussins ne sont pas clairement à l'extérieur des cuisses. Ne poussez pas avec les mains et gardez le dos au dossier. Séries longues de 20 répétitions, tempo 2011 non démontré.",
      spoken: "Écartez les deux genoux contre les coussins en deux secondes, une seconde d'arrêt, puis refermez en deux secondes sans laisser la charge toucher.",
    },
  },
  "abduction-assise-machine-ou-elastique": {
    src: "/videos/abduction-assise-machine.mp4",
    poster: "/videos/posters/abduction-assise-machine.jpg",
    label: "Vidéo IA · Abduction assise (machine)",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Version machine montrée ; à l'élastique, mouvement identique.",
      handCue: "Machine : dos au dossier, mains sur les poignées. Élastique : assis sur un banc, élastique autour des cuisses juste au-dessus des genoux.",
      movementCue: "Écartez les genoux en deux secondes, une seconde d'arrêt, refermez en deux secondes. Séries longues de 20 répétitions.",
      notice: "La vidéo montre la version machine. La variante à l'élastique se fait assis sur un banc, élastique au-dessus des genoux : même mouvement, même tempo, mais aucune résistance latérale montrée à l'image. Suivez la consigne de la fiche.",
      spoken: "Écartez les genoux en deux secondes, une seconde d'arrêt, refermez en deux secondes. Séries longues de 20 répétitions. Arrêtez si ça fait mal.",
    },
  },
  "abduction-assise-en-1-5-reps": {
    src: "/videos/abduction-assise-machine.mp4",
    poster: "/videos/posters/abduction-assise-machine.jpg",
    label: "Vidéo IA · Abduction assise, série simple",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "La vidéo montre une répétition simple, pas la 1,5.",
      handCue: "Assis sur un banc ou au sol, élastique ou machine, mains libres pour ne pas aider les genoux.",
      movementCue: "Ouverture complète, demi-fermeture, puis réouverture : cela compte pour une répétition. Quinze répétitions au total.",
      notice: "Le clip ne montre que des répétitions simples : ni la demi-fermeture ni la réouverture partielle. Comptez une répétition à chaque cycle complet, ouverture puis demi-retour puis réouverture.",
      spoken: "Ouverture complète, demi-fermeture, puis réouverture : cela compte pour une répétition. Quinze répétitions au total. Arrêtez si ça fait mal.",
    },
  },
  "clamshell-a-l-elastique": {
    src: "/videos/clamshell-a-l-elastique.mp4",
    poster: "/videos/posters/clamshell-a-l-elastique.jpg",
    label: "Vidéo IA · Clamshell à l'élastique",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Le bassin ne roule pas en arrière.",
      handCue: "Allongé sur le côté, genoux pliés, pieds joints, élastique autour des cuisses au-dessus des genoux.",
      movementCue: "Ouvrez le genou du dessus en deux secondes, une seconde d'arrêt, puis redescendez en deux secondes sans que les pieds se séparent.",
      notice: "Sur la vidéo, le bassin roule légèrement en arrière quand le genou monte et l'amplitude est courte. Gardez le bassin empilé et arrêtez avant qu'il ne bascule. Le tempo 2011 n'est pas démontré.",
      spoken: "Ouvrez le genou du dessus en deux secondes, une seconde d'arrêt, puis redescendez en deux secondes sans que les pieds se séparent.",
    },
  },
  "back-extension-45-prise-snatch": {
    src: "/videos/back-extension-45-prise-snatch.mp4",
    poster: "/videos/posters/back-extension-45-prise-snatch.jpg",
    label: "Vidéo IA · Back extension 45°",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Remontez jusqu'à la ligne du dos, sans cambrer.",
      handCue: "Bassin et haut des cuisses sur le coussin, chevilles sous les deux rouleaux, bras croisés sur la poitrine.",
      movementCue: "Descendez en trois secondes jusqu'à l'étirement du bas du dos, remontez jusqu'à la ligne du dos, jamais au-dessus, puis enchaînez.",
      notice: "La vidéo montre une amplitude courte et la remontée s'arrête à peine au-dessus de l'horizontale ; la pause en haut n'est pas nette. La prise snatch n'est pas montrée : les bras restent croisés. Suivez la fiche et n'allez pas chercher l'hyperextension.",
      spoken: "Descendez en trois secondes jusqu'à l'étirement du bas du dos, remontez jusqu'à la ligne du dos, jamais au-dessus, puis enchaînez.",
    },
  },
  // Épaule #20 : le clip du développé haltères assis est déjà dans l'app.
  // Il ne prouve pas la prise neutre tenue ni le quart d'amplitude en bas.
  "developpe-halteres-assis-prise-neutre": {
    src: "/videos/developpe-halteres-assis-neutre-pronation.mp4",
    poster: "/videos/posters/developpe-halteres-assis-neutre-pronation.jpg",
    label: "Vidéo IA · Développé haltères assis",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Paumes face à face, dos au dossier.",
      handCue: "Un haltère court dans chaque main, paumes face à face à hauteur d'épaules, coudes sous les poings.",
      movementCue: "Descendez d'un quart d'amplitude sous le départ, remontez au départ, puis poussez jusqu'aux bras tendus sans verrouiller les coudes.",
      notice: "Le clip du développé haltères assis est réutilisé : les mains et la prise restent peu lisibles, et il ne montre ni la prise neutre tenue du début à la fin, ni le quart d'amplitude en bas, ni le tempo 3210. Suivez la fiche et gardez les paumes face à face, pas le rythme de l'image.",
      spoken: "Descendez d'un quart d'amplitude sous le départ, remontez au départ, puis poussez jusqu'aux bras tendus sans verrouiller les coudes.",
    },
  },
  // Épaule #22 : même développé debout que #10. Le contact barre-sécurités
  // n'est pas montré par le clip : réserve explicite obligatoire.
  "developpe-militaire-inertie-depuis-les-pins": {
    src: "/videos/developpe-militaire-debout.mp4",
    poster: "/videos/posters/developpe-militaire-debout.jpg",
    label: "Vidéo IA · Développé militaire debout",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Barre immobile sur les deux sécurités à chaque répétition.",
      handCue: "Deux mains en pronation à largeur d'épaules sur la barre, poignets alignés.",
      movementCue: "Poussez vers le haut sans élan, puis descendez en trois secondes jusqu'au contact contrôlé sur les deux sécurités et immobilisez deux secondes.",
      notice: "Le clip du développé militaire debout est réutilisé : il ne montre jamais la barre posée sur les sécurités, ni le contact, ni la pause de deux secondes en bas, ni le tempo 3210. Réglez votre rack à hauteur du front et faites-vous assister pour la première série.",
      spoken: "Poussez vers le haut sans élan, puis descendez en trois secondes jusqu'au contact contrôlé sur les deux sécurités et immobilisez deux secondes.",
    },
  },
  // Fiche « Élévations latérales » du programme elite.
  // Le clip joint ne montre PAS des élévations latérales : il montre un tirage
  // à la poulie haute, les deux mains à la taille. Signalé par Yanis le 03/12.
  // La consigne décrit donc le vrai exercice, et la réserve dit ce que montre
  // l'image pour qu'elle ne soit pas copiée. avoidSilentPreview impose la
  // réserve visible sur la carte.
  "elevations-laterales": {
    // Le clip réellement présent dans l'app. Le nom du fichier parle d'haltères,
    // mais l'image montre une machine à poulie : la consigne le dit franchement.
    src: "/videos/elevations-laterales-halteres.mp4",
    poster: "/videos/posters/elevations-laterales-halteres.jpg",
    label: "Vidéo IA · Élévations latérales, machine à poulie",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "La vidéo ne montre ni le bon matériel ni le bon geste : ne la copiez pas.",
      handCue:
        "Poulie réglée au plus bas, poignée simple dans la main la plus éloignée de la machine. L'autre main tient le montant.",
      movementCue:
        "Le coude monte sur le côté en une seconde jusqu'à hauteur d'épaule, une seconde d'arrêt, puis redescend en trois secondes. Un bras à la fois.",
      notice:
        "Le clip ne montre pas une élévation latérale : la machine, la position et le geste ne correspondent pas à cette fiche. Ne reproduisez ni la position ni le geste. Faites l'exercice à la poulie basse, un bras à la fois, et arrêtez le coude à hauteur d'épaule. Un clip conforme reste à produire.",
      spoken: "Le coude monte sur le côté en une seconde jusqu'à hauteur d'épaule, une seconde d'arrêt, puis redescend en trois secondes. Un bras à la fois.",
    },
  },
  // Épaules #10, #13 et #14 : MP4 déposés par Yanis, conservés en l'état.
  "developpe-militaire-debout": {
    src: "/videos/developpe-militaire-debout.mp4",
    poster: "/videos/posters/developpe-militaire-debout.jpg",
    label: "Vidéo IA · Développé militaire debout",
    status: "coached",
    coaching: {
      title: "Gainez le buste et marquez deux secondes au menton.",
      handCue: "Tenez la barre en pronation, légèrement plus large que les épaules, poignets alignés.",
      movementCue: "Depuis le haut, descendez devant le visage en quatre secondes, marquez deux secondes au menton puis poussez en une seconde.",
      notice: "La prise et la trajectoire de la barre sont petites à l'écran ; le rythme et la pause en bas ne montrent pas clairement le tempo 4210. Suivez la fiche et ne forcez pas l'amplitude.",
      spoken: "Depuis le haut, descendez devant le visage en quatre secondes, marquez deux secondes au menton puis poussez en une seconde.",
    },
  },
  "developpe-halteres-assis": {
    src: "/videos/developpe-halteres-assis.mp4",
    poster: "/videos/posters/developpe-halteres-assis.jpg",
    label: "Vidéo IA · Développé haltères assis",
    status: "coached",
    coaching: {
      title: "Dos soutenu, poussez sans cambrer puis contrôlez la descente.",
      handCue: "Tenez un haltère dans chaque main, paumes vers l'avant, poignets alignés.",
      movementCue: "Poussez en une seconde, puis redescendez en quatre secondes sans pause volontaire.",
      notice: "Les haltères restent dans le cadre, mais la prise est peu lisible à cette distance ; la vidéo marque une pause en haut et descend plus vite que le tempo 4010. Suivez la consigne plutôt que son rythme.",
      spoken: "Poussez en une seconde, puis redescendez en quatre secondes sans pause volontaire.",
    },
  },
  "elevations-laterales-incline-30": {
    src: "/videos/elevations-laterales-incline-30.mp4",
    poster: "/videos/posters/elevations-laterales-incline-30.jpg",
    label: "Vidéo IA · Élévations latérales incliné 30°",
    status: "coached",
    coaching: {
      title: "Gardez le torse soutenu sur le banc à environ 30°.",
      handCue: "Tenez un haltère léger dans chaque main avec une prise sûre, sans contact avec le banc.",
      movementCue: "Écartez les bras en une seconde dans une amplitude confortable puis redescendez en trois secondes, sans lever le buste.",
      notice: "La vidéo déposée est identique à celle de l'épaule 12. L'angle exact du banc et la prise sont peu lisibles ; une main est masquée et une pause apparaît en haut. Suivez le réglage à 30° et le tempo 3010 de cette fiche.",
      spoken: "Écartez les bras en une seconde dans une amplitude confortable puis redescendez en trois secondes, sans lever le buste.",
    },
  },
};

const VIDEO_EXT = /\.(mp4|webm)(\?|#|$)/i;

/** Retourne la vidéo validée ou accompagnée d'une consigne corrective. */
export function videoFor(exercise) {
  const id = typeof exercise === "string" ? exercise : exercise?.id;
  if (!id) return null;
  const v = EXERCISE_VIDEOS[id];
  if (!v || !["validated", "coached"].includes(v.status) || !v.src) return null;
  // Une vidéo IA imparfaite sans consigne ne doit jamais devenir jouable.
  if (v.status === "coached" && !v.coaching?.spoken) return null;
  return v;
}

/** Descriptif texte/audio prioritaire associé à un exercice, s'il existe. */
export function coachingFor(exercise) {
  const id = typeof exercise === "string" ? exercise : exercise?.id;
  return id ? EXERCISE_VIDEOS[id]?.coaching || null : null;
}

/** Vrai si `src` est une ressource vidéo (pour la visionneuse). */
export function isVideoSrc(src) {
  return typeof src === "string" && VIDEO_EXT.test(src);
}

export const VIDEO_LABEL = "Vidéo anatomique 3D";
