// YANIS et Claude écrivent dans l'appli (1.39.0). Une demande = une liste d'actions
// simples. Tout est essayé sur une copie : si une action est impossible, rien n'est
// fait et la raison est dite. L'appli rend d'abord un aperçu ; après le oui, elle
// applique et garde de quoi annuler. L'historique, les photos et les sauvegardes ne
// ne sont effacés que sur demande précise, après le oui, avec retour en arrière.
import { EXERCISES, EQUIPMENT, FOOD, exerciseById, alternatives } from "../data/library.js";
import { today, addDays, monday, num, uid, norm, dateLabel, numberLabel } from "./utils.js";
import { makeTarget, estimateMinutes, shortenSession } from "./planner.js";
import { sourceBlocks } from "./workout-flow.js";
import { sourcePool } from "./source-schedule.js";
import { scheduledFamily } from "./schedule-group.js";
import { actualActivity, actualMeasurement, validDate, userProfile } from "./validation.js";
import { FORCE_TESTS } from "./force.js";
import { MEALS, avoidedFood, generateMeals } from "./nutrition.js";
import { RM_DEFAULT, rmPlan, isRm, saveRm } from "./rm-session.js";
import { completePlanned } from "./plan-memory.js";
import { MUSCLES } from "../data/library.js";
import { autoSets, clearSets, isMissing, resumeSession } from "./session-reopen.js";
import { completeSession } from "./complete-session.js";
import { savable, logChange } from "./coach-plan.js";
import { workoutLoad } from "./fitness.js";

const long = { weekday: "long", day: "numeric", month: "long" };
const fail = (t) => { throw new Error(t); };
const clean = (v, n = 200) => String(v ?? "").replace(/[\u0000-\u001f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} et ${a.at(-1)}`);
const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
const asList = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);
const WEEKDAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

export function parseDay(v, now = today()) {
  const s = norm(v || "aujourd hui");
  if (validDate(String(v))) return String(v);
  if (/apres demain/.test(s)) return addDays(now, 2);
  if (/demain|tomorrow/.test(s)) return addDays(now, 1);
  if (/^hier|yesterday/.test(s)) return addDays(now, -1);
  if (/aujourd|today|ce soir|cet apres|ce matin|maintenant|current/.test(s)) return now;
  const i = WEEKDAYS.findIndex((d) => s.includes(d));
  if (i >= 0) { let d = addDays(monday(now), i); if (d < now || (/prochain/.test(s) && d < addDays(monday(now), 7))) d = addDays(d, 7); return d; }
  return fail(`Je ne comprends pas le jour « ${clean(v, 30)} ».`);
}
const time = (v, d = "18:00") => {
  const m = String(v ?? "").match(/^(\d{1,2})(?:\s*[:h]\s*(\d{2})?)?$/i);
  return m && +m[1] < 24 && +(m[2] || 0) < 60 ? `${m[1].padStart(2, "0")}:${m[2] || "00"}` : d;
};
const stem = (w) => w.replace(/(s|x)$/, "");
const wordsOf = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !["de", "du", "la", "le", "les", "des", "au", "aux", "avec", "sur", "et", "en", "un", "une"].includes(w)).map(stem);
/** Trouve l'exercice dit avec ses mots. `pool` : les exercices où chercher d'abord. Rien de sûr : on le dit. */
export function findByWords(p, said, pool = null) {
  const direct = EXERCISES.find((e) => e.id === String(said)) || EXERCISES.find((e) => norm(e.name) === norm(said));
  if (direct && (!pool || pool.includes(direct.id))) return direct;
  const w = wordsOf(said);
  if (!w.length) return null;
  const from = pool ? pool.map(exerciseById).filter(Boolean) : EXERCISES.filter((e) => !/test/.test(norm(e.name)));
  const planned = new Set((p.plan?.sessions || []).flatMap((s) => (s.exercises || []).map((e) => e.exerciseId)));
  const rows = from.map((e) => {
    const n = wordsOf(e.name), hit = w.filter((x) => n.some((y) => y === x || (x.length > 4 && y.startsWith(x)) || (y.length > 4 && x.startsWith(y)))).length;
    return { e, hit, score: hit / w.length - 0.04 * Math.max(0, n.length - hit) + (planned.has(e.id) ? 0.05 : 0) + (e.equipment.every((q) => p.equipment.includes(q)) ? 0.03 : 0) };
  }).filter((r) => r.hit / w.length >= (pool ? 0.5 : 0.6)).sort((a, b) => b.score - a.score);
  return rows[0]?.e || null;
}
const needExercise = (p, said, pool) => findByWords(p, said, pool) || fail(`Je ne trouve pas l'exercice « ${clean(said, 60)} »${pool ? " dans cette séance" : " dans l'appli"}.`);
const nameOf = (e) => e.sourceName || exerciseById(e.exerciseId)?.name || "exercice";

// ————— Séances —————
const open = (s) => s.status === "planned";
function sessionsOn(p, date, said, { strength = false } = {}) {
  let rows = (p.plan?.sessions || []).filter((s) => s.date === date && open(s) && s.type !== "rest" && (!strength || s.type === "strength"));
  const w = said ? wordsOf(said).filter((x) => !["seance", "bilan", "entrainement"].includes(x) || rows.some((s) => wordsOf(s.name).includes(x))) : [];
  if (w.length) {
    const hit = rows.filter((s) => { const n = wordsOf(s.name); return w.some((x) => n.some((y) => y.startsWith(x) || x.startsWith(y))); });
    if (hit.length) rows = hit;
  }
  return rows;
}
const day = (d) => dateLabel(d, long);
const busy = (p, s) => p.workout?.planId === s.id || p.timer?.meta?.planId === s.id;
function targetFrom(p, row) {
  const r = Array.isArray(row) ? row : row && typeof row === "object" ? [row.id ?? row.exercise ?? row.name, row.sets, row.reps, row.rest, row.note] : [row];
  const ex = needExercise(p, r[0]);
  if (p.preferences.refused.includes(ex.id)) fail(`Tu as refusé ${ex.name}. Dis-moi un autre exercice, ou réautorise-le.`);
  let reps = String(r[2] ?? "").replace(/\s/g, "").replace(/à|–/g, "-"), sets = Math.max(1, Math.min(8, Math.trunc(num(r[1]) || ex.defaultSets || 3)));
  if (/^\d{1,3}(,\d{1,3})+$/.test(reps)) sets = Math.min(8, reps.split(",").length);
  else if (!/^\d{1,3}(-\d{1,3})?$/.test(reps)) reps = ex.timed ? "30" : "8-12";
  const nums = reps.match(/\d+/g).map(Number);
  if (nums.some((n) => n < 1 || n > (ex.timed ? 600 : 50))) fail(`${ex.name} : le nombre de ${ex.timed ? "secondes" : "répétitions"} n'est pas possible.`);
  const t = makeTarget(ex, p, { sourceRow: [ex.name, null, String(sets), reps, ex.tempo || "3010", Math.max(0, Math.min(600, Math.trunc(num(r[3]) ?? ex.rest ?? 90))), clean(r[4], 90)], week: 0, deload: false });
  t.targetSets = sets; t.coachAdded = true;
  return t;
}
const scheme = (e) => `${e.targetSets} × ${String(e.repScheme || e.repsLow).replace(/,/g, "-").replace(/^(\d+)-(\d+)$/, "$1 à $2")}${e.seconds ? " s" : ""}`;
function refresh(s, p = null) {
  // Séance en cours : un exercice ajouté reçoit tout de suite sa charge.
  if (p && p.workout === s) for (const e of s.exercises) if (e.coachAdded && e.targetLoad == null && !(e.sets || []).length) { try { e.targetLoad = workoutLoad(p, e).targetLoad ?? null; } catch (x) {} }
  s.exercises = sourceBlocks(s.exercises.map(({ blockIndex, ...e }) => e)); s.estimatedMinutes = estimateMinutes(s); s.contentLocked = true; s.scheduleModified = true; }
function insert(p, s) {
  if (!p.plan) fail("Aucun programme n'est ouvert dans l'appli.");
  p.plan.sessions.push(s);
  p.plan.sessions.sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
}
const weekOf = (p, date) => (p.plan?.sessions || []).filter((s) => s.date <= date).at(-1)?.week || 0;
function remove(p, rows) {
  for (const s of rows) if (busy(p, s)) fail("Cette séance est en cours. Termine-la ou quitte-la d'abord.");
  const ids = new Set(rows.flatMap((s) => scheduledFamily(p.plan, s.id, { includeParents: false }).items.filter(open).map((x) => x.id)));
  const gone = p.plan.sessions.filter((s) => ids.has(s.id));
  // Mise de côté, pas détruite : « remets l'ancienne » la ramène.
  for (const s of gone) { s.status = "superseded"; s.coachRemoved = true; }
  return gone;
}
function dayTarget(p, a, now) {
  // « current » : la séance en cours, si elle est ouverte.
  if ((a.date === "current" || a.date == null) && p.workout) return { s: p.workout, live: true, when: "dans la séance en cours" };
  const date = parseDay(a.date === "current" ? null : a.date, now), rows = sessionsOn(p, date, a.session || a.name_session, { strength: true });
  if (!rows.length && (p.sessions || []).some((s) => s.exercises?.length && (s.date === date || s.startedOn === date))) fail(`Cette séance, ${day(date)}, est déjà notée comme faite. Il faut la rouvrir (reopen), corriger une série (fix_set) ou la refaire (copy).`);
  if (!rows.length) fail(`Aucune séance de musculation prévue ${day(date)}.`);
  if (rows.length > 1) fail(`Il y a ${rows.length} séances ${day(date)} : ${list(rows.map((s) => s.name))}. Laquelle ?`);
  return { s: rows[0], live: false, when: day(date) };
}
/** Toutes les séances concernées : une seule, ou toutes celles à venir avec cet exercice (« toujours »). */
function spots(p, a, now) {
  if (!a.always) { const t = dayTarget(p, a, now); return { rows: [t], when: t.when }; }
  const rows = (p.plan?.sessions || []).filter((s) => open(s) && s.date >= now && s.type === "strength").map((s) => ({ s, live: false }));
  if (p.workout) rows.push({ s: p.workout, live: true });
  return { rows, when: "dans toutes les séances à venir" };
}
const done = (e) => (e.sets || []).filter((x) => x.completed).length;

const CARDIO = { endurance: "pool", interval: "pool", sprint: "pool", aquahiit: "pool", aquatabata: "pool", recovery: "pool", hiit: "elliptical", inter: "elliptical", endu: "elliptical", recup: "elliptical" };
const CARDIO_NAME = { hiit: "HIIT elliptique", inter: "Intervalles elliptique", endu: "Endurance elliptique", recup: "Récupération active" };
function cardioKey(said) {
  const s = norm(Array.isArray(said) ? said[0] : said);
  if (CARDIO[s]) return s;
  const pool = /piscine|aqua|nage|natation/.test(s);
  if (/tabata/.test(s)) return "aquatabata";
  if (/sprint/.test(s)) return "sprint";
  if (/hiit/.test(s)) return pool ? "aquahiit" : "hiit";
  if (/interval/.test(s)) return pool ? "interval" : "inter";
  if (/recup|doux|leger/.test(s)) return pool ? "recovery" : "recup";
  if (/endurance|footing|velo|elliptique|cardio/.test(s)) return pool ? "endurance" : "endu";
  return pool ? "interval" : null;
}
function cardioSession(p, said, date, at, level = 1, minutes = null) {
  const id = cardioKey(said);
  if (!id) fail(`Je ne reconnais pas ce cardio : « ${clean(said, 40)} ».`);
  const kind = CARDIO[id];
  if (!p.equipment.includes(kind)) fail(`${EQUIPMENT[kind]} : ce matériel n'est pas dans ton profil.`);
  const base = { id: uid(), date, time: at, status: "planned", source: "claude", contentLocked: true, coachMade: true, exercises: [], focus: [], week: weekOf(p, date) };
  if (kind === "elliptical") {
    const m = Math.max(5, Math.min(90, Math.trunc(num(minutes) || 20)));
    return { ...base, type: id === "recup" ? "recovery" : "cardio", sourceKind: "cardio", name: CARDIO_NAME[id], estimatedMinutes: m, components: [{ key: "cardio", type: id === "recup" ? "recovery" : "cardio", name: CARDIO_NAME[id], protocolId: id, minutes: m, seconds: m * 60, format: "elliptical" }] };
  }
  const x = sourcePool(p, id, Math.max(0, Math.min(2, Math.trunc(num(level) ?? 1)))), m = Math.round(x.seconds / 60);
  return { ...base, type: "swim", sourceKind: "swim", name: x.name, instructions: x.advice || "", estimatedMinutes: m, components: [{ key: "pool", type: /aqua/.test(id) ? "aqua" : id === "recovery" ? "recovery" : "swim", name: x.name, protocolId: id, level: x.level, seconds: x.seconds, minutes: m, format: "pool", levelName: x.levelName, advice: x.advice }] };
}
export function rmSession(p, { date, at = "17:00", lifts = null, solo = true }) {
  const id = p.id === "emilie" ? "emilie" : "elite", keys = asList(lifts).length ? asList(lifts) : RM_DEFAULT[id];
  const plans = [...new Set(keys)].slice(0, 7).map((k) => {
    const test = FORCE_TESTS.find((t) => t.key === k) || fail(`Je ne reconnais pas le mouvement « ${clean(k, 30)} » pour un 1RM.`);
    return rmPlan(p, test.key, solo);
  }).filter((x) => x && x.ex.equipment.every((q) => p.equipment.includes(q)) && !p.preferences.refused.includes(x.ex.id));
  if (!plans.length) fail("Aucun mouvement du bilan n'est possible avec ton matériel.");
  const exercises = plans.map((x) => {
    const t = makeTarget(x.ex, p, { sourceRow: [x.ex.name, null, String(x.sets.length), x.sets.map((s) => s.reps).join(","), x.ex.tempo || "3010", 90, ""], week: 0, deload: false });
    return { ...t, targetSets: x.sets.length, targetLoad: x.sets[0].kg, sourceNote: `Bilan 1RM : 3 séries d'échauffement, puis ${x.single ? "3 essais d'une répétition" : "3 essais de 3 répétitions, le 1RM est calculé"}.`, rm: { lift: x.lift, est: x.est, single: x.single, sets: x.sets } };
  });
  const s = { id: uid(), date, time: at, type: "strength", name: "Bilan 1RM", focus: [...new Set(plans.map((x) => x.ex.muscle))].slice(0, 5), exercises: sourceBlocks(exercises), status: "planned", source: "coach", rmTest: true, coachMade: true, contentLocked: true, preservePrescription: true, standalone: false, deload: false, week: weekOf(p, date), objective: "Mesurer ta force d'aujourd'hui pour calculer tes charges." };
  s.estimatedMinutes = Math.round(plans.length * 14 + 8);
  return { session: s, plans };
}

// ————— Repas —————
function food(said, avoid) {
  const n = norm(said).replace(/œ/g, "oe"), names = Object.keys(FOOD), k = (x) => norm(x).replace(/œ/g, "oe");
  const w = wordsOf(n), found = names.find((x) => k(x) === n) || names.map((x) => ({ x, hit: w.filter((y) => wordsOf(k(x)).includes(y)).length, len: wordsOf(k(x)).length })).filter((r) => r.hit && r.hit / w.length >= 0.5).sort((a, b) => b.hit - a.hit || a.len - b.len)[0]?.x;
  if (!found) fail(`Je ne connais pas l'aliment « ${clean(said, 40)} ». Dis-m'en un proche.`);
  if (avoid && avoidedFood(found, avoid)) fail(`${found} fait partie des aliments que tu évites.`);
  return found;
}
function mealIndex(said, meals) {
  const s = norm(said), i = meals.findIndex((m) => norm(m.name).startsWith(s.slice(0, 5)) || s.includes(norm(m.name).split(" ")[0]));
  const alias = /matin|petit dej|reveil/.test(s) ? 0 : /midi/.test(s) ? meals.findIndex((m) => /dejeuner/.test(norm(m.name)) && !/petit/.test(norm(m.name))) : /soir/.test(s) ? meals.findIndex((m) => /diner/.test(norm(m.name))) : /gouter|encas|snack/.test(s) ? meals.findIndex((m) => /collation/.test(norm(m.name))) : -1;
  const r = alias >= 0 ? alias : i;
  return r >= 0 ? r : fail(`Je ne reconnais pas le repas « ${clean(said, 30)} ».`);
}
const EQUIP_WORDS = { barbell: /barre(?! de traction)/, dumbbell: /haltere/, cable: /poulie|cable/, machine: /machine/, band: /elastique/, bodyweight: /poids du corps/, bench: /banc/, pullup: /traction/, pool: /piscine/, elliptical: /elliptique/, bike: /velo/, rower: /rameur/ };
const equipmentKey = (said) => (EQUIPMENT[said] ? said : Object.keys(EQUIP_WORDS).find((k) => EQUIP_WORDS[k].test(norm(said))) || fail(`Je ne reconnais pas le matériel « ${clean(said, 30)} ». Je connais : ${Object.values(EQUIPMENT).join(", ").toLowerCase()}.`));

// Un seul exercice donné sans liste autour, [nom, 3, "12"], est accepté aussi.
const exList = (v) => Array.isArray(v) && typeof v[0] === "string" && typeof v[1] === "number" ? [v] : asList(v);
const TRAVEL = ["pompes", "squat-au-poids-du-corps", "pompes-inclinees-mains-surelevees", "rowing-a-l-elastique", "face-pull-a-l-elastique", "fentes-arriere-au-poids-du-corps", "souleve-de-terre-roumain-unilateral",
  "pont-fessier-au-sol-activation", "hip-thrust-unilateral", "fentes-marchees", "gainage-planche", "gainage-lateral", "reverse-crunch", "dead-bug", "bird-dog", "mountain-climbers", "pallof-press-a-l-elastique", "clamshell-a-l-elastique"];
const ACTIONS = {
  delete(p, a, now) {
    const date = parseDay(a.date, now), rows = sessionsOn(p, date, a.session || a.name);
    if (!rows.length && (p.sessions || []).some((s) => s.date === date)) fail(`Cette séance, ${day(date)}, est déjà faite : pour l'effacer de l'historique, c'est erase_session ; pour la rouvrir, reopen.`);
    if (!rows.length) fail(`Rien n'est prévu ${day(date)}, il n'y a rien à effacer.`);
    return `J'enlève ${list(remove(p, rows).map((s) => s.name))}, ${day(date)}.`;
  },
  restore(p, a, now) {
    const date = parseDay(a.date, now), rows = (p.plan?.sessions || []).filter((s) => s.date === date && (s.coachRemoved || s.coachSkipped) && s.status === "superseded");
    if (!rows.length) fail(`Aucune séance enlevée à remettre ${day(date)}.`);
    for (const s of rows) { s.status = "planned"; delete s.coachRemoved; delete s.coachSkipped; }
    return `Je remets ${list(rows.map((s) => s.name))}, ${day(date)}.`;
  },
  move(p, a, now) {
    const date = parseDay(a.date, now), to = a.to ? parseDay(a.to, now) : date, rows = sessionsOn(p, date, a.session || a.name);
    if (to < now) fail("Je ne peux pas déplacer une séance dans le passé.");
    if (!rows.length) return moveDone(p, a, date, to, now);
    const there = sessionsOn(p, to).filter((s) => !rows.includes(s));
    const ids = new Set(rows.flatMap((s) => scheduledFamily(p.plan, s.id, { includeParents: false }).items.map((x) => x.id)));
    const items = p.plan.sessions.filter((s) => ids.has(s.id) && open(s));
    for (const s of items) {
      if (busy(p, s)) fail("Cette séance est en cours. Termine-la ou quitte-la d'abord.");
      Object.assign(s, { originalDate: s.originalDate || s.date, date: to, contentLocked: true, scheduleModified: true });
      if (a.time) s.time = time(a.time, s.time);
    }
    p.plan.sessions.sort((x, y) => x.date.localeCompare(y.date) || (x.time || "").localeCompare(y.time || ""));
    return `Je déplace ${list(items.map((s) => s.name))} ${to === date ? `à ${items[0].time.replace(":", " heures ").replace(/ 00$/, "")}` : `de ${day(date)} à ${day(to)}${a.time ? `, à ${items[0].time.replace(":", " heures ").replace(/ 00$/, "")}` : ""}`}.${there.length && to !== date ? ` Ce jour-là, il y a aussi ${list(there.map((s) => s.name))}.` : ""}`;
  },
  copy(p, a, now) {
    const date = parseDay(a.date, now), to = parseDay(a.to, now), rows = sessionsOn(p, date, a.session || a.name);
    if (to < now) fail("Je ne peux pas copier une séance dans le passé.");
    if (!rows.length) return redo(p, a, date, to, now);
    for (const s of rows) insert(p, { ...structuredClone(s), id: uid(), parentId: null, date: to, coachMade: true, contentLocked: true, exercises: (s.exercises || []).map((e) => ({ ...structuredClone(e), sets: [] })) });
    return `Je copie ${list(rows.map((s) => s.name))} ${day(to)}.`;
  },
  session(p, a, now) {
    const date = parseDay(a.date, now), at = time(a.time), said = [];
    if (date < now) fail("Je ne peux pas créer une séance dans le passé.");
    if (a.replace) { const rows = sessionsOn(p, date); if (rows.length) said.push(`J'enlève ${list(remove(p, rows).map((s) => s.name))}, ${day(date)}.`); }
    const ex = exList(a.ex || a.exercises).slice(0, 14).map((r) => targetFrom(p, r));
    if (ex.length) {
      if (ex.at(-1).rest < 45) ex.at(-1).rest = 60;
      const s = { id: uid(), date, time: at, type: "strength", name: clean(a.name, 60) || "Séance sur mesure", focus: [...new Set(ex.map((e) => exerciseById(e.exerciseId).muscle))].slice(0, 5), exercises: sourceBlocks(ex), status: "planned", source: "coach", coachMade: true, contentLocked: true, preservePrescription: true, standalone: false, deload: false, week: weekOf(p, date), objective: clean(a.why, 160) };
      s.estimatedMinutes = estimateMinutes(s);
      insert(p, s);
      said.push(`J'ajoute ${s.name}, ${day(date)}, environ ${s.estimatedMinutes} minutes : ${ex.map((e) => `${nameOf(e)}, ${scheme(e)}`).join(" ; ")}.`);
    }
    if (a.cardio) { const c = cardioSession(p, a.cardio, date, ex.length ? "19:15" : at, Array.isArray(a.cardio) ? a.cardio[1] : a.level, a.minutes); insert(p, c); said.push(`J'ajoute ${c.name}, ${day(date)}, ${c.estimatedMinutes} minutes.`); }
    if (!ex.length && !a.cardio) fail("Il me faut au moins un exercice ou un cardio pour créer la séance.");
    return said.join(" ");
  },
  rm_session(p, a, now) {
    const date = parseDay(a.date, now), said = [];
    if (date < now) fail("Je ne peux pas créer un bilan dans le passé.");
    if (a.replace) { const rows = sessionsOn(p, date); if (rows.length) said.push(`J'enlève ${list(remove(p, rows).map((s) => s.name))}, ${day(date)}.`); }
    const { session, plans } = rmSession(p, { date, at: time(a.time, "17:00"), lifts: a.lifts, solo: a.solo !== false });
    insert(p, session);
    said.push(`J'ajoute le bilan 1RM, ${day(date)}, environ ${session.estimatedMinutes} minutes, dans cet ordre : ${plans.map((x) => `${x.name}${x.est ? `, premier essai autour de ${numberLabel(x.sets[3].kg)} kilos` : ", charge à trouver à l'échauffement"}`).join(" ; ")}. Pour chacun, trois séries d'échauffement puis trois essais. ${a.solo === false ? "Quelqu'un doit t'assurer au couché et au squat." : "Comme tu es seul, les essais se font sur trois répétitions et je calcule le 1RM."}`);
    return said.join(" ");
  },
  add_ex(p, a, now) {
    const t = dayTarget(p, a, now), add = exList(a.ex || a.exercises || a.exercise).map((r) => targetFrom(p, r));
    if (!add.length) fail("Quel exercice veux-tu ajouter ?");
    t.s.exercises.push(...add);
    refresh(t.s, p);
    return `J'ajoute ${list(add.map((e) => `${nameOf(e)}, ${scheme(e)}`))}, ${t.when}.`;
  },
  remove_ex(p, a, now) {
    const { rows, when } = spots(p, a, now); let n = 0, name = "";
    for (const { s, live } of rows) {
      const ex = findByWords(p, a.exercise || a.name, s.exercises.map((e) => e.exerciseId)), i = ex ? s.exercises.findIndex((e) => e.exerciseId === ex.id) : -1;
      if (i < 0) continue;
      if (live && done(s.exercises[i])) { s.exercises[i].targetSets = done(s.exercises[i]); }
      else { if (s.exercises.length < 2) fail("C'est le seul exercice de la séance. Efface plutôt la séance."); s.exercises.splice(i, 1); }
      if (live) s.currentIndex = Math.min(s.currentIndex || 0, s.exercises.length - 1); 
      refresh(s, p); n++; name = ex.name;
    }
    if (!n) fail(`Je ne trouve pas « ${clean(a.exercise || a.name, 50)} » ${when}.`);
    return `J'enlève ${name}, ${when}${a.always ? ` (${plural(n, "séance")})` : ""}.`;
  },
  replace_ex(p, a, now) {
    const { rows, when } = spots(p, a, now); let n = 0, name = "", to = a.with ? needExercise(p, a.with) : null;
    for (const { s, live } of rows) {
      const ex = findByWords(p, a.exercise || a.name, s.exercises.map((e) => e.exerciseId)), i = ex ? s.exercises.findIndex((e) => e.exerciseId === ex.id) : -1;
      if (i < 0) continue;
      to ||= alternatives(ex, p, { exclude: s.exercises.map((e) => e.exerciseId) })[0] || fail(`Je n'ai pas de remplaçant possible pour ${ex.name} avec ton matériel.`);
      const old = s.exercises[i], fresh = makeTarget(to, p);
      const next = { ...fresh, targetSets: old.targetSets, rest: old.rest, sourceName: to.name, sourceNote: `À la place de ${nameOf(old)}.`, coachAdded: true, ...(to.timed === exerciseById(old.exerciseId)?.timed ? { repsLow: old.repsLow, repsHigh: old.repsHigh, repScheme: old.repScheme, repTargets: old.repTargets, setScheme: old.setScheme } : {}) };
      if (live && done(old)) { old.targetSets = done(old); s.exercises.splice(i + 1, 0, { ...next, targetSets: Math.max(1, next.targetSets - done(old)) }); s.currentIndex = i + 1; }
      else s.exercises[i] = next;
      refresh(s, p); n++; name = ex.name;
    }
    if (!n) fail(`Je ne trouve pas « ${clean(a.exercise || a.name, 50)} » ${when}.`);
    return `Je remplace ${name} par ${to.name}, ${when}${a.always ? ` (${plural(n, "séance")})` : ""}.`;
  },
  set_ex(p, a, now) {
    const { rows, when } = spots(p, a, now); let n = 0, last = null;
    if (a.sets == null && a.reps == null && a.rest == null && a.load == null) fail("Que veux-tu changer : les séries, les répétitions, le repos ou la charge ?");
    for (const { s } of rows) {
      const ex = findByWords(p, a.exercise || a.name, s.exercises.map((e) => e.exerciseId)), e = ex && s.exercises.find((x) => x.exerciseId === ex.id);
      if (!e) continue;
      const fresh = targetFrom(p, [ex.id, a.sets ?? e.targetSets, a.reps ?? (e.repTargets?.length && a.sets == null ? e.repTargets.join(",") : `${e.repsLow}-${e.repsHigh}`), a.rest ?? e.rest, e.sourceNote]);
      Object.assign(e, { targetSets: Math.max(done(e), fresh.targetSets), repsLow: fresh.repsLow, repsHigh: fresh.repsHigh, repScheme: fresh.repScheme, repTargets: fresh.repTargets, setScheme: fresh.setScheme, rest: fresh.rest, seconds: fresh.seconds });
      if (a.load != null) { const kg = num(a.load); if (kg == null || kg < 0 || kg > 500) fail("Cette charge n'est pas possible."); e.targetLoad = kg; e.coachLoad = kg; }
      refresh(s, p); n++; last = e;
    }
    if (!n) fail(`Je ne trouve pas « ${clean(a.exercise || a.name, 50)} » ${when}.`);
    return `${nameOf(last)} : ${scheme(last)}, ${last.rest} secondes de repos${a.load != null ? `, ${numberLabel(num(a.load))} kilos` : ""}, ${when}.`;
  },
  planb(p, a, now) {
    const t = dayTarget(p, a, now), without = asList(a.without).map(equipmentKey), away = /voyage|hotel|maison|sans rien/.test(norm(a.place || "")), have = away ? ["bodyweight", "band"].filter((q) => !without.includes(q)) : p.equipment.filter((q) => !without.includes(q)), said = [];
    const q = { ...p, equipment: have };
    // En voyage : une courte liste sûre, qui se fait vraiment au poids du corps ou à l'élastique.
    const portable = (x) => TRAVEL.includes(x.id), upper = ["pec", "dos", "epA", "epL", "epP", "tri", "bic", "bi", "ava"];
    if (have.length !== p.equipment.length) {
      const used = new Set(t.s.exercises.map((e) => e.exerciseId)), swaps = [];
      t.s.exercises = t.s.exercises.flatMap((e) => {
        const ex = exerciseById(e.exerciseId);
        if (done(e) || (ex.equipment.every((x) => have.includes(x)) && (!away || portable(ex)))) return [e];
        const fits = (x) => x.equipment.every((y) => have.includes(y)) && (!away || portable(x));
        const alt = alternatives(ex, q, { exclude: [...used] }).find(fits) ||
          (away && TRAVEL.map(exerciseById).find((x) => !used.has(x.id) && fits(x) && (x.muscle === ex.muscle || upper.includes(x.muscle) === upper.includes(ex.muscle))));
        if (!alt) { swaps.push(`${nameOf(e)} enlevé`); return []; }
        used.add(alt.id); swaps.push(`${nameOf(e)} devient ${alt.name}`);
        return [{ ...makeTarget(alt, p), targetSets: e.targetSets, rest: e.rest, sourceNote: `Plan B à la place de ${nameOf(e)}.`, coachAdded: true }];
      });
      if (!t.s.exercises.length) fail("Aucun exercice de cette séance n'est possible sans ce matériel.");
      if (swaps.length) said.push(`${swaps.join(" ; ")}.`);
    }
    if (a.minutes != null) { const r = shortenSession(t.s, num(a.minutes)); Object.assign(t.s, r.session); said.push(`La séance tient en ${num(a.minutes)} minutes, avec ${plural(r.removedSets, "série")} en moins. Les mouvements principaux restent.`); }
    if (!said.length) fail("Rien à adapter : dis-moi le temps que tu as, ou le matériel qui manque.");
    refresh(t.s, p);
    return `Plan B, ${t.when}. ${said.join(" ")}`;
  },
  // ————— Repas —————
  meal(p, a, now) {
    const date = parseDay(a.date, now), g = generateMeals(p, date, p.nutrition.variant || 0);
    if (!g) fail("Complète d'abord ton profil : âge, taille, poids et sexe, pour calculer les repas.");
    const i = mealIndex(a.meal, g.meals), foods = [...new Set(asList(a.foods).map((f) => food(f, p.coachPlan?.wishes?.avoid)))];
    if (!foods.length) fail("Quels aliments veux-tu mettre ?");
    p.nutrition.mealEdits = { ...Object.fromEntries(Object.entries(p.nutrition.mealEdits || {}).filter(([d]) => d >= addDays(now, -14))), [date]: { ...(p.nutrition.mealEdits?.[date] || {}), [g.meals[i].name]: foods } };
    const after = generateMeals(p, date, p.nutrition.variant || 0);
    return `${g.meals[i].name}, ${day(date)} : ${after.meals[i].rows.map((r) => `${r.food} ${r.grams} grammes`).join(", ")}.`;
  },
  food_swap(p, a, now) {
    const from = food(a.from), to = food(a.to || a.with, p.coachPlan?.wishes?.avoid), date = a.date ? parseDay(a.date, now) : null;
    if (from === to) fail("C'est le même aliment.");
    p.nutrition.swaps = [...(p.nutrition.swaps || []).filter((s) => !(s.from === from && s.date === date)), { from, to, date }].slice(-60);
    return `${from} devient ${to} dans tes repas, ${date ? day(date) : "à partir de maintenant"}. Les quantités sont recalculées.`;
  },
  ate(p, a, now) {
    const date = parseDay(a.date, now);
    if (date > now) fail("Je ne peux pas noter un repas pas encore mangé.");
    let rows;
    if (a.meal && !asList(a.foods).length) { const g = generateMeals(p, date, p.nutrition.variant || 0), m = g ? g.meals[mealIndex(a.meal, g.meals)] : fail("Complète d'abord ton profil : âge, taille, poids et sexe, pour calculer les repas."); rows = m.rows.map((r) => ({ ...r, meal: m.name })); }
    else rows = asList(a.foods).map((f) => { const r = Array.isArray(f) ? f : [f?.food ?? f, f?.grams], g = num(r[1]); if (!(g > 0 && g <= 2000)) fail(`Il me faut la quantité en grammes pour ${clean(r[0], 30)}.`); return { food: food(r[0]), grams: g, meal: clean(a.meal, 30) || "Repas" }; });
    if (!rows?.length) fail("Qu'as-tu mangé ?");
    for (const r of rows) p.nutrition.logs.push({ ...r, id: uid(), date, source: "voice" });
    return `Je note dans ton journal, ${day(date)} : ${rows.map((r) => `${r.food} ${r.grams} grammes`).join(", ")}.`;
  },
  // ————— Profil, cardio fait, carnet —————
  profile(p, a, now) {
    const said = [], next = { ...p.user };
    if (a.age != null) { next.age = num(a.age); said.push(`${a.age} ans`); }
    if (a.height != null) { next.height = num(a.height) < 3 ? Math.round(num(a.height) * 100) : num(a.height); said.push(`${next.height} centimètres`); }
    if (a.target_weight != null) { next.targetWeight = num(a.target_weight); said.push(`poids visé ${a.target_weight} kilos`); }
    if (a.increment != null) { next.increment = num(a.increment); said.push(`charges par pas de ${a.increment} kilos`); }
    if (a.weight != null) {
      const m = actualMeasurement({ id: uid(), date: now, weight: num(a.weight), bodyFat: "", values: {}, source: "user" }), old = p.measurements.find((x) => x.date === now && x.source === "user");
      if (m.weight < 35 || m.weight > 250) fail("Ce poids ne paraît pas possible.");
      if (old) p.measurements = p.measurements.map((x) => (x.id === old.id ? { ...x, weight: m.weight } : x)); else p.measurements.push(m);
      said.push(`${numberLabel(m.weight)} kilos aujourd'hui`);
    }
    if (!said.length) fail("Que veux-tu changer dans ton profil ?");
    p.user = userProfile({ ...next, frequency: next.frequency || 4 });
    return `Je note dans ton profil : ${said.join(", ")}.`;
  },
  equipment(p, a) {
    const add = asList(a.add).map(equipmentKey), gone = asList(a.remove).map(equipmentKey);
    if (!add.length && !gone.length) fail("Quel matériel ?");
    p.equipment = [...new Set([...p.equipment, ...add])].filter((q) => !gone.includes(q));
    return [add.length && `J'ajoute à ton matériel : ${list(add.map((k) => EQUIPMENT[k].toLowerCase()))}.`, gone.length && `J'enlève de ton matériel : ${list(gone.map((k) => EQUIPMENT[k].toLowerCase()))}.`].filter(Boolean).join(" ");
  },
  refuse(p, a) {
    const ex = needExercise(p, a.exercise || a.name);
    p.preferences.refused = [...new Set([...p.preferences.refused, ex.id])];
    return `${ex.name} ne te sera plus proposé.`;
  },
  accept(p, a) {
    const ex = needExercise(p, a.exercise || a.name, p.preferences.refused);
    p.preferences.refused = p.preferences.refused.filter((x) => x !== ex.id);
    return `${ex.name} est de nouveau possible.`;
  },
  cardio_done(p, a, now) {
    const date = parseDay(a.date, now), s = norm(a.type || a.name || "cardio"), min = num(a.minutes);
    if (!(min > 0 && min <= 600)) fail("Combien de minutes ?");
    const type = /nage|piscine|natation/.test(s) ? "swim" : /aqua/.test(s) ? "aqua" : /hiit|tabata/.test(s) ? "hiit" : /recup|marche|etirement/.test(s) ? "recovery" : "cardio";
    p.activities.push(actualActivity({ id: uid(), date, type, name: clean(a.type || a.name, 60) || "Cardio", durationSec: Math.round(min * 60), distance: num(a.distance), rpe: num(a.rpe), note: "Noté à la voix" }));
    // Ce cardio était prévu ce jour-là : il est coché dans le programme.
    const planned = (p.plan?.sessions || []).find((x) => x.date === date && open(x) && !x.exercises?.length && (["swim", "aqua"].includes(type) ? x.type === "swim" : ["cardio", "hiit", "recovery"].includes(x.type)));
    if (planned) completePlanned(p, planned.id, "completed", date);
    return `Je note ${min} minutes de ${clean(a.type || a.name, 40) || "cardio"}, ${day(date)}.`;
  },
  // ————— Corriger ce qui est déjà noté —————
  /** Séance validée par erreur : on garde les vrais exercices, on enlève le reste, et on reprend si c'est demandé. */
  reopen(p, a, now) {
    const s = p.workout && (a.date == null || a.date === "current" || p.workout.date === parseDay(a.date, now) || p.workout.startedOn === parseDay(a.date, now)) && (!(a.session || a.name) || wordsOf(a.session || a.name).some((x) => wordsOf(p.workout.name).includes(x))) ? p.workout : doneSession(p, a, now);
    const live = s === p.workout, ids = s.exercises.map((e) => e.exerciseId);
    const pick = (v) => asList(v).map((x) => { const ex = findByWords(p, x, ids); if (!ex) fail(`Je ne trouve pas « ${clean(x, 50)} » dans cette séance. Il y a : ${list(s.exercises.map(nameOf))}.`); return ex.id; });
    const first = typeof a.keep === "number" || /^\d+$/.test(String(a.keep ?? "")) ? Math.trunc(Number(a.keep)) : null;
    if (first != null && (first < 0 || first > s.exercises.length)) fail(`Cette séance a ${plural(s.exercises.length, "exercice")}.`);
    const keep = a.keep != null && first == null ? pick(a.keep) : null, off = a.remove != null ? pick(a.remove) : null;
    const { gone, kept } = clearSets(p, s, (e, i) => (first != null ? (i < first ? "" : "all") : keep ? (keep.includes(e.exerciseId) ? "" : "all") : off ? (off.includes(e.exerciseId) ? "all" : "") : "auto"));
    if (!gone.length && !isMissing(s)) fail(`${s.name} : toutes les séries sont notées comme faites. Lesquelles faut-il effacer ? Il y a : ${list(s.exercises.map(nameOf))}.`);
    const said = [`${s.name}${live ? "" : `, ${day(s.date)}`}.`];
    if (kept.length) said.push(`Je garde ${list(kept.map((e) => `${nameOf(e)}, ${plural(done(e), "série")}`))}.`);
    if (gone.length) said.push(`J'efface ${list(gone.map((x) => `${nameOf(x.e)}, ${plural(x.n, "série")}`))}.`);
    if (live) { s.currentIndex = Math.max(0, s.exercises.findIndex((e) => !e.unavailable && done(e) < e.targetSets)); return said.join(" "); }
    const planned = p.plan?.sessions.find((x) => x.id === s.planId);
    if (a.resume) {
      freeWorkout(p);
      resumeSession(p, s, now);
      if (planned) Object.assign(planned, { status: "planned", originalDate: planned.originalDate || planned.date, date: now });
      const e = s.exercises[s.currentIndex];
      said.push(`On reprend à ${nameOf(e)}, série ${done(e) + 1} sur ${e.targetSets}${num(e.targetLoad) > 0 ? `, ${numberLabel(num(e.targetLoad))} kilos` : ""}.`);
    } else if (!kept.length) {
      p.sessions = p.sessions.filter((x) => x.id !== s.id);
      if (planned) planned.status = planned.date >= now ? "planned" : "missed";
    } else { s.status = isMissing(s) ? "partial" : "completed"; if (s.planId) completePlanned(p, s.planId, s.status, s.date); }
    return said.join(" ");
  },
  complete(p, a, now) {
    const r = completeSession(p, { name: a.name || "", date: a.date || "", said: a.said || [] }, now);
    return r.ok ? r.text : fail(r.text);
  },
  fix_set(p, a, now) {
    const past = a.date != null && a.date !== "current" && !(p.workout && parseDay(a.date, now) === p.workout.date);
    const s = !past && p.workout ? p.workout : doneSession(p, a, now);
    const rows = s.exercises.filter((e) => done(e)), last = [...rows].sort((x, y) => Math.max(...y.sets.map((z) => z.createdAt || 0)) - Math.max(...x.sets.map((z) => z.createdAt || 0)))[0];
    if (a.add) {
      const x = a.exercise ? findByWords(p, a.exercise, s.exercises.map((e) => e.exerciseId)) : null, t = x ? s.exercises.find((e) => e.exerciseId === x.id) : last, reps = Math.trunc(num(a.reps) || 0);
      if (!t) fail("Sur quel exercice faut-il ajouter une série ?");
      const kg = num(a.kg) ?? t.sets.at(-1)?.weight ?? num(t.targetLoad);
      if (!(reps >= 1 && reps <= 600)) fail("Combien de répétitions ?");
      if (kg != null && !(kg >= 0 && kg <= 500)) fail("Cette charge n'est pas possible.");
      t.sets.push({ id: uid(), weight: kg, reps, rpe: null, rir: null, unit: t.unit, note: "", completed: true, createdAt: Date.now() });
      if (s !== p.workout) { s.status = isMissing(s) ? "partial" : "completed"; if (s.planId) completePlanned(p, s.planId, s.status, s.date); }
      return `J'ajoute une série de ${nameOf(t)} : ${reps}${kg > 0 ? ` à ${numberLabel(kg)} kilos` : ""}${s === p.workout ? "" : `, ${day(s.date)}`}.`;
    }
    if (!last) fail("Aucune série n'est notée dans cette séance.");
    const ex = a.exercise ? findByWords(p, a.exercise, s.exercises.map((e) => e.exerciseId)) : null, t = a.exercise ? ex && s.exercises.find((e) => e.exerciseId === ex.id) : last;
    if (!t) fail(`Je ne trouve pas « ${clean(a.exercise, 50)} » dans cette séance.`);
    const n = a.set == null ? done(t) : Math.trunc(num(a.set)), row = t.sets.filter((x) => x.completed)[n - 1];
    if (!row) fail(`${nameOf(t)} : la série ${n} n'est pas notée. Il y en a ${done(t)}.`);
    const where = s === p.workout ? "" : `, ${day(s.date)}`, had = `${row.reps}${row.weight > 0 ? ` à ${numberLabel(row.weight)} kilos` : ""}`;
    if (a.remove) {
      t.sets = t.sets.filter((x) => x !== row);
      if (s === p.workout) { s.currentIndex = s.exercises.indexOf(t); delete s.feelAsk; delete s.feelNext; }
    } else {
      const reps = a.reps == null ? null : Math.trunc(num(a.reps)), kg = a.kg == null ? null : num(a.kg);
      if (reps == null && kg == null) fail("Quelles répétitions ou quelle charge faut-il mettre ?");
      if (a.reps != null && !(reps >= 1 && reps <= 600)) fail("Ce nombre de répétitions n'est pas possible.");
      if (a.kg != null && !(kg >= 0 && kg <= 500)) fail("Cette charge n'est pas possible.");
      if (reps != null) row.reps = reps;
      if (kg != null) row.weight = kg;
    }
    delete t.coachAdvice;
    if (isRm(t)) { p.forceTests = p.forceTests.filter((x) => !(x.sessionId === s.id && x.baseKey === t.rm.lift)); saveRm(p, s, t); }
    if (s !== p.workout) { s.status = s.exercises.every((e) => done(e) >= e.targetSets) ? "completed" : "partial"; if (s.planId) completePlanned(p, s.planId, s.status, s.date); }
    return a.remove ? `J'efface la série ${n} de ${nameOf(t)}, ${had}${where}.` : `${nameOf(t)}, série ${n}${where} : ${row.reps}${row.weight > 0 ? ` à ${numberLabel(row.weight)} kilos` : ""}, au lieu de ${had}.`;
  },
  erase_session(p, a, now) {
    const s = doneSession(p, a, now);
    p.sessions = p.sessions.filter((x) => x.id !== s.id);
    p.forceTests = (p.forceTests || []).filter((x) => x.sessionId !== s.id);
    const planned = p.plan?.sessions.find((x) => x.id === s.planId);
    if (planned) planned.status = s.date >= now ? "planned" : "missed";
    return `J'efface de ton historique : ${s.name}, ${day(s.date)}.`;
  },
  erase_measure(p, a, now) {
    const date = parseDay(a.date, now), hit = p.measurements.filter((m) => m.date === date);
    if (!hit.length) fail(`Aucune mesure notée ${day(date)}.`);
    p.measurements = p.measurements.filter((m) => m.date !== date);
    return `J'efface ta mesure, ${day(date)}.`;
  },
  erase_cardio(p, a, now) {
    const date = parseDay(a.date, now), rows = p.activities.filter((x) => x.date === date), w = wordsOf(a.type || a.name);
    const hit = w.length ? rows.filter((x) => w.some((y) => wordsOf(`${x.name} ${x.type}`).includes(y))) : rows;
    if (!hit.length) fail(`Aucun cardio de ce nom noté ${day(date)}.`);
    if (hit.length > 1) fail(`Il y en a ${hit.length} ${day(date)} : ${list(hit.map((x) => x.name))}. Lequel ?`);
    p.activities = p.activities.filter((x) => x.id !== hit[0].id);
    return `J'efface ${hit[0].name}, ${day(date)}.`;
  },
  erase_food(p, a, now) {
    const date = parseDay(a.date, now), want = asList(a.foods).map((f) => food(f)), rows = p.nutrition.logs.filter((l) => l.date === date && (!want.length || want.includes(l.food)));
    if (!rows.length) fail(`Rien de tel dans ton journal des repas, ${day(date)}.`);
    const ids = new Set(rows.map((r) => r.id));
    p.nutrition.logs = p.nutrition.logs.filter((l) => !ids.has(l.id));
    return `J'efface de ton journal, ${day(date)} : ${list(rows.map((r) => r.food))}.`;
  },
  erase_rm(p, a) {
    const test = FORCE_TESTS.find((t) => t.key === a.lift) || fail("Je ne reconnais pas ce mouvement de 1RM."), x = [...(p.forceTests || [])].filter((t) => t.baseKey === test.key).sort((m, n) => n.date.localeCompare(m.date))[0];
    if (!x) fail(`Aucun 1RM noté pour ${test.name}.`);
    p.forceTests = p.forceTests.filter((t) => t !== x);
    return `J'efface ton dernier 1RM, ${test.name} : ${numberLabel(x.estimate)} kilos.`;
  },
  // ————— Réglages —————
  calories(p, a) {
    if (a.auto || a.kcal == null) { p.nutrition.manualCalories = null; return "Tes calories sont de nouveau calculées par l'appli."; }
    const kcal = Math.round(num(a.kcal) || 0);
    if (kcal < 1500 || kcal > 6000) fail("Je règle entre 1500 et 6000 calories par jour.");
    p.nutrition.manualCalories = kcal;
    return `Je règle ta journée à ${kcal} calories.`;
  },
  priorities(p, a) {
    const key = (said) => {
      const w = norm(said), group = /epaule/.test(w) && !/ant|lat|post/.test(w) ? ["epA", "epL", "epP"] : /jambe|cuisse/.test(w) ? ["qua", "isc"] : /^bras/.test(w) ? ["bic", "tri"] : /abdo|ventre/.test(w) ? ["abs"] : null;
      if (group) return group;
      const mine = wordsOf(said), hit = Object.keys(MUSCLES).filter((k) => mine.length && mine.every((x) => wordsOf(muscleName(k)).some((n) => n.slice(0, 4) === x.slice(0, 4) || (x.length > 2 && n.startsWith(x)))));
      return hit.length ? hit : fail(`Je ne reconnais pas le muscle « ${clean(said, 30)} ». Je connais : ${list(Object.keys(MUSCLES).map(muscleName))}.`);
    };
    const add = asList(a.add).flatMap(key), gone = asList(a.remove).flatMap(key);
    if (!add.length && !gone.length) fail("Quel muscle ?");
    p.preferences.priorities = [...new Set([...p.preferences.priorities, ...add])].filter((k) => !gone.includes(k));
    return `Tes priorités : ${p.preferences.priorities.length ? list(p.preferences.priorities.map((k) => muscleName(k).toLowerCase())) : "aucune"}.`;
  },
  pool_days(p, a) {
    const days = asList(a.days).map((d) => { const i = WEEKDAYS.findIndex((x) => norm(d).startsWith(x)); return i >= 0 ? i : fail(`Je ne comprends pas le jour « ${clean(d, 20)} ».`); });
    p.preferences.poolDays = [...new Set(days)].sort();
    return days.length ? `Tes jours de piscine : ${list(p.preferences.poolDays.map((i) => WEEKDAYS[i]))}.` : "Plus aucun jour de piscine.";
  },
  note(p, a, now) {
    const t = clean(a.text, 240);
    if (t.length < 3) fail("Que veux-tu que je retienne ?");
    p.coachPlan.notebook = [{ id: uid(), date: now, text: t }, ...(p.coachPlan.notebook || []).filter((n) => norm(n.text) !== norm(t))].slice(0, 60);
    return `Je note dans ton carnet : ${t}.`;
  },
  forget_note(p, a) {
    const w = wordsOf(a.text), rows = p.coachPlan.notebook || [], hit = rows.map((n) => ({ n, k: w.filter((x) => wordsOf(n.text).includes(x)).length })).filter((r) => r.k && r.k >= w.length / 2).sort((x, y) => y.k - x.k)[0]?.n;
    if (!hit) fail("Je ne trouve pas ça dans ton carnet.");
    p.coachPlan.notebook = rows.filter((n) => n.id !== hit.id);
    return `J'efface de ton carnet : ${hit.text}.`;
  },
  tone(p, a) {
    const s = norm(a.tone), t = /dur|strict|militaire|sec/.test(s) ? "dur" : /calme|doux|pose/.test(s) ? "calme" : /motiv|energ|pep/.test(s) ? "motivant" : fail("Je connais trois tons : calme, motivant ou dur.");
    p.coachPlan.wishes = { ...(p.coachPlan.wishes || {}), tone: t };
    return `Je prends un ton ${t} pendant tes séances.`;
  },
  goal(p, a) {
    const t = clean(a.text, 200);
    if (t.length < 5) fail("Quel est ton objectif ?");
    p.coachPlan.wishes = { ...(p.coachPlan.wishes || {}), goal: t };
    if (a.date && validDate(String(a.date)) && a.date > today()) p.coachPlan.goal = a.date;
    return `Ton objectif devient : ${t}${a.date ? `, pour ${day(p.coachPlan.goal)}` : ""}. Ton programme ne change pas tout seul : je peux le faire refaire par Claude.`;
  },
};
/** Une séance ouverte sans aucune série laisse la place ; sinon on ne perd rien. */
function freeWorkout(p) {
  if (p.workout?.exercises.some((e) => done(e))) fail(`${p.workout.name} est en cours, avec des séries notées. Termine-la d'abord.`);
  if (p.workout) { p.forceTests = (p.forceTests || []).filter((t) => t.sessionId !== p.workout.id); p.workout = null; }
  if (p.timer) p.timer = null;
}
/** La même séance, prête à refaire : mêmes exercices, séries, répétitions et charges prescrites. */
function redo(p, a, date, to, now) {
  const hit = (p.sessions || []).some((s) => s.exercises?.length && (s.date === date || s.startedOn === date)) ? doneSession(p, a, now) : null;
  const plan = (p.plan?.sessions || []).filter((s) => s.date === date && ["completed", "partial", "missed"].includes(s.status) && s.type !== "rest"), base = plan.find((s) => s.id === hit?.planId) || (hit ? null : plan[0]);
  if (!hit && !base) fail(`Je ne trouve aucune séance ${day(date)}, ni prévue ni faite.`);
  const src = hit || base, ex = (src.exercises || []).map((e) => {
    const x = structuredClone(e), r = e.rx, kg = (r ? r.kg : num(e.targetLoad)) ?? num(e.sets?.at(-1)?.weight);
    if (r) Object.assign(x, { targetSets: r.sets, repsLow: r.low ?? x.repsLow, repsHigh: r.high ?? x.repsHigh, ...(r.reps ? { repTargets: r.reps } : {}) });
    for (const k of ["rx", "coachAdvice", "loadContext", "unavailable", "equipmentMismatch"]) delete x[k];
    return { ...x, sets: [], targetLoad: kg, ...(kg != null && !x.rm ? { coachLoad: kg } : {}) };
  });
  const s = { ...(base ? structuredClone(base) : { type: "strength", week: weekOf(p, to), estimatedMinutes: 60, source: src.source }), id: uid(), parentId: null, name: src.name, date: to, time: time(a.time, base?.time || "18:00"), status: "planned", coachMade: true, contentLocked: true, exercises: ex };
  delete s.performedDate; delete s.originalDate;
  if (ex.length) s.estimatedMinutes = estimateMinutes(s);
  insert(p, s);
  return `Je remets ${s.name} ${day(to)}${a.time ? `, à ${s.time.replace(":", " heures ").replace(/ 00$/, "")}` : ""}, à refaire en entier${ex.length ? ` : ${ex.map((e) => `${nameOf(e)}, ${scheme(e)}${num(e.targetLoad) > 0 ? ` à ${numberLabel(num(e.targetLoad))} kilos` : ""}`).join(" ; ")}` : ""}.${hit ? ` Celle ${`de ${day(hit.date)}`.replace("de le", "du")} reste dans l'historique.` : ""}`;
}
/** Déplacer une séance manquée, commencée ou déjà validée. */
function moveDone(p, a, date, to, now) {
  const w = wordsOf(a.session || a.name), named = (s) => !w.length || w.some((x) => wordsOf(s.name).includes(x));
  const missed = (p.plan?.sessions || []).find((s) => s.date === date && s.status === "missed" && s.type !== "rest" && named(s) && !(p.sessions || []).some((x) => x.planId === s.id));
  if (missed) {
    Object.assign(missed, { status: "planned", originalDate: missed.originalDate || missed.date, date: to, contentLocked: true, scheduleModified: true, ...(a.time ? { time: time(a.time, missed.time) } : {}) });
    p.plan.sessions.sort((x, y) => x.date.localeCompare(y.date) || (x.time || "").localeCompare(y.time || ""));
    return `Je remets ${missed.name} ${day(to)}${a.time ? `, à ${missed.time.replace(":", " heures ").replace(/ 00$/, "")}` : ""}.`;
  }
  const s = (p.sessions || []).find((x) => x.exercises?.length && (x.date === date || x.startedOn === date) && named(x));
  if (!s) fail(`Je ne trouve aucune séance ${day(date)}, ni prévue ni faite.`);
  if (!isMissing(s)) return redo(p, a, date, to, now);
  // Commencée : seul ce qui reste est reprogrammé, ses séries faites sont gardées.
  const plan = p.plan?.sessions.find((x) => x.id === s.planId), at = time(a.time, plan?.time || "18:00");
  const row = { ...(plan ? structuredClone(plan) : { type: "strength", week: weekOf(p, to), estimatedMinutes: 45 }), id: uid(), parentId: null, name: s.name, date: to, time: at, status: "planned", coachMade: true, contentLocked: true, resumeId: s.id, exercises: s.exercises.map((e) => ({ ...structuredClone(e), sets: [] })) };
  delete row.performedDate;
  for (const x of p.plan?.sessions || []) if (x.resumeId === s.id && open(x)) { x.status = "superseded"; x.coachRemoved = true; }
  insert(p, row);
  const left = s.exercises.filter((e) => done(e) < e.targetSets);
  return `Je reprogramme la suite de ${s.name} ${day(to)}, à ${at.replace(":", " heures ").replace(/ 00$/, "")}. Il reste ${list(left.map((e) => `${nameOf(e)}, ${plural(e.targetSets - done(e), "série")}`))}.`;
}
/** Une séance déjà faite, dite par son jour ou son nom. */
function doneSession(p, a, now) {
  const date = a.date == null ? null : parseDay(a.date, now), w = wordsOf(a.session || a.name);
  // « samedi » pour une séance faite : le dernier samedi, pas le prochain.
  const day_ = date && date > now ? addDays(date, -7) : date;
  let rows = (p.sessions || []).filter((s) => s.exercises?.length && (!day_ || s.date === day_ || s.startedOn === day_)).sort((x, y) => y.date.localeCompare(x.date) || (y.finishedAt || 0) - (x.finishedAt || 0));
  if (w.length) rows = rows.filter((s) => { const n = wordsOf(s.name); return w.some((x) => n.includes(x)); });
  return rows[0] || fail(`Aucune séance faite${day_ ? ` ${day(day_)}` : ""}${w.length ? ` de ce nom` : ""}.`);
}
const muscleName = (k) => MUSCLES[k];
export const WRITE_ACTIONS = Object.keys(ACTIONS);

/** Essaie toute la liste sur `p`. Lève une erreur claire à la première impossibilité. */
function run(p, edits, now) {
  if (!Array.isArray(edits) || !edits.length) fail("Aucune modification comprise.");
  if (edits.length > 25) fail("Trop de changements d'un coup. Fais-les en deux fois.");
  return edits.map((a) => {
    const f = a && typeof a === "object" && Object.hasOwn(ACTIONS, a.do) ? ACTIONS[a.do] : null;
    if (!f) fail(`Je ne sais pas faire « ${clean(a?.do, 30) || "cette action"} ».`);
    return f(p, a, now);
  });
}
export function readEdits(json) {
  let j = json;
  if (typeof j === "string") try { j = JSON.parse(j); } catch (e) { return null; }
  return Array.isArray(j) ? j : Array.isArray(j?.edits) ? j.edits : j && typeof j === "object" && j.do ? [j] : null;
}
export function previewEdits(p, edits, now = today()) {
  try { return { ok: true, lines: run(structuredClone(p), structuredClone(edits), now) }; } catch (e) { return { ok: false, reason: e.message || "Ce changement n'est pas possible." }; }
}
const SLICES = ["user", "equipment", "preferences"], ROWS = ["activities", "measurements", "sessions", "forceTests"];
const nutritionSlice = (p) => ({ swaps: p.nutrition.swaps || [], mealEdits: p.nutrition.mealEdits || {}, manualCalories: p.nutrition.manualCalories ?? null });
/** Applique après le oui, et garde seulement ce qui a changé pour pouvoir annuler. */
export function applyEdits(p, edits, now = today(), label = "") {
  const before = structuredClone(p);
  let lines;
  try { lines = run(p, structuredClone(edits), now); } catch (e) { for (const k of Object.keys(p)) delete p[k]; Object.assign(p, before); return { ok: false, reason: e.message }; }
  const old = new Map((before.plan?.sessions || []).map((s) => [s.id, s])), undo = { planId: p.plan?.id || null, changed: [], added: [], slices: {}, rows: {} };
  for (const s of p.plan?.sessions || []) { const o = old.get(s.id); if (!o) undo.added.push(s.id); else if (JSON.stringify(o) !== JSON.stringify(s)) undo.changed.push(o); }
  for (const k of SLICES) if (JSON.stringify(before[k]) !== JSON.stringify(p[k])) undo.slices[k] = before[k];
  if (JSON.stringify(nutritionSlice(before)) !== JSON.stringify(nutritionSlice(p))) undo.nutrition = nutritionSlice(before);
  const known = new Set(before.nutrition.logs.map((l) => l.id)), kept = new Set(p.nutrition.logs.map((l) => l.id));
  if (p.nutrition.logs.some((l) => !known.has(l.id))) undo.logs = p.nutrition.logs.filter((l) => !known.has(l.id)).map((l) => l.id);
  if (before.nutrition.logs.some((l) => !kept.has(l.id))) undo.erasedLogs = before.nutrition.logs.filter((l) => !kept.has(l.id));
  for (const k of ROWS) if (JSON.stringify(before[k]) !== JSON.stringify(p[k])) undo.rows[k] = { added: p[k].filter((x) => !before[k].some((y) => y.id === x.id)).map((x) => x.id), changed: before[k].filter((x) => { const y = p[k].find((z) => z.id === x.id); return !y || JSON.stringify(x) !== JSON.stringify(y); }) };
  if (p.workout && before.workout?.id !== p.workout.id) undo.opened = { id: p.workout.id, back: before.workout || null, count: p.workout.exercises.reduce((n, e) => n + done(e), 0) };
  else if (before.workout && JSON.stringify(before.workout) !== JSON.stringify(p.workout)) undo.workout = { id: before.workout.id, exercises: before.workout.exercises, currentIndex: before.workout.currentIndex, count: p.workout.exercises.reduce((n, e) => n + done(e), 0) };
  undo.coach = { notebook: before.coachPlan.notebook || [], wishes: before.coachPlan.wishes || null, goal: before.coachPlan.goal };
  logChange(p.coachPlan, label || clean(lines[0], 90).replace(/\.$/, ""), savable(before.coachPlan), { edit: undo });
  // Une seule demande annulable garde son détail complet au-delà des huit dernières.
  p.coachPlan.log = p.coachPlan.log.map((l, i) => (i >= 8 && l.edit ? { ...l, edit: undefined, old: true } : l));
  return { ok: true, lines };
}
export function revertEdit(p, entry) {
  const u = entry.edit;
  if (!u) return false;
  if ((u.changed.length || u.added.length) && p.plan?.id !== u.planId) return false;
  // Séance reprise : une série faite depuis ne doit jamais disparaître avec un « annule ».
  if (u.opened) {
    if (p.workout?.id !== u.opened.id || p.workout.exercises.reduce((n, e) => n + done(e), 0) !== u.opened.count) return false;
    p.workout = u.opened.back;
  }
  if (p.plan) {
    const added = new Set(u.added.filter((id) => p.plan.sessions.find((s) => s.id === id)?.status === "planned")), back = new Map(u.changed.map((s) => [s.id, s]));
    if (p.workout && [...added].includes(p.workout.planId)) return false;
    p.plan.sessions = p.plan.sessions.filter((s) => !added.has(s.id)).map((s) => back.get(s.id) || s).sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
  }
  for (const [k, v] of Object.entries(u.slices)) p[k] = v;
  if (u.nutrition) Object.assign(p.nutrition, u.nutrition);
  if (u.logs) p.nutrition.logs = p.nutrition.logs.filter((l) => !u.logs.includes(l.id));
  if (u.erasedLogs) p.nutrition.logs = [...p.nutrition.logs, ...u.erasedLogs];
  for (const [k, v] of Object.entries(u.rows)) {
    const back = new Map(v.changed.map((x) => [x.id, x])), rows = (p[k] || []).filter((x) => !v.added.includes(x.id)), have = new Set(rows.map((x) => x.id));
    p[k] = [...rows.map((x) => back.get(x.id) || x), ...v.changed.filter((x) => !have.has(x.id))].sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
  }
  // Séance en cours : seulement si aucune série n'a été faite depuis.
  if (u.workout && p.workout?.id === u.workout.id && p.workout.exercises.reduce((n, e) => n + done(e), 0) === u.workout.count) Object.assign(p.workout, { exercises: u.workout.exercises, currentIndex: u.workout.currentIndex });
  Object.assign(p.coachPlan, { notebook: u.coach.notebook, wishes: u.coach.wishes, goal: u.coach.goal });
  p.coachPlan.log = p.coachPlan.log.filter((l) => l.id !== entry.id);
  return true;
}
/** Les 14 prochains jours, avec les exercices : ce que Claude et YANIS doivent voir avant de proposer. */
export function agenda(p, now = today(), days = 14) {
  return (p.plan?.sessions || []).filter((s) => s.date >= now && s.date < addDays(now, days) && open(s) && s.type !== "rest").map((s) => ({ date: s.date, time: s.time, name: clean(s.name, 70), minutes: s.estimatedMinutes || null, ...(s.exercises?.length ? { ex: s.exercises.map((e) => `${nameOf(e)}, ${scheme(e)}`) } : {}) }));
}
export { MEALS };
