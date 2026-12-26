// Le coach à la voix (1.36.0). YANIS transmet, Claude propose, l'appli décide si
// c'est permis. Tout passe par des listes fermées : une proposition hors limites
// est refusée ou retirée, et rien ne s'applique sans un oui.
import { exerciseById } from "../data/library.js";
import {
  coachActive, coachGroups, muscleReport, currentBlock, blockWeek, buildReview, dueReview, nextReview, answerReview, undoLast,
  shortenWeek, restoreWeek, coachTest, phaseText, todayChoice, applyChange, coachBlocks,
  coachTimeline, reviewDates, startBuild, shapeSession, weekDays,
} from "./coach-plan.js";
import { nextSession } from "./planner.js";
import { actualMeasurement } from "./validation.js";
import { today, addDays, monday, dayDiff, num, uid, numberLabel, dateLabel } from "./utils.js";

export const COACH_OPS = ["light", "planned", "origin", "shorten", "restore", "set", "keep", "measure", "answer", "undo", "claude", "build"];
const long = { weekday: "long", day: "numeric", month: "long" };
const text = (v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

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
    yes: params.get("yes") === "1", target: params.get("target") === "claude" ? "claude" : "review",
    json: op === "claude" ? String(params.get("json") || "").slice(0, 4000) : null,
  };
}

// ————— Compte rendu lu par YANIS (et par Claude, seulement si la personne accepte) —————
export function coachReport(p, date = today(), at = Date.now()) {
  if (!p?.coachPlan) return { v: 1, at, ready: false };
  const base = { v: 1, at, ready: true, date, profile: text(p.user?.name || p.id, 40), id: p.id, active: coachActive(p) };
  if (!base.active) return base;
  const block = currentBlock(p, date), due = dueReview(p, date), next = nextReview(p, date), review = buildReview(p, date);
  const m = (x) => (x.now ? { value: x.now.value, date: x.now.date, delta: x.delta } : null);
  const test = coachTest(p, date), planned = nextSession(p), w = p.workout;
  const row = w?.exercises?.[w.currentIndex || 0], ex = row ? exerciseById(row.exerciseId) : null;
  return {
    ...base,
    goal: p.id === "emilie" ? "Fessiers et ventre plus fermes, sans régime ni vraie perte de poids." : "Plus musclé et dessiné, abdos et biceps en priorité, avec des changements visibles fin juin 2027.",
    phase: block
      ? { kind: block.applied, name: block.applied === "origin" ? "Programme d'origine" : phaseText(p.id, block.applied)[0], week: blockWeek(block, date), weeks: block.weeks, until: block.to }
      : { kind: "before", name: "Pas encore commencé", starts: p.coachPlan.start },
    program: programReport(p, date),
    upcoming: coachTimeline(p, addDays(date, 120)).filter((b) => b.from > date).slice(0, 3).map((b) => ({ name: b.name, from: b.from, weeks: b.weeks, needsYes: b.waiting })),
    due, nextReview: next,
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
    today: { choice: todayChoice(p, date) || "planned", session: planned?.date === date ? text(planned.name, 80) : null },
    workout: w && ex
      ? {
          name: text(w.name, 80), exercise: ex.name, own: !!muscleOwner(p, ex), set: row.sets.filter((s) => s.completed).length + 1, sets: row.targetSets, load: row.targetLoad, unit: row.unit,
          reps: row.repsLow, note: w.coachNote ? { why: w.coachNote.why, changes: w.coachNote.changes.slice(0, 6) } : null,
        }
      : null,
  };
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
  if (!j || typeof j !== "object" || !Array.isArray(j.changes)) return { ok: false, reason: "La réponse de Claude est incomplète." };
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
  if (!changes.length && j.changes.length) return { ok: false, reason: `Rien d'applicable dans la proposition de Claude. ${refused.join(" ")}`.trim() };
  return {
    ok: true, refused,
    proposal: { id: uid(), date, title: text(j.title, 90) || (changes.length ? "Proposition de Claude" : "On continue pareil"), why: text(j.why, 500), changes, lines },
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
  if (c.op === "answer") {
    if (c.target === "claude") {
      const x = answerClaude(p, c.yes, date);
      if (!x) return no("Il n'y a pas de proposition de Claude en attente.");
      return yes(c.yes ? (x.changes.length ? `C'est appliqué : ${x.lines.join(" ")} Tu peux annuler quand tu veux.` : "C'est noté, on continue pareil.") : "D'accord, je ne change rien.");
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
    const label = undoLast(p);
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
export function setSpoken({ name, count, total, reps, kg, timed, advice, next, rest }) {
  const what = timed ? `${reps} secondes` : `${reps} fois${kg > 0 ? ` à ${numberLabel(kg)} kilos` : ""}`;
  const parts = [`Série ${count} sur ${total} notée, ${name} : ${what}.`];
  if (advice) parts.push(advice.msg);
  if (next && next !== name) parts.push(`Ensuite : ${next}.`);
  else if (!next) parts.push("Tous les exercices sont faits.");
  if (rest > 0) parts.push(`Repos ${rest >= 60 ? `${Math.floor(rest / 60)} minute${rest >= 120 ? "s" : ""}${rest % 60 ? ` ${rest % 60}` : ""}` : `${rest} secondes`}.`);
  return parts.join(" ");
}
