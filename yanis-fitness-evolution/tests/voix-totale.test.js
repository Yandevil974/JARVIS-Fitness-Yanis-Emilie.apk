import test from "node:test";
import assert from "node:assert/strict";
import { applyEdits, previewEdits } from "../src/engine/coach-write.js";
import { calendar, coachReport, parseCoachCommand, runCoach } from "../src/engine/coach-voice.js";
import { defaultCoachPlan } from "../src/engine/coach-plan.js";
import { newProfile } from "../src/store/model.js";
import { EXERCISES } from "../src/data/library.js";
import { voiceCardio } from "../src/engine/cardio-voice.js";
import { validateState } from "../src/store/schema.js";

const D = "2026-12-29", squat = EXERCISES.find((e) => /squat/i.test(e.name) && !e.bodyweight && !e.timed);
const profile = () => {
  const p = newProfile("elite");
  p.coachPlan = { ...defaultCoachPlan("elite", D), status: "active" };
  p.sessions = [{ id: "s1", name: "Jambes", date: "2026-12-27", status: "completed", finishedAt: 5, exercises: [{ exerciseId: squat.id, targetSets: 3, repsLow: 5, repsHigh: 8, unit: "kg", sets: [100, 100, 110].map((weight, i) => ({ id: `r${i}`, weight, reps: 8, completed: true, createdAt: i })) }] }];
  p.measurements = [{ id: "m1", date: D, weight: 82, values: {}, source: "user" }];
  return p;
};
const undo = (p) => runCoach(p, parseCoachCommand(new URLSearchParams("do=undo&id=abcd")), D);

test("n'importe quelle série passée se corrige, s'efface, et tout s'annule", () => {
  const p = profile(), before = structuredClone(p.sessions);
  assert.match(applyEdits(p, [{ do: "fix_set", date: "2026-12-27", exercise: "squat", set: 2, reps: 6, kg: 95 }], D).lines[0], /série 2.*6 à 95 kilos, au lieu de 8 à 100/);
  assert.equal(p.sessions[0].exercises[0].sets[1].weight, 95);
  assert.ok(undo(p).ok); assert.deepEqual(p.sessions, before);
  assert.ok(applyEdits(p, [{ do: "fix_set", date: "2026-12-27", remove: true }], D).ok);
  assert.equal(p.sessions[0].exercises[0].sets.length, 2); assert.equal(p.sessions[0].status, "partial");
  assert.ok(undo(p).ok); assert.deepEqual(p.sessions, before);
});
test("effacer séance et mesure, puis retour en arrière", () => {
  const p = profile(), before = structuredClone(p);
  assert.ok(applyEdits(p, [{ do: "erase_session", date: "2026-12-27" }, { do: "erase_measure", date: D }], D).ok);
  assert.equal(p.sessions.length + p.measurements.length, 0);
  assert.ok(undo(p).ok);
  assert.deepEqual(p.sessions, before.sessions); assert.deepEqual(p.measurements, before.measurements);
  assert.equal(previewEdits(p, [{ do: "erase_session", date: "2026-12-20" }], D).ok, false);
});
test("calories, muscles prioritaires, jours de piscine", () => {
  const p = profile(), old = structuredClone([p.preferences, p.nutrition.manualCalories ?? null]);
  const r = applyEdits(p, [{ do: "calories", kcal: 2800 }, { do: "priorities", add: ["abdos", "épaules", "dos"] }, { do: "pool_days", days: ["mardi", "samedi"] }], D);
  assert.ok(r.ok, r.reason);
  assert.equal(p.nutrition.manualCalories, 2800);
  for (const k of ["abs", "epA", "epL", "epP", "dos"]) assert.ok(p.preferences.priorities.includes(k), k);
  assert.deepEqual(p.preferences.poolDays, [1, 5]);
  assert.ok(undo(p).ok); assert.deepEqual([p.preferences, p.nutrition.manualCalories ?? null], old);
  assert.equal(previewEdits(p, [{ do: "calories", kcal: 900 }], D).ok, false);
});
test("le vrai objectif et le calendrier sont transmis", () => {
  const p = profile();
  assert.ok(applyEdits(p, [{ do: "goal", text: "Squat à 140 kilos", date: "2027-06-30" }], D).ok);
  const r = coachReport(p, D);
  assert.equal(r.goal, "Squat à 140 kilos"); assert.equal(r.goalDate, "2027-06-30");
  assert.ok(calendar(p, D).some((s) => s.name === "Jambes" && s.status === "completed"));
});
test("cardio à la voix : durée juste, piscine seulement si elle existe", () => {
  const p = profile(), sum = (c) => c.steps.reduce((n, s) => n + s.seconds, 0);
  assert.equal(sum(voiceCardio(p, { kind: "vélo", minutes: 20 })), 1200);
  assert.ok(sum(voiceCardio(p, { kind: "hiit", minutes: 15 })) <= 900);
  assert.ok(voiceCardio({ ...p, equipment: [] }, { kind: "piscine" }).error);
  assert.ok(voiceCardio({ ...p, equipment: ["pool"] }, { kind: "piscine" }).steps.length);
});
