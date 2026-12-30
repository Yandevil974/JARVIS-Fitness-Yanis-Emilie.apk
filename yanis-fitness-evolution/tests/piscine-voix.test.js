import test from "node:test";
import assert from "node:assert/strict";
import { initialState } from "../src/store/model.js";
import { createTimer } from "../src/engine/timer.js";
import { liveDrill } from "../src/engine/session-drills.js";
import { coachReport } from "../src/engine/coach-voice.js";
import { sourcePool } from "../src/engine/source-schedule.js";
import { defaultCoachPlan } from "../src/engine/coach-plan.js";
import { cardioDone, cardioTimer, recordCardio, waitingCardio } from "../src/engine/cardio-day.js";

const base = () => {
  const p = initialState().profiles.elite;
  p.workout = null; p.timer = null; p.coachPlan = { ...defaultCoachPlan("elite", "2026-12-28"), status: "active" };
  const s = p.plan.sessions.find((x) => x.type === "metcon" && x.components?.some((c) => c.key === "pool"));
  return { p, s, D: s.date };
};
test("toutes les étapes de piscine partent chez YANIS, jusqu'à la vraie fin", () => {
  const { p } = base();
  for (const id of ["aquatabata", "aquahiit", "sprint", "interval", "endurance", "recovery"]) for (const l of [0, 1, 2]) {
    const steps = sourcePool(p, id, l).steps.map((r) => ({ name: String(r[0]), seconds: Math.round(+r[1]) }));
    p.timer = createTimer(steps, { type: "aqua", name: id }, 1000);
    const d = liveDrill(p, 1000), total = steps.reduce((n, x) => n + x.seconds, 0);
    assert.equal(d.steps.length, steps.length); assert.equal(d.steps.at(-1).endsAt, 1000 + total * 1000);
    assert.ok(JSON.stringify(coachReport(p, "2026-12-30", 1000)).length < 55000);
  }
});
test("la piscine prévue attend, se lance entière ou seule, puis s'enregistre sans saisie", () => {
  const { p, s, D } = base();
  p.plan.sessions = [s];
  assert.equal(waitingCardio(p, D).id, s.id);
  const todo = coachReport(p, D).todo; assert.equal(todo.cardio, true); assert.equal(todo.name, s.name);
  const whole = cardioTimer(p, s, "", D), pool = cardioTimer(p, s, "la piscine", D);
  assert.ok(whole.steps.some((x) => x.segment === "cardio") && whole.steps.some((x) => x.segment === "pool"));
  assert.ok(pool.steps.every((x) => x.segment === "pool"));
  const t = createTimer(whole.steps, whole.meta, Date.now() - 7200000);
  p.timer = t; assert.equal(waitingCardio(p, D), null); assert.equal(cardioDone(p), null);
  const before = p.activities.length, r = recordCardio(p, D);
  assert.equal(r.all, true); assert.equal(p.activities.length, before + 2); assert.equal(p.timer, null);
  assert.equal(p.plan.sessions[0].status, "completed"); assert.equal(p.activities.at(-1).distance, null);
  assert.equal(recordCardio(p, D), null, "une seule fois"); assert.equal(waitingCardio(p, D), null);
});
test("la piscine seule : l'autre partie n'est pas inventée", () => {
  const { p, s, D } = base(); p.plan.sessions = [s];
  const c = cardioTimer(p, s, "piscine", D);
  p.timer = createTimer(c.steps, c.meta, Date.now() - 7200000);
  const n = p.activities.length, r = recordCardio(p, D);
  assert.equal(r.all, false); assert.equal(p.activities.length, n + 1); assert.equal(p.plan.sessions[0].status, "partial");
});
