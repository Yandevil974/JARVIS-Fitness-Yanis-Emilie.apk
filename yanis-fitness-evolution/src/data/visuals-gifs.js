// Visuels d'étapes en GIF humain (homme / femme), issus du corpus des 389
// visuels livrés et des retouches validées. Rien n'est un dessin : ce sont les
// mêmes GIF que les exercices, attribués aux étapes d'échauffement, de piscine,
// de cardio et d'étirements, pour que le chrono affiche toujours un humain animé.
// ECHAUFFEMENT (module 1, valide le 13/10) : variantes HOMME pointees sur les GIF valides
// de la chaine athlete/décor E1. Les variantes FEMME (Emilie) sont inchangees.
import { hasStepVideo } from "./step-videos.js";

export const GIF_STEPS = {
 "cardio-elliptique-fractionne": {
  "femme": "/media/17b2e2fcfe181f96.gif",
  "homme": "/media/d003581431ffef91.gif"
 },
 "cardio-elliptique-mise-en-route": {
  "femme": "/media/faf36719f9d19e75.gif",
  "homme": "/media/7acb83b71752c44c.gif"
 },
 "warmup-elliptique": {
  "femme": "/media/4f40d9e04f696aa5.gif",
  "homme": "/media/4f40d9e04f696aa5.gif"
 },
 "warmup-scapulaire": {
  "femme": "/media/599d7808b062f0a3.gif",
  "homme": "/media/599d7808b062f0a3.gif"
 },
 "cardio-elliptique-recup": {
  "femme": "/media/29b722fb3b737b89.gif",
  "homme": "/media/7d74994e8d8777be.gif"
 },
 "cardio-elliptique-retour": {
  "femme": "/media/4f2c80886ae7d326.gif",
  "homme": "/media/098935746d0a45c3.gif"
 },
 "cardio-transition": {
  "femme": "/media/524c459ec951747e.gif",
  "homme": "/media/bf54d3bdd17514e2.gif"
 },
 "guide-aqua-jogging": {
  "femme": "/media/34bb7bcf656e8877.gif",
  "homme": "/media/1df3b49ed74b1925.gif"
 },
 "guide-battements-au-bord": {
  "femme": "/media/412e719e885c20ed.gif",
  "homme": "/media/28c30533035866c3.gif"
 },
 "guide-ciseaux-au-bord": {
  "femme": "/media/f8fed44ca325852f.gif",
  "homme": "/media/9bb0c2ca85d475fe.gif"
 },
 "guide-gainage-vertical": {
  "femme": "/media/e4545f4946f3fc0a.gif",
  "homme": "/media/ea89dfb8521cdcc6.gif"
 },
 "guide-nage-douce-respiration": {
  "femme": "/media/a9b2430d317e3bba.gif",
  "homme": "/media/f5754e3553d3922c.gif"
 },
 "guide-talons-fesses": {
  "femme": "/media/4ffe4ebe811fc2a8.gif",
  "homme": "/media/5d72daefeab297b1.gif"
 },
 "pool-deplacements-lateraux": {
  "femme": "/media/0bddac76645e3de9.gif",
  "homme": "/media/1577377e6f4c748e.gif"
 },
 "pool-etirements-bord": {
  "femme": "/media/8f862f2ae511a13e.gif",
  "homme": "/media/b8ec7015069f653b.gif"
 },
 "pool-fractionne": {
  "femme": "/media/19750699871755e5.gif",
  "homme": "/media/0c5c94c45d4c9963.gif"
 },
 "pool-marche-aquatique": {
  "femme": "/media/60207d563d74fd85.gif",
  "homme": "/media/333e9e6ac33e22bb.gif"
 },
 "pool-nage-douce": {
  // 03/10/2026 : l'ancienne paire (3d44d275… / 3d2c2e5b…) alternait une image
  // horizontale et une image où la personne se redresse à la verticale — effet
  // « personne à l'envers » signalé par l'utilisateur sur le crawl. Remplacée
  // par la paire du corpus dont les deux images restent horizontales.
  "femme": "/media/a9b2430d317e3bba.gif",
  "homme": "/media/f5754e3553d3922c.gif"
 },
 "pool-nage-statique": {
  "femme": "/media/236c40fd157f0f41.gif",
  "homme": "/media/fcf1161f1d9a09d8.gif"
 },
 "pool-recup-complete": {
  "femme": "/media/d72ff5db739f1e85.gif",
  "homme": "/media/08daba09974f37b0.gif"
 },
 "pool-recup-tabata": {
  "femme": "/media/60207d563d74fd85.gif",
  "homme": "/media/333e9e6ac33e22bb.gif"
 },
 "pool-retour-calme": {
  "femme": "/media/7ff5fea738f927d8.gif",
  "homme": "/media/b114493c7ecf5b5a.gif"
 },
 "pool-sprint": {
  "femme": "/media/47746e12d90c5e2c.gif",
  "homme": "/media/1cecadb65e47315a.gif"
 },
 "stretch-adduction-debout": {
  "homme": "/media/6ec4644eeb54b838.gif"
 },
 "stretch-avb-extenseurs": {
  "homme": "/media/7904d339e462c693.gif"
 },
 "stretch-avb-flechisseurs": {
  "homme": "/media/b2b87c3a254bd7fd.gif"
 },
 "stretch-biceps": {
  "homme": "/media/bc05e6deaf1c4439.gif"
 },
 "stretch-cobra": {
  "homme": "/media/1651c3bb2dc4e3b0.gif"
 },
 "stretch-dos-enfant": {
  "homme": "/media/ca55d85fe63748ff.gif"
 },
 "stretch-dos-suspension": {
  "homme": "/media/58ad573d2614c6f0.gif"
 },
 "stretch-ep-arriere": {
  "homme": "/media/22867473af1fb961.gif"
 },
 "stretch-ep-lateral": {
  "homme": "/media/5b3aed6740b23734.gif"
 },
 "stretch-ep-posterieur": {
  "homme": "/media/b0929e5814095b39.gif"
 },
 "stretch-flechisseur-hanche": {
  "homme": "/media/079e5e801980964e.gif"
 },
 "stretch-grenouille": {
  "homme": "/media/3dde44e4595f3e5e.gif"
 },
 "stretch-isc-flexion": {
  "homme": "/media/9e70da90895119dd.gif"
 },
 "stretch-isc-une-jambe": {
  "homme": "/media/aa441b52ee032a19.gif"
 },
 "stretch-mollet-marche": {
  "homme": "/media/d22b43f8c3eb9f2b.gif"
 },
 "stretch-mollet-mur": {
  "homme": "/media/ab272031c33d4b40.gif"
 },
 "stretch-pec-mur": {
  "homme": "/media/31036c76962c0fd8.gif"
 },
 "stretch-pec-porte": {
  "homme": "/media/a78693d8a7586ec3.gif"
 },
 "stretch-pigeon": {
  "homme": "/media/2c028e4433214abd.gif"
 },
 "stretch-piriforme": {
  "homme": "/media/1e8d5bfcc0bc9ead.gif"
 },
 "stretch-quad-cote": {
  "homme": "/media/7adfeb9c4e73edec.gif"
 },
 "stretch-quad-debout": {
  "homme": "/media/56815335e3345463.gif"
 },
 "stretch-respiration": {
  "homme": "/media/54a3ca1547a3a613.gif"
 },
 "stretch-torsion-allongee": {
  "homme": "/media/e4c658cdff400dca.gif"
 },
 "stretch-triceps-coude": {
  "homme": "/media/10da6a636b6c241f.gif"
 },
 "stretch-triceps-dos": {
  "homme": "/media/a3e613455df400b6.gif"
 },
 "warmup-approche": {
  "homme": "/media/0c5a8fe6ba79eb47.gif"
 },
 "warmup-mobilite": {
  "homme": "/media/6d278876a579cbc8.gif"
 },
 "warmup-route": {
  "homme": "/media/4d6d57f97bdd691e.gif"
 }
};

// Visuel d'étape pour un profil donné ('elite' -> homme, 'emilie' -> femme),
// avec repli sur l'autre variante si elle n'existe pas.
export function stepGif(cle, profil) {
  const v = GIF_STEPS[cle];
  if (!v) return null;
  const veut = profil === 'emilie' ? 'femme' : 'homme';
  return v[veut] || v.homme || v.femme || null;
}

// Nom d'étirement (tel qu'affiché) -> clé de visuel humain.
export const STRETCH_KEY_BY_NAME = {
 "Adduction de la hanche debout": "stretch-adduction-debout",
 "Allongé sur le côté": "stretch-quad-cote",
 "Bras tendu contre la poitrine": "stretch-ep-lateral",
 "Bras tendu contre le mur": "stretch-pec-mur",
 "Bras tendu derrière": "stretch-biceps",
 "Bras tendu devant, main tirée": "stretch-ep-posterieur",
 "Cobra doux": "stretch-cobra",
 "Coude au-dessus de la tête": "stretch-triceps-coude",
 "Flexion avant jambes tendues": "stretch-isc-flexion",
 "Grenouille (plantes jointes)": "stretch-grenouille",
 "Main dans le dos": "stretch-triceps-dos",
 "Mains croisées derrière le dos": "stretch-ep-arriere",
 "Mollet en escalier": "stretch-mollet-marche",
 "Pigeon assis": "stretch-pigeon",
 "Position de l'enfant": "stretch-dos-enfant",
 "Position de l'enfant (Balasana)": "stretch-dos-enfant",
 "Respiration diaphragmatique allongée": "stretch-respiration",
 "Suspension à la barre": "stretch-dos-suspension",
 "Talon vers la fesse (debout)": "stretch-quad-debout",
 "Torsion allongée": "stretch-torsion-allongee",
 "Torsion allongée genoux": "stretch-torsion-allongee",
 "Une jambe tendue, une pliée": "stretch-isc-une-jambe",
 "Étirement contre le mur": "stretch-mollet-mur",
 "Étirement dans l'encadrement de porte": "stretch-pec-porte",
 "Étirement des extenseurs": "stretch-avb-extenseurs",
 "Étirement des fléchisseurs": "stretch-avb-flechisseurs",
 "Étirement du cobra": "stretch-cobra",
 "Étirement du fléchisseur de hanche (chevalier)": "stretch-flechisseur-hanche",
 "Étirement du piriforme assis": "stretch-piriforme"
};

// Résolveur « nom d'étape -> GIF humain » : garantit qu'un chrono affiche
// toujours un humain animé, même si l'étape n'embarque pas d'image.
const STEP_KEYWORDS = [
  [/r[ée]cup courte/i, "pool-recup-tabata"],
  [/nage statique/i, "pool-nage-statique"],
  [/nage douce|nage en longueurs|nage facile|nager doucement/i, "pool-nage-douce"],
  [/marche aquatique/i, "pool-marche-aquatique"],
  [/fractionn/i, "pool-fractionne"],
  [/sprint/i, "pool-sprint"],
  [/r[ée]cup compl[èe]te|souffler/i, "pool-recup-complete"],
  [/tabata/i, "pool-recup-tabata"],
  [/retour au calme/i, "pool-retour-calme"],
  [/d[ée]placements? lat[ée]raux?/i, "pool-deplacements-lateraux"],
  [/[ée]tirements? au bord/i, "pool-etirements-bord"],
  [/ciseaux/i, "guide-ciseaux-au-bord"],
  [/aqua[- ]?jogging/i, "guide-aqua-jogging"],
  [/battements?/i, "guide-battements-au-bord"],
  [/talons?[- ]fesses/i, "guide-talons-fesses"],
  [/gainage (au bord|vertical)/i, "guide-gainage-vertical"],
  [/elliptique.*r[ée]cup|r[ée]cup.*active/i, "cardio-elliptique-recup"],
  [/retour au calme elliptique/i, "cardio-elliptique-retour"],
  [/transition/i, "cardio-transition"],
  [/elliptique/i, "cardio-elliptique-mise-en-route"],
  [/mise en route|marche|r[ée]veil|cardio/i, "warmup-route"],
  [/mobilit[ée]|[ée]paules|scapulaire|thoracique|poignets?|coudes?/i, "warmup-mobilite"],
  [/activation|approche/i, "warmup-approche"],
  [/respir|inspir|expir|souffl|rel[aâ]ch/i, "stretch-respiration"],
];

export function stepGifFromName(nom, profil) {
  const n = String(nom || "");
  if (!n) return null;
  // Un étirement nommé exactement (table dédiée) passe en premier.
  const stretch = STRETCH_KEY_BY_NAME?.[n];
  if (stretch) {
    const g = stepGif(stretch, profil);
    if (g) return g;
  }
  // Un mouvement de cardio / HIIT / aqua tabata nommé exactement.
  const mouvement = movementGif(n, profil);
  if (mouvement) return mouvement;
  for (const [motif, cle] of STEP_KEYWORDS) {
    if (motif.test(n)) {
      const g = stepGif(cle, profil);
      if (g) return g;
    }
  }
  return null;
}

// Mouvements de cardio / HIIT / aqua tabata : GIF humains du corpus, intégrés
// pour que la liste ET le chrono montrent le mouvement exact (Burpees, Squats,
// Planche latérale, Montées de genoux, Pompes au mur, Russian twist…).
// Clé = nom normalisé (sans accents ni ponctuation).
export const MOVEMENT_GIF_BY_NAME = {
 "burpees": { "homme": "/media/83a58904a8967e9a.gif" },
 "burpees simplifies": { "homme": "/media/0bce9dc43c3b2517.gif" },
 "chaise au mur": { "homme": "/media/a292bf967a074d35.gif" },
 "chaise douce": { "homme": "/media/22de3f52c624be93.gif" },
 "corde invisible": { "homme": "/media/e5e523860faa9e70.gif" },
 "dips au bord": { "homme": "/media/212f5c752f93e8c1.gif" },
 "fentes alternees": { "homme": "/media/524e72fe748d5732.gif", "femme": "/media/5bc5625d9433ca6e.gif" },
 "high knees": { "homme": "/media/d167ad11643a47cf.gif" },
 "jumping jacks": { "homme": "/media/c4d38fa88ecbf537.gif" },
 "montees de genoux": { "homme": "/media/c44c661ce50cfb15.gif", "femme": "/media/07d64eaf46c2dc2f.gif" },
 "mollets": { "homme": "/media/2f18d124f8a83d4e.gif" },
 "montees sur mollets": { "homme": "/media/2f18d124f8a83d4e.gif" },
 "mountain climbers lents": { "homme": "/media/f45acf6d65339fce.gif" },
 "oiseau chien": { "homme": "/media/ff8da6669ded238d.gif" },
 "patineurs": { "homme": "/media/c937caee1e7ea8f7.gif" },
 "planche laterale g": { "homme": "/media/2baeb1b19fde1b86.gif" },
 "planche laterale d": { "homme": "/media/2baeb1b19fde1b86.gif" },
 "pompes au mur": { "homme": "/media/966aae5ddbd59234.gif" },
 "ponts fessiers": { "homme": "/media/ebde577e05a55bed.gif", "femme": "/media/666443484c7f0861.gif" },
 "repos actif": { "homme": "/media/6e77f29b4f7b4870.gif" },
 "russian twist": { "homme": "/media/2204cfebd9d348e8.gif" },
 "squats": { "homme": "/media/eb6b4ca3fa5a3f78.gif", "femme": "/media/04f326d81f8d5028.gif" },
 "squats doux": { "homme": "/media/90366242bb0e0b8b.gif" },
 "squats sautes": { "homme": "/media/e739223b003d3611.gif" },
 "squats sumo": { "homme": "/media/e6c19b6540cdcf30.gif" },
 "superman": { "homme": "/media/8047d3ad4dc93bc7.gif" },
};

const CLE = (v) =>
  String(v || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Visuel d'un mouvement nommé (le chrono ajoute « · round 3/8 » : on l'ignore).
export function movementGif(nom, profil) {
  const brut = String(nom || "");
  for (const essai of [brut, brut.split(" · ")[0], brut.split(" — ")[0]]) {
    const v = MOVEMENT_GIF_BY_NAME[CLE(essai)];
    if (v) {
      const g = profil === "emilie" ? v.femme || v.homme : v.homme || v.femme;
      if (g) return g;
    }
  }
  return null;
}

// Filet de sécurité : si ni l'étape, ni le guide, ni son nom ne donnent de
// visuel, on choisit un GIF humain d'après la nature de l'effort. Aucun chrono
// ne doit rester sans humain animé (défaut signalé le 02/10/2026).
const PATTERN_FALLBACK = {
  breathe: "stretch-respiration",
  stretch: "stretch-dos-enfant",
  swim: "pool-nage-douce",
  aqua: "pool-marche-aquatique",
  walk: "cardio-transition",
  run: "cardio-elliptique-mise-en-route",
  bike: "cardio-elliptique-mise-en-route",
  row: "warmup-mobilite",
  lat: "warmup-mobilite",
  curl: "warmup-mobilite",
};

// En contexte piscine / aqua (segment « pool » ou séance swim/aqua), le repli
// par motif reste dans le bassin : jamais un humain au sol de salle pendant
// une pause de natation (défaut utilisateur du 03/10/2026 : « Repos » affichait
// un homme aux abdominaux en salle au lieu de la piscine).
export function stepGifByPattern(pattern, profil, pool = false) {
  if (pool) {
    if (pattern === "breathe") return stepGif("pool-recup-tabata", profil);
    if (pattern === "stretch") return stepGif("pool-etirements-bord", profil);
    if (pattern === "walk") return stepGif("pool-marche-aquatique", profil);
    if (["run", "aqua"].includes(pattern))
      return stepGif("guide-aqua-jogging", profil);
    // Dans un chrono piscine, un motif inconnu ne doit jamais retomber sur
    // l'elliptique, la marche au sol ou la salle.
    return stepGif("pool-nage-douce", profil);
  }
  return stepGif(PATTERN_FALLBACK[pattern] || "warmup-mobilite", profil);
}

// Un bloc post-musculation peut conserver le segment « post » tout en étant
// une séance piscine. Le type et les composants du chrono rétablissent alors
// le bon domaine visuel sans toucher aux médias livrés.
export function isPoolTimerStep(step, meta) {
  if (
    step?.segment === "pool" ||
    ["swim", "aqua"].includes(step?.pattern) ||
    ["swim", "aqua"].includes(meta?.type)
  )
    return true;
  return (
    Array.isArray(meta?.components) &&
    meta.components.some(
      (component) =>
        component?.format === "pool" && component.key === step?.segment,
    )
  );
}

// Priorité au visuel du bon domaine avant les mots génériques du texte : une
// prescription de nage peut dire « récupération active », sans devenir un
// exercice elliptique. Les étapes hors bassin gardent leur résolution actuelle.
export function resolveTimerStepGif(
  step,
  profil,
  { pool = false, guideImg = null, exerciseGif = null, domain } = {},
) {
  // Une image de repli ne doit jamais passer devant la démonstration d'une
  // étape déjà filmée : c'est ce qui ressortait l'ancien GIF de l'échauffement
  // muscu alors que le clip existait. Si un clip couvre l'étape, l'image est
  // ignorée ; sinon elle garde sa priorité historique.
  // Étape filmée : l'image de l'étape est totalement ignorée (le clip, puis les
  // replis historiques, prennent la main). Étape non filmée : priorité
  // historique à son image.
  if (hasStepVideo(step.name, domain)) return _resoudreSansImage(step, profil, { pool, guideImg, exerciseGif });
  if (step.img) return step.img;
  // Séance elliptique : ses étapes génériques gardent l'image de la machine
  // (avant, « Retour au calme » sortait une femme dans la piscine).
  if (domain === "elliptical" && !pool && !guideImg) {
    const n = CLE(step.name);
    return stepGif(
      n.startsWith("retour au calme")
        ? "cardio-elliptique-retour"
        : n.startsWith("recuperation")
          ? "cardio-elliptique-recup"
          : /transition/.test(n)
            ? "cardio-transition"
            : "cardio-elliptique-mise-en-route",
      profil,
    );
  }
  return _resoudreSansImage(step, profil, { pool, guideImg, exerciseGif });
}

// Repli final : aucune image de l'étape n'entre ici (elle est traitée après).
function _resoudreSansImage(step, profil, { pool = false, guideImg = null, exerciseGif = null }) {
  return (
    guideImg ||
    (pool ? stepGifByPattern(step.pattern, profil, true) : null) ||
    stepGif(STRETCH_KEY_BY_NAME[step.name], profil) ||
    stepGifFromName(step.name, profil) ||
    exerciseGif ||
    stepGifByPattern(step.pattern, profil, pool)
  );
}
