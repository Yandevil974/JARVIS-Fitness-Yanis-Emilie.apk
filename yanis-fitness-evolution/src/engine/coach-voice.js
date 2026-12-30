import { sessionHistory, unfinished } from "./session-reopen.js";
import { liveDrill } from "./session-drills.js";
import { cardioDone, waitingCardio } from "./cardio-day.js";
// Le coach à la voix (1.36.0). YANIS transmet, Claude propose, l'appli décide si
// c'est permis. Tout passe par des listes fermées : une proposition hors limites
// est refusée ou retirée, et rien ne s'applique sans un oui.
import { exerciseById } from "../data/library.js";
import {
  coachActive, coachGroups, muscleReport, currentBlock, blockWeek, buildReview, dueReview, nextReview, answerReview,
  shortenWeek, restoreWeek, coachTest, phaseText, todayChoice, applyChange, coachBlocks,
  coachTimeline, reviewDates, startBuild, shapeSession, weekDays,
} from "./coach-plan.js";
import { nextSession } from "./planner.js";
import {
  addForceTest, checkProgram, goalText, installProgram, keptPlans, missingFor, nextStart, programSpoken, recentTests, setWishes, switchPlan, undoCoach, wishesOf,
} from "./claude-program.js";
import { programActive } from "./program-phase.js";
import { FORCE_TESTS } from "./force.js";
import { agenda, applyEdits, parseDay, previewEdits, readEdits, findByWords } from "./coach-write.js";
import { shoppingList } from "./nutrition.js";
import { coachInsights, liveWorkout, weekPoint } from "./coach-insights.js";
export { liveWorkout };
import { debrief, projection } from "./coach-progress.js";
import { actualMeasurement } from "./validation.js";
import { today, addDays, monday, dayDiff, num, uid, numberLabel, dateLabel } from "./utils.js";

export const COACH_OPS = ["light", "planned", "origin", "shorten", "restore", "set", "keep", "measure", "answer", "undo", "claude", "build", "program", "wish", "rm", "switch", "edit", "start", "finish", "go", "fix", "presence", "feel", "load", "complete", "cardio"];
const long = { weekday: "long", day: "numeric", month: "long" };
const text = (v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

/** Ce qu'il a dit de ses charges pour compléter une séance : [{exercise, kg, reps}]. */
function readSaid(json) {
  try { const a = JSON.parse(String(json || "[]").slice(0, 4000)); return Array.isArray(a) ? a.slice(0, 20) : []; } catch (e) { return []; }
}
/** Lien yanisfit://cmd/coach?do=…&id=… → commande vérifiée, ou null. */
export function parseCoachCommand(params) {
  const op = params.get("do"), id = params.get("id") || "";
  if (!COACH_OPS.includes(op) || !/^[a-z0-9-]{4,40}$/i.test(id)) return null;
  const n = (k) => { const v = params.get(k); return v == null || v === "" ? null : num(v.replace(",", ".")); };
  return {
    type: "coach", op, id,
    reps: n("reps"), kg: n("kg"), feel: ["easy", "right", "hard"].includes(params.get("feel")) ? params.get("feel") : null,
    week: params.get("week") === "next" ? "next" : "this",
    weight: n("weight"), waist: n("waist"), arm: n("arm"), hips: n("hips"),
    yes: params.get("yes") === "1", target: ["claude", "program"].includes(params.get("target")) ? params.get("target") : "review",
    json: op === "claude" ? String(params.get("json") || "").slice(0, 30000) : op === "program" ? String(params.get("json") || "").slice(0, 60000) : null,
    failed: params.get("failed") === "1",
    ...(op === "edit" ? { edits: readEdits(String(params.get("json") || "").slice(0, 30000)), dry: params.get("dry") === "1" } : {}),
    ...(op === "start" ? { date: params.get("date"), name: params.get("name") } : {}),
    ...(op === "finish" ? { rpe: n("rpe"), note: text(params.get("note"), 300), discard: params.get("discard") === "1" } : {}),
    ...(op === "go" ? { to: ["next", "previous", "skip_rest", "more_rest", "exercise", "warmup", "stretch", "pause", "resume", "stop"].includes(params.get("to")) ? params.get("to") : null, seconds: n("seconds"), name: params.get("name") } : {}),
    ...(op === "presence" ? { on: params.get("on") !== "0", clear: params.get("clear") === "1" } : {}),
    ...(op === "set" || op === "load" ? { dry: params.get("dry") === "1" } : {}),
    ...(op === "complete" ? { dry: params.get("dry") === "1", name: text(params.get("name"), 80), date: text(params.get("date"), 40), said: readSaid(params.get("json")) } : {}),
    ...(op === "cardio" ? { kind: text(params.get("kind"), 60), minutes: n("minutes"), level: n("level") } : {}),
    ...(op === "load" ? { yes: params.get("yes") == null ? null : params.get("yes") === "1" } : {}),
    ...(op === "rm" ? { lift: FORCE_TESTS.some((t) => t.key === params.get("lift")) ? params.get("lift") : null } : {}),
    ...(op === "switch" ? { which: params.get("which") === "claude" ? "claude" : "old", restart: params.get("restart") === "1" } : {}),
    ...(op === "wish" ? { days: n("days"), minutes: n("minutes"), light: params.get("light") == null ? null : params.get("light") === "1", avoid: params.get("avoid"), note: params.get("note") } : {}),
  };
}

// ————— Compte rendu lu par YANIS (et par Claude, seulement si la personne accepte) —————
/** La séance qui attend aujourd'hui, musculation d'abord, sinon cardio ou piscine : YANIS propose de la commencer à l'ouverture. */
export function waitingSession(p, date = today()) {
  if (p.workout || p.checkIns?.[date]?.painReported) return null;
  const r = sessionToStart(p, {}, date), s = r.session || r.resume;
  if (s) return { id: s.id, name: text(s.name, 60), resume: !!r.resume };
  const c = waitingCardio(p, date);
  return c ? { id: c.id, name: text(c.name, 60), resume: false, cardio: true } : null;
}
/**
 * Pourquoi appeler YANIS maintenant : "live" (chrono ou séance en cours), "open" (Fitness vient de s'ouvrir, une séance attend), ou rien.
 * Sans lui, personne ne dit les chronos.
 */
export function needsYanis(p, openedAt, at = Date.now(), date = today()) {
  if (!p?.coachPlan || p.id === "emilie") return "";
  const t = p.timer;
  if (t && !t.done && !t.paused) return "live";
  if (p.workout && !p.workout.safetyStop) return "live";
  return at - openedAt < 20000 && waitingSession(p, date) ? "open" : "";
}
export function coachReport(p, date = today(), at = Date.now(), openedAt = 0) {
  if (!p?.coachPlan) return { v: 1, at, ready: false };
  // yanisVoice : cette version laisse YANIS dire les chronos ; drill : échauffement ou étirements en cours.
  const drill = liveDrill(p, at);
  const base = { v: 1, at, ready: true, date, profile: text(p.user?.name || p.id, 40), id: p.id, active: coachActive(p), yanisVoice: true, ...(drill ? { drill } : {}), ...(cardioDone(p) ? { cardioDone: cardioDone(p) } : {}), ...(openedAt ? { openedAt } : {}) };
  if (!base.active) return base;
  const block = currentBlock(p, date), due = dueReview(p, date), next = nextReview(p, date), review = buildReview(p, date);
  const m = (x) => (x.now ? { value: x.now.value, date: x.now.date, delta: x.delta } : null);
  const test = coachTest(p, date), planned = nextSession(p), w = p.workout;
  const row = w?.exercises?.[w.currentIndex || 0], ex = row ? exerciseById(row.exerciseId) : null;
  return {
    ...base,
    goal: goalText(p), goalDate: p.coachPlan.goal || null, calendar: calendar(p, date), history: sessionHistory(p, date), todo: waitingSession(p, date),
    phase: block
      ? { kind: block.applied, name: block.applied === "origin" ? "Programme d'origine" : phaseText(p.id, block.applied)[0], week: blockWeek(block, date), weeks: block.weeks, until: block.to }
      : { kind: "before", name: "Pas encore commencé", starts: p.coachPlan.start },
    program: programReport(p, date),
    upcoming: coachTimeline(p, addDays(date, 120)).filter((b) => b.from > date).slice(0, 3).map((b) => ({ name: b.name, from: b.from, weeks: b.weeks, needsYes: b.waiting })),
    due, nextReview: next,
    planName: programActive(p) ? "Programme de Claude" : "Programme d'origine",
    keptPlans: keptPlans(p).slice(0, 4).map((x) => ({ name: x.name, claude: x.source === "claude", week: x.week, weeks: x.weeks })),
    draft: p.coachPlan.draft ? { title: p.coachPlan.draft.spec.title, text: programSpoken(p, p.coachPlan.draft.spec, nextStart(date)), notes: p.coachPlan.draft.notes || [] } : null,
    missing: missingFor(p, date), wishes: wishesOf(p),
    strength: recentTests(p, date).map((t) => ({ lift: FORCE_TESTS.find((f) => f.key === t.baseKey)?.name, kg: num(t.estimate), date: t.date })),
    muscles: coachGroups(p.id).map((g) => {
      const r = muscleReport(p, g, date), now = review.muscles.find((x) => x.key === g.key);
      return {
        key: g.key, name: g.name, own: !!g.own, status: r.status, verdict: r.verdict, exercise: r.exercise || null, now: r.now || null, conditions: r.context || null,
        forecast: r.forecastLabel || null, result: now?.result || null, weeklySets: r.week, perWeek: r.trend?.enough ? Number((r.trend.slope * 100).toFixed(2)) : null,
        measures: r.trend?.count || 0, extraSets: num(p.coachPlan.boosts?.[g.key]) || 0,
      };
    }),
    measures: { weight: m(review.weight), waist: m(review.waist), arm: m(review.arm), hips: m(review.hips) },
    sessions: review.sessions,
    proposal: due ? { title: review.proposal.title, why: review.proposal.why, changes: review.proposal.changes, keep: review.proposal.keep, stop: review.proposal.stop || null, type: review.proposal.type } : null,
    claude: p.coachPlan.claude ? { title: p.coachPlan.claude.title, why: p.coachPlan.claude.why, changes: p.coachPlan.claude.lines } : null,
    test: test && test.phase !== "before" ? { running: ["a", "b"].includes(test.phase), verdict: test.verdict || null, until: test.end } : null,
    lastChange: p.coachPlan.log?.[0] ? { label: p.coachPlan.log[0].label, date: p.coachPlan.log[0].date } : null,
    pastReviews: (p.coachPlan.reviews || []).slice(-4).map((r) => ({ date: r.date, title: r.title, answer: r.answer })),
    agenda: agenda(p, date, 8), insights: coachInsights(p, date), weekPoint: weekPoint(p, date),
    debrief: debrief(p, date), projection: projection(p, date),
    shopping: shoppingList(p, date).map((g) => ({ name: g.name, items: g.items.map(([food, grams]) => `${food} ${grams >= 1000 ? `${numberLabel(grams / 1000, 1)} kg` : `${grams} g`}`) })),
    notebook: (p.coachPlan.notebook || []).slice(0, 20).map((n) => n.text), tone: wishesOf(p).tone || "motivant",
    canUndo: p.coachPlan.log?.[0]?.label || null, live: liveWorkout(p, at),
    today: { choice: todayChoice(p, date) || "planned", session: planned?.date === date ? text(planned.name, 80) : null },
    workout: w && ex
      ? {
          name: text(w.name, 80), exercise: ex.name, own: !!muscleOwner(p, ex), set: row.sets.filter((s) => s.completed).length + 1, sets: row.targetSets, load: row.targetLoad, unit: row.unit,
          reps: row.repsLow, note: w.coachNote ? { why: w.coachNote.why, changes: w.coachNote.changes.slice(0, 6) } : null,
        }
      : null,
  };
}
/** Ce que Yanis 2027 montre : les vraies séances, d'une semaine passée à cinq semaines devant. */
export function calendar(p, date = today()) {
  const from = addDays(monday(date), -7), to = addDays(date, 35), rows = new Map();
  for (const s of p.plan?.sessions || []) if (s.date >= from && s.date <= to && s.type !== "rest" && ["planned", "completed", "partial", "missed"].includes(s.status)) rows.set(s.id, { date: s.date, time: s.time || "18:00", name: text(s.name, 60), status: s.status, minutes: s.estimatedMinutes || 60 });
  for (const s of p.sessions || []) if (s.date >= from && s.date <= to && !rows.has(s.planId)) rows.set(s.id, { date: s.date, time: s.time || "18:00", name: text(s.name, 60), status: s.status, minutes: 60 });
  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).slice(0, 80);
}
const muscleOwner = (p, ex) => coachGroups(p.id).find((g) => g.own && g.muscles.includes(ex.muscle));

// ————— Le programme complet, jusqu'à la date visée —————
/** Séries par muscle d'une semaine : ce que prévoit le programme, puis avec le coach. */
function weekAdds(p, from) {
  const days = weekDays(p, from).flatMap((d) => d.sessions).filter((s) => s.type === "strength" && !s.deload);
  if (!days.length) return null;
  const count = (list) => {
    const out = {};
    for (const s of list) for (const e of s.exercises) {
      const g = coachGroups(p.id).find((x) => x.muscles.includes(exerciseById(e.exerciseId)?.muscle));
      if (g && !g.own) out[g.key] = (out[g.key] || 0) + e.targetSets;
    }
    return out;
  };
  const shaped = days.map((s) => shapeSession(p, s, null)), a = count(days), b = count(shaped.map((x) => x.session));
  const added = shaped.flatMap((x) => x.changes).filter((c) => !c.from).map((c) => c.name);
  return {
    from, muscles: coachGroups(p.id).filter((g) => (a[g.key] || 0) !== (b[g.key] || 0)).map((g) => ({ name: g.name, before: a[g.key] || 0, after: b[g.key] || 0 })),
    exercises: [...new Set(added)],
  };
}
export function programReport(p, date = today()) {
  const goal = p.coachPlan.goal && p.coachPlan.goal >= date ? p.coachPlan.goal : null, end = goal || addDays(date, 182), first = monday(date);
  const steps = coachTimeline(p, end).filter((b) => b.to >= date && b.from <= end);
  const week = (from) => {
    const days = weekDays(p, from).filter((d) => d.sessions.length && d.date >= date);
    return { from, light: days.some((d) => d.sessions.some((s) => s.deload)), days: days.map((d) => ({ date: d.date, name: text(d.sessions.map((s) => s.name).join(" puis "), 90) })) };
  };
  // La première semaine où le coach change vraiment quelque chose.
  let adds = null;
  for (let i = 0; i < 6 && !adds; i++) {
    const w = weekAdds(p, addDays(first, i * 7));
    if (w?.muscles.length) adds = w;
  }
  return {
    goalDate: goal, weeksLeft: goal ? Math.ceil(dayDiff(goal, date) / 7) : null,
    steps: steps.slice(0, 12).map((b) => ({ name: b.name, what: b.what, from: b.from, to: b.to, weeks: b.weeks, needsYes: b.waiting, refused: b.applied === "origin" })),
    reviews: reviewDates(p, end).filter((d) => d > date).slice(0, 12),
    weeks: [week(first), week(addDays(first, 7))].filter((w) => w.days.length), adds,
  };
}

// ————— Proposition de Claude —————
const WEEKS = { cut: [4, 8], maintain: [1, 4], build: [3, 10], focus: [2, 6], light: [1, 1] };
/** Garde seulement ce qui est permis. Rend { ok, proposal } ou { ok:false, reason }. */
export function checkClaudeProposal(p, raw, date = today()) {
  let j = raw;
  if (typeof raw === "string") try { j = JSON.parse(raw); } catch (e) { return { ok: false, reason: "La réponse de Claude est illisible." }; }
  if (!j || typeof j !== "object" || (!Array.isArray(j.changes) && !Array.isArray(j.edits))) return { ok: false, reason: "La réponse de Claude est incomplète." };
  j = { ...j, changes: Array.isArray(j.changes) ? j.changes : [] };
  if (!coachActive(p)) return { ok: false, reason: "Le coach n'est pas activé pour ce profil." };
  if (j.profile && j.profile !== p.id) return { ok: false, reason: "Cette proposition est pour l'autre profil. Change de profil dans Fitness, puis redemande." };
  const changes = [], lines = [], refused = [], seen = new Set(), test = coachTest(p, date);
  for (const c of j.changes.slice(0, 6)) {
    if (c?.type === "muscle") {
      const g = coachGroups(p.id).find((x) => x.key === c.key), n = Math.trunc(num(c.sets) || 0);
      if (!g || seen.has(g.key) || !n) continue;
      if (g.own) { refused.push(`${g.name} : c'est toi qui gères.`); continue; }
      if (g.key === "bras" && ["a", "b"].includes(test?.phase)) { refused.push("Biceps : le test en cours doit d'abord finir."); continue; }
      if (changes.filter((x) => x.type === "muscle").length >= 3) continue;
      const sets = Math.max(-2, Math.min(2, n));
      seen.add(g.key);
      changes.push({ type: "muscle", key: g.key, sets });
      lines.push(`${g.name} : ${Math.abs(sets)} série${Math.abs(sets) > 1 ? "s" : ""} de ${sets > 0 ? "plus" : "moins"} par semaine.`);
    } else if (c?.type === "phase" && WEEKS[c.kind] && !seen.has("phase")) {
      if (c.kind === "cut" && p.id === "emilie") { refused.push("Pas de sèche pour Émilie."); continue; }
      if (c.kind === "cut" && recentCut(p, date)) { refused.push("Pas deux sèches à la suite."); continue; }
      const [lo, hi] = WEEKS[c.kind], weeks = Math.max(lo, Math.min(hi, Math.trunc(num(c.weeks) || lo)));
      seen.add("phase");
      changes.push({ type: "phase", kind: c.kind, weeks });
      lines.push(`${phaseText(p.id, c.kind)[0]} pendant ${weeks} semaine${weeks > 1 ? "s" : ""}, dès ${dateLabel(addDays(monday(date), 7), long)}.`);
    }
  }
  // Claude peut aussi écrire directement : séances, exercices, repas. Essayé sur une copie avant d'être proposé.
  let edits = null;
  if (Array.isArray(j.edits) && j.edits.length) {
    const r = previewEdits(p, j.edits, date);
    if (r.ok) { edits = j.edits; lines.push(...r.lines); } else refused.push(r.reason);
  }
  if (!changes.length && !edits && (j.changes.length || refused.length)) return { ok: false, reason: `Rien d'applicable dans la proposition de Claude. ${refused.join(" ")}`.trim() };
  return {
    ok: true, refused,
    proposal: { id: uid(), date, title: text(j.title, 90) || (changes.length || edits ? "Proposition de Claude" : "On continue pareil"), why: text(j.why, 500), changes, lines, ...(edits ? { edits } : {}) },
  };
}
function recentCut(p, date) {
  const from = addDays(date, -42);
  return [...coachBlocks(p, date).filter((b) => b.applied === "cut"), ...(p.coachPlan.extra || []).filter((e) => e.kind === "cut")].some((b) => b.from <= date && b.to >= from);
}
export function answerClaude(p, yes, date = today()) {
  const x = p.coachPlan?.claude;
  if (!x) return null;
  if (yes && x.changes.length) applyChange(p, x.title, x.changes, date);
  if (yes && x.edits?.length) { const r = applyEdits(p, x.edits, date, x.title); if (!r.ok) { x.failed = r.reason; return x; } }
  p.coachPlan.reviews = [...(p.coachPlan.reviews || []), { id: uid(), date, due: dueReview(p, date) || `claude-${date}`, title: `Claude : ${x.title}`, answer: yes ? "yes" : "no" }].slice(-60);
  p.coachPlan.claude = null;
  return x;
}

// ————— Exécution —————
/** Modifie `p` et rend la phrase vraie à dire. Les séries passent par l'appli (contrôles de la séance). */
export function runCoach(p, c, date = today()) {
  const no = (t) => ({ ok: false, text: t }), yes = (t) => ({ ok: true, text: t });
  if (!coachActive(p)) return no("Le coach n'est pas encore activé pour ce profil. Active-le sur l'accueil de Fitness.");
  if (["light", "planned", "origin"].includes(c.op)) {
    if (p.workout) return no("La séance est déjà commencée. Pour alléger maintenant, dis « dur » après une série, ou arrête plus tôt.");
    const s = nextSession(p);
    if (s?.date !== date) return no("Pas de séance prévue aujourd'hui.");
    p.coachPlan.today = { date, choice: c.op };
    return yes({ light: "La séance d'aujourd'hui est allégée : environ un tiers de séries en moins, sans hausse de charge.", planned: "On garde la séance prévue.", origin: "On garde la séance d'origine, sans le coach, pour aujourd'hui." }[c.op]);
  }
  if (c.op === "shorten" || c.op === "restore") {
    const day = c.week === "next" ? addDays(monday(date), 7) : date, when = c.week === "next" ? "la semaine prochaine" : "cette semaine";
    if (c.op === "restore") return restoreWeek(p, day) ? yes(`La semaine complète est remise, ${when}.`) : no(`Aucun jour n'avait été enlevé ${when}.`);
    const d = shortenWeek(p, day);
    return d ? yes(`J'enlève ${dateLabel(d.date, long)}, ${d.sessions.map((s) => s.name).join(" et ")}, ${when}. Le reste ne bouge pas.`) : no(`Je ne peux plus enlever de jour ${when}.`);
  }
  if (c.op === "measure") {
    const keys = { taille: c.waist, brasD: c.arm, [p.id === "emilie" ? "fessiers" : "hanches"]: c.hips };
    const values = Object.fromEntries(Object.entries(keys).filter(([, v]) => v != null));
    if (c.weight == null && !Object.keys(values).length) return no("Il me faut au moins une mesure.");
    if ((c.weight != null && (c.weight < 35 || c.weight > 250)) || Object.values(values).some((v) => v < 15 || v > 200)) return no("Cette mesure ne paraît pas possible. Redis-la.");
    const old = p.measurements.find((m) => m.date === date && m.source === "user");
    const m = actualMeasurement({ id: old?.id || uid(), date, weight: c.weight ?? old?.weight ?? "", bodyFat: old?.bodyFat ?? "", values: { ...(old?.values || {}), ...values }, source: "user" });
    if (old) p.measurements = p.measurements.map((x) => (x.id === old.id ? { ...old, ...m } : x));
    else p.measurements.push(m);
    const said = [c.weight != null && `${numberLabel(c.weight)} kilos`, c.waist != null && `${numberLabel(c.waist)} centimètres de tour de taille`, c.arm != null && `${numberLabel(c.arm)} de tour de bras`, c.hips != null && `${numberLabel(c.hips)} de tour de ${p.id === "emilie" ? "fessiers" : "hanches"}`].filter(Boolean);
    return yes(`C'est noté : ${said.join(", ")}.`);
  }
  if (c.op === "edit") {
    if (!c.edits) return no("Je n'ai pas compris la modification.");
    const r = c.dry ? previewEdits(p, c.edits, date) : applyEdits(p, c.edits, date);
    return r.ok ? yes(r.lines.join(" ")) : no(r.reason);
  }
  if (c.op === "program") {
    const r = checkProgram(p, c.json, date);
    if (!r.ok) return no(r.reason);
    p.coachPlan.draft = { id: uid(), date, spec: r.spec, notes: r.notes };
    return yes([`Le programme est prêt et vérifié. ${programSpoken(p, r.spec, nextStart(date))}`, ...r.notes, "Rien n'est encore changé : il attend ton oui."].join(" "));
  }
  if (c.op === "wish") {
    const said = setWishes(p, c);
    return said ? yes(`C'est noté pour ton programme : ${said.join(", ")}.${p.coachPlan.draft || programActive(p) ? " Demande à Claude de refaire le programme pour en tenir compte." : ""}`) : no("Je n'ai pas compris la demande, ou elle est hors limites.");
  }
  if (c.op === "rm") {
    const r = c.lift ? addForceTest(p, { lift: c.lift, kg: c.kg, reps: c.reps ?? 1 }, date) : null;
    if (!r) return no("1RM pas noté : il me faut le mouvement, la charge, et 30 répétitions au plus.");
    const left = Math.max(0, 3 - recentTests(p, date).length);
    return yes(`C'est noté, ${r.name} : ${numberLabel(r.kg)} kilos${r.reps > 1 ? `, ${r.reps} fois, soit un 1RM estimé à ${numberLabel(r.estimate)} kilos` : ""}.${left ? ` Encore ${left} mouvement${left > 1 ? "s" : ""} et je peux demander ton programme.` : " J'ai assez de 1RM pour ton programme."}`);
  }
  if (c.op === "switch") {
    if (p.workout) return no("Termine ou arrête d'abord ta séance en cours.");
    const x = keptPlans(p).find((k) => (c.which === "claude") === (k.source === "claude"));
    if (!x) return no(c.which === "claude" ? "Je n'ai pas de programme de Claude gardé." : programActive(p) ? "Je ne trouve pas ton ancien programme." : "Tu es déjà sur ton programme d'origine.");
    const r = switchPlan(p, x.id, c.restart ? "restart" : "resume", date);
    return r ? yes(`C'est fait : ${r.name.replace(/^Mon /, "ton ")} ${c.restart ? "recommence au début" : "reprend où tu t'étais arrêté"}, ${dateLabel(r.from, long)}. L'autre est gardé.`) : no("Je n'ai pas pu changer de programme. Regarde dans Fitness, page Programme, Mes programmes.");
  }
  if (c.op === "answer" && c.target === "program") {
    const x = p.coachPlan.draft;
    if (!x) return no("Il n'y a pas de programme en attente.");
    if (!c.yes) { p.coachPlan.draft = null; return yes("D'accord, tu gardes ton programme actuel."); }
    if (p.workout) return no("Termine ou arrête d'abord ta séance en cours, puis redis oui.");
    const r = installProgram(p, x.spec, date);
    return r ? yes(`C'est en place, dès ${dateLabel(r.from, long)}, avec les repas. Ton ancien programme est gardé dans Mes programmes.`) : no("Je n'ai pas pu mettre le programme en place.");
  }
  if (c.op === "answer") {
    if (c.target === "claude") {
      const x = answerClaude(p, c.yes, date);
      if (!x) return no("Il n'y a pas de proposition de Claude en attente.");
      if (x.failed) return no(`Je n'ai pas pu appliquer la proposition : ${x.failed}`);
      return yes(c.yes ? (x.lines.length ? `C'est appliqué : ${x.lines.join(" ")} Tu peux annuler quand tu veux.` : "C'est noté, on continue pareil.") : "D'accord, je ne change rien.");
    }
    if (!dueReview(p, date)) return no("Il n'y a pas de bilan en attente.");
    const x = answerReview(p, c.yes ? "yes" : "no", date).proposal;
    return yes(c.yes ? (x.type === "keep" ? "C'est noté, on continue pareil." : `C'est appliqué : ${x.title}. Tu peux annuler quand tu veux.`) : "D'accord, je garde ce qui était prévu.");
  }
  if (c.op === "build") {
    const from = startBuild(p, c.week, date);
    if (!from) return no(date < p.coachPlan.start || currentBlock(p, date)?.applied === "calib" ? "C'est déjà prévu : la construction commence lundi prochain." : "La phase de réglage est déjà passée, il n'y a rien à avancer.");
    const b = coachTimeline(p, addDays(from, 7)).find((x) => x.kind === "build" && x.to >= from), light = weekDays(p, from).some((d) => d.sessions.some((s) => s.deload));
    const adds = programReport(p, from).adds;
    return yes(`C'est fait : la construction ${from <= date ? "commence maintenant" : `commence ${dateLabel(from, long)}`}, pour ${b.weeks} semaines, jusqu'au ${dateLabel(b.to, long)}.${light ? ` Cette première semaine est déjà légère dans ton programme, je n'y ajoute rien.${adds ? ` Les premiers ajouts arrivent la semaine du ${dateLabel(adds.from, { day: "numeric", month: "long" })}.` : ""}` : ""} Tu peux annuler quand tu veux.`);
  }
  if (c.op === "undo") {
    const label = undoCoach(p, date);
    return label ? yes(`J'ai annulé : ${label}.`) : no("Il n'y a aucun changement du coach à annuler.");
  }
  if (c.op === "claude") {
    const r = checkClaudeProposal(p, c.json, date);
    if (!r.ok) return no(r.reason);
    p.coachPlan.claude = r.proposal;
    const kept = r.proposal.lines.length ? r.proposal.lines.join(" ") : "Rien à changer pour l'instant.";
    return yes(`Proposition reçue, en attente de ton oui : ${kept}${r.refused.length ? ` Écarté par l'appli : ${r.refused.join(" ")}` : ""}`);
  }
  return no("Commande inconnue.");
}
/** Phrase dite après une série notée à la voix. */
export function setSpoken({ name, count, total, reps, kg, timed, advice, next, rest, rm = null, ask = "", offer = "" }) {
  const what = timed ? `${reps} secondes` : `${reps} fois${kg > 0 ? ` à ${numberLabel(kg)} kilos` : ""}`;
  const parts = [`Série ${count} sur ${total} notée, ${name} : ${what}.`];
  if (advice) parts.push(advice.msg);
  if (rm) parts.push(`1RM noté : ${numberLabel(rm.estimate)} kilos.`);
  if (ask) parts.push(`${ask}, c'était comment ? Facile, juste ou dur ?`);
  else if (next && next !== name) parts.push(`Ensuite : ${next}.${offer ? ` ${offer}` : ""}`);
  else if (!next) parts.push("Tous les exercices sont faits.");
  if (rest > 0) parts.push(`Repos ${rest >= 60 ? `${Math.floor(rest / 60)} minute${rest >= 120 ? "s" : ""}${rest % 60 ? ` ${rest % 60}` : ""}` : `${rest} secondes`}.`);
  return parts.join(" ");
}
/** La séance dite avec ses mots, pour la lancer : celle du jour par défaut. */
export function sessionToStart(p, c, now = today()) {
  let date; try { date = parseDay(c.date, now); } catch (e) { return { error: e.message }; }
  const rows = (p.plan?.sessions || []).filter((s) => s.date === date && s.status === "planned" && s.type === "strength"), w = text(c.name, 80).toLowerCase();
  const fits = (s) => !w || /repren|repris|continu|suite|hier/.test(w) || s.name.toLowerCase().split(/[^a-zà-ÿ0-9]+/).some((x) => x.length > 3 && w.includes(x));
  // « On reprend » : la séance commencée revient là où elle s'est arrêtée, avant celle du jour si elle est nommée par sa date.
  const pending = rows.find((s) => s.resumeId), old = pending ? (p.sessions || []).find((s) => s.id === pending.resumeId) : /repren|repris|continu|suite/.test(w) || date !== now ? unfinished(p, { date: date === now ? null : date, fits }, now) : null;
  if (old && (!pending || rows.length === 1 || fits(pending))) return { resume: old };
  if (!rows.length) {
    const left = unfinished(p, {}, now);
    return { error: `Aucune séance de musculation prévue ${date === now ? "aujourd'hui" : dateLabel(date, long)}.${left ? ` Mais ${left.name}, ${dateLabel(left.date, long)}, n'est pas finie : demande s'il veut la reprendre.` : ""}` };
  }
  const hit = /1 ?rm|bilan|test|max/.test(w) ? rows.find((s) => s.rmTest) : w ? rows.find((s) => s.name.toLowerCase().split(/[^a-zà-ÿ0-9]+/).some((x) => x.length > 3 && w.includes(x))) : rows.find((s) => s.rmTest) || rows[0];
  return hit ? { session: hit } : rows.length === 1 && !/1 ?rm/.test(w) ? { session: rows[0] } : { error: `Je ne trouve pas cette séance. Il y a : ${rows.map((s) => s.name).join(", ")}.` };
}
export const exerciseIndex = (w, name) => { const p = { equipment: [], plan: null }, ex = findByWords(p, name, w.exercises.map((e) => e.exerciseId)); return ex ? w.exercises.findIndex((e) => e.exerciseId === ex.id) : -1; };
/** Annonce d'une série : exercice, charge, répétitions. */
export function setCue(live) {
  if (!live) return "";
  if (live.finished) return "Toutes les séries sont faites.";
  return `${live.exercise}, ${live.cue || `série ${live.set} sur ${live.sets}`} : ${live.seconds ? `${live.seconds} secondes` : `${live.kg ? `${numberLabel(live.kg)} kilos${live.unit ? ` ${live.unit}` : ""}, ` : ""}${live.reps} répétitions`}.${live.offer ? ` ${live.offer}` : ""}`;
}
