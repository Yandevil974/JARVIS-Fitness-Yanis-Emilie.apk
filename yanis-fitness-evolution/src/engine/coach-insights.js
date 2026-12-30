// Ce qu'un coach remarquerait tout seul (1.39.0). Chaque remarque vient des données de
// la personne, propose une suite et attend un accord. Rien n'est décidé ici, et le
// sommeil n'est jamais commenté.
import { exerciseById } from "../data/library.js";
import { today, addDays, monday, dayDiff, num, dateLabel, numberLabel } from "./utils.js";
import { coachActive, coachGroups, muscleReport, dueReview, weeklyLoss, currentBlock, latestMeasure } from "./coach-plan.js";
import { recentTests } from "./claude-program.js";
import { advanceTimer } from "./timer.js";
import { historyFor, estimate1RM } from "./fitness.js";
import { isRm, rmCue } from "./rm-session.js";
import { activeIndex, feelNames, offerText } from "./set-flow.js";

const long = { weekday: "long", day: "numeric", month: "long" };
const strength = (p, from, to) => (p.plan?.sessions || []).filter((s) => s.type === "strength" && s.date >= from && s.date <= to && s.status !== "superseded");

export function coachInsights(p, date = today()) {
  if (!coachActive(p)) return [];
  const out = [], add = (key, text, ask) => out.push({ key, text, ask });
  const missed = strength(p, addDays(date, -4), addDays(date, -1)).filter((s) => s.status === "planned").at(-1);
  if (missed) add("missed", `${missed.name}, prévue ${dateLabel(missed.date, long)}, n'est pas notée.`, "Demande s'il l'a faite. Sinon propose de la déplacer à un jour libre, ou de la laisser tomber.");
  const today_ = strength(p, date, date).find((s) => s.status === "planned");
  if (today_ && !today_.rmTest) {
    // Record à portée : la dernière fois est à moins de 3 % de sa meilleure marque.
    for (const e of today_.exercises || []) {
      const ex = exerciseById(e.exerciseId);
      if (!ex || ex.bodyweight || ex.timed) continue;
      const rows = historyFor(p, ex.id, e.unit).map((h) => Math.max(0, ...h.sets.map((s) => estimate1RM(s.weight, s.reps) || 0))).filter((v) => v > 0);
      if (rows.length < 4) continue;
      const best = Math.max(...rows.slice(0, -1)), last = rows.at(-1);
      if (last >= best * 0.97 && last <= best) { add("record", `Un record est à portée aujourd'hui sur ${ex.name} : sa meilleure marque estimée est ${numberLabel(best)} kilos.`, "Dis-le pour le motiver, sans le pousser au-delà d'une technique propre."); break; }
    }
  }
  const reports = coachGroups(p.id).filter((g) => !g.own).map((g) => muscleReport(p, g, date));
  const stuck = reports.find((r) => r.status === "down") || reports.find((r) => r.status === "flat");
  if (stuck) {
    const past = strength(p, addDays(date, -27), addDays(date, -1)), done = past.filter((s) => ["completed", "partial"].includes(s.status)).length, loss = weeklyLoss(p, date), why = [];
    if (past.length >= 4 && done / past.length < 0.75) why.push(`${past.length - done} séances sur ${past.length} n'ont pas été faites en quatre semaines`);
    if (loss > 0.7 && currentBlock(p, date)?.kind !== "cut") why.push("son poids baisse, il mange peut-être trop peu pour progresser");
    if (stuck.week < 8) why.push(`seulement ${stuck.week} séries par semaine sur ce muscle`);
    add("plateau", `${stuck.name} : ${stuck.verdict.toLowerCase()}, ${stuck.trend.count} mesures. ${why.length ? `Cause possible : ${why.join(" ; ")}.` : "La cause n'est pas visible dans ses données."}`, "Propose un seul essai : un autre exercice, deux séries de plus, ou demander à Claude.");
  }
  const w = latestMeasure(p, "weight", date);
  if (!w || dayDiff(date, w.date) > 10) add("weigh", w ? `Dernière pesée ${dateLabel(w.date, long)}.` : "Aucune pesée notée.", "Demande son poids du matin, les repas en dépendent.");
  if (weeklyLoss(p, date) > 1) add("loss", `Il perd plus de 1 % de son poids par semaine.`, "Dis que c'est trop rapide pour garder le muscle et propose de remonter les repas.");
  if (dueReview(p, date)) add("review", "Le bilan des quatre semaines est prêt.", "Propose de le faire avec Claude.");
  if (recentTests(p, date).length < 3 && !strength(p, date, addDays(date, 7)).some((s) => s.rmTest)) add("rm", "Moins de trois 1RM récents : les charges sont estimées.", "Propose de préparer un bilan 1RM à un moment qui l'arrange.");
  return out.slice(0, 6);
}
/** Le point du dimanche : ce qui a été fait, ce qui vient. */
export function weekPoint(p, date = today()) {
  const from = monday(date), to = addDays(from, 6), done = strength(p, from, to), ok = done.filter((s) => ["completed", "partial"].includes(s.status)).length;
  const sets = (p.sessions || []).filter((s) => s.date >= from && s.date <= to).reduce((n, s) => n + (s.exercises || []).reduce((m, e) => m + (e.sets || []).filter((x) => x.completed).length, 0), 0);
  const next = strength(p, addDays(from, 7), addDays(to, 7)).filter((s) => s.status === "planned");
  const up = coachGroups(p.id).filter((g) => !g.own).map((g) => muscleReport(p, g, date)).filter((r) => r.status === "up").map((r) => r.name.toLowerCase());
  return `Semaine : ${ok} séance${ok > 1 ? "s" : ""} de musculation sur ${done.length}, ${sets} séries notées.${up.length ? ` En progrès : ${up.join(", ")}.` : ""} Semaine prochaine : ${next.length ? next.map((s) => `${dateLabel(s.date, { weekday: "long" })}, ${s.name}`).join(" ; ") : "rien de prévu"}.`;
}
/** L'état de la séance en cours, pour que YANIS accompagne sans regarder l'écran. */
export function liveWorkout(p, at = Date.now()) {
  const w = p.workout;
  if (!w?.exercises?.length) return null;
  const i = activeIndex(w), t = w.exercises[i], ex = exerciseById(t.exerciseId), done = t.sets.filter((s) => s.completed).length;
  const all = w.exercises.reduce((n, e) => n + e.targetSets, 0), made = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.completed).length, 0);
  const timer = p.timer?.meta?.type === "rest" ? advanceTimer(p.timer, at) : null, last = w.exercises.flatMap((e) => e.sets.map((s) => ({ s, e }))).sort((a, b) => (a.s.createdAt || 0) - (b.s.createdAt || 0)).at(-1);
  const rows = ex.bodyweight || ex.timed || isRm(t) ? [] : historyFor(p, ex.id, t.unit).filter((h) => h.sessionId !== w.id).map((h) => Math.max(0, ...h.sets.map((s) => estimate1RM(s.weight, s.reps) || 0)));
  const kg = num(isRm(t) ? t.targetLoad ?? t.rm.sets[done]?.kg : t.targetLoad);
  return {
    id: w.id, name: w.name, rmTest: !!w.exercises.some(isRm), index: i, exercises: w.exercises.length, exercise: ex.name, set: Math.min(done + 1, t.targetSets), sets: t.targetSets, exerciseDone: done >= t.targetSets,
    kg, unit: t.unit === "kg/main" ? "par haltère" : "", reps: ex.timed ? null : t.repTargets?.length ? t.repTargets[done % t.repTargets.length] : t.repsLow === t.repsHigh ? t.repsLow : `${t.repsLow} à ${t.repsHigh}`, seconds: ex.timed ? t.seconds || 30 : null,
    cue: isRm(t) ? rmCue(t, done) : "", tip: String(ex.tip || ex.note || "").replace(/<[^>]+>/g, "").slice(0, 160),
    made, all, finished: made >= all, restUntil: timer && !timer.done ? timer.deadline : null, restPaused: !!timer?.paused, best: rows.length ? Math.max(...rows) : null,
    last: last ? { exercise: exerciseById(last.e.exerciseId)?.name, kg: num(last.s.weight), reps: last.s.reps, at: last.s.createdAt || 0 } : null,
    next: w.exercises.slice(i + 1).find((e) => e.sets.filter((s) => s.completed).length < e.targetSets) ? exerciseById(w.exercises.slice(i + 1).find((e) => e.sets.filter((s) => s.completed).length < e.targetSets).exerciseId)?.name : null,
    // Étapes de la séance : échauffement, musculation, étirements.
    warm: !!w.warmupDone, fresh: !w.exercises.some((e) => e.sets.some((s) => s.completed && (s.createdAt || 0) >= (w.startedAt || 0))), stretched: !!w.cooldownDone,
    clock: true, suspended: !!w.safetyStop, ask: feelNames(w) || null, offer: done ? null : offerText(t) || null,
  };
}
