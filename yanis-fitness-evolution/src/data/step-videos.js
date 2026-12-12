// Correspondance « étape de protocole → vidéo 3D validée ».
// ---------------------------------------------------------------------------
// Les étapes d'échauffement, cardio, piscine et étirements ne sont pas des
// exercices du catalogue : elles sont identifiées par leur NOM (normalisé).
// Clé = norm(nom exact de l'étape) — voir warmup() dans fitness.js,
// CARDIO_STEPS / POOL_GUIDES dans les données.
//
// RÈGLES (idem exercise-videos.js) :
// - Les vidéos validées ou reçues avec réserves explicites sont indiquées ici.
// - Sans entrée, l'affichage actuel (image / guide / respiration) s'applique.
// - Formats : /videos/<fichier>.mp4 + poster /videos/posters/<fichier>.jpg.
import { norm } from "../engine/utils.js";

// Clips reçus, avec réserves et consignes visibles dans le guide et le chrono.
const STRETCH_COBRA = {
  src: "/videos/stretch-cobra.mp4",
  poster: "/videos/posters/stretch-cobra.jpg",
  label: "Vidéo IA · Cobra",
  status: "coached",
  coaching: {
    title: "Un cobra doux, sans forcer les lombaires.",
    notice: "La vidéo monte haut avec les bras presque tendus et le bassin paraît décoller. Ne reproduisez pas cette hauteur : gardez le bassin au tapis, les coudes souples et ne soulevez la poitrine que confortablement.",
    spoken: "Sur le ventre, gardez le bassin au tapis et les mains près des épaules. Soulevez légèrement la poitrine, coudes souples, sans forcer les lombaires.",
  },
};
const STRETCH_ENFANT = {
  src: "/videos/stretch-enfant.mp4",
  poster: "/videos/posters/stretch-enfant.jpg",
  label: "Vidéo IA · Position de l'enfant",
  status: "coached",
  coaching: {
    title: "Ramenez les hanches vers les talons sans forcer.",
    notice: "Les pieds et les mains se superposent et se déforment légèrement dans la vidéo. Gardez une position confortable, sans forcer la tête ou les hanches vers le sol.",
    spoken: "À genoux, amenez doucement les hanches vers les talons et allongez les bras. Relâchez la tête, sans forcer le contact avec le sol.",
  },
};
const STRETCH_QUAD = {
  src: "/videos/stretch-quadriceps-debout.mp4",
  poster: "/videos/posters/stretch-quadriceps-debout.jpg",
  label: "Vidéo IA · Étirement quadriceps debout",
  status: "coached",
  coaching: {
    title: "Avec appui, étirez les deux côtés.",
    notice: "La vidéo montre un seul côté et certains appuis se superposent. Tenez un support stable, rapprochez doucement le talon et faites les deux côtés sans forcer.",
    spoken: "Tenez un support stable, attrapez doucement votre cheville et rapprochez le talon de la fesse, genoux proches, buste droit.",
  },
};

// Familles de secours : un nom d'étape n'est pas toujours écrit « marche
// aquatique ». « Récup — marche aquatique » ou « Marche aquatique — récupération
// active » désignent le même geste. Ces règles évitent de dupliquer une entrée
// pour chaque formulation du programme.
const STEP_FAMILIES = [

  // Aqua-jogging et course sur place : « Aqua-jogging — EFFORT », « Aqua-jogging
  // sur place ».
  [/aqua-?jogging/i, "aqua-jogging"],
  // Montées de genoux et ses variantes d'effort variable.
  [/mont[eé]es de genoux/i, "montees de genoux"],
  // Talons-fesses et ses variantes.
  [/talons[- ]fesses/i, "talons-fesses"],
  // Gainage vertical au bord et ses variantes.
  [/gainage vertical/i, "gainage vertical"],
  // Ciseaux au bord et ses variantes d'effort (« Ciseaux au bord effort »,
  // « Ciseaux mains au bord »). Accolé « aubord » pour les variantes mal
  // orthographiées du programme.
  [/ciseaux.*bord/i, "ciseaux au bord"],
  // Battements de jambes au bord et ses variantes (« Battements jambes bord »),
  // y compris les étapes d'échauffement piscine « Échauffement — battements au
  // bord » et « Échauffement — battements + mobilité », qui n'avaient aucun
  // clip et retombaient sur l'ancien GIF d'illustration.
  [/battements/i, "battements de jambes"],
  // Mobilités piscine, étirement au bord et retour au calme en brasse.
  // Placées avant les familles « nage » et « marche » pour ne pas partir sur
  // un clip de crawl.
  [/mobilit[eé].{0,25}[eé]paules.*(aquatique|eau)|mobilit[eé] [eé]paules aquatique/i, "pool mobilite epaules"],
  [/[eé]tirement.*bord|etirement.*mollet|mollet.*bord/i, "pool etirements au bord"],
  [/retour au calme/i, "pool retour au calme"],
  // Nage statique : « Nage statique douce », « Nage statique Z2 »,
  // « Nage statique Z2/Z3 », « Nage statique (à l'élastique) ». Toutes ces
  // étapes se font sur place, retenues par l'élastique : elles ne doivent pas
  // partir sur le clip du crawl qui traverse le bassin. La règle « nage » plus
  // bas excluait déjà ces noms, elles n'avaient donc aucun clip.
  [/nage statique/i, "nage statique a l elastique"],
  // Nage en continu : crawl, nage libre, longueurs, fractionné, sprints,
  // pyramides. Tout ce qui nage d'un bord à l'autre et non sur place.
  // Nage d'effort : « Nager — fractionné 3/8 », « Nage en pyramide 2/5 — palier
  // 4/7 », « Nager sprint 5/12 », nage libre, crawl, longueurs, nage continue.
  // Exclu volontairement : nage douce, nage statique, retour au calme et
  // échauffement, qui ne se nagent pas à l'allure soutenue du clip. Le \b évite
  // de capturer « gainage ».
  [
    /\b(?:nager|nage|nage libre|crawl|longueurs?)\b(?![^]*\b(?:douce|calme|echauffement|échauffement|statique|respiration)\b)/i,
    "nager en continu",
  ],
  // Déplacements latéraux : pas chassés d'un bord à l'autre, déplacements sur
  // le côté, marche latérale. Placé avant la famille « marche » pour que
  // « marche latérale » ne parte pas sur le clip de marche aquatique avant.
  [/d[eé]placements? lat[eé]ra|pas chass[eé]|marche lat[eé]rale|d[eé]placement.*c[oô]t[eé]/i, "deplacements lateraux"],
  // Pompes au bord du bassin et ses variantes d'effort.
  [/pompes?.{0,12}bord/i, "pompes au bord"],
  // Marche AU SOL (échauffement cardio, HIIT sans eau, marche sur tapis). Sans
  // cette règle, « Marche sur place » et « Marche rapide » tombaient dans la
  // famille « marche » et affichaient le clip de marche DANS L'EAU : un bassin
  // pour un échauffement de salle.
  [/marche (?:sur place|rapide|sur tapis|ext[eé]rieure)|marche sur place/i, "marche au sol"],
  // Étapes d'échauffement muscu écrites autrement : le nom exact de la table
  // (« Mobilité hanches & chevilles ») ne couvre ni « et chevilles », ni
  // « mobilité épaules » sans article, ni les noms suivis d'une précision entre
  // parenthèses. Ces variantes retombaient sur l'ancien GIF d'illustration.
  // Placées AVANT la famille « marche » pour ne jamais finir sur un clip d'eau.
  // (Les variantes de mobilité sont traitées par clé exacte plus bas : une
  // famille sur « mobilité … hanches … chevilles » attraperait aussi l'étape
  // piscine « Mobilité hanches / chevilles » et lui donnerait un clip de salle.)
  [/^activation fessiers?\b/i, "activation fessiers"],
  [/^activation scapulaire\b/i, "activation scapulaire"],
  [/^mise en route\b/i, "mise en route"],
  // Tout ce qui marche dans l'eau : marche, récupération en marchant. Déclaré
  // après les familles plus spécifiques (« marche latérale », « marche
  // aquatique »), sinon elles sont capturées par le motif générique.
  [/mobilit[eé] hanches \/ chevilles/i, "pool mobilite hanches"],
  [/marche aquatique/i, "marche aquatique"],
  [/\bmarche\b/i, "marche aquatique"],
];

// Clip de marche au sol, partagé par « Mise en route », « Échauffement
// progressif » et « Marche au sol » : un seul fichier, plusieurs noms d'étape.
const WARMUP_WALK = {
  src: "/videos/warmup-mise-en-route.mp4",
  poster: "/videos/posters/warmup-mise-en-route.jpg",
  label: "Vidéo 3D · Marche d'échauffement",
  status: "coached",
  coaching: {
    title: "Allure facile, vous devez pouvoir parler.",
    notice:
      "La vidéo montre une marche sur tapis en salle. En extérieur ou en marche sur place, le geste est le même : pas réguliers, buste droit, épaules basses. Restez à une allure où vous pouvez parler sans être essoufflé.",
    spoken: "Marchez à allure facile, buste droit, épaules basses, regard devant, pas réguliers. Arrêtez si ça fait mal.",
  },
};

export const STEP_VIDEOS = {
  "bras tendu contre la poitrine": {
    src: "/videos/stretch-epaule-bras-croise.mp4",
    poster: "/videos/posters/stretch-epaule-bras-croise.jpg",
    label: "Vidéo IA · Étirement de l’épaule",
    status: "coached",
    coaching: {
      title: "Épaule basse, sans tirer fort.",
      notice: "La vidéo maintient la position d’un seul côté ; les mains sont petites à l’écran. Soutenez doucement le bras près du coude et faites les deux côtés.",
      spoken: "Étirement de l’épaule. Tendez un bras devant la poitrine et rapprochez-le doucement avec l’autre main, sans tirer fort, épaule basse, puis faites les deux côtés. Arrêtez si ça fait mal.",
    },
  },
  "coude au dessus de la tete": {
    src: "/videos/stretch-triceps-coude.mp4",
    poster: "/videos/posters/stretch-triceps-coude.jpg",
    label: "Vidéo IA · Étirement du triceps",
    status: "coached",
    coaching: {
      title: "Guidez le coude doucement, sans forcer.",
      notice: "La vidéo montre un seul côté ; la main derrière la tête est masquée et la prise sur le coude est peu lisible. Soutenez doucement le coude et faites les deux côtés.",
      spoken: "Étirement du triceps. Pliez un bras derrière la tête et posez l’autre main sur le coude pour le guider doucement, sans forcer.",
    },
  },
  "cobra doux": STRETCH_COBRA,
  "etirement du cobra": STRETCH_COBRA,
  "position de l enfant": STRETCH_ENFANT,
  "position de l enfant (balasana)": STRETCH_ENFANT,
  "talon vers la fesse (debout)": STRETCH_QUAD,
  // Piscine — montées de genoux (clip du 03/12, 1796326729777).
  "montees de genoux": {
    src: "/videos/montees-de-genoux.mp4",
    poster: "/videos/posters/montees-de-genoux.jpg",
    label: "Vidéo IA · Montées de genoux",
    status: "coached",
    coaching: {
      title: "Le genou monte devant, jamais sur le côté.",
      notice:
        "La vidéo est de profil et l'eau arrive à la taille : la résistance est plus faible qu'à la poitrine. La teinte rouge reste sur le côté de la hanche et mord un peu sur la ceinture du short. Le buste ne se penche pas et le genou ne part pas sur le côté.",
      spoken: "Montées de genoux. Buste droit, épaules basses. Le genou droit monte devant jusqu'à hauteur de hanche, la cuisse à l'horizontale. Arrêtez si ça fait mal.",
    },
  },
  // Piscine — talons-fesses (clip du 03/12, 1796327034690).
  "talons-fesses": {
    src: "/videos/talons-fesses.mp4",
    poster: "/videos/posters/talons-fesses.jpg",
    label: "Vidéo IA · Talons-fesses",
    status: "coached",
    coaching: {
      title: "Le talon monte vers la fesse, le genou ne part pas devant.",
      notice:
        "Sur la vidéo, la teinte déborde des ischio-jambiers vers le haut des fesses. Le genou droit pointe bien vers le sol. L'eau arrive à la taille, la résistance est plus faible qu'à la poitrine.",
      spoken: "Talons-fesses. Buste droit, très légèrement penché en avant. Le talon droit remonte contre la fesse droite. Arrêtez si ça fait mal.",
    },
  },
  // Piscine — pompes au bord (clip du 05/12, 1796460026734). Yanis prévient
  // qu'il ne peut pas faire mieux : les jambes plient un peu en fin de clip,
  // la consigne nomme donc l'erreur au lieu de la taire.
  "pompes au bord": {
    src: "/videos/pompes-au-bord.mp4",
    poster: "/videos/posters/pompes-au-bord.jpg",
    label: "Vidéo IA · Pompes au bord",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Seuls les coudes plient : les genoux restent tendus.",
      notice:
        "Dans la vidéo, les genoux se plient par moments et le corps s'aide des jambes. Ne reproduisez pas ce point : gardez les jambes tendues et immobiles, dans le prolongement du corps. Seuls les coudes plient et se tendent.",
      spoken: "Pompes au bord du bassin. Deux mains à plat sur la margelle, écartées d'une largeur d'épaules, doigts vers l'avant. Le corps est en appui.",
    },
  },
  // Piscine — déplacements latéraux (clip du 05/12, 1796454503900).
  "deplacements lateraux": {
    src: "/videos/deplacements-lateraux.mp4",
    poster: "/videos/posters/deplacements-lateraux.jpg",
    label: "Vidéo IA · Déplacements latéraux",
    status: "coached",
    coaching: {
      title: "Pas chassés : les pieds ne se croisent jamais.",
      notice:
        "Le clip montre le déplacement de côté avec les mains en garde, mais l'amplitude filmée est courte et le retour ne fait pas quatre pas complets. Faites de vrais pas chassés d'environ soixante centimètres, sans croiser les pieds, et gardez la même hauteur de bassin.",
      spoken: "Déplacements latéraux. En demi-squat, genoux fléchis à trente degrés, pieds écartés d'une largeur de bassin, buste droit et face devant. Les bras restent en garde.",
    },
  },
  // Piscine — mobilités, étirement et retour au calme (clips du 12/12 :
  // 1797058992621, 1797059621745, 1797059793453, 1797060101079).
  "pool mobilite epaules": {
    src: "/videos/pool-mobilite-epaules.mp4",
    poster: "/videos/posters/pool-mobilite-epaules.jpg",
    label: "Vidéo IA · Mobilité des épaules dans l'eau",
    status: "coached",
    coaching: {
      title: "Des petits cercles de bras, sans jamais lever les épaules.",
      notice:
        "Le clip montre des cercles courts et rapides, plus petits que les trente centimètres demandés, et l'eau masque les avant-bras. Faites des cercles plus amples, lents, en gardant les épaules basses et les coudes tendus du début à la fin.",
      spoken: "Mobilité des épaules dans l'eau. Debout, buste droit, épaules basses. Les deux bras tendus sur les côtés à hauteur d'épaule, paumes vers le bas.",
    },
  },
  "pool mobilite hanches": {
    src: "/videos/pool-mobilite-hanches.mp4",
    poster: "/videos/posters/pool-mobilite-hanches.jpg",
    label: "Vidéo IA · Mobilité des hanches et des chevilles",
    status: "coached",
    coaching: {
      title: "Le genou décrit un cercle, puis la cheville tourne.",
      notice:
        "Le clip enchaîne les deux temps du mouvement mais reste sur la même jambe et ne montre pas les cercles de cheville aussi nettement que les cercles de hanche. Faites les deux jambes, et tournez vraiment le pied dans les deux sens.",
      spoken: "Mobilité des hanches et des chevilles. Debout sur une jambe, l'autre genou levé à angle droit. Le genou décrit deux cercles lents vers l'extérieur.",
    },
  },
  "pool etirements au bord": {
    src: "/videos/pool-etirements-au-bord.mp4",
    poster: "/videos/posters/pool-etirements-au-bord.jpg",
    label: "Vidéo IA · Étirement du mollet au bord",
    status: "coached",
    coaching: {
      title: "Talon contre la paroi, jambe tendue, on pousse doucement.",
      notice:
        "Le clip montre un appui d'une seule main sur la margelle et un mouvement de poussée court. Le talon pousse bien contre la paroi, mais l'amplitude filmée est faible : cherchez une vraie tension dans le mollet, sans jamais plier la jambe tendue.",
      spoken: "Étirement du mollet au bord. Debout dans l'eau, tourné vers la paroi. Le pied avant posé à plat contre le carrelage, talon contre la paroi, jambe tendue.",
    },
  },
  "pool retour au calme": {
    src: "/videos/pool-retour-au-calme.mp4",
    poster: "/videos/posters/pool-retour-au-calme.jpg",
    label: "Vidéo IA · Retour au calme en brasse",
    status: "coached",
    coaching: {
      title: "Une brasse lente, visage hors de l'eau, sans forcer.",
      notice:
        "Le clip montre un cycle de brasse complet mais les jambes se fléchissent beaucoup au milieu du cycle, presque jusqu'à la position accroupie. Gardez une brasse ample et allongée : les jambes ne remontent pas sous le bassin, elles s'ouvrent puis se referment.",
      spoken: "Retour au calme en brasse. Nagez la brasse très lentement, sans effort. Les bras s'ouvrent devant, les mains reviennent sous la poitrine, puis repartent devant.",
    },
  },
  // Piscine — nage statique à l'élastique (clip du 09/12, 1796789487176).
  // C'est la démonstration des étapes « Nage statique … » : le nageur reste
  // sur place, retenu par l'élastique, et bat des jambes en continu.
  "nage statique a l elastique": {
    src: "/videos/nage-elastique.mp4",
    poster: "/videos/posters/nage-elastique.jpg",
    label: "Vidéo IA · Nage statique à l'élastique",
    status: "coached",
    coaching: {
      title: "Le nageur ne bouge pas d'un centimètre : l'élastique le retient.",
      notice:
        "Le clip montre un côté du bassin et un seul bras à la fois : le retour de l'autre bras passe sous l'eau, on ne le voit pas remonter. Le battement de jambes est volontairement lent, environ une jambe qui monte pendant que l'autre descend sur trente centimètres. Restez à la même place, cuisses serrées, sans laisser les talons descendre vers le fond.",
      spoken: "Nage statique à l'élastique. L'élastique est accroché au bord et retenu à la taille : vous restez sur place, sans avancer.",
    },
  },
  // Piscine — nager en continu (clip du 05/12, 1796450775931).
  "nager en continu": {
    src: "/videos/nager-en-continu.mp4",
    poster: "/videos/posters/nager-en-continu.jpg",
    label: "Vidéo IA · Nager en continu",
    status: "coached",
    coaching: {
      title: "Allure constante : le rythme ne baisse pas du début à la fin.",
      notice:
        "Le clip montre un crawl propre et régulier, visage tourné pour respirer. Il ne montre pas la tête qui tourne tous les trois cycles, ni la fin de longueur à l'aller-retour. Gardez l'allure identique et ne relevez pas le menton pour respirer.",
      spoken: "Nager en continu. Corps allongé à l'horizontale juste sous la surface, tête dans l'axe, regard vers le fond. Un bras passe devant la tête.",
    },
  },
  // Piscine — battements de jambes au bord (clip du 04/12, 1796392775789).
  "battements de jambes": {
    src: "/videos/battements-de-jambes.mp4",
    poster: "/videos/posters/battements-de-jambes.jpg",
    label: "Vidéo IA · Battements de jambes au bord",
    status: "coached",
    coaching: {
      title: "Jambes tendues, elles battent sans jamais sortir de l'eau.",
      notice:
        "Le clip montre un battement lent et régulier : l'amplitude réelle est d'environ trente centimètres, une jambe monte pendant que l'autre descend. Les genoux restent tendus et le bassin affleure la surface. Si les pieds sortent de l'eau, réduisez l'amplitude.",
      spoken: "Battements de jambes au bord. Allongé sur le ventre le long de la paroi, les deux avant-bras à plat sur la margelle, doigts repliés par-dessus.",
    },
  },
  // Piscine — ciseaux au bord (clip du 04/12, 1796382532907).
  "ciseaux au bord": {
    src: "/videos/ciseaux-au-bord.mp4",
    poster: "/videos/posters/ciseaux-au-bord.jpg",
    label: "Vidéo IA · Ciseaux au bord",
    status: "coached",
    avoidSilentPreview: true,
    coaching: {
      title: "Jambes tendues devant, elles s'écartent puis se croisent.",
      notice:
        "Le clip ouvre et referme les jambes sans les croiser : il ne montre pas le ciseau. Les jambes doivent rester tendues devant, à l'horizontale sous la surface, et se croiser au centre en alternant la jambe qui passe devant. Le buste ne bouge pas et les coudes restent tendus.",
      spoken: "Ciseaux au bord. Le dos collé à la paroi, buste vertical, les deux mains agrippent la margelle de chaque côté, bras tendus et épaules basses.",
    },
  },
  // Piscine — gainage vertical au bord (clip du 03/12, 1796327154949).
  "gainage vertical": {
    src: "/videos/gainage-vertical.mp4",
    poster: "/videos/posters/gainage-vertical.jpg",
    label: "Vidéo IA · Gainage vertical au bord",
    status: "coached",
    coaching: {
      title: "Mains sur la margelle au-dessus de la tête, corps droit.",
      notice:
        "La vidéo est juste : les deux mains agrippent la margelle au-dessus de la tête, les bras portent le corps, les jambes pendent vers le fond. Le plan s'élargit en fin de clip et prend un peu de recul : gardez la même tenue. Le rappel qui compte : le corps reste droit, les hanches ne remontent pas, les coudes ne se plient pas.",
      spoken: "Gainage vertical. Les deux mains tiennent la margelle au-dessus de la tête, le corps reste droit, les hanches ne remontent pas. Arrêtez si ça fait mal.",
    },
  },
  // Piscine — aqua-jogging (clip du 03/12, 1796324050110).
  // Couvre aqua-jogging, aqua-jogging sur place et aqua-jogging EFFORT.
  "aqua-jogging": {
    src: "/videos/aqua-jogging.mp4",
    poster: "/videos/posters/aqua-jogging.jpg",
    label: "Vidéo IA · Aqua-jogging",
    status: "coached",
    coaching: {
      title: "Le genou monte devant, la jambe se déroule derrière.",
      notice:
        "La vidéo est de profil et l'eau arrive à la taille, pas à la poitrine : la résistance est plus faible que dans un grand bain. La coloration déborde un peu sous la fesse et sur l'intérieur du mollet. Le buste reste droit sur le clip, ne basculez pas en arrière et ne pédalez pas.",
      spoken: "Aqua-jogging. Buste droit, très légèrement penché en avant, regard à l'horizontale, épaules basses. Le genou monte devant jusqu'à hauteur de hanche. Arrêtez si ça fait mal.",
    },
  },
  // Piscine — marche aquatique (clip du 03/12, 1796314634441).
  // Couvre toutes les étapes de marche aquatique : échauffement, récupération
  // active, récupération entre les tours, récupération entre les pyramides.
  "marche aquatique": {
    src: "/videos/marche-aquatique.mp4",
    poster: "/videos/posters/marche-aquatique.jpg",
    label: "Vidéo IA · Marche aquatique",
    status: "coached",
    coaching: {
      title: "Le genou monte à hauteur de hanche, le pied se pose à plat.",
      notice:
        "La vidéo est filmée avec l'eau à la taille, pas à la poitrine : le travail des jambes est donc plus visible, mais la résistance de l'eau est plus faible que dans la consigne. Le bassin reste stable, les épaules ne remontent pas. La coloration déborde un peu sur le devant de la cuisse et l'intérieur du mollet.",
      spoken: "Marche aquatique. Buste droit, épaules basses, regard devant. À chaque pas, montez le genou jusqu'à hauteur de hanche, tendez la jambe devant. Arrêtez si ça fait mal.",
    },
  },
  // Échauffement « progressif » des générateurs cardio et HIIT sans eau.
  // Aucun clip n'était rattaché : l'écran affichait l'ancien GIF d'illustration
  // (un homme qui boit, GIF de transition) alors que le clip de marche existe.
  "echauffement progressif": WARMUP_WALK,
  "echauffement": WARMUP_WALK,
  // Marche au sol : même geste que la mise en route, jamais le bassin.
  "marche au sol": WARMUP_WALK,
  // Récupérations d'un échauffement sans eau : le GIF de transition (un homme
  // qui boit) servait aussi d'image d'étape. Le clip de marche facile dit mieux
  // quoi faire entre deux blocs. « Transition » reste volontairement sans clip :
  // cette étape demande de boire et de rejoindre le bassin, ce n'est pas un geste.
  "recuperation active": WARMUP_WALK,
  "recuperation": WARMUP_WALK,
  // Échauffement — E1 « Mise en route » (warmup() dans fitness.js).
  // Validée le 20/10/2026 : marche tapis, personnage + casquette conformes,
  // filigrane bref en début (PixVerse) — remplaçable sans toucher au code.
  "mise en route": {
    src: "/videos/warmup-mise-en-route.mp4",
    poster: "/videos/posters/warmup-mise-en-route.jpg",
    label: "Vidéo 3D · Mise en route",
  },
  // Échauffement — E2 « Mobilité des épaules » (séances haut du corps).
  // Validée le 20/10/2026 : cercles de bras, mouvement confirmé,
  // filigrane PixVerse — remplaçable sans toucher au code.
  "mobilite des epaules": {
    src: "/videos/warmup-mobilite-epaules.mp4",
    poster: "/videos/posters/warmup-mobilite-epaules.jpg",
    label: "Vidéo 3D · Mobilité des épaules",
  },
  // Variantes de nom de la mobilité, sans parenthèse ni esperluette : le
  // programme écrit parfois « Mobilité hanches et chevilles ». La forme piscine
  // « Mobilité hanches / chevilles » garde son guide de bassin.
  "mobilite hanches et chevilles": {
    src: "/videos/warmup-mobilite-hanches.mp4",
    poster: "/videos/posters/warmup-mobilite-hanches.jpg",
    label: "Vidéo 3D · Mobilité hanches & chevilles",
  },
  "mobilite epaules": {
    src: "/videos/warmup-mobilite-epaules.mp4",
    poster: "/videos/posters/warmup-mobilite-epaules.jpg",
    label: "Vidéo 3D · Mobilité des épaules",
  },
  // Échauffement — E3 « Mobilité hanches & chevilles » (séances jambes).
  // Validée le 20/10/2026 : squat profond tenu + remontée, mouvement confirmé,
  // filigrane PixVerse — remplaçable sans toucher au code.
  "mobilite hanches chevilles": {
    src: "/videos/warmup-mobilite-hanches.mp4",
    poster: "/videos/posters/warmup-mobilite-hanches.jpg",
    label: "Vidéo 3D · Mobilité hanches & chevilles",
  },
  // Échauffement — E4 « Activation fessiers » (pont fessier, séances jambes).
  // Validée le 20/10/2026 avec réserve : montée/descente du bassin correcte
  // mais style du personnage dérivant légèrement (chromé → réaliste) et glow
  // des fessiers perdu en cours de vidéo. Régénérable sans toucher au code.
  // Échauffement — E4 « Activation fessiers » (pont fessier, séances jambes).
  // Validée le 20/10/2026 avec réserve : montée/descente du bassin correcte
  // mais style du personnage dérivant légèrement (chromé → réaliste) et glow
  // des fessiers perdu en cours de vidéo. Régénérable sans toucher au code.
  "activation fessiers": {
    src: "/videos/warmup-pont-fessier.mp4",
    poster: "/videos/posters/warmup-pont-fessier.jpg",
    label: "Vidéo 3D · Activation fessiers",
  },
  // Échauffement — E5 « Activation scapulaire » (séances haut du corps).
  // Validée le 21/10/2026 : écarté avec élastique (pull-apart + retour),
  // 10 s, sans filigrane (MiniMax), haut du dos orange, anatomie OK.
  "activation scapulaire": {
    src: "/videos/warmup-activation-scapulaire.mp4",
    poster: "/videos/posters/warmup-activation-scapulaire.jpg",
    label: "Vidéo 3D · Activation scapulaire",
  },
};

// Aperçu complet de l'échauffement : montage des étapes validées + cartons
// (docs/videos-3d/montage-apercu.py — relancer le script quand E5 arrivera).
export const WARMUP_OVERVIEW = {
  src: "/videos/warmup-apercu-complet.mp4",
  poster: "/videos/posters/warmup-apercu-complet.jpg",
  label: "Vidéo 3D · Tout l'échauffement",
  duration: "30 s",
};

/** Vrai si une démonstration filmée couvre cette étape (aucune image de repli). */
export function hasStepVideo(stepName) {
  return stepVideoFor(stepName) != null;
}

/** Retourne la vidéo validée d'une étape nommée, ou null (→ affichage actuel). */
export function stepVideoFor(stepName) {
  // La normalisation 1.8.8 conserve « & » alors que la table test7 l'omet.
  // Canonicaliser ce séparateur évite de perdre la vidéo hanches/chevilles
  // lors de la réunification des deux versions.
  const key = norm(stepName || "")
    .replace(/&/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (STEP_VIDEOS[key]) return STEP_VIDEOS[key];
  // Correspondance par famille, sur le nom d'origine (accents compris).
  for (const [motif, cle] of STEP_FAMILIES) {
    if (motif.test(stepName || "") && STEP_VIDEOS[cle]) return STEP_VIDEOS[cle];
  }
  return null;
}
