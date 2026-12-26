import { FOODS_EXTRA } from "./foods-extra.js";
import legacy from "./legacy.json" with { type: "json" };
import { norm, slug, textOnly } from "../engine/utils.js";
import {
  STRETCH_IMAGES,
  POOL_STEP_IMAGES,
  CARDIO_STEPS,
} from "./visuals.js";
import { GIF_OVERRIDES, POOL_IMG_OVERRIDES } from "./gif-overrides.js";
import { stepGif, STRETCH_KEY_BY_NAME } from "./visuals-gifs.js";
import { METCON_PROTOCOLS } from "./metcon-emilie.js";
import { OPTIONAL_POOL_PROTOCOLS } from "./pool-diversity.js";
export { legacy };
export { STRETCH_IMAGES, POOL_STEP_IMAGES, CARDIO_STEPS };
export const MUSCLES = {
  pec: "Pectoraux",
  dos: "Dos",
  epA: "Épaules antérieures",
  epL: "Épaules latérales",
  epP: "Épaules postérieures",
  bic: "Biceps",
  tri: "Triceps",
  avb: "Avant-bras",
  abs: "Abdominaux",
  tra: "Gainage profond",
  lom: "Lombaires",
  fes: "Fessiers",
  moy: "Moyen fessier",
  qua: "Quadriceps",
  isc: "Ischio-jambiers",
  add: "Adducteurs",
  mol: "Mollets",
};
export const GROUPS = {
  all: "Tous les muscles",
  pec: "Pectoraux",
  dos: "Dos",
  shoulders: "Épaules",
  arms: "Bras",
  legs: "Jambes",
  glutes: "Fessiers",
  core: "Abdominaux",
};
export const GROUP_MEMBERS = {
  shoulders: ["epA", "epL", "epP"],
  arms: ["bic", "tri", "avb"],
  legs: ["qua", "isc", "add", "mol"],
  glutes: ["fes", "moy"],
  core: ["abs", "tra", "lom"],
};
export const EQUIPMENT = {
  barbell: "Barre",
  dumbbell: "Haltères",
  cable: "Poulie",
  machine: "Machines",
  band: "Élastique",
  bodyweight: "Poids du corps",
  bench: "Banc",
  pullup: "Barre de traction",
  pool: "Piscine",
  elliptical: "Elliptique",
  bike: "Vélo",
  rower: "Rameur",
};
export const SECONDARY = {
  pec: ["tri", "epA"],
  dos: ["bic", "epP"],
  epA: ["tri"],
  epL: ["epP"],
  epP: ["dos"],
  bic: ["avb"],
  tri: ["epA"],
  qua: ["fes", "add"],
  isc: ["fes", "lom"],
  fes: ["isc", "qua"],
  moy: ["fes"],
  abs: ["tra"],
  tra: ["abs"],
  lom: ["fes"],
  mol: [],
  avb: ["bic"],
  add: ["qua"],
};
function patternFor(name, m) {
  const n = norm(name);
  if (/hip thrust|glute bridge|pont fessier/.test(n)) return "bridge";
  if (/abduction|clamshell|fire hydrant/.test(n)) return "abduction";
  if (/leg curl/.test(n)) return "legcurl";
  if (/leg extension/.test(n)) return "legext";
  if (/gainage|planche|pallof|bird dog|dead bug/.test(n)) return "static";
  if (/fente|lunge|split squat|step up/.test(n)) return "lunge";
  if (/squat|leg press|presse a cuisses/.test(n)) return "squat";
  if (/souleve|roumain|good morning|back extension|glute ham/.test(n))
    return "hinge";
  if (/mollet/.test(n)) return "calf";
  if (/rowing|tirage horizontal|face pull/.test(n)) return "row";
  if (/traction|tirage vertical|pullover/.test(n)) return "pull";
  if (m === "bic") return "curl";
  if (m === "tri") return "triceps";
  if (/elevation|ecarte/.test(n)) return "lat";
  if (/militaire|nuque|halteres assis/.test(n)) return "raise";
  if (m === "pec") return "press";
  if (["abs", "tra"].includes(m)) return "crunch";
  return "static";
}
function equipmentFor(name) {
  const n = norm(name);
  if (/poulie|cable|pushdown|tirage|rowing assis/.test(n)) return ["cable"];
  if (/elastique/.test(n)) return ["band"];
  if (/machine|leg curl|leg extension|leg press|hack squat|presse a/.test(n))
    return ["machine"];
  if (/traction|pull up|chin up|suspendu/.test(n)) return ["pullup"];
  if (/haltere|goblet/.test(n))
    return /banc|incline|couche|assis/.test(n)
      ? ["dumbbell", "bench"]
      : ["dumbbell"];
  // « Développé couché … prise serrée » est un développé à la BARRE, mais le
  // mot « barre » n'apparaît pas dans le nom : la fiche héritait du poids du
  // corps, donc charge facultative, unité « kg ajouté » et zéro progression.
  // Même piège pour le test 1RM et le développé depuis les pins.
  if (/^developpe couche\b/.test(n) && !/haltere/.test(n))
    return /dips/.test(n) ? ["bodyweight"] : ["barbell", "bench"];
  if (
    /barre|barbell|back squat|front squat|souleve de terre$|militaire debout|good morning/.test(
      n,
    )
  )
    return /couche|incline/.test(n) ? ["barbell", "bench"] : ["barbell"];
  // Mollets : les vidéos validées montrent une machine guidée, un coussin de
  // machine assise et un haltère avec appui. Les fiches disaient « sans matériel ».
  // Le mollet assis se fait sur machine à coussin, ou assis sur un banc avec un
  // haltère sur les cuisses : le banc et l'haltère restent donc prescriptibles
  // pour les deux profils, alors que la machine guidée ne l'est que pour Yanis.
  if (/^mollets?\b/.test(n) && /presse/.test(n)) return ["dumbbell"];
  if (/^mollets?\b/.test(n) && /assis/.test(n)) return ["bench", "dumbbell"];
  if (/^mollets?\b/.test(n)) return /unilat/.test(n) ? ["dumbbell"] : ["machine"];
  // Abduction assise en 1,5 reps : la fiche héritait du poids du corps alors que
  // la vidéo et la consigne décrivent la machine ou l'élastique.
  if (/abduction assise/.test(n)) return /machine/.test(n) ? ["machine"] : ["band", "bench"];
  // Élévations latérales : la fiche « Élévations latérales » du programme elite
  // est décrite à la poulie basse (clip dédié), mais le nom ne contenait ni
  // « poulie » ni « haltère » : elle héritait de « Poids du corps » alors que la
  // démonstration montre une poulie. Corrigé le 03/12.
  if (/^elevations laterales/.test(n) && !/halteres|assises|coude|incline|buste/.test(n))
    return ["cable"];
  return ["bodyweight"];
}
// Corrections de fiches : le nom d'origine ne dit pas avec quoi l'exercice se
// fait, et la fiche héritait alors du « poids du corps ». Corrigé le 03/12.
const FICHE_CORRECTIONS = {
  // La démonstration montre une élévation latérale à la poulie basse, un bras
  // à la fois, main libre en appui sur le montant. Le nom ne disait ni poulie
  // ni haltère : l'écran affichait « Poids du corps » sur une image de poulie.
  "elevations-laterales": {
    note: "Poulie basse réglée au plus bas, poignée simple, un bras à la fois. La main libre tient le montant.",
  },
};
const rows = new Map();
for (const [source, data] of Object.entries(legacy))
  for (const phase of Object.values(data.PROGRAM))
    for (const s of Object.values(phase.sessions))
      for (const row of s.exos) {
        const key = slug(row[0]);
        if (!rows.has(key)) rows.set(key, { row, sources: [source] });
        else if (!rows.get(key).sources.includes(source))
          rows.get(key).sources.push(source);
      }
const extra = [
  [
    "Pompes",
    "pec",
    3,
    "8-15",
    "3010",
    90,
    "Mains sous les épaules, corps aligné.",
  ],
  [
    "Squat au poids du corps",
    "qua",
    3,
    "10-15",
    "3010",
    60,
    "Descendre selon une amplitude confortable.",
  ],
  [
    "Rowing à l’élastique",
    "dos",
    3,
    "10-15",
    "3010",
    90,
    "Fixer solidement l’élastique avant de tirer.",
  ],
  [
    "Fentes arrière au poids du corps",
    "qua",
    3,
    "8-12",
    "3010",
    90,
    "Se tenir à un support si nécessaire.",
  ],
  [
    "Mobilité des épaules",
    "epA",
    2,
    "30 s",
    "lent",
    15,
    "Cercles lents et indolores.",
  ],
  [
    "Respiration diaphragmatique",
    "tra",
    1,
    "60 s",
    "lent",
    0,
    "Inspirer 4 secondes et expirer 6 secondes, sans apnée.",
  ],
];
for (const row of extra) rows.set(slug(row[0]), { row, sources: ["jarvis"] });
// Les clés des guides sont normalisées à la lecture : sans cela, tout guide dont la
// clé contient un tiret, un accent ou une apostrophe (« step-up sur banc (hauteur du
// genou) », « pallof press à l'élastique »…) est introuvable et l'exercice s'affiche
// SANS animation alors que son guide existe. Constaté le 11/10/2026 : 20 exercices
// concernés, dont les tractions et le step-up. Vérifié avant correction : 0 collision
// entre clés normalisées, et tous les « ref » du corpus sont déjà normalisés.
const guides = {};
for (const source of [legacy.elite.MUSCU_GUIDES, legacy.emilie.MUSCU_GUIDES]) {
  for (const [key, value] of Object.entries(source)) guides[norm(key)] = value;
}
// Vérifié à l'audit : « french press barre EZ » → ea226c444f72de0f.gif et
// « french press poulie basse » → 4c2b19fa924f90a8.gif sont déjà corrects et
// distincts dans les données sources. Aucune réassociation n'est nécessaire.
export const PATTERN_INFO = {
  ...legacy.elite.PATTERN_INFO,
  hinge: {
    resp: "Expirez à la remontée. Gardez une respiration adaptée à votre effort, sans apnée prolongée.",
    etapes: [
      "Debout, genoux légèrement fléchis, dos neutre.",
      "Reculez les hanches en gardant la charge proche du corps.",
      "Poussez le sol et redressez les hanches sans cambrer.",
    ],
    erreurs: [
      "Arrondir le dos sous charge.",
      "Descendre au-delà de sa mobilité.",
    ],
  },
  lunge: {
    resp: "Inspirez à la descente, expirez en remontant.",
    etapes: [
      "Pieds décalés, appuis stables.",
      "Fléchissez les deux jambes, genou avant dans l’axe du pied.",
      "Repoussez le sol pour revenir avec contrôle.",
    ],
    erreurs: ["Perdre l’équilibre.", "Forcer une amplitude douloureuse."],
  },
  bridge: {
    resp: "Expirez en montant le bassin, inspirez en descendant.",
    etapes: [
      "Haut du dos sur le banc ou au sol, pieds stables, charge protégée sur les hanches.",
      "Élevez le bassin en contractant les fessiers.",
      "Alignez épaules, bassin et genoux sans hyperextension lombaire.",
    ],
    erreurs: ["Cambrer le dos au sommet.", "Pousser sur la pointe des pieds."],
  },
  abduction: {
    resp: "Expirez à l’ouverture, inspirez au retour.",
    etapes: [
      "Bassin fixe, buste stable, résistance légère.",
      "Écartez la jambe ou les genoux sans tourner le bassin.",
      "Revenez lentement à la position de départ.",
    ],
    erreurs: [
      "Prendre de l’élan.",
      "Incliner le buste pour augmenter l’amplitude.",
    ],
  },
  triceps: {
    resp: "Expirez à l’extension, inspirez au retour.",
    etapes: [
      "Coudes stables, poignets neutres, épaules basses.",
      "Tendez le coude en contrôlant la résistance.",
      "Repliez lentement sans laisser les épaules compenser.",
    ],
    erreurs: [
      "Déplacer les coudes à chaque répétition.",
      "Verrouiller brutalement le coude.",
    ],
  },
};
export const EXERCISES = [...rows.entries()].map(([id, { row, sources }]) => {
  const fix = FICHE_CORRECTIONS[id];
  const [rowName, muscle, sets, reps, tempo, rest, rowNote] = row;
  const name = rowName;
  // Le nom reste celui du programme (il porte le GIF et le guide) ; seule la
  // prescription de matériel et la note de mise en place sont corrigées.
  const note = fix?.note || rowNote;
  const n = norm(name);
  let guide = guides[n];
  if (guide?.ref) guide = guides[norm(guide.ref)] || guides[guide.ref];
  const pattern = patternFor(name, muscle);
  // Le libellé « test 1RM » ne se termine pas par « soulevé de terre » :
  // le repli générique poids du corps masquait à tort la barre de cette fiche.
  // Même repli erroné pour les deux soulevés de terre partiels : ils se font
  // dans une cage, avec une barre posée sur les barres de sécurité.
  const equipment = [
    "souleve-de-terre-test-1rm",
    "souleve-de-terre-partiel",
    "souleve-de-terre-partiel-prise-snatch",
  ].includes(id)
    ? ["barbell"]
    : equipmentFor(name);
  const numbers = String(reps).match(/\d+/g)?.map(Number) || [10];
  const timed =
    /\d+\s*(s\b|sec|min)/.test(norm(reps)) ||
    /gainage|planche|respiration|mobilite/.test(n);
  const perHand = /haltere/.test(n) && !/roumain|bulgarian|fente/.test(n);
  return {
    id,
    name,
    muscle,
    secondary: SECONDARY[muscle] || [],
    stabilizers: ["abs", "tra", "lom"].filter((m) => m !== muscle),
    equipment,
    pattern,
    sources,
    defaultSets: Math.max(1, parseInt(sets) || 3),
    repsLow: Math.min(...numbers),
    repsHigh: Math.max(...numbers),
    repScheme: String(reps),
    tempo,
    rest: Number(rest) || 60,
    note: textOnly(note),
    // La fiche précise une demi-répétition de pont ; l'ancien conseil décrit
    // par erreur un lever de jambe et contredit sa prescription.
    tip: id === "glute-bridge-en-1-5-reps"
      ? "Monte les hanches, redescends à mi-course puis remonte ; garde les deux pieds au sol."
      : textOnly(guide?.tip),
    gif: GIF_OVERRIDES[n] || guide?.img || null,
    level: /test|inertie|snatch|drop|myo|1,5/.test(n)
      ? "Avancé"
      : equipment.includes("bodyweight")
        ? "Débutant"
        : "Intermédiaire",
    timed,
    bodyweight: equipment.every((x) =>
      ["bodyweight", "band", "pullup"].includes(x),
    ),
    unit: timed ? "secondes" : perHand ? "kg/main" : "kg total",
    amplitude:
      "Amplitude contrôlée et confortable, sans douleur. Ne forcez pas au-delà de votre mobilité.",
  };
});
export const EXERCISE_MAP = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
export function findExercise(name) {
  return (
    EXERCISE_MAP[name] ||
    EXERCISES.find((e) => norm(e.name) === norm(name)) ||
    EXERCISES.find((e) => norm(e.name).includes(norm(name)))
  );
}
export function exerciseById(id) {
  return (
    EXERCISE_MAP[id] || {
      id,
      name: String(id).replace(/^source:/, ""),
      muscle: "unknown",
      secondary: [],
      stabilizers: [],
      equipment: ["bodyweight"],
      pattern: "static",
      unit: "kg total",
      repsLow: 8,
      repsHigh: 12,
      rest: 90,
    }
  );
}
export function alternatives(exercise, profile, { exclude = [] } = {}) {
  return EXERCISES.filter(
    (e) =>
      e.id !== exercise.id &&
      e.muscle === exercise.muscle &&
      e.level !== "Avancé" &&
      !exclude.includes(e.id) &&
      !profile.preferences.refused.includes(e.id) &&
      e.equipment.every((eq) => profile.equipment.includes(eq)),
  )
    .sort(
      (a, b) =>
        Number(b.pattern === exercise.pattern) -
          Number(a.pattern === exercise.pattern) ||
        Number(profile.preferences.favorites.includes(b.id)) -
          Number(profile.preferences.favorites.includes(a.id)),
    )
    .slice(0, 5);
}
export function searchExercises(query = "", group = "all", equipment = "all") {
  const q = norm(query),
    wanted = [];
  for (const [word, m] of Object.entries({
    pectoraux: "pec",
    pec: "pec",
    dos: "dos",
    biceps: "bic",
    triceps: "tri",
    fessier: "fes",
    quadriceps: "qua",
    ischio: "isc",
    abdo: "abs",
  }))
    if (q.includes(word)) wanted.push(m);
  const home = /maison|sans machine|poids du corps/.test(q);
  const incline = /haut des pec|haut de pec|haut pector/.test(q);
  const words = q
    .replace(
      /exercices?|haut des?|maison|sans machine|poids du corps|remplacer|pour|les|des|avec|de |du /g,
      "",
    )
    .split(" ")
    .filter(Boolean);
  return EXERCISES.filter(
    (e) =>
      (group === "all" ||
        (GROUP_MEMBERS[group] || [group]).includes(e.muscle)) &&
      (equipment === "all" || e.equipment.includes(equipment)) &&
      (!home ||
        !e.equipment.some((eq) =>
          ["machine", "cable", "barbell"].includes(eq),
        )) &&
      (!incline || norm(e.name).includes("inclin")) &&
      (!q ||
        wanted.includes(e.muscle) ||
        words.every((w) =>
          norm(
            e.name +
              " " +
              MUSCLES[e.muscle] +
              " " +
              e.equipment.map((x) => EQUIPMENT[x]).join(" "),
          ).includes(w),
        )),
  ).sort((a, b) => Number(b.level !== "Avancé") - Number(a.level !== "Avancé"));
}
// Les étirements sont étiquetés par profil d'origine : le visuel humain suit
// l'utilisateur (homme pour Yanis, femme pour Émilie), avec repli sur l'autre.
// Une même position n'apparaît qu'une fois, avec les deux variantes possibles.
const STRETCH_SOURCES = [
  ...Object.entries(legacy.elite.ETIREMENTS_PAR_MUSCLE).map(([m, v]) => [m, v, "elite"]),
  ...Object.entries(legacy.emilie.ETIREMENTS_PAR_MUSCLE).map(([m, v]) => [m, v, "emilie"]),
];
const STRETCH_MAP = new Map();
for (const [muscle, v, profil] of STRETCH_SOURCES) {
  v.exos.forEach((e, i) => {
    const cle = `${muscle}|${e[1]}`;
    const gif = stepGif(STRETCH_KEY_BY_NAME[e[1]], profil) || STRETCH_IMAGES[e[1]] || null;
    const item = STRETCH_MAP.get(cle) || {
      id: `stretch-${muscle}-${i}`,
      name: e[1],
      muscle,
      secondary: [],
      stabilizers: [],
      pattern: "stretch",
      equipment: ["bodyweight"],
      timed: true,
      seconds: 30,
      unit: "secondes",
      instruction: e[3],
      duration: e[2],
      level: "Tous niveaux",
      img_homme: null,
      img_femme: null,
    };
    if (profil === "elite") item.img_homme = item.img_homme || gif;
    else item.img_femme = item.img_femme || gif;
    item.img = item.img_femme || item.img_homme;
    STRETCH_MAP.set(cle, item);
  });
}
export const RECOVERY_EXERCISES = [...STRETCH_MAP.values()];
// Visuel de l'étirement selon le profil actif ('elite' = homme, 'emilie' = femme).
export const stretchImage = (ex, profilId) =>
  (profilId === "emilie" ? ex.img_femme : ex.img_homme) || ex.img || null;
// Les six protocoles source gardent leur ordre, leurs étapes et leur texte
// d'affichage existant. Les deux METCON d'Émilie sont ajoutés sans remplacement.
export const SOURCE_POOL_PROTOCOLS = legacy.emilie.POOL_PROTOS.map((p) => ({
  ...p,
  desc: p.desc
    .replace(/zéro risque articulaire/gi, "faible impact articulaire")
    .replace(/zéro impact/gi, "faible impact"),
}));
export { METCON_PROTOCOLS, OPTIONAL_POOL_PROTOCOLS };
export const POOL_PROTOCOLS = [...SOURCE_POOL_PROTOCOLS, ...METCON_PROTOCOLS];
export const ALL_POOL_PROTOCOLS = [...POOL_PROTOCOLS, ...OPTIONAL_POOL_PROTOCOLS];
const POOL_GUIDE_GIF = {
  "Ciseaux au bord": stepGif("guide-ciseaux-au-bord", "emilie"),
  "Aqua-jogging sur place": stepGif("guide-aqua-jogging", "emilie"),
  "Battements au bord": stepGif("guide-battements-au-bord", "emilie"),
  "Talons-fesses": stepGif("guide-talons-fesses", "emilie"),
  "Gainage au bord (vertical)": stepGif("guide-gainage-vertical", "emilie"),
  "Nage douce": stepGif("pool-nage-douce", "emilie"),
  "Marche aquatique": stepGif("pool-marche-aquatique", "emilie"),
  "Étirements au bord": stepGif("pool-etirements-bord", "emilie"),
  "Nage statique (à l'élastique)": stepGif("pool-nage-statique", "emilie"),
  "Fractionné — nager": stepGif("pool-fractionne", "emilie"),
  "Sprint — nager à fond": stepGif("pool-sprint", "emilie"),
  "Récup complète — souffler": stepGif("pool-recup-complete", "emilie"),
  "Récup entre tabatas": stepGif("pool-recup-tabata", "emilie"),
  "Retour au calme": stepGif("pool-retour-calme", "emilie"),
  "Déplacements latéraux (4 m)": stepGif("pool-deplacements-lateraux", "emilie"),
};
export const POOL_GUIDES = legacy.emilie.POOL_GUIDES.map((g) => ({
  ...g,
  // Le visuel animé humain (retouché, validé) remplace l'illustration statique.
  img:
    POOL_IMG_OVERRIDES[g.t] ||
    POOL_GUIDE_GIF[g.t] ||
    g.img ||
    POOL_STEP_IMAGES[g.t] ||
    null,
  h: g.h.map(textOnly),
}));
export const FOOD = { ...legacy.elite.ALIMENTS, ...FOODS_EXTRA };
export const MEASURES = [
  ...new Map(
    [...legacy.elite.MENS_FIELDS, ...legacy.emilie.MENS_FIELDS].map((v) => [
      v[0],
      v,
    ]),
  ).values(),
];
export const GOALS = {
  recomposition: "Recomposition",
  hypertrophy: "Hypertrophie",
  strength: "Force",
  cut: "Sèche modérée",
  endurance: "Endurance",
  wellbeing: "Forme & santé",
};
