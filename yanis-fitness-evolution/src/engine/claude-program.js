// Le programme fait par Claude (1.38.0). Claude propose tout : phases, jours,
// exercices, cardio et repas. L'appli prépare la demande, vérifie la réponse avec des
// listes fermées, calcule les dates et les quantités, et n'installe rien sans un oui.
// L'ancien programme est mis de côté : il peut être repris ou recommencé.
import { EXERCISES, exerciseById, legacy, FOOD } from "../data/library.js";
import { videoFor } from "../data/exercise-videos.js";
import { today, addDays, monday, dayDiff, num, uid, norm, dateLabel, numberLabel } from "./utils.js";
import { FORCE_TESTS, estimate1RMFrom } from "./force.js";
import { estimateMinutes, generatePlan, makeTarget } from "./planner.js";
import { sourceBlocks } from "./workout-flow.js";
import { sourcePool } from "./source-schedule.js";
import { archivePlan } from "./plan-memory.js";
import { coachGroups, groupOf, muscleReport, savable, logChange, undoLast, latestMeasure, weeklyLoss } from "./coach-plan.js";
import { programActive, programPhases } from "./program-phase.js";
import { agenda, revertEdit } from "./coach-write.js";
import { MEALS, DEFAULT_MENUS, avoidedFood, nutritionTargets, generateMeals } from "./nutrition.js";

const long = { weekday: "long", day: "numeric", month: "long" }, dm = { day: "numeric", month: "long" };
const text = (v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
export const DAY_NAMES = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const KINDS = ["build", "focus", "strength", "cut", "light", "maintain", "final"];
const RECENT_RM = 56;

// ————— Les demandes de la personne —————
export const defaultWishes = (id) => ({
  days: id === "emilie" ? 4 : 5, minutes: 75, tone: "motivant", light: id === "emilie", direct: id !== "emilie", legs: true,
  // null : la question n'a pas encore été posée. "" : rien à éviter.
  avoid: null, note: "",
});
export const wishesOf = (p) => ({ ...defaultWishes(p.id), ...(p.coachPlan?.wishes || {}) });
export function setWishes(p, c) {
  const w = wishesOf(p), said = [];
  if (c.days != null) {
    if (!(c.days >= 2 && c.days <= 6)) return null;
    w.days = Math.trunc(c.days); said.push(`${w.days} jours par semaine`);
  }
  if (c.minutes != null) {
    if (!(c.minutes >= 25 && c.minutes <= 120)) return null;
    w.minutes = Math.trunc(c.minutes); said.push(`${w.minutes} minutes par séance`);
  }
  if (c.light != null) { w.light = !!c.light; said.push(w.light ? "avec des semaines légères" : "sans semaine légère"); }
  if (c.avoid != null) { w.avoid = text(c.avoid, 200); if (/^(rien|aucun|aucune|non|pas d.?aliment.*)\.?$/i.test(w.avoid)) w.avoid = ""; said.push(w.avoid ? `à éviter dans les repas : ${w.avoid}` : "aucun aliment à éviter"); }
  if (c.note != null) { w.note = text(c.note, 400); said.push(w.note ? `demande gardée : ${w.note}` : "demande particulière effacée"); }
  if (!said.length) return null;
  p.coachPlan.wishes = w;
  return said;
}

// ————— Les 1RM, au doigt ou à la voix —————
export const recentTests = (p, date = today()) => {
  const last = new Map();
  for (const t of p.forceTests || []) if (t.baseKey && num(t.estimate) > 0 && t.date && t.date <= date && dayDiff(date, t.date) <= RECENT_RM) last.set(t.baseKey, t);
  return [...last.values()];
};
export function addForceTest(p, { lift, kg, reps = 1 }, date = today()) {
  const test = FORCE_TESTS.find((t) => t.key === lift), r = reps == null ? 1 : Math.trunc(reps), estimate = estimate1RMFrom(kg, r);
  if (!test || estimate == null || estimate > 500) return null;
  const ex = EXERCISES.find((x) => x.name === test.exerciseName);
  p.forceTests.push({ id: uid(), baseKey: test.key, exerciseId: ex?.id || null, estimate, weight: num(kg), reps: r, declared: r === 1, unit: test.perHand ? "kg/main" : "kg total", additional: !!test.additional, date });
  return { name: test.name, estimate, reps: r, kg: num(kg) };
}
/** Ce qui manque avant d'envoyer. Rien n'est bloquant : la personne peut dire « envoie quand même ». */
export function missingFor(p, date = today()) {
  const out = [], n = recentTests(p, date).length;
  if (n < 3) out.push({ key: "rm", text: n ? `Seulement ${n} 1RM récent${n > 1 ? "s" : ""}. Il en faut au moins trois, par exemple développé couché, squat et rowing.` : "Tes 1RM. Il en faut au moins trois, par exemple développé couché, squat et rowing." });
  const body = [num(p.user.age), num(p.user.height), latestMeasure(p, "weight", date)?.value ?? num(p.user.weight)];
  if (body.some((v) => !v)) out.push({ key: "body", text: "Ton poids, ta taille et ton âge dans le profil, pour calculer les repas." });
  if (wishesOf(p).avoid == null) out.push({ key: "avoid", text: "Les aliments que tu ne manges pas ou que tu ne dois pas manger." });
  return out;
}

// ————— La demande envoyée à Claude —————
const EXCLUDED = /test|activation|mobilit|etirement|respiration|echauffement/;
const LEGS = ["qua", "isc", "fes", "moy", "mol", "add"];
export function allowedExercises(p) {
  const done = new Set((p.sessions || []).flatMap((s) => (s.exercises || []).filter((e) => e.sets?.length).map((e) => e.exerciseId)));
  const planned = new Set([p.plan, ...(p.archivedPlans || [])].filter(Boolean).flatMap((x) => x.sessions || []).flatMap((s) => (s.exercises || []).map((e) => e.exerciseId)));
  return EXERCISES.filter((e) =>
    !EXCLUDED.test(norm(e.name)) && !p.preferences.refused.includes(e.id) && (videoFor(e) || done.has(e.id) || planned.has(e.id)) &&
    e.equipment.every((q) => p.equipment.includes(q)) && groupOf(p.id, e.muscle) &&
    // Jambes : seulement des mouvements que la personne connaît déjà. L'exercice et l'amplitude restent son choix.
    (!LEGS.includes(e.muscle) || done.has(e.id) || planned.has(e.id)));
}
export function nextStart(date = today()) {
  return monday(date) === date ? date : addDays(monday(date), 7);
}
export function programWeeks(p, start) {
  const goal = p.coachPlan?.goal;
  const n = goal && goal > start ? Math.ceil((dayDiff(goal, start) + 1) / 7) : 0;
  return n >= 4 && n <= 52 ? n : p.id === "emilie" ? 20 : 26;
}
export const goalText = (p) => p.coachPlan?.wishes?.goal || (p.id === "emilie" ? "Ventre et fessiers plus fermes, sans régime ni vraie perte de poids." : "Plus musclé et dessiné, abdos et biceps en priorité, avec des changements visibles fin juin 2027.");
const POOL_IDS = ["endurance", "interval", "sprint", "aquahiit", "aquatabata", "recovery"];
const BIKE = { hiit: "HIIT elliptique", inter: "Intervalles elliptique", endu: "Endurance elliptique", recup: "Récupération active" };
export function programRequest(p, date = today()) {
  const start = nextStart(date), weeks = programWeeks(p, start), w = wishesOf(p), list = allowedExercises(p);
  const pool = p.equipment.includes("pool"), bike = p.equipment.includes("elliptical");
  const foods = {};
  for (const [name, f] of Object.entries(FOOD)) if (!avoidedFood(name, w.avoid)) (foods[f.cat] ||= []).push(name);
  const m = (k) => latestMeasure(p, k, date, addDays(date, -120));
  const done = (p.sessions || []).filter((s) => s.date > addDays(date, -28) && s.date <= date && ["completed", "partial"].includes(s.status)).length;
  return {
    v: 1, today: date, start, weeks, end: addDays(start, weeks * 7 - 1), goal: goalText(p),
    wishes: { daysPerWeek: w.days, minutesMax: w.minutes, lightWeeks: w.light, directStart: w.direct, legsIncluded: w.legs, foodsToAvoid: w.avoid || "aucun", note: w.note },
    person: { sex: p.user.sex || (p.id === "emilie" ? "female" : "male"), age: num(p.user.age), heightCm: num(p.user.height), weightKg: m("weight")?.value ?? num(p.user.weight), level: p.user.level || null, waistCm: m("taille")?.value ?? null, weeklyWeightLossPercent: weeklyLoss(p, date) },
    strength: recentTests(p, date).map((t) => ({ lift: FORCE_TESTS.find((f) => f.key === t.baseKey)?.name, oneRepMaxKg: num(t.estimate), date: t.date })),
    progress: coachGroups(p.id).map((g) => { const r = muscleReport(p, g, date); return r.exercise ? { muscle: g.name, exercise: r.exercise, now: r.now, verdict: r.verdict } : null; }).filter(Boolean),
    sessionsDoneLast28Days: done,
    mustCover: coachGroups(p.id).map((g) => g.name),
    exercises: Object.fromEntries(coachGroups(p.id).map((g) => [g.name, list.filter((e) => g.muscles.includes(e.muscle)).map((e) => (e.timed ? `${e.id} (secondes)` : e.id))])),
    cardio: [...(pool ? POOL_IDS : []), ...(bike ? Object.keys(BIKE) : [])],
    meals: MEALS.map((x) => x.name), foods,
    originalProgram: { name: "GB Performance, 52 semaines", methods: Object.values(legacy[p.id].PROGRAM).map((x) => `${x.titre} : ${x.methode}, ${x.schema}, ${x.intensite}`) },
    notebook: (p.coachPlan?.notebook || []).slice(0, 30).map((n) => n.text), agenda: agenda(p, date),
    current: programActive(p) ? compact(p.coachPlan.program.spec) : null,
    draft: p.coachPlan?.draft ? compact(p.coachPlan.draft.spec) : null,
  };
}
/** Forme courte, la même que celle demandée à Claude. */
export function compact(spec) {
  return {
    title: spec.title, why: spec.why,
    phases: spec.phases.map((x) => ({
      name: x.name, what: x.what, kind: x.kind, weeks: x.weeks, kcal: x.kcal, protein: x.protein, fat: x.fat,
      days: x.week.map((d) => ({ day: d.day + 1, name: d.name, ex: d.ex.map((e) => [e.id, e.sets, e.reps, e.rest, e.note]), cardio: d.cardio ? [d.cardio.id, d.cardio.level] : null })),
    })),
    menus: spec.menus,
  };
}

// ————— Vérification de la réponse —————
// Claude peut écrire la même chose autrement (« Lundi », un objet au lieu d'une liste) : on accepte, sans rien deviner d'autre.
const dayNumber = (v) => { const i = DAY_NAMES.findIndex((n) => norm(n) === norm(v)); return i >= 0 ? i : Math.trunc(num(v) || 0) - 1; };
const row = (e) => (Array.isArray(e) ? e : isObj(e) ? [e.id ?? e.exercise ?? e.name, e.sets, e.reps, e.rest, e.note] : null);
const cardioRow = (c) => (Array.isArray(c) ? c : isObj(c) ? [c.id ?? c.name, c.level] : typeof c === "string" ? [c, 1] : null);
const menuDay = (d) => (Array.isArray(d) ? d : isObj(d) ? (Array.isArray(d.meals) ? d.meals : MEALS.map((m) => { const k = Object.keys(d).find((x) => norm(x).startsWith(norm(m.name).slice(0, 5))); return k ? d[k] : null; })) : []);
function cleanDay(p, raw, allowed, minutes, refused) {
  const day = dayNumber(raw?.day);
  if (day < 0 || day > 6) return null;
  const ex = [], seen = new Set();
  for (const v of Array.isArray(raw.ex) ? raw.ex.slice(0, 12) : []) {
    const e = row(v);
    if (!e) continue;
    const id = String(e[0] || "").replace(/ \(secondes\)$/, ""), x = allowed.get(id);
    if (!x || seen.has(id)) { if (!x) refused.add(text(id, 60)); continue; }
    let reps = String(e[2] ?? "").replace(/\s|à|–/g, (c) => (c === "à" || c === "–" ? "-" : "")), sets = Math.max(1, Math.min(8, Math.trunc(num(e[1]) || 3)));
    if (/^\d{1,3}(,\d{1,3})+$/.test(reps)) {
      const l = reps.split(",").map(Number).slice(0, 8);
      if (l.some((n) => n < 1 || n > 30)) continue;
      sets = l.length; reps = l.join(",");
    } else {
      const r = reps.match(/^(\d{1,3})(?:-(\d{1,3}))?$/), lo = r ? +r[1] : 8, hi = r ? +(r[2] || r[1]) : 12;
      if (x.timed ? lo < 5 || hi > 300 : lo < 1 || hi > 30 || hi < lo) continue;
      reps = lo === hi ? `${lo}` : `${lo}-${hi}`;
      sets = Math.min(6, sets);
    }
    seen.add(id);
    ex.push({ id, sets, reps, rest: Math.max(0, Math.min(300, Math.trunc(num(e[3]) ?? 90))), note: text(e[4], 90) });
  }
  if (ex.length && ex.at(-1).rest < 45) ex.at(-1).rest = 60;
  let cardio = null;
  const c = cardioRow(raw.cardio);
  if (c?.[0]) {
    const id = String(c[0]), ok = POOL_IDS.includes(id) ? p.equipment.includes("pool") : BIKE[id] ? p.equipment.includes("elliptical") : false;
    if (ok) cardio = { id, level: Math.max(0, Math.min(2, Math.trunc(num(c[1]) || 0))) };
    else refused.add(text(id, 40));
  }
  if (!ex.length && !cardio) return null;
  // La séance tient dans le temps voulu : on retire d'abord aux derniers exercices.
  const out = { day, name: text(raw.name, 60) || (ex.length ? "Musculation" : "Cardio"), ex, cardio };
  for (let guard = 0; ex.length && guard < 60 && dayMinutes(p, out) > minutes + 8; guard++) {
    const e = [...ex].reverse().find((v) => v.sets > 2 && !v.reps.includes(","));
    if (e) e.sets--;
    else if (ex.length > 3) ex.pop();
    else break;
  }
  return out;
}
const target = (p, e) => {
  const x = exerciseById(e.id);
  const t = makeTarget(x, p, { sourceRow: [x.name, null, String(e.sets), e.reps, x.tempo || "3010", e.rest, e.note], week: 0, deload: false });
  t.targetSets = e.sets;
  return t;
};
const dayMinutes = (p, d) => (d.ex.length ? estimateMinutes({ exercises: d.ex.map((e) => target(p, e)) }) : 0) + (d.cardio ? cardioMinutes(p, d.cardio) : 0);
function cardioMinutes(p, c) {
  return POOL_IDS.includes(c.id) ? Math.round(sourcePool(p, c.id, c.level).seconds / 60) : [15, 20, 25][c.level];
}
export function weekSets(p, week) {
  const n = {};
  for (const d of week) for (const e of d.ex) { const g = groupOf(p.id, exerciseById(e.id)?.muscle); if (g) n[g.key] = (n[g.key] || 0) + e.sets; }
  return n;
}
const MIN_SETS = { elite: { bras: 8, abs: 6, tri: 6, epaules: 4, pec: 6, dos: 6, jambes: 8 }, emilie: { fessiers: 8, abs: 4, arriere: 3, haut: 6, cuisses: 3 } };
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

const maxSets = (key) => (["jambes", "haut", "fessiers"].includes(key) ? 42 : 26);
const daySets = (d) => d.ex.reduce((n, e) => n + e.sets, 0);
/** Trop de jours : les plus légers disparaissent, leurs exercices rejoignent les autres séances. */
function fitDays(week, max) {
  if (week.length <= max) return week;
  const by = [...structuredClone(week)].sort((a, b) => daySets(b) - daySets(a)), kept = by.slice(0, max);
  for (const d of by.slice(max)) {
    for (const e of d.ex) { const to = [...kept].sort((a, b) => daySets(a) - daySets(b)).find((k) => !k.ex.some((x) => x.id === e.id)); if (to && daySets(to) < 26) to.ex.push(e); }
    const free = d.cardio && kept.find((k) => !k.cardio); if (free) free.cardio = d.cardio;
  }
  return kept.sort((a, b) => a.day - b.day);
}
/** Un muscle presque oublié : une série de plus sur ses exercices, sinon un exercice permis en plus. Rend les zones complétées. */
function fillShort(p, week, need, allowed) {
  const out = [];
  for (const g of coachGroups(p.id)) {
    const count = () => weekSets(p, week)[g.key] || 0, floor = need[g.key] || 1;
    if (count() >= floor) continue;
    for (let guard = 0; count() < floor && guard < 40; guard++) {
      const mine = week.flatMap((d) => d.ex).filter((e) => groupOf(p.id, exerciseById(e.id)?.muscle)?.key === g.key && !e.reps.includes(",") && e.sets < 4).sort((a, b) => a.sets - b.sets)[0];
      if (mine) { mine.sets++; continue; }
      const here = new Set(week.flatMap((d) => d.ex.map((e) => e.id))), day = [...week].filter((d) => d.ex.length && d.ex.length < 12).sort((a, b) => daySets(a) - daySets(b))[0];
      const add = [...allowed.values()].find((e) => !here.has(e.id) && groupOf(p.id, e.muscle)?.key === g.key);
      if (!day || !add) break;
      day.ex.push({ id: add.id, sets: Math.min(3, floor - count()), reps: add.timed ? "30-45" : "10-12", rest: 75, note: "" });
    }
    if (count() >= floor) out.push(g.name.toLowerCase());
  }
  return out;
}
function trimHeavy(p, week) {
  let done = false;
  for (const g of coachGroups(p.id)) for (let guard = 0; (weekSets(p, week)[g.key] || 0) > maxSets(g.key) && guard < 60; guard++) {
    const e = week.flatMap((d) => d.ex).filter((x) => groupOf(p.id, exerciseById(x.id)?.muscle)?.key === g.key && x.sets > 2 && !x.reps.includes(",")).sort((a, b) => b.sets - a.sets)[0];
    if (!e) break;
    e.sets--; done = true;
  }
  return done;
}

/** Rend { ok, spec, notes } ou { ok:false, reason } : la raison est aussi renvoyée à Claude pour qu'il corrige. */
export function checkProgram(p, raw, date = today()) {
  let j = raw;
  if (typeof raw === "string") try { j = JSON.parse(raw); } catch (e) { return { ok: false, reason: "La réponse de Claude est illisible ou coupée." }; }
  if (!isObj(j) || !Array.isArray(j.phases) || !j.phases.length) return { ok: false, reason: "Le programme de Claude est incomplet : il manque les phases." };
  if (j.profile && j.profile !== p.id) return { ok: false, reason: "Ce programme est pour l'autre profil. Change de profil dans Fitness, puis redemande." };
  const w = wishesOf(p), allowed = new Map(allowedExercises(p).map((e) => [e.id, e])), refused = new Set(), notes = [], phases = [];
  for (const x of j.phases.slice(0, 8)) {
    if (!isObj(x)) continue;
    let kind = KINDS.includes(x.kind) ? x.kind : "build";
    const weeks = Math.max(1, Math.min(16, Math.trunc(num(x.weeks) || 1)));
    if (kind === "light" && !w.light) {
      if (phases.length) phases.at(-1).weeks += weeks;
      notes.push("J'ai retiré une semaine légère, comme tu l'as demandé.");
      continue;
    }
    if (kind === "cut" && p.id === "emilie") { kind = "maintain"; x.kcal = 0; notes.push("Pas de sèche pour Émilie."); }
    const used = new Set(), week = [];
    for (const d of Array.isArray(x.days) ? x.days.slice(0, 7) : []) {
      const c = cleanDay(p, d, allowed, w.minutes, refused);
      if (c && !used.has(c.day)) { used.add(c.day); week.push(c); }
    }
    week.sort((a, b) => a.day - b.day);
    // Une phase sans jours reprend la semaine de la phase d'avant.
    const own = week.length ? week : phases.at(-1)?.week;
    if (!own) return { ok: false, reason: "La première phase n'a pas de semaine type." };
    const kept = fitDays(own, w.days);
    if (kept.length < own.length) notes.push(`J'ai regroupé les séances sur ${w.days} jours.`);
    const cap = kind === "cut" ? 0 : 12, floor = p.id === "emilie" ? -8 : -20;
    phases.push({
      name: text(x.name, 40) || "Phase", what: text(x.what, 110), kind, weeks, week: structuredClone(kept),
      kcal: Math.max(floor, Math.min(cap, Math.round(num(x.kcal) || 0))),
      protein: Math.max(1.6, Math.min(2.4, num(x.protein) ?? 2)), fat: Math.max(0.7, Math.min(1.3, num(x.fat) ?? 0.9)),
    });
  }
  if (!phases.length) return { ok: false, reason: "Aucune phase utilisable dans la réponse de Claude." };
  const need = MIN_SETS[p.id] || MIN_SETS.elite;
  for (const x of phases) {
    if (["light", "final"].includes(x.kind)) continue;
    const filled = fillShort(p, x.week, need, allowed);
    if (filled.length) notes.push(`J'ai complété ${filled.join(", ")} : il n'y en avait pas assez.`);
    if (trimHeavy(p, x.week)) notes.push("J'ai retiré quelques séries en trop.");
    const n = weekSets(p, x.week), short = coachGroups(p.id).filter((g) => (n[g.key] || 0) < (need[g.key] || 1));
    if (short.length) return { ok: false, reason: `Phase « ${x.name} » : trop peu de travail pour ${short.map((g) => `${g.name.toLowerCase()} (${n[g.key] || 0} séries, il en faut au moins ${need[g.key] || 1})`).join(", ")}.` };
    const heavy = coachGroups(p.id).find((g) => n[g.key] > maxSets(g.key));
    if (heavy) return { ok: false, reason: `Phase « ${x.name} » : trop de séries pour ${heavy.name.toLowerCase()} (${n[heavy.key]} par semaine).` };
  }
  // Les durées tombent juste sur la date visée.
  const start = nextStart(date), goal = programWeeks(p, start), body = phases.filter((x) => x.kind !== "final");
  let diff = goal - phases.reduce((n, x) => n + x.weeks, 0);
  for (let guard = 0; diff && body.length && guard < 200; guard++) {
    const x = [...body].filter((v) => v.kind !== "cut" || diff < 0).sort((a, b) => (diff > 0 ? a.weeks - b.weeks : b.weeks - a.weeks))[0] || body[0];
    if (diff < 0 && x.weeks <= 1) break;
    x.weeks += Math.sign(diff);
    diff -= Math.sign(diff);
  }
  const cut = phases.filter((x) => x.kind === "cut").reduce((n, x) => n + x.weeks, 0);
  if (cut > 12) return { ok: false, reason: `La sèche dure ${cut} semaines, c'est trop long. Douze au plus.` };
  if (refused.size) notes.push(`Écarté par l'appli, car inconnu ou sans matériel : ${[...refused].slice(0, 4).join(", ")}.`);
  // Repas : sept journées, trois repas et une collation, seulement des aliments connus et permis.
  const category = (f) => FOOD[f]?.cat;
  let fixed = 0;
  const menus = Array.from({ length: 7 }, (_, d) => MEALS.map((_, i) => {
    const all = menuDay(j.menus?.[d]), rawRows = Array.isArray(all[i]) ? all[i] : Array.isArray(all[i]?.foods) ? all[i].foods : [];
    const rows = [...new Set(rawRows.map((f) => text(Array.isArray(f) ? f[0] : isObj(f) ? f.food ?? f.name : f, 60)))].filter((f) => category(f) && !avoidedFood(f, w.avoid)).slice(0, 6);
    if (rows.some((f) => category(f) === "prot") && rows.length > 1) return rows;
    fixed++;
    const spare = [0, 1, 2].map((n) => DEFAULT_MENUS[(d + i + n) % 3][i].filter((f) => !avoidedFood(f, w.avoid)));
    const found = spare.find((l) => l.some((f) => category(f) === "prot"));
    return found || [...spare[0], Object.keys(FOOD).find((f) => category(f) === "prot" && !avoidedFood(f, w.avoid))].filter(Boolean);
  }));
  if (fixed > 14) return { ok: false, reason: "Il manque les repas : sept journées avec petit-déjeuner, déjeuner, collation et dîner, chacun avec une source de protéines de la liste." };
  if (fixed) notes.push(`${fixed} repas complété${fixed > 1 ? "s" : ""} par l'appli.`);
  return { ok: true, notes: [...new Set(notes)], spec: { v: 1, title: text(j.title, 80) || "Programme de Claude", why: text(j.why, 500), phases, menus } };
}

// ————— Des séances datées —————
function cardioParts(p, c) {
  const pool = POOL_IDS.includes(c.id);
  if (!pool) { const minutes = cardioMinutes(p, c); return { type: c.id === "recup" ? "recovery" : "cardio", name: BIKE[c.id], part: { key: "cardio", type: c.id === "recup" ? "recovery" : "cardio", name: BIKE[c.id], protocolId: c.id, minutes, seconds: minutes * 60, format: "elliptical" } }; }
  const pp = sourcePool(p, c.id, c.level), kind = ["aquahiit", "aquatabata"].includes(c.id) ? "aqua" : c.id === "recovery" ? "recovery" : "swim";
  return { type: "swim", name: pp.name, part: { key: "pool", type: kind, name: pp.name, protocolId: c.id, level: c.level, seconds: pp.seconds, minutes: Math.round(pp.seconds / 60), format: "pool", levelName: pp.levelName, advice: pp.advice } };
}
export function buildSessions(p, spec, start, planId = uid()) {
  const sessions = [];
  let from = start, week = 0;
  for (const x of spec.phases)
    for (let i = 0; i < x.weeks; i++, week++, from = addDays(from, 7))
      for (const d of x.week) {
        const date = addDays(from, d.day), base = { date, status: "planned", source: "claude", phase: x.name, objective: x.what, week, deload: false, contentLocked: true };
        const strength = d.ex.length ? { ...base, id: `${planId}:${date}:strength`, time: "18:00", type: "strength", name: d.name, focus: [...new Set(d.ex.map((e) => exerciseById(e.id).muscle))].slice(0, 5), exercises: sourceBlocks(d.ex.map((e) => target(p, e))), preservePrescription: true, standalone: false } : null;
        if (strength) { strength.estimatedMinutes = estimateMinutes(strength); sessions.push(strength); }
        if (d.cardio) {
          const c = cardioParts(p, d.cardio);
          sessions.push({ ...base, id: `${planId}:${date}:extra`, time: strength ? "19:15" : "18:00", type: c.type, sourceKind: strength ? "post-cardio" : c.type, parentId: strength?.id, name: c.name, exercises: [], focus: [], components: [c.part], instructions: c.part.advice || "", estimatedMinutes: c.part.minutes });
        }
      }
  return sessions;
}

// ————— Changer de programme, sans rien perdre —————
const busy = (p) => !!p.workout || !!(p.timer && !p.timer.done);
function planName(plan) { return plan.source === "claude" ? "Programme de Claude" : plan.source === "legacy" ? "Mon programme d'origine" : plan.name || "Programme"; }
/** Met le programme en cours de côté à partir de `from` ; ses séances d'ici là restent à faire. */
function shelve(p, from, date) {
  const c = p.coachPlan, rest = (p.plan?.sessions || []).filter((s) => s.status === "planned" && s.date >= date && s.date < from).map((s) => structuredClone(s));
  archivePlan(p, { from, shelf: { at: date, name: planName(p.plan), startDate: p.user.startDate || null, frequency: p.user.frequency || null, deferrals: structuredClone(p.programDeferrals || []), coach: structuredClone(savable(c)), program: structuredClone(c.program || null) } });
  return rest;
}
function finishSwitch(p, label, previous) {
  p.coachPlan.today = null;
  p.adaptations?.unshift({ id: uid(), date: today(), label, detail: "L'autre programme est gardé dans Mes programmes. Ton historique ne change pas." });
  logChange(p.coachPlan, label, savable(p.coachPlan), { planId: previous });
}
export function installProgram(p, spec, date = today(), from = nextStart(date)) {
  if (busy(p)) return null;
  const previous = p.plan?.id, rest = shelve(p, from, date), id = uid(), sessions = buildSessions(p, spec, from, id);
  p.plan = { id, name: "Programme de Claude", source: "claude", startDate: from, weeks: spec.phases.reduce((n, x) => n + x.weeks, 0), frequency: spec.phases[0].week.length, goal: p.user.goal, createdAt: Date.now(), sessions: [...rest, ...sessions] };
  p.programDeferrals = [];
  p.user.startDate = from;
  Object.assign(p.coachPlan, { program: { spec: structuredClone(spec), start: from, acceptedAt: date }, draft: null, claude: null, extra: [], boosts: {}, status: "active" });
  finishSwitch(p, "Nouveau programme de Claude", previous);
  return { from };
}
/** Les programmes gardés, le plus récent d'abord. */
export function keptPlans(p) {
  return (p.archivedPlans || []).filter((x) => x.shelf && x.id !== p.plan?.id).map((x) => {
    const left = x.sessions.filter((s) => s.shelved), done = x.sessions.filter((s) => ["completed", "partial"].includes(s.status)).length;
    return { id: x.id, name: x.shelf.name, source: x.source, weeks: x.weeks, done, left: left.length, at: x.shelf.at, week: left.length ? (left.reduce((a, s) => (s.date < a.date ? s : a)).week || 0) + 1 : x.weeks };
  }).sort((a, b) => b.at.localeCompare(a.at));
}
/** mode « resume » : la suite reprend lundi là où elle s'était arrêtée. « restart » : depuis la première semaine. */
export function switchPlan(p, id, mode = "resume", date = today()) {
  const old = (p.archivedPlans || []).find((x) => x.id === id && x.shelf);
  if (!old || busy(p)) return null;
  const left = old.sessions.filter((s) => s.shelved), from = nextStart(date);
  if (mode === "resume" && !left.length) return null;
  const previous = p.plan?.id, shelf = old.shelf, rest = shelve(p, from, date), c = p.coachPlan;
  const claude = old.source === "claude" && shelf.program;
  if (mode === "restart") {
    // L'ancien exemplaire reste dans l'historique, sans être proposé deux fois.
    const kept = p.archivedPlans.find((x) => x.id === id);
    delete kept.shelf;
    p.user.startDate = from;
    p.programDeferrals = [];
    if (claude) {
      const nid = uid();
      p.plan = { ...structuredClone(old), id: nid, startDate: from, createdAt: Date.now(), sessions: buildSessions(p, shelf.program.spec, from, nid) };
      delete p.plan.shelf; delete p.plan.archivedAt; delete p.plan.archivedDate;
      c.program = { ...structuredClone(shelf.program), start: from };
    } else {
      if (shelf.frequency) p.user.frequency = shelf.frequency;
      p.plan = generatePlan(p, { source: old.source === "smart" ? "smart" : "legacy", weeks: old.weeks || 52, startDate: from });
      c.program = null;
    }
  } else {
    const first = monday(left.reduce((a, s) => (s.date < a ? s.date : a), "9999-12-31")), delta = Math.max(0, dayDiff(from, first));
    p.archivedPlans = p.archivedPlans.filter((x) => x.id !== id);
    p.plan = structuredClone(old);
    delete p.plan.shelf; delete p.plan.archivedAt; delete p.plan.archivedDate;
    for (const s of p.plan.sessions) if (s.shelved) { s.status = "planned"; s.date = addDays(s.date, delta); delete s.shelved; }
    if (p.plan.startDate) p.plan.startDate = addDays(p.plan.startDate, delta);
    p.user.startDate = shelf.startDate ? addDays(shelf.startDate, delta) : p.plan.startDate;
    if (shelf.frequency) p.user.frequency = shelf.frequency;
    p.programDeferrals = structuredClone(shelf.deferrals || []);
    c.program = claude ? { ...structuredClone(shelf.program), start: addDays(shelf.program.start, delta) } : null;
  }
  // Les séances d'ici lundi restent à faire, une seule fois chacune.
  const keep = new Set(rest.map((s) => s.id));
  p.plan.sessions = [...rest, ...p.plan.sessions.filter((s) => !keep.has(s.id))].sort((a, b) => a.date.localeCompare(b.date));
  if (shelf.coach) Object.assign(c, structuredClone(shelf.coach));
  c.draft = null;
  finishSwitch(p, `${shelf.name} ${mode === "restart" ? "recommencé" : "repris"}`, previous);
  return { from, name: shelf.name };
}
/** Annule le dernier changement du coach, y compris un changement de programme. */
export function undoCoach(p, date = today()) {
  const last = p.coachPlan?.log?.[0];
  if (last?.edit) return revertEdit(p, last) ? last.label : null;
  if (!last?.planId) return undoLast(p);
  const label = last.label;
  if (!switchPlan(p, last.planId, "resume", date)) return null;
  // Ni l'annulation ni le changement annulé ne restent dans la liste.
  p.coachPlan.log = p.coachPlan.log.slice(2);
  return label;
}

// ————— Ce que YANIS lit —————
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} et ${a.at(-1)}`);
export function programSpoken(p, spec, start = nextStart()) {
  const weeks = spec.phases.reduce((n, x) => n + x.weeks, 0), first = spec.phases[0];
  let from = start;
  const steps = spec.phases.map((x) => { const to = addDays(from, x.weeks * 7 - 1), s = `${x.name}, jusqu'au ${dateLabel(to, dm)}`; from = addDays(to, 1); return s; });
  const n = weekSets(p, first.week), sets = coachGroups(p.id).filter((g) => n[g.key]).map((g) => `${g.name.toLowerCase()} ${n[g.key]}`);
  const kcal = foodSummary(p, spec, first);
  return [
    `${weeks} semaines, dès ${dateLabel(start, long)}.`, spec.why,
    `Ta semaine : ${first.week.map((d) => `${DAY_NAMES[d.day].toLowerCase()}, ${d.name.toLowerCase()}`).join(" ; ")}.`,
    `Séries par semaine : ${sets.join(", ")}.`, `Les étapes : ${steps.join(" ; ")}.`,
    `Les repas : trois repas et une collation${kcal ? `, environ ${kcal} kilocalories par jour au début` : ""}.`,
  ].filter(Boolean).join(" ");
}
function foodSummary(p, spec, phase) {
  const t = nutritionTargets(p, today(), phase);
  return t ? numberLabel(Math.round(t.mean / 50) * 50, 0) : null;
}
/** Tout ce qu'il faut à la page « Programme » : séries avant et après, échéances, premier menu. */
export function draftView(p, spec, date = today()) {
  const start = nextStart(date);
  let from = start;
  const phases = spec.phases.map((x) => { const to = addDays(from, x.weeks * 7 - 1), out = { ...x, from, to }; from = addDays(to, 1); return out; });
  const old = {};
  const base = (p.plan?.sessions || []).filter((s) => s.type === "strength" && !s.deload && s.status === "planned" && s.date >= start);
  const day0 = base[0]?.date ? monday(base[0].date) : null;
  for (const s of base.filter((s) => day0 && s.date < addDays(day0, 7))) for (const e of s.exercises) { const g = groupOf(p.id, exerciseById(e.exerciseId)?.muscle); if (g) old[g.key] = (old[g.key] || 0) + e.targetSets; }
  const now = weekSets(p, spec.phases[0].week);
  return {
    start, end: phases.at(-1).to, weeks: phases.reduce((n, x) => n + x.weeks, 0), phases,
    week: phases[0].week.map((d) => ({ ...d, label: DAY_NAMES[d.day], minutes: dayMinutes(p, d), cardioName: d.cardio ? cardioParts(p, d.cardio).name : null })),
    sets: coachGroups(p.id).map((g) => ({ name: g.name, before: old[g.key] || 0, after: now[g.key] || 0 })),
    meals: generateMeals(p, start, 0, { spec, phase: phases[0], strengthDays: phases[0].week.filter((d) => d.ex.length).map((d) => d.day) }),
  };
}
export { programPhases };
