// Déroulé d'une série avec accord (1.40.0) : rien n'est noté sans un oui, aucune charge
// ne change toute seule, et le ressenti est demandé une seule fois, à la fin de l'exercice.
import { exerciseById } from "../data/library.js";
import { num, numberLabel } from "./utils.js";
import { FEELS } from "./coach-plan.js";
import { historyFor } from "./fitness.js";
import { isRm } from "./rm-session.js";
import { nextWorkoutStep, sourceBlocks } from "./workout-flow.js";

const done = (e) => (e.sets || []).filter((s) => s.completed).length;
const label = (t) => exerciseById(t.exerciseId)?.name || "Exercice";
const per = (t) => (t.unit === "kg/main" ? " par haltère" : "");

/** Hausse ou baisse calculée : la charge habituelle reste en place, la nouvelle devient une proposition. */
export function offerLoads(p, workout) {
  for (const e of workout.exercises) {
    if (e.rm || e.coachLoad != null) continue;
    const up = e.autoIncrease;
    if (up) {
      e.targetLoad = up.from;
      e.loadOffer = { from: up.from, to: up.to };
      e.autoIncrease = null;
      continue;
    }
    const rec = e.recommendation;
    if (e.deload || workout.coachLight || !["reduce", "deload"].includes(rec?.decision) || num(e.targetLoad) == null || num(rec.weight) !== num(e.targetLoad)) continue;
    const last = historyFor(p, e.exerciseId, e.unit, e.loadContext || null).at(-1) || historyFor(p, e.exerciseId, e.unit).at(-1);
    const from = num(last?.sets.filter((s) => num(s.weight) != null).at(-1)?.weight);
    if (from > e.targetLoad) {
      e.loadOffer = { from, to: e.targetLoad };
      e.targetLoad = from;
    }
  }
  return workout;
}

/** Après une série : où aller, et faut-il d'abord demander le ressenti ? Modifie la séance. */
export function advance(w, index, feelKnown) {
  const t = w.exercises[index], flow = nextWorkoutStep(w, index);
  delete t.loadOffer;
  if (done(t) >= t.targetSets && !feelKnown && !isRm(t)) w.feelAsk = [...new Set([...(w.feelAsk || []), index])];
  const tagged = w.exercises.every((e) => e.blockIndex != null) ? w.exercises : sourceBlocks(w.exercises);
  const chained = flow.index !== index && tagged[flow.index].blockIndex === tagged[index].blockIndex && done(w.exercises[flow.index]) < w.exercises[flow.index].targetSets;
  if (w.feelAsk?.length && !chained && done(t) >= t.targetSets) {
    // On reste sur l'exercice fini tant que la réponse n'est pas donnée.
    w.feelNext = flow.index;
    w.currentIndex = index;
  } else w.currentIndex = flow.index;
  return flow;
}
export const feelPending = (w) => (w?.feelNext != null && w.feelAsk?.length ? w.feelAsk : []);
export const feelNames = (w) => feelPending(w).map((i) => label(w.exercises[i])).join(" et ");
/** Exercice vraiment en cours : le suivant, si seul le ressenti est attendu. */
export const activeIndex = (w) => (feelPending(w).length ? w.feelNext : w.currentIndex || 0);
export function clearFeel(w) {
  delete w.feelAsk;
  delete w.feelNext;
}
/** Range la réponse (null : pas de réponse) sur la dernière série de chaque exercice attendu, puis avance. */
export function answerFeel(w, feel) {
  const list = feelPending(w), f = FEELS[feel];
  if (!list.length) return false;
  if (f) for (const i of list) {
    const s = w.exercises[i].sets.filter((x) => x.completed).at(-1);
    if (s) { s.rpe = f.rpe; s.rir = f.rir; }
  }
  w.currentIndex = w.feelNext;
  clearFeel(w);
  return true;
}
/** Ce que YANIS relit avant d'enregistrer. Rien n'est écrit ici. */
export function previewSet(p, { reps, kg, failed }) {
  const w = p.workout, no = (text) => ({ ok: false, text });
  if (!w) return no("Aucune séance n'est en cours.");
  if (w.safetyStop) return no("La séance est suspendue.");
  if (p.timer && p.timer.meta?.type !== "rest" && !p.timer.done) return no("L'échauffement tourne encore. Termine-le ou arrête-le d'abord.");
  const t = w.exercises[activeIndex(w)], ex = exerciseById(t.exerciseId), n = done(t);
  if (n >= t.targetSets) return no("Toutes les séries de cet exercice sont déjà notées.");
  const where = `${ex.name}, série ${n + 1} sur ${t.targetSets}`;
  if (failed) return isRm(t) ? { ok: true, text: `${where} : charge pas passée, on arrête ce mouvement`, short: "Charge pas passée" } : no("Dis-moi combien de répétitions tu as réussies.");
  if (!Number.isInteger(reps) || reps < 1 || reps > (ex.timed ? 3600 : 100)) return no("Il me faut le nombre de répétitions.");
  const load = num(kg) ?? num(t.targetLoad);
  if (!ex.bodyweight && !ex.timed && load == null) return no("Il me faut la charge de cette série.");
  if (load != null && (load < 0 || load > 1000)) return no("Cette charge n'est pas possible.");
  const what = ex.timed ? `${reps} secondes` : `${reps} répétition${reps > 1 ? "s" : ""}${load > 0 ? ` à ${numberLabel(load)} kilos${per(t)}` : ""}`;
  return { ok: true, text: `${where} : ${what}`, short: what };
}
export const offerText = (t) => (t?.loadOffer ? `Je te propose ${numberLabel(t.loadOffer.to)} kilos au lieu de ${numberLabel(t.loadOffer.from)}${per(t)}.` : "");
