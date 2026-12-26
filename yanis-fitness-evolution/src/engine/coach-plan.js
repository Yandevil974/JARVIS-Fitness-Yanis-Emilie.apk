// Le coach intelligent (1.35.0). Tout est calculé à partir de données réelles :
// séries saisies, mensurations, réponses. Règles d'or :
//  - le programme d'origine n'est jamais réécrit : le coach habille la séance au
//    lancement, donc « séance d'origine » et le retour en arrière sont immédiats ;
//  - un changement de phase important attend un oui ;
//  - le sommeil ne décide de rien : on demande, la personne choisit ;
//  - les zones « gérées par la personne » ne sont jamais modifiées.
import { exerciseById } from "../data/library.js";
import { today, addDays, monday, num, round, numberLabel, clamp, uid, dayDiff } from "./utils.js";
import { estimate1RM, historyFor, roundLoad } from "./fitness.js";
import { contextLabel } from "./set-context.js";
import { archivePlan } from "./plan-memory.js";
import { validDate } from "./validation.js";
import { programActive, programPhases } from "./program-phase.js";

export const COACH_VERSION = 1;
const START = "2026-12-28"; // lundi
const GOAL = "2027-06-27"; // dimanche
const WEEK = 7;

export const GROUPS_BY_PROFILE = {
  elite: [
    { key: "bras", name: "Biceps", muscles: ["bic"] },
    { key: "tri", name: "Triceps", muscles: ["tri"] },
    { key: "epaules", name: "Épaules", muscles: ["epA", "epL", "epP"] },
    { key: "pec", name: "Pectoraux", muscles: ["pec"] },
    { key: "dos", name: "Dos", muscles: ["dos"] },
    { key: "abs", name: "Abdos", muscles: ["abs", "tra"] },
    { key: "jambes", name: "Jambes", muscles: ["qua", "isc", "fes", "moy", "mol", "add"] },
  ],
  emilie: [
    { key: "fessiers", name: "Fessiers", muscles: ["fes", "moy"] },
    { key: "abs", name: "Ventre", muscles: ["abs", "tra"] },
    { key: "arriere", name: "Arrière des cuisses", muscles: ["isc"] },
    { key: "haut", name: "Haut du corps", muscles: ["dos", "pec", "epA", "epL", "epP", "bic", "tri"] },
    { key: "cuisses", name: "Cuisses", muscles: ["qua", "add", "mol"], own: true },
  ],
};
const PRIORITIES = {
  elite: ["bras", "tri", "epaules", "abs"],
  emilie: ["fessiers", "abs"],
};
export const coachGroups = (id) => GROUPS_BY_PROFILE[id] || GROUPS_BY_PROFILE.elite;
export const groupOf = (id, muscle) => coachGroups(id).find((g) => g.muscles.includes(muscle)) || null;
export const isOwnMuscle = (id, muscle) => !!groupOf(id, muscle)?.own;

// Durées en semaines. Yanis : à rebours depuis fin juin 2027. Émilie : jamais de sèche.
const FIRST = {
  elite: [["calib", 2], ["build", 10], ["light", 1], ["focus", 4], ["cut", 8], ["final", 1]],
  emilie: [["calib", 2], ["build", 8], ["light", 1], ["focus", 8], ["light", 1], ["build", 5], ["final", 1]],
};
// Ensuite le cycle recommence, sans fin. Pas de sèche d'office : seul un bilan la propose.
const LOOP = {
  elite: [["build", 8], ["light", 1], ["focus", 4], ["maintain", 2], ["light", 1]],
  emilie: [["build", 8], ["light", 1], ["focus", 6], ["light", 1]],
};
const TEXT = {
  elite: {
    calib: ["Réglage", "Je mesure ton vrai niveau, sans rien changer."],
    build: ["Construction", "Prendre du muscle, haut du corps en priorité."],
    light: ["Semaine légère et bilan", "Moitié moins de séries, puis on mesure."],
    focus: ["Bras, épaules, abdos", "Plus de travail ici, le reste est entretenu."],
    cut: ["Sèche douce", "Mêmes charges, un peu moins de séries. 1 % du poids par semaine au maximum."],
    maintain: ["Maintien", "Garder le résultat et récupérer."],
    final: ["Bilan", "Photos et mesures, avant et après."],
  },
  emilie: {
    calib: ["Réglage", "Je mesure ton vrai niveau, sans rien changer."],
    build: ["Fessiers et ventre", "Des charges qui montent, sans régime."],
    light: ["Semaine légère et bilan", "Moitié moins de séries, puis on mesure."],
    focus: ["Fessiers en priorité", "Plus de travail pour les fessiers et le ventre."],
    maintain: ["Maintien", "Garder le résultat et récupérer."],
    final: ["Bilan", "Photos et mesures, avant et après."],
  },
};
export const phaseText = (id, kind) => TEXT[id]?.[kind] || TEXT.elite[kind];

export function defaultCoachPlan(id, on = today()) {
  const start = on > START ? monday(on) : START;
  return {
    version: COACH_VERSION,
    start,
    // Date visée par Yanis : fin juin 2027. Sans date, les phases gardent leur durée normale.
    goal: id !== "emilie" && start <= "2027-03-22" ? GOAL : null,
    // Yanis a donné son accord pour janvier. Émilie accepte elle-même dans l'appli.
    status: id === "emilie" ? "proposed" : "active",
    accepted: {},
    boosts: {},
    extra: [],
    reviews: [],
    snapshots: [],
    weeks: {},
    today: null,
    log: [],
  };
}
export const coachActive = (p) => p?.coachPlan?.status === "active";

/** Toutes les phases datées, au moins jusqu'à `until`. */
export function coachBlocks(p, until = addDays(today(), 370)) {
  const plan = p.coachPlan;
  if (!plan) return [];
  // Programme fait par Claude : ses phases remplacent celles de l'appli.
  if (programActive(p))
    return programPhases(p).map((x) => ({ key: `claude-${x.from}`, kind: x.kind, from: x.from, to: x.to, weeks: x.weeks, name: x.name, what: x.what, applied: "program", waiting: false }));
  const id = p.id === "emilie" ? "emilie" : "elite";
  const out = [];
  let from = plan.start;
  // Démarré plus tard que prévu : Yanis garde fin juin, on raccourcit la construction.
  const first = FIRST[id].map((x) => [...x]);
  // « Commence la construction maintenant » : les semaines de réglage passent à la construction.
  const calib = clamp(num(plan.calib) ?? first[0][1], 0, first[0][1]);
  first[1][1] += first[0][1] - calib;
  first[0][1] = calib;
  let late = plan.goal ? Math.max(0, first.reduce((n, x) => n + x[1], 0) - Math.round((dayDiff(plan.goal, plan.start) + 1) / WEEK)) : 0;
  if (late)
    for (const [i, min] of [[1, 4], [4, 4], [3, 2]]) {
      const cut = Math.min(late, first[i][1] - min);
      if (cut > 0) ((first[i][1] -= cut), (late -= cut));
    }
  const push = (kind, weeks) => {
    const to = addDays(from, weeks * WEEK - 1);
    out.push({ key: `${kind}-${from}`, kind, from, to, weeks });
    from = addDays(to, 1);
  };
  for (const [k, w] of first) if (w > 0) push(k, w);
  for (let i = 0; from <= until && i < 80; i++) push(...LOOP[id][i % LOOP[id].length]);
  // Phases ajoutées par un bilan accepté (ex. : sèche plus tôt). Elles recouvrent la suite prévue.
  for (const x of plan.extra || [])
    for (const b of out) if (b.from >= x.from && b.to <= x.to) b.overlaid = x.kind;
  return out.map((b) => ({ ...b, ...describe(p, b) }));
}
const NEEDS_YES = ["focus", "cut", "maintain"];
function describe(p, b) {
  const id = p.id === "emilie" ? "emilie" : "elite",
    answer = p.coachPlan.accepted?.[b.key];
  // Sans oui, on continue simplement la construction. Un non garde le programme d'origine.
  const applied = answer === false ? "origin" : NEEDS_YES.includes(b.kind) && !answer ? "build" : b.kind;
  const [name, what] = phaseText(id, b.kind);
  return { name, what, applied, waiting: NEEDS_YES.includes(b.kind) && answer == null };
}
/** Phase du jour, en tenant compte d'une phase ajoutée par un bilan. */
export function currentBlock(p, date = today()) {
  const plan = p.coachPlan;
  if (!plan || date < (programActive(p) ? plan.program.start : plan.start)) return null;
  const x = (plan.extra || []).find((e) => date >= e.from && date <= e.to);
  if (x) {
    const id = p.id === "emilie" ? "emilie" : "elite",
      [name, what] = phaseText(id, x.kind);
    return { ...x, name, what, applied: x.kind, waiting: false, weeks: Math.round((dayDiff(x.to, x.from) + 1) / WEEK) };
  }
  return coachBlocks(p, date).find((b) => date >= b.from && date <= b.to) || null;
}
/** Les phases telles qu'elles seront vraiment appliquées, phases ajoutées comprises. */
export function coachTimeline(p, until = addDays(today(), 370)) {
  const id = p.id === "emilie" ? "emilie" : "elite", extra = p.coachPlan?.extra || [], out = [];
  for (const b of coachBlocks(p, until))
    for (let d = b.from; d <= b.to; d = addDays(d, WEEK)) {
      const x = extra.find((e) => d >= e.from && d <= e.to), last = out.at(-1);
      const s = x ? { kind: x.kind, applied: x.kind, waiting: false, name: phaseText(id, x.kind)[0], what: phaseText(id, x.kind)[1] } : { kind: b.kind, applied: b.applied, waiting: b.waiting, name: b.name, what: b.what };
      const key = x ? x.key : b.key;
      if (last && (last.source === key || (last.kind === s.kind && last.applied === s.applied && s.applied === "build"))) ((last.to = addDays(d, WEEK - 1)), last.weeks++, (last.source = key));
      else out.push({ ...s, key: `${key}@${d}`, source: key, from: d, to: addDays(d, WEEK - 1), weeks: 1 });
    }
  return out;
}
/** Passe directement à la construction. Rend la date de départ, ou null s'il n'y a plus de réglage à sauter. */
export function startBuild(p, week = "this", date = today()) {
  if (programActive(p)) return null;
  const c = p.coachPlan, calib = coachBlocks(p, c.start).find((b) => b.kind === "calib");
  if (!calib || date > calib.to) return null;
  const from = date < c.start ? c.start : week === "next" ? addDays(monday(date), WEEK) : monday(date);
  const weeks = Math.round(dayDiff(from, c.start) / WEEK);
  if (weeks >= calib.weeks) return null;
  const before = savable(c);
  c.calib = weeks;
  // Une construction ajoutée plus tôt par Claude sur les mêmes dates ferait double emploi.
  c.extra = (c.extra || []).filter((e) => e.kind !== "build" || e.from > calib.to);
  logChange(c, "Construction commencée plus tôt", before);
  return from;
}
export const blockWeek = (b, date = today()) => Math.floor(dayDiff(date, b.from) / WEEK) + 1;

// ————— Habillage de la séance —————
const weekSessions = (p, date) => {
  const from = monday(date), to = addDays(from, 6);
  return (p.plan?.sessions || []).filter(
    (s) => s.type === "strength" && s.date >= from && s.date <= to && !["superseded", "missed"].includes(s.status),
  );
};
function weeklySets(p, date, group) {
  return weekSessions(p, date).reduce(
    (n, s) => n + s.exercises.reduce((m, e) => m + (group.muscles.includes(exerciseById(e.exerciseId)?.muscle) ? e.targetSets : 0), 0),
    0,
  );
}
// Un exercice dont les séries sont écrites une par une (vagues, paliers) ne change pas de nombre.
const flexible = (e) => !e.repTargets?.length && !/drop|degressif|dégressif|myo|vague|palier|test/i.test(`${e.sourceNote} ${e.sourceName}`);
const SAFE_LOWER = ["bridge", "hinge", "abduction", "static", "crunch"];
const canAdd = (p, e) => {
  const ex = exerciseById(e.exerciseId);
  if (!ex || !flexible(e) || e.unavailable || e.targetSets >= 6) return false;
  return p.id !== "emilie" || !["fes", "moy", "isc"].includes(ex.muscle) || SAFE_LOWER.includes(ex.pattern);
};
const FLOOR = 12, FOCUS = 16, FLOOR_ABS = 8, FOCUS_ABS = 12;
const COMPOUND = ["press", "row", "squat", "hinge", "pull"];

export const TEST_WEEKS = [5, 8];
export function coachTest(p, date = today()) {
  if (p.id !== "elite" || !coachActive(p)) return null;
  const b = coachBlocks(p, date).find((x) => x.kind === "build");
  if (!b || b.weeks < TEST_WEEKS[1] || b.applied !== "build") return null;
  const mid = addDays(b.from, (TEST_WEEKS[0] - 1) * WEEK), end = addDays(b.from, TEST_WEEKS[1] * WEEK - 1);
  const g = coachGroups(p.id)[0];
  const a = muscleTrend(p, g, addDays(mid, -1), dayDiff(mid, b.from)),
    c = date >= mid ? muscleTrend(p, g, date < end ? date : end, dayDiff(end, mid) + 1) : null;
  const done = date > end;
  let verdict = null;
  if (done)
    verdict = !a?.enough || !c?.enough
      ? "Pas assez de séries notées pour trancher. Je garde le rythme normal."
      : c.slope > a.slope + 0.0025
        ? "Un passage de plus te réussit mieux. Je te le proposerai au bilan."
        : "Un passage de plus n'apporte rien de clair. Je garde le rythme normal.";
  return { from: b.from, mid, end, phase: date < b.from ? "before" : date < mid ? "a" : done ? "done" : "b", a, b: c, verdict, better: !!(done && a?.enough && c?.enough && c.slope > a.slope + 0.0025) };
}
// Petits exercices que le coach peut ajouter quand un muscle prioritaire est
// presque absent de la semaine. Tous ont déjà leur vidéo dans l'appli.
export const FILLERS = {
  bras: { id: "curl-halteres", low: 10, high: 12 },
  tri: { id: "extensions-triceps-poulie", low: 10, high: 12 },
  epaules: { id: "elevations-laterales-halteres", low: 12, high: 15 },
};
function wantsFiller(p, key, date, kind) {
  const g = coachGroups(p.id).find((x) => x.key === key), sets = weeklySets(p, date, g);
  if (key === "bras") {
    const t = coachTest(p, date);
    // Pendant le test, on ne touche pas au rythme en dehors de la période prévue.
    if (t && ["a", "before"].includes(t.phase)) return false;
    if (t?.phase === "b" || p.coachPlan.boosts?.brasPlus) return true;
  }
  return sets < (kind === "focus" ? FOCUS : FLOOR) - 3;
}
function fillersFor(p, session, kind) {
  if (p.id !== "elite" || !["build", "focus"].includes(kind)) return [];
  const week = weekSessions(p, session.date).filter((s) => !s.deload),
    has = (s, g) => s.exercises.some((e) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle));
  // Au plus un ajout par séance, d'abord loin des jambes.
  const used = new Set(), out = [];
  for (const key of ["bras", "tri", "epaules"]) {
    const g = coachGroups(p.id).find((x) => x.key === key), f = FILLERS[key], ex = exerciseById(f.id);
    if (!ex || !ex.equipment.every((q) => p.equipment.includes(q)) || p.preferences.refused.includes(ex.id)) continue;
    if (!wantsFiller(p, key, session.date, kind)) continue;
    const free = week.filter((s) => !used.has(s.id) && !has(s, g) && !(s.date < today() && s.status === "planned")),
      host = free.filter((s) => !s.focus?.includes("qua")).at(-1) || free.at(-1);
    if (!host) continue;
    used.add(host.id);
    if (host.id === session.id)
      out.push({
        exerciseId: ex.id, unit: ex.unit, targetSets: 3, setScheme: "3", repTargets: null,
        sourceNote: `Ajouté par le coach : ${g.name.toLowerCase()} trop peu travaillés cette semaine.`, sourceName: ex.name,
        repsLow: f.low, repsHigh: f.high, repScheme: `${f.low}–${f.high}`, seconds: null, rest: 75, tempo: ex.tempo || "3010",
        targetLoad: null, deload: false, priority: 2, sets: [], coachAdded: true,
      });
  }
  return out;
}

/**
 * Habille une séance prévue. Rend une copie et la liste des changements en clair.
 * Ne touche ni au programme enregistré, ni aux zones gérées par la personne.
 */
export function shapeSession(p, planned, choice = todayChoice(p)) {
  const same = { session: planned, changes: [], why: "" };
  if (planned?.rmTest || planned?.coachMade) return same;
  if (!coachActive(p) || !planned || planned.type !== "strength" || planned.standalone) return same;
  if (!(p.plan?.sessions || []).some((s) => s.id === planned.id)) return same;
  if (choice === "origin") return { ...same, why: "Séance d'origine, à ta demande." };
  const s = structuredClone(planned), changes = [];
  const set = (e, n) => {
    n = clamp(Math.round(n), 1, 8);
    if (n === e.targetSets) return;
    const old = changes.find((x) => x.target === e);
    if (old) old.to = n;
    else changes.push({ name: e.sourceName || exerciseById(e.exerciseId)?.name, from: e.targetSets, to: n, target: e });
    e.targetSets = n;
  };
  if (choice === "light") {
    for (const e of s.exercises) set(e, e.targetSets * 0.7);
    s.coachLight = true;
    return { session: s, changes: changes.map(({ target, ...x }) => x), why: "Allégée, comme tu l'as demandé." };
  }
  const block = currentBlock(p, planned.date), kind = block?.applied;
  if (!kind || ["calib", "origin", "final"].includes(kind) || s.deload)
    return same;
  const mine = (e) => isOwnMuscle(p.id, exerciseById(e.exerciseId)?.muscle);
  let why = "";
  if (kind === "program") {
    // Le programme de Claude est déjà complet : on n'y ajoute que ce qui a été accepté depuis.
    for (const g of coachGroups(p.id)) {
      const more = num(p.coachPlan.boosts?.[g.key]) || 0;
      if (g.own || !more) continue;
      const days = weekSessions(p, planned.date).filter((w) => w.exercises.some((e) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle))).length || 1;
      const list = s.exercises.filter((e) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle) && flexible(e) && (more > 0 ? e.targetSets < 6 : e.targetSets >= 3));
      for (const e of (more > 0 ? list : list.reverse()).slice(0, Math.ceil(Math.abs(more) / days))) set(e, e.targetSets + Math.sign(more));
    }
    why = "Ajusté avec toi depuis le début du programme.";
  } else
  if (kind === "light") {
    for (const e of s.exercises) if (!mine(e)) set(e, e.targetSets * 0.5);
    why = "Semaine légère : tu récupères avant le bilan.";
  } else {
    const priorities = PRIORITIES[p.id] || [];
    if (kind !== "build")
      for (const e of s.exercises) {
        if (mine(e) || !flexible(e) || e.targetSets < 4) continue;
        const ex = exerciseById(e.exerciseId), g = groupOf(p.id, ex?.muscle);
        if (kind === "focus" && priorities.includes(g?.key)) continue;
        if (kind === "cut" && COMPOUND.includes(ex?.pattern)) continue;
        set(e, e.targetSets - 1);
      }
    if (kind === "build" || kind === "focus")
      for (const g of coachGroups(p.id)) {
        if (g.own || (kind === "focus" && !priorities.includes(g.key))) continue;
        const list = s.exercises.filter((e) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle) && canAdd(p, e));
        if (!list.length) continue;
        const small = g.key === "abs",
          target = (kind === "focus" ? (small ? FOCUS_ABS : FOCUS) : small ? FLOOR_ABS : FLOOR) + Math.max(0, num(p.coachPlan.boosts?.[g.key]) || 0);
        const missing = target - weeklySets(p, planned.date, g);
        if (missing <= 0) continue;
        const days = weekSessions(p, planned.date).filter((w) => w.exercises.some((e) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle))).length || 1;
        const add = Math.min(2, Math.ceil(missing / days), list.length);
        for (const e of list.slice(0, add)) set(e, e.targetSets + 1);
      }
    // Moins de séries sur un muscle, seulement après un oui au bilan.
    for (const g of coachGroups(p.id)) {
      const less = -(num(p.coachPlan.boosts?.[g.key]) || 0);
      if (g.own || less <= 0) continue;
      const list = s.exercises.filter((e) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle) && flexible(e) && e.targetSets >= 3);
      const days = weekSessions(p, planned.date).filter((w) => w.exercises.some((e) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle))).length || 1;
      for (const e of list.slice(-Math.ceil(less / days))) set(e, e.targetSets - 1);
    }
    for (const more of fillersFor(p, planned, kind)) {
      s.exercises.push(more);
      changes.push({ name: more.sourceName, from: 0, to: more.targetSets });
      s.estimatedMinutes = (s.estimatedMinutes || 0) + 6;
    }
    why = {
      build: "Construction : j'ajoute seulement là où ta semaine est trop légère.",
      focus: p.id === "emilie" ? "Priorité aux fessiers et au ventre." : "Priorité aux bras, aux épaules et aux abdos.",
      cut: "Sèche douce : mêmes charges, un peu moins de petites séries.",
      maintain: "Maintien : juste ce qu'il faut pour garder le résultat.",
    }[kind];
  }
  const real = changes.filter((x) => x.from !== x.to).map(({ target, ...x }) => x);
  if (!real.length) return same;
  s.coachShaped = kind;
  return { session: s, changes: real, why };
}
export const todayChoice = (p, date = today()) => (p.coachPlan?.today?.date === date ? p.coachPlan.today.choice : null);
export function changeLabel(c) {
  if (!c.from) return `${c.name} : ajouté, ${c.to} séries`;
  return `${c.name} : ${c.from} → ${c.to} séries`;
}

// ————— Ajustement entre deux séries —————
export const FEELS = {
  easy: { label: "Facile", hint: "4 en réserve", rpe: 6, rir: 4 },
  right: { label: "Juste", hint: "1 à 2 en réserve", rpe: 8, rir: 2 },
  hard: { label: "Dur", hint: "raté la fin", rpe: 10, rir: 0 },
};
export function feelFrom(rpe, rir) {
  const e = num(rpe) ?? (num(rir) != null ? 10 - num(rir) : null);
  return e == null ? null : e <= 6.5 ? "easy" : e >= 9.5 ? "hard" : "right";
}
/** Charge de la série suivante. Rend null quand il n'y a rien à dire. */
export function nextSetAdvice(p, target, set, remaining) {
  if (!coachActive(p) || target.coachHold || remaining <= 0) return null;
  const ex = exerciseById(target.exerciseId), feel = feelFrom(set.rpe, set.rir);
  if (!ex || ex.timed || !feel || isOwnMuscle(p.id, ex.muscle)) return null;
  const waves = target.repTargets?.length && !/\//.test(target.repScheme || "");
  if (!waves && !flexible(target)) return null;
  const kg = num(set.weight), step = p.user.increment || 2.5, unit = target.unit;
  const suffix = unit === "kg/main" ? " kg par haltère" : " kg";
  const high = target.repsHigh || 12, low = target.repsLow || 8;
  const keep = (msg, why, reps = null) => ({ feel, from: kg, to: kg, reps, msg, why, rest: 0 });
  // Paliers et vagues : la charge suit aussi le nombre de répétitions de la série suivante.
  if (waves && kg > 0 && !ex.bodyweight) {
    const list = target.repTargets, i = target.targetSets - remaining, now = list[(i - 1) % list.length], then = list[i % list.length];
    const ratio = clamp((1 + now / 30) / (1 + then / 30), 0.8, 1.1), even = roundLoad(kg * ratio, step, ratio > 1 ? "down" : "nearest");
    let to = even;
    if (feel === "easy") to = Math.max(even + step, roundLoad(kg * ratio * 1.05, step, "down"));
    if (to > kg * ratio * 1.1 + 1e-9) return keep("Même charge, vise deux répétitions de plus.", "Le palier au-dessus serait trop grand d'un coup.", then + 2);
    if (feel === "hard") to = Math.min(even - step, roundLoad(kg * ratio * 0.93, step, "nearest"));
    if (to < kg * 0.75 || !(to > 0)) to = Math.min(kg, even);
    return {
      feel, from: kg, to, reps: then, rest: feel === "hard" ? 30 : 0,
      msg: to > kg ? `Je monte à ${numberLabel(to)}${suffix}, pour ${then} répétitions.` : to < kg ? `Je descends à ${numberLabel(to)}${suffix}, pour ${then} répétitions.` : `Même charge, pour ${then} répétitions.`,
      why: now === then ? "J'ai suivi ton ressenti." : `Ta série suivante passe de ${now} à ${then} répétitions, et j'ai suivi ton ressenti.`,
    };
  }
  if (feel === "right")
    return set.reps < low
      ? keep("On garde la même charge.", `Vise ${low} répétitions propres sur la suivante.`)
      : keep("C'est le bon effort, on garde.", "Une à deux répétitions en réserve, c'est ce qui fait progresser.");
  if (ex.bodyweight || !(kg > 0))
    return feel === "easy"
      ? keep("Même mouvement, vise deux répétitions de plus.", "Tu avais encore de la marge.", Math.min(100, set.reps + 2))
      : { ...keep("Même mouvement, prends plus de repos.", "Mieux vaut des répétitions propres."), rest: 30 };
  if (feel === "easy") {
    if (target.deload || p.workout?.coachLight) return keep("On garde léger, c'est voulu.", "Aujourd'hui, le but est de récupérer.");
    const up = Math.max(kg + step, roundLoad(kg * 1.05, step, "down"));
    if (up > kg * 1.1 + 1e-9)
      return keep("Même charge, vise deux répétitions de plus.", "Le palier au-dessus serait trop grand d'un coup.", Math.min(100, set.reps + 2));
    return { feel, from: kg, to: up, reps: null, msg: `Je monte à ${numberLabel(up)}${suffix}.`, why: `Tu avais encore de la marge : ${numberLabel(kg)} kg ne te fait plus travailler assez.`, rest: 0 };
  }
  const down = Math.max(0, Math.min(kg - step, roundLoad(kg * 0.93, step, "nearest")));
  if (!(down > 0) || down < kg * 0.8)
    return { ...keep("Même charge, prends plus de repos.", `Arrête-toi à ${low} répétitions propres.`, low), rest: 30 };
  return { feel, from: kg, to: down, reps: null, msg: `Je descends à ${numberLabel(down)}${suffix}.`, why: `Mieux vaut ${low} à ${high} répétitions propres. Prends aussi 30 secondes de repos en plus.`, rest: 30 };
}

// ————— Tendance et prévision par muscle —————
const LOADED = ["kg total", "kg/main"];
export function muscleTrend(p, group, date = today(), days = 56) {
  const from = addDays(date, -days + 1), rows = [];
  const ids = new Set();
  for (const s of [...(p.sessions || []), p.workout].filter(Boolean))
    for (const e of s.exercises || []) if (group.muscles.includes(exerciseById(e.exerciseId)?.muscle)) ids.add(e.exerciseId);
  for (const id of ids) {
    const ex = exerciseById(id);
    if (ex.timed) continue;
    const byDate = new Map();
    for (const h of historyFor(p, id)) {
      if (h.date < from || h.date > date) continue;
      for (const s of h.sets) {
        const loaded = LOADED.includes(s.unit) && num(s.weight) > 0;
        const v = loaded ? estimate1RM(s.weight, s.reps) : ex.bodyweight && !(num(s.weight) > 0) ? num(s.reps) : null;
        if (!(v > 0)) continue;
        const k = loaded ? s.unit : "reps", key = `${h.date}|${k}|${s.context}`, old = byDate.get(key);
        if (!old || v > old.v) byDate.set(key, { date: h.date, id, kind: k, context: s.context || "", v, weight: num(s.weight), reps: s.reps });
      }
    }
    rows.push(...byDate.values());
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));
  if (!rows.length) return null;
  // Pente commune en %/semaine, chaque exercice comparé seulement à lui-même :
  // le programme change d'exercices tous les mois. Et seulement dans les mêmes
  // conditions : une charge en enchaînement est forcément plus basse.
  const series = new Map();
  for (const r of rows) {
    const k = `${r.id}|${r.kind}|${r.context}`;
    series.set(k, [...(series.get(k) || []), r]);
  }
  let sxx = 0, sxy = 0, used = 0;
  const res = [];
  for (const list of series.values()) {
    if (list.length < 2) continue;
    const xs = list.map((r) => dayDiff(r.date, from) / WEEK), ys = list.map((r) => Math.log(r.v));
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); res.push([x - mx, ys[i] - my]); });
    used += list.length;
  }
  const enough = used >= 4 && sxx > 0.5;
  const raw = sxx > 0 ? sxy / sxx : 0;
  // Peu de mesures : on reste prudent en rapprochant la pente de zéro.
  const slope = clamp(raw * (used / (used + 6)), -0.015, 0.015);
  const sd = res.length > 2 ? Math.sqrt(res.reduce((n, [x, y]) => n + (y - raw * x) ** 2, 0) / (res.length - 1)) : 0.04;
  // La pente doit dépasser le bruit des mesures avant de parler de hausse ou de recul.
  const clear = sxx > 0 && Math.abs(raw) > sd / Math.sqrt(sxx);
  const recent = (l) => (l.at(-1).date > addDays(rows.at(-1).date, -21) ? 1 : 0);
  const main = [...series.values()].sort((a, b) => recent(b) - recent(a) || b.length - a.length || b.at(-1).date.localeCompare(a.at(-1).date))[0];
  return { rows, main, slope, sd, count: used || rows.length, enough, clear };
}
const STATUS = {
  none: "Pas encore de mesure",
  few: "Je n'ai pas encore assez de séries comparables",
  up: "Ça progresse",
  flat: "Ça stagne",
  down: "Ça recule un peu",
};
export function muscleReport(p, group, date = today()) {
  const t = muscleTrend(p, group, date);
  const base = { key: group.key, name: group.name, own: !!group.own, trend: t, week: weeklySets(p, date, group) };
  if (!t) return { ...base, status: "none", verdict: STATUS.none };
  const last = t.main.at(-1), ex = exerciseById(last.id), step = p.user.increment || 2.5;
  const status = !t.enough || (Math.abs(t.slope) > 0.003 && !t.clear) ? "few" : t.slope > 0.003 ? "up" : t.slope < -0.003 ? "down" : "flat";
  const loaded = last.kind !== "reps", unit = last.kind === "kg/main" ? " kg par haltère" : loaded ? " kg" : " répétitions";
  let forecast = null;
  if (t.enough && !group.own) {
    const mid = Math.exp(t.slope * 4), margin = clamp(1.3 * t.sd, 0.025, 0.08);
    const at = (f) => (loaded ? roundLoad((last.v * f) / (1 + last.reps / 30), step) : Math.round(last.v * f));
    const lo = Math.max(at(mid * (1 - margin)), loaded ? roundLoad(last.weight * 0.95, step) : 1), hi = Math.max(lo, at(mid * (1 + margin)));
    forecast = { lo, hi, unit, reps: last.reps, exerciseId: last.id, loV: last.v * mid * (1 - margin), hiV: last.v * mid * (1 + margin), date: addDays(date, 28) };
  }
  return {
    ...base, status, verdict: group.own ? "C'est toi qui gères" : STATUS[status], exercise: ex.name, exerciseId: last.id, context: contextLabel(last.context),
    now: loaded ? `${numberLabel(last.weight)}${last.kind === "kg/main" ? " kg par haltère" : " kg"}, ${last.reps} fois` : `${last.reps} répétitions`,
    forecast, forecastLabel: forecast ? (forecast.lo === forecast.hi ? `${numberLabel(forecast.lo)}${unit}` : `${numberLabel(forecast.lo)} à ${numberLabel(forecast.hi)}${unit}`) : null,
    trust: t.count >= 12 ? "bonne" : t.count >= 6 ? "moyenne" : "faible",
  };
}

// ————— Bilans —————
export function reviewDates(p, until = addDays(today(), 60)) {
  const out = [];
  const blocks = coachBlocks(p, until);
  if (programActive(p)) {
    // Un bilan avec Claude toutes les 4 semaines, et un à l'arrivée.
    const start = p.coachPlan.program.start, end = blocks.at(-1).to;
    for (let d = addDays(start, 27); d < addDays(end, -20); d = addDays(d, 28)) out.push(d);
    return [...out, end].filter((d) => d <= until);
  }
  for (const [i, b] of blocks.entries()) {
    if (b.weeks >= 8 && b.kind !== "light")
      for (let w = 4; w <= b.weeks - 2; w += 4) out.push(addDays(b.from, w * WEEK - 1));
    if (["calib", "light", "focus", "final", "maintain"].includes(b.kind) && blocks[i + 1]?.kind !== "light") out.push(b.to);
  }
  return [...new Set(out)].filter((d) => d <= until).sort();
}
export function dueReview(p, date = today()) {
  if (!coachActive(p)) return null;
  const last = reviewDates(p, date).at(-1);
  if (!last || (p.coachPlan.reviews || []).some((r) => r.due === last)) return null;
  return last;
}
export const nextReview = (p, date = today()) => reviewDates(p, addDays(date, 120)).find((d) => d > date) || null;

export function latestMeasure(p, key, date = today(), from = "0000") {
  const list = (p.measurements || [])
    .filter((m) => m.date && m.date <= date && m.date >= from && num(key === "weight" ? m.weight : m.values?.[key]) != null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const m = list.at(-1);
  return m ? { date: m.date, value: num(key === "weight" ? m.weight : m.values[key]) } : null;
}
/** Perte par semaine en % du poids, sur 3 semaines et 3 pesées au moins. */
export function weeklyLoss(p, date = today()) {
  const list = (p.measurements || []).filter((m) => m.date > addDays(date, -28) && m.date <= date && num(m.weight) != null).sort((a, b) => a.date.localeCompare(b.date));
  if (list.length < 3) return null;
  const weeks = dayDiff(list.at(-1).date, list[0].date) / WEEK;
  if (weeks < 2) return null;
  return ((list[0].weight - list.at(-1).weight) / list[0].weight) * 100 / weeks;
}
export function takeSnapshot(p, date = today()) {
  return {
    date,
    muscles: Object.fromEntries(coachGroups(p.id).filter((g) => !g.own).map((g) => {
      const r = muscleReport(p, g, date);
      return [g.key, r.forecast ? { exerciseId: r.exerciseId, name: r.exercise, v: r.trend.main.at(-1).v, loV: r.forecast.loV, hiV: r.forecast.hiV, label: r.forecastLabel, kind: r.trend.main.at(-1).kind, context: r.trend.main.at(-1).context } : null];
    })),
  };
}
export function buildReview(p, date = today()) {
  const due = dueReview(p, date) || reviewDates(p, date).at(-1) || date;
  const before = (p.coachPlan.snapshots || []).filter((s) => s.date < due).at(-1), from = before?.date || addDays(due, -27);
  const reports = coachGroups(p.id).filter((g) => !g.own).map((g) => muscleReport(p, g, date));
  const muscles = reports.map((r) => {
    const s = before?.muscles?.[r.key], now = r.trend?.rows.filter((x) => x.id === s?.exerciseId && x.kind === s?.kind && (s?.context == null || x.context === s.context) && x.date > from).at(-1);
    let result = null;
    if (s && now) result = now.v > s.hiV * 1.001 ? "Mieux que prévu" : now.v < s.loV * 0.999 ? "Sous la prévision" : "Comme prévu";
    return { ...r, planned: s?.label || null, result };
  });
  const measure = (key) => {
    const now = latestMeasure(p, key, date), old = latestMeasure(p, key, from);
    return { now, delta: now && old && now.date > old.date ? round(now.value - old.value, 1) : null, fresh: !!now && now.date >= addDays(due, -10) };
  };
  const sessions = (p.plan?.sessions || []).filter((s) => s.type === "strength" && s.date > from && s.date <= date && s.status !== "superseded");
  return {
    due, from, muscles,
    waist: measure("taille"), hips: measure(p.id === "emilie" ? "fessiers" : "hanches"), arm: measure("brasD"), weight: measure("weight"),
    sessions: { planned: sessions.length, done: sessions.filter((s) => ["completed", "partial"].includes(s.status)).length },
    proposal: proposal(p, date, muscles, { waist: measure("taille"), loss: weeklyLoss(p, date) }),
  };
}
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} et ${a.at(-1)}`).toLowerCase();
function proposal(p, date, muscles, { waist, loss }) {
  const now = currentBlock(p, date), blocks = coachBlocks(p, addDays(date, 120));
  // Un bilan fait en retard peut encore ouvrir la phase qui vient de commencer.
  const next = blocks.find((b) => b.waiting && !b.overlaid && ((date >= b.from && dayDiff(b.to, date) >= WEEK) || (b.from > date && b.from <= addDays(date, 8))));
  const flat = muscles.filter((m) => m.status === "flat" || m.status === "down"),
    down = muscles.filter((m) => m.status === "down"), up = muscles.filter((m) => m.status === "up");
  const test = coachTest(p, date), changes = [], boosts = {};
  // Une sèche s'arrête si la force baisse ou si le poids descend trop vite.
  const cutting = now?.applied === "cut" || (now?.applied === "program" && now.kind === "cut");
  if (cutting && (loss > 1 || down.length >= 2))
    return {
      type: "stopcut", title: "Arrêter la sèche ici",
      why: loss > 1 ? `Tu perds environ ${numberLabel(loss)} % de ton poids par semaine. Au-delà de 1 %, on perd aussi du muscle.` : `La force baisse sur ${list(down.map((m) => m.name))}. C'est le signe que le muscle ne suit plus.`,
      changes: ["On passe en maintien : mêmes charges, on remange normalement."], keep: "Tes exercices et tes jours.", block: now,
    };
  if (p.id === "elite" && now?.applied === "build" && now.kind === "build" && waist.delta != null && waist.delta >= 2)
    return {
      type: "earlycut", title: "Une sèche douce de 6 semaines, plus tôt",
      why: `Ton tour de taille a pris ${numberLabel(waist.delta)} cm depuis le dernier bilan. On affine maintenant, puis on reprend la construction.`,
      changes: ["Mêmes charges, un peu moins de petites séries.", "Une pesée par semaine, pour ne pas descendre trop vite."], keep: "Tes grands exercices, tes charges et tes jours.",
    };
  for (const m of flat.slice(0, 2)) {
    if (cutting) break;
    // Le test des biceps doit rester propre : on attend son verdict.
    if (m.key === "bras" && ["a", "b"].includes(test?.phase)) continue;
    boosts[m.key] = 2;
    changes.push(`${m.name} : deux séries de plus par semaine.`);
  }
  if (test?.phase === "done" && test.better && !p.coachPlan.boosts?.brasPlus) {
    boosts.brasPlus = true;
    changes.push("Biceps : un passage de plus par semaine, le gagnant de ton test.");
  }
  if (next && NEEDS_YES.includes(next.kind))
    return {
      type: "phase", block: next, boosts, title: `${next.name}, ${next.weeks} semaines`,
      why: next.kind === "cut" ? "Tu as construit du muscle. C'est le moment de le faire ressortir." : up.length ? `${list(up.map((m) => m.name)).replace(/^./, (c) => c.toUpperCase())} : ça avance bien. On met maintenant l'accent sur ce qui se verra le plus.` : "C'est la suite prévue, et rien dans tes chiffres ne s'y oppose.",
      changes: [next.what, ...changes], keep: "Tes grands exercices, tes charges et tes jours.",
      stop: next.kind === "cut" ? "Je te propose d'arrêter si tu perds plus de 1 % de ton poids par semaine, ou si ta force baisse." : null,
    };
  if (changes.length)
    return { type: "boost", boosts, title: `Plus de travail : ${list(muscles.filter((m) => boosts[m.key]).map((m) => m.name)) || "biceps"}`, why: Object.values(boosts).some((v) => v !== true) ? "Ça n'avance plus depuis quelques semaines, alors que tu fais le travail." : "Ton test a parlé.", changes, keep: "Tout le reste du programme." };
  return { type: "keep", title: "On continue pareil", why: flat.length ? "Le test des biceps est en cours. J'attends son verdict avant de changer quoi que ce soit." : muscles.some((m) => m.trend?.enough) ? "Tes chiffres avancent. Changer maintenant ne servirait à rien." : "Je n'ai pas encore assez de séries notées pour proposer un vrai changement.", changes: [], keep: "Tout le programme." };
}
export const savable = (c) => structuredClone({ accepted: c.accepted, boosts: c.boosts, extra: c.extra, calib: c.calib ?? null });
export function logChange(c, label, before, more = {}) {
  c.log = [{ id: uid(), date: today(), label, before, ...more }, ...(c.log || [])].slice(0, 20);
}
export function answerReview(p, answer, date = today()) {
  const c = p.coachPlan, r = buildReview(p, date), x = r.proposal, before = savable(c);
  if (answer === "yes") {
    for (const [k, v] of Object.entries(x.boosts || {})) c.boosts[k] = v === true ? true : clamp((num(c.boosts[k]) || 0) + v, 0, 4);
    if (x.type === "phase") c.accepted[x.block.key] = true;
    const from = addDays(monday(date), 7);
    if (x.type === "earlycut") c.extra = [...c.extra, { key: `cut-${from}`, kind: "cut", from, to: addDays(from, 41) }];
    if (x.type === "stopcut") {
      if (x.block.key && c.extra.some((e) => e.key === x.block.key))
        c.extra = c.extra.map((e) => (e.key === x.block.key ? { ...e, to: addDays(from, -1) } : e)).filter((e) => e.to >= e.from);
      else if (x.block.applied !== "program") c.accepted[x.block.key] = false;
      if (x.block.to >= from) c.extra = [...c.extra, { key: `maintain-${from}`, kind: "maintain", from, to: x.block.to }];
    }
    if (x.type !== "keep") logChange(c, x.title, before);
  } else if (answer === "no" && x.type === "phase") {
    c.accepted[x.block.key] = false;
    logChange(c, `Gardé comme prévu, sans « ${x.block.name} »`, before);
  }
  c.reviews = [...(c.reviews || []), { id: uid(), date, due: r.due, title: x.title, answer }].slice(-60);
  c.snapshots = [...(c.snapshots || []), takeSnapshot(p, date)].slice(-30);
  return r;
}
/** Applique des changements déjà vérifiés (proposition de Claude acceptée). Annulable. */
export function applyChange(p, label, changes, date = today()) {
  const c = p.coachPlan, before = savable(c), from = addDays(monday(date), 7);
  for (const x of changes) {
    if (x.type === "muscle") c.boosts[x.key] = clamp((num(c.boosts[x.key]) || 0) + x.sets, -4, 4);
    if (x.type === "phase") {
      const to = addDays(from, x.weeks * WEEK - 1);
      // Une nouvelle phase remplace ce qui avait été ajouté avant sur les mêmes dates.
      c.extra = (c.extra || []).map((e) => (e.from < from && e.to >= from ? { ...e, to: addDays(from, -1) } : e)).filter((e) => e.to < from || e.from > to);
      c.extra.push({ key: `${x.kind}-${from}`, kind: x.kind, from, to });
    }
  }
  logChange(c, label, before);
}
export function undoLast(p) {
  const c = p.coachPlan, last = c?.log?.[0];
  if (!last || last.planId || last.edit || last.old) return null;
  Object.assign(c, structuredClone(last.before));
  c.log = c.log.slice(1);
  return last.label;
}

// ————— Semaine plus courte —————
export function weekDays(p, date = today()) {
  const from = monday(date);
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(from, i), all = (p.plan?.sessions || []).filter((s) => s.date === d && s.type !== "rest");
    return { date: d, sessions: all.filter((s) => s.status !== "superseded"), skipped: all.filter((s) => s.coachSkipped) };
  });
}
export function shortenWeek(p, date = today()) {
  const week = weekDays(p, date), open = week.filter((d) => d.date >= today() && d.sessions.length && d.sessions.every((s) => s.status === "planned"));
  if (week.filter((d) => d.sessions.length).length < 2 || !open.length) return null;
  const strong = (d) => d.sessions.some((s) => s.type === "strength"), cardio = week.filter((d) => d.sessions.length && !strong(d));
  const cut = currentBlock(p, date)?.applied === "cut", groups = coachGroups(p.id).filter((g) => (PRIORITIES[p.id] || []).includes(g.key));
  const value = (d) => {
    if (!strong(d)) return cut && cardio.length < 2 ? 1000 : 0;
    return 100 + d.sessions.flatMap((s) => s.exercises || []).filter((e) => groups.some((g) => g.muscles.includes(exerciseById(e.exerciseId)?.muscle))).reduce((n, e) => n + e.targetSets, 0);
  };
  const drop = [...open].sort((a, b) => value(a) - value(b) || b.date.localeCompare(a.date))[0];
  for (const s of drop.sessions) ((s.status = "superseded"), (s.coachSkipped = true));
  return drop;
}
export function restoreWeek(p, date = today()) {
  let n = 0;
  for (const d of weekDays(p, date)) for (const s of d.skipped) if (s.date >= today()) ((s.status = "planned"), delete s.coachSkipped, n++);
  return n;
}

// ————— La suite, sans fin —————
export function planEnd(p) {
  return (p.plan?.sessions || []).reduce((a, s) => (s.date > a ? s.date : a), "") || null;
}
export function sequelDue(p, date = today()) {
  const end = planEnd(p);
  return !!(coachActive(p) && end && dayDiff(end, date) <= 28);
}
/** Crée le cycle suivant après la dernière séance prévue ; l'ancien est archivé. */
export function continueProgram(p, generate, date = today()) {
  const end = planEnd(p);
  const start = monday(addDays(end && end >= date ? end : date, 7));
  const rest = (p.plan?.sessions || []).filter((s) => s.date >= date && s.status === "planned").map((s) => structuredClone(s));
  archivePlan(p);
  p.programDeferrals = [];
  p.user.startDate = start;
  p.plan = generate(p, { source: "legacy", weeks: 52, startDate: start });
  p.plan.sessions = [...rest, ...p.plan.sessions];
  return start;
}

export function ensureCoachPlan(p, on = today()) {
  if (p.coachPlan?.version === COACH_VERSION) return false;
  p.coachPlan = defaultCoachPlan(p.id, on);
  return true;
}
export function validCoachPlan(c) {
  const obj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  return obj(c) && validDate(c.start) && ["active", "proposed", "off"].includes(c.status) && obj(c.accepted) && obj(c.boosts) && obj(c.weeks) &&
    [c.extra, c.reviews, c.snapshots, c.log].every((a) => Array.isArray(a) && a.length <= 200) &&
    (c.calib == null || (Number.isInteger(c.calib) && c.calib >= 0 && c.calib <= 2)) &&
    (c.wishes == null || obj(c.wishes)) && (c.notebook == null || (Array.isArray(c.notebook) && c.notebook.length <= 200)) &&
    (c.program == null || (obj(c.program) && validDate(c.program.start) && Array.isArray(c.program.spec?.phases))) &&
    (c.draft == null || (obj(c.draft) && Array.isArray(c.draft.spec?.phases))) &&
    (c.claude == null || (obj(c.claude) && Array.isArray(c.claude.lines) && Array.isArray(c.claude.changes))) &&
    c.extra.every((e) => obj(e) && validDate(e.from) && validDate(e.to) && ["cut", "maintain", "build", "focus", "light"].includes(e.kind));
}
