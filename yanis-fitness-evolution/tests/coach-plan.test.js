import test from "node:test";
import assert from "node:assert/strict";
import { newProfile, initialState, validateState } from "../src/store/model.js";
import { generatePlan, prepareWorkout } from "../src/engine/planner.js";
import { weeklyCoachState, applyReviewAdaptation } from "../src/engine/coach-state.js";
import { exerciseById } from "../src/data/library.js";
import { recommendLoad } from "../src/engine/fitness.js";
import { exerciseContext } from "../src/engine/set-context.js";
import { addDays, today, monday, uid } from "../src/engine/utils.js";
import {
  defaultCoachPlan, ensureCoachPlan, coachBlocks, currentBlock, shapeSession, nextSetAdvice, muscleReport, coachGroups,
  reviewDates, dueReview, buildReview, answerReview, undoLast, shortenWeek, restoreWeek, continueProgram, planEnd,
  coachTest, takeSnapshot, isOwnMuscle, feelFrom,
} from "../src/engine/coach-plan.js";

const T = today();
function profile(id = "elite", start = "2026-12-28") {
  const p = newProfile(id);
  p.coachPlan = { ...defaultCoachPlan(id, "2026-12-25"), start, status: "active" };
  return p;
}
const strength = (p) => p.plan.sessions.filter((s) => s.type === "strength");
// Place aujourd'hui dans la phase voulue en reculant le début du plan.
const inBlock = (id, weeksAgo) => {
  const p = profile(id, addDays(monday(T), -7 * weeksAgo));
  p.coachPlan.goal = null;
  return p;
};
function log(p, date, exerciseId, weight, reps, rpe = 8, n = 3) {
  const ex = exerciseById(exerciseId);
  p.sessions.push({
    id: uid(), date, type: "strength", name: "Test", status: "completed", durationSec: 3000, exercises: [{
      exerciseId, unit: ex.unit, targetSets: n, repsLow: 8, repsHigh: 12, rest: 60,
      sets: Array.from({ length: n }, () => ({ id: uid(), weight, reps, rpe, rir: null, unit: ex.unit, completed: true })),
    }],
  });
}

test("plan de Yanis : à rebours jusqu'au 27 juin 2027, puis sans fin", () => {
  const p = profile();
  const b = coachBlocks(p, "2028-12-31");
  assert.deepEqual(b.slice(0, 6).map((x) => [x.kind, x.from, x.to]), [
    ["calib", "2026-12-28", "2027-01-10"], ["build", "2027-01-11", "2027-03-21"], ["light", "2027-03-22", "2027-03-28"],
    ["focus", "2027-03-29", "2027-04-25"], ["cut", "2027-04-26", "2027-06-20"], ["final", "2027-06-21", "2027-06-27"],
  ]);
  assert.ok(b.at(-1).to >= "2028-12-31");
  b.reduce((prev, x) => (assert.equal(x.from, addDays(prev.to, 1)), x));
  assert.ok(!b.slice(6).some((x) => x.kind === "cut"), "aucune sèche d'office après juin");
});
test("un départ plus tardif garde fin juin", () => {
  const p = profile("elite", "2027-01-25");
  assert.equal(coachBlocks(p).find((b) => b.kind === "final").to, "2027-06-27");
});
test("Émilie : jamais de sèche, et rien avant son oui", () => {
  const p = newProfile("emilie");
  ensureCoachPlan(p);
  assert.equal(p.coachPlan.status, "proposed");
  assert.ok(!coachBlocks(p, "2029-01-01").some((b) => b.kind === "cut"));
  const s = strength(p)[0];
  assert.equal(shapeSession(p, s).session, s);
});
test("phases importantes : sans oui on reste en construction, un non garde l'original", () => {
  const p = profile();
  assert.equal(currentBlock(p, "2027-05-05").applied, "build");
  const cut = coachBlocks(p).find((b) => b.kind === "cut");
  p.coachPlan.accepted[cut.key] = true;
  assert.equal(currentBlock(p, "2027-05-05").applied, "cut");
  p.coachPlan.accepted[cut.key] = false;
  assert.equal(currentBlock(p, "2027-05-05").applied, "origin");
});
for (const id of ["elite", "emilie"])
  test(`${id} : aucune phase ne modifie le programme enregistré ni les zones gérées par la personne`, () => {
    for (const weeksAgo of [0, 3, 6, 12, 14, 18, 25, 30]) {
      const p = inBlock(id, weeksAgo);
      for (const b of coachBlocks(p)) p.coachPlan.accepted[b.key] = true;
      const before = JSON.stringify(p.plan);
      for (const s of strength(p).slice(0, 40)) {
        const r = shapeSession(p, s, null);
        for (const [i, e] of s.exercises.entries()) {
          const after = r.session.exercises[i];
          assert.equal(after.exerciseId, e.exerciseId);
          if (isOwnMuscle(id, exerciseById(e.exerciseId).muscle)) assert.equal(after.targetSets, e.targetSets);
          assert.ok(after.targetSets >= 1 && after.targetSets <= Math.max(6, e.targetSets));
        }
      }
      assert.equal(JSON.stringify(p.plan), before);
    }
  });
test("séance d'origine et séance allégée : seulement à la demande", () => {
  const p = inBlock("elite", 4), s = strength(p).find((x) => x.date >= T);
  assert.equal(shapeSession(p, s, "origin").session, s);
  const light = shapeSession(p, s, "light");
  assert.ok(light.session.exercises.every((e, i) => e.targetSets < s.exercises[i].targetSets || s.exercises[i].targetSets <= 1));
});
test("le sommeil et la fatigue ne décident plus de rien, la douleur protège toujours", () => {
  const p = inBlock("elite", 1);
  const s = strength(p).find((x) => x.date >= T);
  const ex = s.exercises.find((e) => exerciseById(e.exerciseId).muscle === "tri" && !exerciseById(e.exerciseId).bodyweight) || s.exercises[1];
  const normal = prepareWorkout(p, s);
  p.checkIns[T] = { sleep: 3, quality: 1, energy: 1, fatigue: 5, stress: 5, soreness: 5, motivation: 1 };
  const tired = prepareWorkout(p, s);
  assert.deepEqual(tired.exercises.map((e) => [e.targetSets, e.targetLoad]), normal.exercises.map((e) => [e.targetSets, e.targetLoad]));
  assert.ok(ex);
  assert.ok(!["deload", "lighten"].includes(weeklyCoachState(p).decision));
  assert.equal(applyReviewAdaptation(p, { date: T, fatigue: 5, pain: 1 }).changed, false);
  assert.equal(applyReviewAdaptation(p, { date: T, fatigue: 1, pain: 4 }).changed, true);
});
test("entre deux séries : monte, garde ou descend, jamais plus de 10 % en hausse", () => {
  const p = profile();
  const t = { exerciseId: "developpe-couche-barre", unit: "kg total", repsLow: 8, repsHigh: 10, sourceNote: "", sourceName: "" };
  assert.equal(nextSetAdvice(p, t, { weight: 80, reps: 10, rpe: 6 }, 2).to, 82.5);
  assert.equal(nextSetAdvice(p, t, { weight: 80, reps: 9, rpe: 8 }, 2).to, 80);
  const hard = nextSetAdvice(p, t, { weight: 80, reps: 6, rpe: 10 }, 2);
  assert.equal(hard.to, 75);
  assert.equal(hard.rest, 30);
  const curl = { ...t, exerciseId: "curl-halteres", unit: "kg/main" };
  const small = nextSetAdvice(p, curl, { weight: 14, reps: 10, rpe: 6 }, 2);
  assert.equal(small.to, 14);
  assert.equal(small.reps, 12);
  for (let kg = 1; kg < 200; kg += 0.5) {
    const up = nextSetAdvice(p, t, { weight: kg, reps: 10, rpe: 6 }, 2), down = nextSetAdvice(p, t, { weight: kg, reps: 5, rpe: 10 }, 2);
    assert.ok(up.to >= kg && up.to <= kg * 1.1 + 1e-9);
    assert.ok(down.to <= kg && down.to >= kg * 0.8 - 1e-9);
  }
});
test("entre deux séries : rien sans ressenti, sur la dernière série, après un « annuler » ; jambes suivies pour Yanis, gérées par la personne pour Émilie", () => {
  const p = profile();
  const t = { exerciseId: "developpe-couche-barre", unit: "kg total", repsLow: 8, repsHigh: 10 };
  assert.equal(nextSetAdvice(p, t, { weight: 80, reps: 10 }, 2), null);
  assert.equal(nextSetAdvice(p, t, { weight: 80, reps: 10, rpe: 6 }, 0), null);
  assert.equal(nextSetAdvice(p, { ...t, coachHold: true }, { weight: 80, reps: 10, rpe: 6 }, 2), null);
  assert.ok(nextSetAdvice(p, { ...t, exerciseId: "back-squat" }, { weight: 80, reps: 10, rpe: 6 }, 2).to > 80);
  assert.equal(nextSetAdvice(profile("emilie"), { ...t, exerciseId: "back-squat" }, { weight: 40, reps: 10, rpe: 6 }, 2), null);
  assert.equal(feelFrom(null, 0), "hard");
});
test("jambes de Yanis : suivies comme le reste, à sa demande", () => {
  const p = profile();
  const s = strength(p).find((x) => x.exercises.some((e) => e.exerciseId === "leg-press"));
  const e = s.exercises.find((x) => x.exerciseId === "leg-press");
  log(p, addDays(T, -5), "leg-press", 100, e.repsHigh, 7, e.targetSets);
  const w = prepareWorkout(p, s).exercises.find((x) => x.exerciseId === "leg-press");
  assert.ok(w.targetLoad >= 80 && w.targetLoad <= 110, String(w.targetLoad));
  assert.ok(!coachGroups("elite").some((g) => g.own));
  assert.ok(coachGroups("emilie").find((g) => g.key === "cuisses").own);
});
test("prévision : pas de chiffre sans données, une fourchette prudente ensuite", () => {
  const p = profile(), pec = coachGroups("elite").find((g) => g.key === "pec");
  assert.equal(muscleReport(p, pec).status, "none");
  log(p, addDays(T, -3), "developpe-couche-barre", 80, 8);
  assert.equal(muscleReport(p, pec).forecast, null);
  [38, 31, 24, 17, 10].forEach((d, i) => log(p, addDays(T, -d), "developpe-couche-barre", 70 + i * 2.5, 8));
  const r = muscleReport(p, pec);
  assert.equal(r.status, "up");
  assert.ok(r.forecast.lo >= 75 && r.forecast.hi <= 95 && r.forecast.lo <= r.forecast.hi);
});
test("muscle qui stagne : le bilan propose deux séries de plus, rien sans oui, retour possible", () => {
  const p = inBlock("elite", 2);
  [40, 33, 26, 19, 12, 5].forEach((d) => log(p, addDays(T, -d), "developpe-couche-barre", 80, 8));
  const due = dueReview(p);
  assert.ok(due);
  const r = buildReview(p);
  assert.equal(r.proposal.type, "boost");
  assert.deepEqual(p.coachPlan.boosts, {});
  answerReview(p, "yes");
  assert.equal(p.coachPlan.boosts.pec, 2);
  assert.equal(dueReview(p), null);
  assert.ok(undoLast(p));
  assert.deepEqual(p.coachPlan.boosts, {});
});
test("tour de taille +2 cm en construction : sèche plus tôt proposée, 6 semaines, jamais d'office", () => {
  const p = inBlock("elite", 6);
  p.coachPlan.snapshots = [{ date: addDays(T, -28), muscles: {} }];
  p.measurements = [{ id: "a", date: addDays(T, -30), values: { taille: 84 } }, { id: "b", date: T, values: { taille: 86.5 } }];
  assert.equal(buildReview(p).proposal.type, "earlycut");
  assert.notEqual(currentBlock(p, addDays(T, 14)).applied, "cut");
  answerReview(p, "yes");
  assert.equal(currentBlock(p, addDays(T, 14)).applied, "cut");
  assert.equal(currentBlock(p, addDays(T, 60)).kind === "cut" && !!p.coachPlan.accepted[currentBlock(p, addDays(T, 60)).key], false);
});
test("sèche : arrêt proposé si le poids descend de plus de 1 % par semaine", () => {
  const p = inBlock("elite", 21);
  const cut = coachBlocks(p).find((b) => b.kind === "cut");
  p.coachPlan.accepted[cut.key] = true;
  assert.equal(currentBlock(p).applied, "cut");
  p.measurements = [[21, 85], [10, 83], [0, 81]].map(([d, weight]) => ({ id: uid(), date: addDays(T, -d), weight, values: {} }));
  assert.equal(buildReview(p).proposal.type, "stopcut");
  answerReview(p, "yes");
  assert.equal(currentBlock(p, addDays(monday(T), 8)).applied, "maintain");
});
test("dates des bilans : toutes les 3 à 5 semaines", () => {
  for (const id of ["elite", "emilie"]) {
    const d = reviewDates(profile(id), "2028-01-01");
    d.reduce((a, b) => { const n = (Date.parse(b) - Date.parse(a)) / 864e5; assert.ok(n >= 7 && n <= 49, `${id} ${a} → ${b}`); return b; });
  }
});
test("test des biceps : un passage de plus en semaines 5 à 8, seulement s'il reste une séance sans biceps", () => {
  const p = inBlock("elite", 2 + 5);
  p.user.startDate = addDays(monday(T), -7 * 9);
  p.plan = generatePlan(p, { source: "legacy", weeks: 52, startDate: p.user.startDate });
  assert.equal(coachTest(p).phase, "b");
  const week = strength(p).filter((s) => monday(s.date) === monday(T));
  const extra = week.map((s) => shapeSession(p, s, null).session.exercises.filter((e) => e.coachAdded && e.exerciseId === "curl-halteres").length);
  assert.ok(extra.reduce((a, b) => a + b, 0) <= 1);
  assert.equal(coachTest(profile("emilie")), null);
});
test("semaine plus courte : un jour retiré, puis remis", () => {
  const p = profile();
  const d = addDays(monday(T), 7), days = () => new Set(p.plan.sessions.filter((s) => monday(s.date) === d && s.status === "planned").map((s) => s.date)).size;
  const n = days();
  assert.ok(shortenWeek(p, d));
  assert.equal(days(), n - 1);
  restoreWeek(p, d);
  assert.equal(days(), n);
});
test("suite sans fin : nouveau cycle après la dernière séance, ancien archivé, état valide", () => {
  const p = profile(), end = planEnd(p), n = p.plan.sessions.length;
  const start = continueProgram(p, generatePlan, addDays(end, -10));
  assert.ok(start > end);
  assert.equal(p.archivedPlans.at(-1).sessions.length, n);
  assert.ok(planEnd(p) > addDays(end, 300));
  p.coachPlan.snapshots.push(takeSnapshot(p));
  const state = initialState();
  state.profiles.elite = p;
  assert.ok(validateState(state).profiles.elite.coachPlan);
  state.profiles.elite.coachPlan = { version: 1, start: "n'importe quoi" };
  assert.equal(validateState(state).profiles.elite.coachPlan, undefined);
});

test("paliers : la charge suit les répétitions de la série suivante, sans grand saut", () => {
  const p = profile();
  const t = { exerciseId: "developpe-couche-barre", unit: "kg total", repsLow: 4, repsHigh: 8, repScheme: "8,6,4,8,6,4", repTargets: [8, 6, 4, 8, 6, 4], targetSets: 6 };
  const up = nextSetAdvice(p, t, { weight: 80, reps: 8, rpe: 8 }, 5);
  assert.equal(up.reps, 6);
  assert.ok(up.to > 80 && up.to <= 85);
  const back = nextSetAdvice(p, t, { weight: 90, reps: 4, rpe: 8 }, 3);
  assert.equal(back.reps, 8);
  assert.ok(back.to < 90);
  assert.equal(nextSetAdvice(p, { ...t, repScheme: "10/8/6", repTargets: [10, 8, 6] }, { weight: 80, reps: 8, rpe: 8 }, 2), null);
});
// Séance avec un enchaînement (repos 0) ou des séries classiques.
function logChain(p, date, rows, chained) {
  p.sessions.push({
    id: uid(), date, type: "strength", name: "Test", status: "completed", durationSec: 3000,
    exercises: rows.map(([exerciseId, weight, reps], i) => ({
      exerciseId, unit: exerciseById(exerciseId).unit, targetSets: 4, repsLow: 8, repsHigh: 12, rest: chained && i < rows.length - 1 ? 0 : 90,
      sets: Array.from({ length: 4 }, () => ({ id: uid(), weight, reps, rpe: 8, rir: null, unit: exerciseById(exerciseId).unit, completed: true })),
    })),
  });
}
const bic = coachGroups("elite")[0];
test("enchaînement : une charge plus basse n'est pas un recul", () => {
  const p = profile();
  [45, 38, 31].forEach((d) => logChain(p, addDays(T, -d), [["curl-halteres", 16, 10]], false));
  [19, 12, 5].forEach((d) => logChain(p, addDays(T, -d), [["curl-barre-ez", 25, 10], ["curl-halteres", 10, 10]], true));
  const r = muscleReport(p, bic);
  assert.notEqual(r.status, "down");
  assert.match(r.context, /enchaînement/);
  assert.ok(!r.forecast || r.forecast.hi <= 30);
});
test("enchaînement : la vraie progression et le vrai recul restent visibles", () => {
  for (const [sign, status] of [[1, "up"], [-1, "down"]]) {
    const p = profile();
    [47, 40, 33, 26, 19, 12, 5].forEach((d, i) => logChain(p, addDays(T, -d), [["curl-barre-ez", 30 + sign * i, 10], ["curl-halteres", 14 + sign * i * 0.5, 10]], true));
    assert.equal(muscleReport(p, bic).status, status);
  }
});
test("charge proposée : on reprend celle faite dans les mêmes conditions", () => {
  const p = profile();
  logChain(p, addDays(T, -20), [["curl-barre-ez", 25, 10], ["curl-halteres", 10, 10]], true);
  logChain(p, addDays(T, -6), [["curl-halteres", 17.5, 10]], false);
  const t = { exerciseId: "curl-halteres", unit: "kg/main", repsLow: 10, repsHigh: 12, repScheme: "10-12", targetSets: 4, sets: [] };
  assert.equal(recommendLoad(p, { ...t, loadContext: "enchaine-2/2" }).weight, 10);
  assert.equal(recommendLoad(p, { ...t, loadContext: "seul" }).weight, 17.5);
});
test("premier enchaînement : départ plus léger ; retour en classique : aucune hausse d'office", () => {
  const t = { exerciseId: "curl-halteres", unit: "kg/main", repsLow: 10, repsHigh: 12, repScheme: "10-12", targetSets: 4, sets: [] };
  const a = profile();
  logChain(a, addDays(T, -6), [["curl-halteres", 20, 10]], false);
  const first = recommendLoad(a, { ...t, loadContext: "enchaine-2/3" });
  assert.equal(first.weight, 15);
  assert.match(first.label, /enchaînement/);
  const b = profile();
  logChain(b, addDays(T, -6), [["curl-barre-ez", 25, 10], ["curl-halteres", 10, 12]], true);
  assert.equal(recommendLoad(b, { ...t, loadContext: "seul" }).weight, 10);
});
test("programme réel : les conditions sont reconnues au lancement et dans l'historique", () => {
  const p = profile();
  const s = strength(p).find((x) => x.exercises.filter((e) => e.rest === 0).length >= 4);
  const w = prepareWorkout(p, s);
  assert.equal(w.exercises[0].loadContext, "enchaine-1/3");
  const done = { ...structuredClone(w), status: "completed" };
  done.exercises.forEach((e) => (e.sets = [{ completed: true }]));
  done.exercises.forEach((e, i) => assert.equal(exerciseContext(done, i) || null, e.loadContext));
  done.exercises.forEach((e, i) => { if (i > 0 && i < 3) e.sets = []; });
  assert.equal(exerciseContext(done, 0), "seul");
});
