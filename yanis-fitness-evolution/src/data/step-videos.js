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
import { EXERCISE_VIDEOS } from "./exercise-videos.js";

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
  // Repos complet au bord : aucun geste à filmer, la marche lente est
  // l'alternative et la consigne dit de souffler.
  [/souffler/i, "souffler au bord"],
  // Générateur « Nage en longueurs » : « Brasse · 25 m prévus · 1/10 ».
  [/^brasse\b/i, "nage brasse"],
  [/^(?:dos|papillon)\b/i, "nage autre style"],
  [/^libre\b/i, "nager en continu"],
  // Aqua-jogging et course sur place : « Aqua-jogging — EFFORT », « Aqua-jogging
  // sur place ».
  [/aqua-?jogging/i, "aqua-jogging"],
  // Montées de genoux et ses variantes d'effort variable.
  [/mont[eé]es de genoux/i, "montees de genoux"],
  // Talons-fesses et ses variantes.
  [/talons[- ]fesses/i, "talons-fesses"],
  // Gainage vertical au bord et ses variantes.
  [/gainage (?:vertical|au bord)/i, "gainage vertical"],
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
  // Nage douce : à l'élastique quand on nage sur place, brasse lente sinon.
  [/nage douce sur place/i, "nage douce sur place"],
  [/nage (?:tr[eè]s )?douce/i, "nage douce"],
  // « Marchez doucement dans l'eau » : c'est la consigne de cette récupération.
  [/r[eé]cup.*entre tabatas/i, "marche aquatique"],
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

// Même geste pour les épaules latérales et postérieures : un seul clip.
const STRETCH_EPAULE_CROISE = {
  src: "/videos/stretch-epaule-bras-croise.mp4",
  poster: "/videos/posters/stretch-epaule-bras-croise.jpg",
  label: "Vidéo IA · Étirement de l’épaule",
  status: "coached",
  coaching: {
    title: "Épaule basse, sans tirer fort.",
    notice: "La vidéo maintient la position d’un seul côté ; les mains sont petites à l’écran. Soutenez doucement le bras près du coude et faites les deux côtés.",
    spoken: "Étirement de l’épaule. Tendez un bras devant la poitrine et rapprochez-le doucement avec l’autre main, sans tirer fort, épaule basse, puis faites les deux côtés. Arrêtez si ça fait mal.",
  },
};

// Étirements reçus le 23/12/2026 (clips PixVerse validés par Yanis).
const stretchClip = (file, label, title, notice, spoken) => ({
  src: `/videos/${file}.mp4`,
  poster: `/videos/posters/${file}.jpg`,
  label: `Vidéo IA · ${label}`,
  status: "coached",
  coaching: { title, notice, spoken },
});
const STRETCH_PORTE = stretchClip(
  "stretch-pectoraux-porte",
  "Étirement des pectoraux",
  "Avant-bras contre le montant, épaule basse.",
  "La vidéo montre un seul côté. Avancez doucement la poitrine sans creuser le bas du dos, puis changez de côté.",
  "Posez l’avant-bras contre le montant, coude à hauteur d’épaule, et avancez doucement la poitrine. Changez de côté.",
);
const STRETCH_MUR = stretchClip(
  "stretch-pectoraux-mur",
  "Étirement des pectoraux au mur",
  "Le buste tourne, l’épaule reste basse.",
  "La vidéo montre un seul côté. Paume au mur, tournez lentement le buste à l’opposé, sans forcer sur l’épaule, puis changez de côté.",
  "Bras tendu, paume au mur, tournez doucement le buste à l’opposé. Changez de côté.",
);
const STRETCH_BARRE = stretchClip(
  "stretch-suspension-barre",
  "Suspension à la barre",
  "Laissez le poids du corps étirer le dos.",
  "Dans la vidéo, les coudes restent un peu pliés. Suspendez-vous bras tendus et relâchez le dos. Posez les pieds si l’épaule tire.",
  "Suspendez-vous à la barre, bras tendus, et laissez le poids du corps étirer le dos. Arrêtez si l’épaule tire.",
);
const STRETCH_TORSION = stretchClip(
  "stretch-torsion-allongee",
  "Torsion allongée",
  "Les épaules restent au sol.",
  "La vidéo montre un seul côté. Basculez les genoux doucement, regardez à l’opposé, puis changez de côté.",
  "Sur le dos, basculez doucement les genoux d’un côté et regardez de l’autre, épaules au sol. Changez de côté.",
);
const STRETCH_MAINS_DOS = stretchClip(
  "stretch-epaules-mains-dos",
  "Mains croisées derrière le dos",
  "Ouvrez la poitrine, sans vous pencher.",
  "Les mains sont petites à l’écran. Bras tendus dans le dos, montez-les seulement de quelques centimètres, sans hausser les épaules.",
  "Croisez les mains dans le dos, bras tendus, et montez-les doucement en ouvrant la poitrine.",
);
const STRETCH_BICEPS = stretchClip(
  "stretch-biceps-bras-derriere",
  "Étirement du biceps",
  "Bras tendu derrière, sans hausser l’épaule.",
  "La vidéo montre un seul côté. Tirez doucement la main avec l’autre, sans forcer sur l’épaule, puis changez de côté.",
  "Tendez un bras derrière vous et tirez doucement la main avec l’autre. Changez de côté.",
);
const STRETCH_TRICEPS_DOS = stretchClip(
  "stretch-triceps-main-dos",
  "Étirement du triceps",
  "La main descend entre les omoplates.",
  "La vidéo montre un seul côté, vu de dos. Guidez le coude sans appuyer sur la nuque, puis changez de côté.",
  "Glissez une main entre les omoplates et guidez doucement le coude avec l’autre main. Changez de côté.",
);
const STRETCH_FLECHISSEURS = stretchClip(
  "stretch-avant-bras-flechisseurs",
  "Étirement des fléchisseurs",
  "Coude tendu, tirez les doigts sans à-coup.",
  "Les mains sont petites à l’écran. Bras tendu, paume vers le haut, tirez les doigts vers le bas, puis changez de côté.",
  "Bras tendu, paume vers le haut, tirez doucement les doigts vers le bas. Changez de côté.",
);
const STRETCH_EXTENSEURS = stretchClip(
  "stretch-avant-bras-extenseurs",
  "Étirement des extenseurs",
  "Coude tendu, poignet plié vers vous.",
  "Les mains sont petites à l’écran. Bras tendu, paume vers le bas, ramenez doucement le dos de la main vers vous, puis changez de côté.",
  "Bras tendu, paume vers le bas, ramenez doucement le dos de la main vers vous. Changez de côté.",
);
const STRETCH_FESSIERS = stretchClip(
  "stretch-fessiers-assis",
  "Étirement des fessiers assis",
  "Dos droit, penchez-vous depuis les hanches.",
  "La vidéo montre un seul côté et le dos s’arrondit à la fin. Gardez le dos droit, puis changez de côté.",
  "Assis, posez une cheville sur l’autre genou et penchez-vous doucement vers l’avant, dos droit. Changez de côté.",
);
const STRETCH_HANCHE = stretchClip(
  "stretch-moyen-fessier-debout",
  "Étirement du côté de la hanche",
  "L’étirement se sent sur le côté de la hanche.",
  "La vidéo montre un seul côté et l’inclinaison est faible. Tenez un support si besoin, puis changez de côté.",
  "Debout, croisez une jambe derrière l’autre et penchez le buste du côté opposé à la hanche arrière. Changez de côté.",
);
const STRETCH_CHEVALIER = stretchClip(
  "stretch-flechisseur-hanche",
  "Étirement du fléchisseur de hanche",
  "Bassin rentré, puis hanches vers l’avant.",
  "La vidéo montre un seul côté. Rentrez le bassin avant d’avancer, sans creuser le bas du dos, puis changez de côté.",
  "Un genou au sol, rentrez le bassin et poussez doucement les hanches vers l’avant. Changez de côté.",
);
const STRETCH_QUAD_SOL = stretchClip(
  "stretch-quadriceps-allonge",
  "Étirement du quadriceps allongé",
  "Genoux proches, talon vers la fesse.",
  "Dans la vidéo, le genou s’écarte et le pied reste loin de la fesse. Gardez les genoux proches et rapprochez le talon, puis changez de côté.",
  "Allongé sur le côté, ramenez doucement le talon vers la fesse, genoux proches. Changez de côté.",
);
const STRETCH_FLEXION = stretchClip(
  "stretch-flexion-avant",
  "Flexion avant jambes tendues",
  "Dos long, on avance depuis les hanches.",
  "La vidéo descend loin avec le dos rond. Ne cherchez pas cette amplitude : gardez le dos long et arrêtez-vous dès que ça tire.",
  "Assis, jambes tendues, penchez-vous vers les pieds en gardant le dos long, sans forcer.",
);
const STRETCH_ISCHIO = stretchClip(
  "stretch-ischio-une-jambe",
  "Une jambe tendue, une pliée",
  "Penchez-vous vers le pied tendu, dos long.",
  "La vidéo montre un seul côté. Inutile d’attraper le pied : arrêtez-vous dès que ça tire, puis changez de côté.",
  "Assis, une jambe tendue, l’autre pliée, penchez-vous doucement vers le pied tendu. Changez de côté.",
);
const STRETCH_GRENOUILLE = stretchClip(
  "stretch-adducteurs-grenouille",
  "Grenouille, plantes jointes",
  "Les genoux descendent d’eux-mêmes.",
  "Le mouvement est très léger dans la vidéo. Gardez le dos droit et ne faites pas rebondir les genoux.",
  "Assis, plantes des pieds jointes, laissez doucement descendre les genoux, dos droit.",
);
const STRETCH_MOLLET_MUR = stretchClip(
  "stretch-mollet-mur",
  "Étirement du mollet au mur",
  "Talon arrière au sol, jambe tendue.",
  "La vidéo montre un seul côté. Le talon de la jambe arrière ne se décolle jamais. Changez de côté.",
  "Mains au mur, une jambe tendue derrière, poussez le talon au sol. Changez de côté.",
);
const STRETCH_MOLLET_MARCHE = stretchClip(
  "stretch-mollet-marche",
  "Mollet sur une marche",
  "Les talons descendent sous la marche.",
  "La vidéo montre les deux pieds ensemble. Gardez les mains en appui et laissez descendre le talon doucement, sans rebond.",
  "Avant du pied sur la marche, mains en appui, laissez descendre doucement le talon.",
);
const ELLIPTIQUE = stretchClip(
  "cardio-elliptique",
  "Elliptique",
  "Buste droit, pieds à plat sur les pédales.",
  "La foulée est courte dans la vidéo et les bras alternent peu. Faites une foulée ample, en poussant et tirant les poignées.",
  "Buste droit, regard devant, pieds à plat. Poussez et tirez les poignées, à allure régulière.",
);

// Machines cardio reçues le 24/12/2026 (clips PixVerse validés par Yanis).
// Clé = modalité choisie dans l'onglet Cardio : toute la séance, échauffement
// et retour au calme compris, montre la machine choisie.
const MACHINES = {
  elliptical: ELLIPTIQUE,
  running: stretchClip(
    "cardio-course",
    "Course",
    "Foulée souple, buste droit.",
    "La vidéo montre la course sur tapis. Dehors, le geste est le même. Pour l’échauffement et la récupération, trottinez ou marchez.",
    "Courez buste droit, épaules relâchées, pieds qui se posent sous le corps, à allure régulière.",
  ),
  bike: stretchClip(
    "cardio-velo",
    "Vélo",
    "Genoux dans l’axe, épaules basses.",
    "Réglez la selle pour garder le genou légèrement plié en bas du pédalage. Baissez la résistance à l’échauffement et en récupération.",
    "Pédalez rond, genoux dans l’axe des pieds, épaules basses, à cadence régulière.",
  ),
  rowing: stretchClip(
    "cardio-rameur",
    "Rameur",
    "Les jambes poussent, puis le dos, puis les bras.",
    "Au retour, faites l’inverse : bras, dos, puis genoux. Gardez le dos droit et tirez la poignée vers le bas des côtes.",
    "Poussez avec les jambes, penchez légèrement le buste en arrière, puis tirez la poignée vers les côtes. Revenez doucement.",
  ),
};

const NAGE_DOUCE = stretchClip(
  "pool-retour-au-calme",
  "Nage douce",
  "Des mouvements lents et amples, sans forcer.",
  "La vidéo montre une brasse lente. Vous pouvez choisir une autre nage : gardez une allure où vous pourriez parler et soufflez longuement.",
  "Nagez lentement, mouvements amples et relâchés, respiration calme.",
);
const NAGE_DOUCE_SUR_PLACE = stretchClip(
  "nage-elastique",
  "Nage douce sur place",
  "Nagez sur place, sans chercher la vitesse.",
  "La vidéo montre la nage avec un élastique, qui retient le corps sur place. Gardez des mouvements lents et relâchés.",
  "Nagez doucement sur place, mouvements amples, respiration calme.",
);

export const STEP_VIDEOS = {
  course: MACHINES.running,
  velo: MACHINES.bike,
  rameur: MACHINES.rowing,
  "nage douce": NAGE_DOUCE,
  "nage douce sur place": NAGE_DOUCE_SUR_PLACE,
  "etirement dans l encadrement de porte": STRETCH_PORTE,
  "bras tendu contre le mur": STRETCH_MUR,
  "suspension a la barre": STRETCH_BARRE,
  "torsion allongee": STRETCH_TORSION,
  "torsion allongee genoux": STRETCH_TORSION,
  "mains croisees derriere le dos": STRETCH_MAINS_DOS,
  "bras tendu derriere": STRETCH_BICEPS,
  "main dans le dos": STRETCH_TRICEPS_DOS,
  "etirement des flechisseurs": STRETCH_FLECHISSEURS,
  "etirement des extenseurs": STRETCH_EXTENSEURS,
  "pigeon assis": STRETCH_FESSIERS,
  "etirement du piriforme assis": STRETCH_FESSIERS,
  "adduction de la hanche debout": STRETCH_HANCHE,
  "etirement du flechisseur de hanche (chevalier)": STRETCH_CHEVALIER,
  "allonge sur le cote": STRETCH_QUAD_SOL,
  "flexion avant jambes tendues": STRETCH_FLEXION,
  "une jambe tendue, une pliee": STRETCH_ISCHIO,
  "grenouille (plantes jointes)": STRETCH_GRENOUILLE,
  "etirement contre le mur": STRETCH_MOLLET_MUR,
  "mollet en escalier": STRETCH_MOLLET_MARCHE,
  elliptique: ELLIPTIQUE,
  "bras tendu contre la poitrine": STRETCH_EPAULE_CROISE,
  "bras tendu devant, main tiree": STRETCH_EPAULE_CROISE,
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
        "La vidéo est juste : les deux mains agrippent la margelle au-dessus de la tête, les bras portent le corps, les jambes pendent vers le fond. Le rappel qui compte : le corps reste droit, les hanches ne remontent pas, les coudes ne se plient pas.",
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
  // Toutes les nages du générateur de longueurs.
  "nage brasse": {
    src: "/videos/pool-retour-au-calme.mp4",
    poster: "/videos/posters/pool-retour-au-calme.jpg",
    label: "Vidéo IA · Brasse",
    status: "coached",
    coaching: {
      title: "Brasse : bras, respiration, jambes, glisse.",
      notice: "La vidéo montre une brasse lente. Gardez ce geste et ajustez votre allure au temps cible.",
      spoken: "Brasse. Ouvrez les bras, respirez, ramenez les mains, poussez avec les jambes, puis glissez.",
    },
  },
  "nage autre style": {
    src: "/videos/nager-en-continu.mp4",
    poster: "/videos/posters/nager-en-continu.jpg",
    label: "Vidéo IA · Nage en longueurs",
    status: "coached",
    coaching: {
      title: "Gardez une allure régulière dans votre nage.",
      notice: "La vidéo montre le crawl. Nagez dans le style que vous avez choisi, à allure régulière.",
      spoken: "Nagez dans le style choisi, corps allongé, à allure régulière.",
    },
  },
  "souffler au bord": {
    src: "/videos/marche-aquatique.mp4",
    poster: "/videos/posters/marche-aquatique.jpg",
    label: "Vidéo IA · Récupération complète",
    status: "coached",
    coaching: {
      title: "Tenez le bord et soufflez longuement.",
      notice: "Récupérez complètement : restez au bord et soufflez, ou marchez très lentement dans l'eau comme sur la vidéo.",
      spoken: "Récupération complète. Tenez le bord, soufflez longuement, ou marchez très lentement dans l'eau.",
    },
  },
  // Échauffement « progressif » des générateurs cardio et HIIT sans eau.
  // Aucun clip n'était rattaché : l'écran affichait l'ancien GIF d'illustration
  // (un homme qui boit, GIF de transition) alors que le clip de marche existe.
  "echauffement progressif": WARMUP_WALK,
  marche: WARMUP_WALK,
  "echauffement": WARMUP_WALK,
  // Marche au sol : même geste que la mise en route, jamais le bassin.
  "marche au sol": WARMUP_WALK,
  // Récupérations d'un échauffement sans eau : le GIF de transition (un homme
  // qui boit) servait aussi d'image d'étape. Le clip de marche facile dit mieux
  // quoi faire entre deux blocs. « Transition » reste volontairement sans clip :
  // cette étape demande de boire et de rejoindre le bassin, ce n'est pas un geste.
  "recuperation active": WARMUP_WALK,
  "recuperation": WARMUP_WALK,
  "recuperation entre cycles": WARMUP_WALK,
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

// Gestes au sol reçus le 24/12/2026 (clips PixVerse validés par Yanis).
const SOL_GENOUX = stretchClip(
  "sol-montees-de-genoux",
  "Montées de genoux",
  "Genoux à hauteur de hanche, buste droit.",
  "Suivez votre propre rythme, sur l’avant des pieds. Pour réduire l’impact, marchez en montant les genoux.",
  "Montez les genoux à hauteur de hanche, buste droit, bras en mouvement. Atterrissez en douceur.",
);
const SOL_CHAISE = stretchClip(
  "sol-chaise-au-mur",
  "Chaise au mur",
  "Dos plaqué au mur, genoux au-dessus des chevilles.",
  "Tenez la position sans bloquer la respiration. Remontez un peu si les genoux tirent.",
  "Dos contre le mur, cuisses proches de l’horizontale, genoux au-dessus des chevilles. Tenez et respirez.",
);
const SOL_BURPEE = stretchClip(
  "sol-burpees",
  "Burpees",
  "Mains au sol, planche, puis saut.",
  "Gardez le dos plat en planche et atterrissez genoux souples. Ralentissez si la technique se dégrade.",
  "Posez les mains au sol, passez en planche, ramenez les pieds, puis sautez. Atterrissez genoux souples.",
);
const variant = (clip, title, text) => ({
  ...clip,
  coaching: { title, notice: text, spoken: text },
});
const SOL_CLIPS = {
  "jumping jacks": stretchClip(
    "sol-jumping-jacks",
    "Jumping jacks",
    "Bras et jambes s’ouvrent ensemble.",
    "Atterrissez en douceur, genoux souples. Sans saut possible, écartez une jambe après l’autre.",
    "Écartez les jambes en montant les bras, puis revenez. Atterrissez en douceur, genoux souples.",
  ),
  "montees de genoux": SOL_GENOUX,
  "high knees": SOL_GENOUX,
  "chaise au mur": SOL_CHAISE,
  "chaise douce": variant(
    SOL_CHAISE,
    "Chaise haute, sans forcer.",
    "La vidéo montre la chaise complète. Ici, restez plus haut : descendez peu, dos contre le mur, et respirez.",
  ),
  superman: stretchClip(
    "sol-superman",
    "Superman",
    "Montez peu, regard vers le sol.",
    "Bras et jambes décollent de quelques centimètres seulement. Ne cassez pas la nuque et n’allez pas chercher la hauteur.",
    "Sur le ventre, décollez doucement les bras et les jambes, regard vers le sol, puis reposez.",
  ),
  burpees: SOL_BURPEE,
  "burpees simplifies": variant(
    SOL_BURPEE,
    "Version simplifiée, sans saut.",
    "La vidéo montre le burpee complet. Ici, reculez un pied après l’autre jusqu’à la planche, revenez de la même façon et relevez-vous sans sauter.",
  ),
  "squats sautes": stretchClip(
    "sol-squats-sautes",
    "Squats sautés",
    "Atterrissez en douceur, genoux souples.",
    "Genoux dans l’axe des pieds à la réception. Remplacez par un squat simple si les genoux tirent.",
    "Descendez en squat, sautez, puis atterrissez en douceur, genoux dans l’axe des pieds.",
  ),
  "russian twist": stretchClip(
    "sol-russian-twist",
    "Russian twist",
    "Le buste tourne, pas seulement les bras.",
    "Dans la vidéo, les mains ne touchent pas tout à fait le sol : ce n’est pas nécessaire. Gardez le dos droit et les talons posés.",
    "Assis, buste légèrement en arrière, dos droit, tournez le buste d’un côté puis de l’autre.",
  ),
  "squats sumo": stretchClip(
    "sol-squat-sumo",
    "Squat sumo",
    "Pieds larges, genoux vers les pointes.",
    "Dans la vidéo, l’écart des pieds est un peu étroit : écartez davantage, pointes vers l’extérieur, buste droit.",
    "Pieds larges, pointes vers l’extérieur, descendez buste droit, genoux dans l’axe des pieds.",
  ),
  "dips au bord": stretchClip(
    "sol-dips-au-bord",
    "Dips au bord d’un banc",
    "Coudes vers l’arrière, bassin près du banc.",
    "La vidéo montre la version jambes tendues. Pliez les genoux pour l’alléger, et arrêtez avant que l’épaule tire.",
    "Mains au bord du banc, descendez en pliant les coudes vers l’arrière, puis poussez. Gardez le bassin près du banc.",
  ),
  "pompes au mur": stretchClip(
    "sol-pompes-au-mur",
    "Pompes au mur",
    "Corps droit de la tête aux talons.",
    "Reculez les pieds pour durcir, rapprochez-les pour alléger. Le bassin ne se plie pas.",
    "Mains au mur, corps droit, approchez la poitrine du mur, puis repoussez.",
  ),
  patineurs: stretchClip(
    "sol-patineurs",
    "Patineurs",
    "Réception souple sur une jambe.",
    "Commencez par de petits sauts. Genou fléchi dans l’axe du pied à chaque réception.",
    "Sautez d’un côté à l’autre, réception souple sur une jambe, l’autre passe derrière.",
  ),
  "corde invisible": stretchClip(
    "sol-corde-invisible",
    "Corde invisible",
    "Petits sauts, poignets qui tournent.",
    "Une fine corde apparaît par moments dans la vidéo : l’exercice se fait sans corde. Sautez bas, sur l’avant des pieds.",
    "Petits sauts pieds joints, sur l’avant des pieds, en faisant tourner les poignets, coudes près du corps.",
  ),
};

// Séances AU SOL (Tabata, HIIT, routines) : mêmes gestes que des fiches déjà
// filmées, sous un autre nom. Sans cette table, « Ponts fessiers » montrait une
// image alors que le clip du pont fessier existe.
const GROUND_EXERCISES = {
  "ponts fessiers": "pont-fessier-au-sol-activation",
  "pont fessier": "pont-fessier-au-sol-activation",
  squats: "squat-au-poids-du-corps",
  "squats doux": "squat-au-poids-du-corps",
  pompes: "pompes",
  "pompes inclinees": "pompes-inclinees-mains-surelevees",
  "mountain climbers": "mountain-climbers",
  "mountain climbers lents": "mountain-climbers",
  "fentes alternees": "fentes-avant-alternees",
  "fentes arriere": "fentes-arriere-au-poids-du-corps",
  "gainage planche": "gainage-planche",
  planche: "gainage-planche",
  "planche laterale g": "gainage-lateral",
  "planche laterale d": "gainage-lateral",
  "releves de jambes": "releves-de-jambes-allonge",
  "dead bug": "dead-bug",
  "oiseau chien": "bird-dog",
  "respiration profonde": "respiration-diaphragmatique",
  "respiration detendue": "respiration-diaphragmatique",
  "cercles d epaules lents": "mobilite-des-epaules",
};
const RESPIRATION = EXERCISE_VIDEOS["respiration-diaphragmatique"];
// Geste voisin déjà filmé : la consigne dit ce qui change au sol.
const nearby = (id, notice) => {
  const clip = EXERCISE_VIDEOS[id];
  return { ...clip, coaching: { ...clip.coaching, notice, spoken: notice } };
};
const GROUND_STEPS = {
  // Même respiration que la fiche, mais couché : la consigne le dit.
  "respiration diaphragmatique allongee": {
    ...RESPIRATION,
    coaching: {
      ...RESPIRATION.coaching,
      notice:
        "La vidéo montre l'exercice assis. Ici, allongez-vous sur le dos, genoux pliés, une main sur le ventre et l'autre sur la poitrine : la respiration est la même.",
    },
  },
  crunch: nearby(
    "crunch-sur-swiss-ball",
    "La vidéo montre le geste sur un ballon. Ici, dos au sol et pieds à plat : enroulez seulement le haut du dos, sans tirer sur la nuque.",
  ),
  "battements de jambes": nearby(
    "releves-de-jambes-allonge",
    "La vidéo montre les jambes ensemble. Ici, allongé sur le dos, faites de petits battements en alternant les jambes, le bas du dos collé au sol.",
  ),
  "montees sur mollets": nearby(
    "mollets-debout",
    "La vidéo montre la machine. Ici, sans charge : debout, montez sur la pointe des pieds, marquez une seconde en haut, puis redescendez lentement. Appuyez une main au mur si besoin.",
  ),
  mollets: nearby(
    "mollets-debout",
    "La vidéo montre la machine. Ici, sans charge : debout, montez sur la pointe des pieds, marquez une seconde en haut, puis redescendez lentement. Appuyez une main au mur si besoin.",
  ),
  ...SOL_CLIPS,
  // Routine « Mobilité du haut du corps » et respiration (page Récupération).
  "retraction scapulaire douce": variant(
    { src: "/videos/warmup-activation-scapulaire.mp4", poster: "/videos/posters/warmup-activation-scapulaire.jpg", label: "Vidéo 3D · Rétraction scapulaire", status: "coached" },
    "Serrez les omoplates, sans hausser les épaules.",
    "La vidéo utilise un élastique léger. Sans élastique, écartez les bras de la même façon et serrez doucement les omoplates.",
  ),
  "mobilite thoracique cote gauche": variant(
    STRETCH_TORSION,
    "Côté gauche, sans forcer.",
    "Sur le dos, genoux pliés, laissez doucement tomber les genoux vers la droite et ouvrez le bras gauche. Les épaules restent au sol.",
  ),
  "mobilite thoracique cote droit": variant(
    STRETCH_TORSION,
    "Côté droit, sans forcer.",
    "Sur le dos, genoux pliés, laissez doucement tomber les genoux vers la gauche et ouvrez le bras droit. Les épaules restent au sol.",
  ),
  "mobilite poignets et coudes": variant(
    STRETCH_FLECHISSEURS,
    "Poignet souple, coude tendu sans forcer.",
    "Tendez un bras devant vous, ramenez doucement les doigts vers vous, relâchez, puis changez de main. Ajoutez quelques cercles de poignets.",
  ),
  "inspirez doucement": RESPIRATION,
  "expirez et relachez": RESPIRATION,
  "cardio libre": variant(
    WARMUP_WALK,
    "L’activité de votre choix.",
    "La vidéo montre la marche. Faites l’activité que vous avez choisie, à l’allure indiquée.",
  ),
  "recuperation entre cycles": WARMUP_WALK,
  "repos actif": WARMUP_WALK,
  "retour au calme": WARMUP_WALK,
  "echauffement progressif": WARMUP_WALK,
  marche: WARMUP_WALK,
};

const canon = (name) =>
  norm(name || "")
    .replace(/&/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const POOL_KEYS = [
  "montees de genoux", "talons-fesses", "pompes au bord", "deplacements lateraux",
  "pool mobilite epaules", "pool mobilite hanches", "pool etirements au bord",
  "pool retour au calme", "nage statique a l elastique", "nager en continu",
  "battements de jambes", "ciseaux au bord", "gainage vertical", "aqua-jogging",
  "marche aquatique",
];
const POOL_CLIPS = new Set(POOL_KEYS.map((key) => STEP_VIDEOS[key]?.src));

function groundVideo(name) {
  // « Ponts fessiers · round 3/8 » → « ponts fessiers ».
  const key = canon(String(name).split(" · ")[0]);
  if (GROUND_STEPS[key]) return GROUND_STEPS[key];
  const id = GROUND_EXERCISES[key];
  return (id && EXERCISE_VIDEOS[id]) || null;
}

function namedVideo(stepName) {
  // La normalisation 1.8.8 conserve « & » alors que la table test7 l'omet.
  // Canonicaliser ce séparateur évite de perdre la vidéo hanches/chevilles
  // lors de la réunification des deux versions.
  const key = canon(stepName);
  if (STEP_VIDEOS[key]) return STEP_VIDEOS[key];
  // Correspondance par famille, sur le nom d'origine (accents compris).
  for (const [motif, cle] of STEP_FAMILIES) {
    if (motif.test(stepName || "") && STEP_VIDEOS[cle]) return STEP_VIDEOS[cle];
  }
  return null;
}

/** Vrai si une démonstration filmée couvre cette étape (aucune image de repli). */
export function hasStepVideo(stepName, domain) {
  return stepVideoFor(stepName, domain) != null;
}

/**
 * Domaine d'une étape de chrono : "pool" (bassin), "ground" ou une machine
 * ("elliptical", "running", "bike", "rowing").
 * Les mots d'une étape ne suffisent pas : « Retour au calme » existe dans les
 * trois, et chacun a sa propre démonstration.
 */
export function stepDomain(step, meta, isPool) {
  if (isPool) return "pool";
  if (MACHINES[meta?.modality]) return meta.modality;
  if (step?.segment === "cardio") return "elliptical";
  return "ground";
}

// Étapes sans geste propre dans l'eau : repos court, mise en place, départ.
const WAITING_STEP = /^(?:repos|r[eé]cup[eé]ration)$|en place$|d[eé]part$/i;

/**
 * Clip d'une étape de piscine. Un repos ou une mise en place n'a pas de geste à
 * montrer : on affiche le mouvement qui suit, annoncé « À suivre » (`upcoming`).
 */
export function poolStepClip(stepName, nextNames = []) {
  const isWaiting = (name) => WAITING_STEP.test(String(name).trim());
  const video = stepVideoFor(stepName, "pool");
  if (video) return { video, upcoming: null };
  // « Repos » puis « Tour 2/3 — en place » : on va jusqu'au vrai mouvement.
  const upcoming = isWaiting(stepName)
    ? nextNames.slice(0, 3).find((name) => !isWaiting(name))
    : null;
  const next = upcoming ? stepVideoFor(upcoming, "pool") : null;
  return { video: next, upcoming: next ? upcoming : null };
}

/** Retourne la vidéo validée d'une étape nommée, ou null (→ affichage actuel). */
export function stepVideoFor(stepName, domain) {
  // Machine choisie : son propre clip, jamais celui d'une autre machine.
  if (MACHINES[domain]) return MACHINES[domain];
  if (/elliptique/i.test(stepName || "")) return ELLIPTIQUE;
  if (domain === "ground") {
    const ground = groundVideo(stepName);
    if (ground) return ground;
    const video = namedVideo(stepName);
    return video && POOL_CLIPS.has(video.src) ? null : video;
  }
  const video = namedVideo(stepName);
  // Dans l'eau, une récupération se fait en marchant dans l'eau, pas sur un tapis.
  if (domain === "pool" && video?.src === WARMUP_WALK.src)
    return STEP_VIDEOS["marche aquatique"];
  return video || (domain ? null : groundVideo(stepName));
}
