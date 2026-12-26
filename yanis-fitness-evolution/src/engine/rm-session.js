// Le bilan 1RM guidé (1.39.0) : échauffement, essais ajustés au ressenti, 1RM
// noté tout seul. Sans quelqu'un pour assurer, on teste sur 3 répétitions : le 1RM
// est calculé, personne ne se retrouve coincé sous une barre.
import { EXERCISES, exerciseById } from "../data/library.js";
import { num, numberLabel, uid, clamp } from "./utils.js";
import { FORCE_TESTS, effectiveOneRM, estimate1RMFrom } from "./force.js";

export const RM_DEFAULT = { elite: ["squat", "bench", "row", "ohp", "curl"], emilie: ["hipthrust", "rdl", "squat", "row"] };
// Un maximum sur une répétition n'a de sens que sur ces mouvements, et avec quelqu'un.
const SINGLES = ["bench", "squat", "ohp", "rdl", "hipthrust"];
const roundTo = (v, step) => Math.max(0, Math.round(v / step) * step);
export function rmPlan(p, lift, solo = true) {
  const test = FORCE_TESTS.find((t) => t.key === lift), ex = test && EXERCISES.find((x) => x.name === test.exerciseName);
  if (!ex) return null;
  const step = num(p.user.increment) || 2.5, est = effectiveOneRM(p, ex, ex.unit).value, single = !solo && SINGLES.includes(lift), n = single ? 1 : 3;
  const load = (f) => (est ? Math.round(roundTo(est * f, step) * 100) / 100 : null);
  const sets = [
    { kind: "warm", reps: 8, kg: load(0.5) }, { kind: "warm", reps: 4, kg: load(0.7) }, { kind: "warm", reps: 2, kg: load(single ? 0.85 : 0.8) },
    ...(single ? [0.93, 0.98, 1.02] : [0.86, 0.9, 0.94]).map((f) => ({ kind: "try", reps: n, kg: load(f) })),
  ];
  return { lift, name: test.name, ex, est, solo, single, sets };
}
export const isRm = (target) => !!target?.rm?.sets;
/** Ce que YANIS annonce avant une série du bilan. */
export function rmCue(target, index) {
  const s = target.rm.sets[index];
  if (!s) return "";
  const tries = target.rm.sets.filter((x) => x.kind === "try"), i = target.rm.sets.slice(0, index + 1).filter((x) => x.kind === s.kind).length;
  return s.kind === "warm" ? `Échauffement ${i} sur ${target.rm.sets.length - tries.length}` : `Essai ${i}`;
}
/** Série suivante du bilan, ou fin de ce mouvement. `failed` : la charge n'est pas passée. */
export function rmAdvice(p, target, set, doneCount, failed = false) {
  const plan = target.rm.sets, now = plan[doneCount - 1], next = plan[doneCount], step = num(p.user.increment) || 2.5;
  const kg = num(set.weight) || 0, e = num(set.rpe) ?? (num(set.rir) != null ? 10 - num(set.rir) : null), feel = e == null ? "right" : e <= 6.5 ? "easy" : e >= 9.5 ? "hard" : "right";
  const suffix = target.unit === "kg/main" ? " kg par haltère" : " kg", say = (n, reps) => `${numberLabel(n)}${suffix}, ${reps} fois`;
  const stop = (why) => ({ feel, from: kg, to: null, reps: null, stop: true, rest: 90, msg: "On s'arrête là pour ce mouvement.", why });
  if (failed) return stop("La charge n'est pas passée : le résultat est celui de ton meilleur essai propre.");
  if (now?.kind === "try") {
    if (feel === "hard" || set.reps < now.reps) return stop("C'était ta limite aujourd'hui, avec une technique encore propre.");
    // Il restait de la marge au dernier essai : un essai de plus, deux au maximum.
    if (!next && !(feel === "easy" && plan.length < 8)) return stop("Tes essais sont faits.");
    const to = Math.max(kg + step, roundTo(kg * (feel === "easy" ? 1.05 : 1.025), step));
    return { feel, from: kg, to, reps: now.reps, extra: !next, rest: 90, msg: `Essai suivant : ${say(to, now.reps)}.`, why: feel === "easy" ? "Tu avais de la marge." : "Petite hausse, on approche de ta limite." };
  }
  if (!next) return stop("Tes essais sont faits.");
  let to = next.kg;
  if (to == null || Math.abs(kg - (now?.kg ?? kg)) > step * 2) to = roundTo(kg * (feel === "easy" ? 1.3 : feel === "right" ? 1.15 : 1.05), step);
  else if (feel === "hard") to = Math.max(kg, roundTo(Math.min(to, kg * 1.08), step));
  to = clamp(to, 0, 500);
  return { feel, from: kg, to, reps: next.reps, rest: next.kind === "try" ? 90 : 0, msg: `${next.kind === "try" ? "Premier essai" : "Échauffement suivant"} : ${say(to, next.reps)}.`, why: next.kind === "try" ? "Prends bien ton repos avant." : "On monte par paliers." };
}
/** Note le meilleur 1RM du mouvement dans le bilan de force, une seule entrée par séance. */
export function saveRm(p, workout, target) {
  if (!isRm(target)) return null;
  const tried = target.sets.slice(target.rm.sets.filter((s) => s.kind === "warm").length).filter((s) => s.completed);
  const best = tried.map((s) => ({ s, v: estimate1RMFrom(s.weight, s.reps) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)[0];
  if (!best) return null;
  p.forceTests = p.forceTests.filter((t) => !(t.sessionId === workout.id && t.baseKey === target.rm.lift));
  const test = FORCE_TESTS.find((t) => t.key === target.rm.lift);
  p.forceTests.push({ id: uid(), sessionId: workout.id, baseKey: test.key, exerciseId: target.exerciseId, estimate: best.v, weight: num(best.s.weight), reps: best.s.reps, declared: best.s.reps === 1, unit: test.perHand ? "kg/main" : "kg total", additional: !!test.additional, date: workout.date });
  return { name: test.name, estimate: best.v };
}
export const rmSummary = (p, workoutId) => (p.forceTests || []).filter((t) => t.sessionId === workoutId).map((t) => `${FORCE_TESTS.find((f) => f.key === t.baseKey)?.name || exerciseById(t.exerciseId)?.name}, ${numberLabel(t.estimate)} kilos`);
