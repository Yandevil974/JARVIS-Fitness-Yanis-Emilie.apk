import test from "node:test";
import assert from "node:assert/strict";
import { applyEdits, previewEdits } from "../src/engine/coach-write.js";
import { completeSession } from "../src/engine/complete-session.js";
import { putBack } from "../src/engine/session-reopen.js";
import { coachReport, liveWorkout, parseCoachCommand, runCoach, sessionToStart } from "../src/engine/coach-voice.js";
import { defaultCoachPlan } from "../src/engine/coach-plan.js";
import { newProfile } from "../src/store/model.js";
import { EXERCISES } from "../src/data/library.js";

const Y = "2026-12-29", D = "2026-12-30", legs = EXERCISES.filter((e) => ["qua", "isc", "fes", "mol"].includes(e.muscle) && !e.bodyweight && !e.timed).slice(0, 5);
const undo = (p) => runCoach(p, parseCoachCommand(new URLSearchParams("do=undo&id=abcd")), D);
const real = (p) => (p.workout || p.sessions[0]).exercises.map((e) => e.sets.length);
/** Hier : trois exercices faits sur cinq, puis tout validé par erreur ce matin. */
function broken({ falsely = true } = {}) {
  const p = newProfile("elite");
  p.coachPlan = { ...defaultCoachPlan("elite", D), status: "active" };
  const row = (e, i, n) => ({ exerciseId: e.id, targetSets: 3, repsLow: 8, repsHigh: 10, unit: e.unit, targetLoad: 40 + i * 10, rest: 90, sets: Array.from({ length: n }, (_, k) => ({ id: `r${i}-${k}`, weight: 40 + i * 10, reps: 9, completed: true, unit: e.unit, createdAt: i * 10 + k })) });
  p.plan = { ...(p.plan || { id: "plan" }), sessions: [{ id: "pl", name: "Jambes", type: "strength", date: Y, time: "17:00", status: "partial", exercises: legs.map((e, i) => row(e, i, 0)) }] };
  p.sessions = [{ id: "s1", planId: "pl", name: "Jambes", date: Y, status: "partial", finishedAt: 5, exercises: legs.map((e, i) => row(e, i, i < 3 ? 3 : 0)) }];
  if (falsely) { assert.ok(completeSession(p, {}, D).ok); assert.equal(p.sessions[0].status, "completed"); }
  return p;
}

test("sa phrase : trois exercices gardés, le reste annulé, et on reprend au quatrième", () => {
  for (const extra of [{ keep: 3 }, {}, { keep: legs.slice(0, 3).map((e) => e.name) }, { remove: legs.slice(3).map((e) => e.name) }]) {
    const p = broken(), before = structuredClone(p);
    const r = applyEdits(p, [{ do: "reopen", date: "hier", resume: true, ...extra }], D);
    assert.ok(r.ok, r.reason);
    assert.match(r.lines[0], /Je garde .*J'efface .*On reprend à .*série 1 sur 3, 70 kilos/);
    assert.deepEqual(real(p), [3, 3, 3, 0, 0]);
    assert.equal(p.workout.currentIndex, 3); assert.equal(p.sessions.length, 0); assert.equal(p.workout.date, D);
    assert.equal(liveWorkout(p).exercise, legs[3].name);
    assert.ok(undo(p).ok);
    assert.equal(p.workout, null); assert.deepEqual(p.sessions, before.sessions); assert.deepEqual(p.plan.sessions, before.plan.sessions);
  }
});
test("une série faite après la reprise n'est jamais effacée par « annule »", () => {
  const p = broken(); applyEdits(p, [{ do: "reopen", date: Y, resume: true }], D);
  p.workout.exercises[3].sets.push({ id: "new", weight: 70, reps: 8, completed: true, unit: legs[3].unit });
  assert.equal(undo(p).ok, false); assert.equal(p.workout.exercises[3].sets.length, 1);
});
test("quitter une séance reprise remet les séries d'hier", () => {
  const p = broken(); applyEdits(p, [{ do: "reopen", date: Y, resume: true }], D);
  p.workout.exercises[3].sets.push({ id: "new", weight: 70, reps: 8, completed: true, unit: legs[3].unit });
  assert.ok(putBack(p, p.workout)); p.workout = null;
  assert.deepEqual(real(p), [3, 3, 3, 0, 0]); assert.equal(p.sessions[0].date, Y); assert.equal(p.sessions[0].status, "partial");
});
test("tout validé par erreur s'annule aussi d'un mot", () => {
  const p = broken({ falsely: false }), before = structuredClone(p.sessions);
  assert.ok(applyEdits(p, [{ do: "complete" }], D).ok); assert.deepEqual(real(p), [3, 3, 3, 3, 3]);
  assert.ok(undo(p).ok); assert.deepEqual(p.sessions, before);
});
test("chaque état se déplace, se refait et se corrige ; rien n'est verrouillé", () => {
  const states = { validée: broken(), partielle: broken({ falsely: false }), manquée: broken({ falsely: false }), prévue: broken({ falsely: false }) };
  for (const k of ["manquée", "prévue"]) { states[k].sessions = []; states[k].plan.sessions[0].status = k === "prévue" ? "planned" : "missed"; }
  for (const [name, p] of Object.entries(states)) {
    for (const e of [{ do: "move", date: Y, to: "aujourd'hui", time: "10:00" }, { do: "copy", date: Y, to: "aujourd'hui", time: "10:00" }]) {
      const q = structuredClone(p), was = structuredClone(q.sessions), r = applyEdits(q, [e], D);
      assert.ok(r.ok, `${name} ${e.do} : ${r.reason}`);
      const row = q.plan.sessions.find((s) => s.date === D && s.status === "planned");
      assert.ok(row, `${name} ${e.do}`); assert.equal(row.time, e.do === "copy" && name === "prévue" ? row.time : "10:00");
      assert.deepEqual(q.sessions, was, "l'historique reste");
      const s = sessionToStart(q, { name: "" }, D);
      if (name === "partielle" && e.do === "move") assert.equal(s.resume?.id, "s1"); else { assert.ok(s.session, s.error); assert.equal(s.session.exercises[3].targetLoad, 70); }
      assert.ok(undo(q).ok);
      assert.deepEqual(q.plan.sessions, p.plan.sessions);
    }
  }
  for (const p of [states.validée, states.partielle]) {
    assert.ok(previewEdits(p, [{ do: "fix_set", date: Y, exercise: legs[0].name, set: 1, kg: 80 }], D).ok);
    assert.match(applyEdits(structuredClone(p), [{ do: "fix_set", date: Y, exercise: legs[3].name, add: true, reps: 8, kg: 72 }], D).lines[0], /J'ajoute une série .*8 à 72 kilos/);
    assert.match(previewEdits(p, [{ do: "delete", date: Y }], D).reason, /erase_session/);
    assert.match(previewEdits(p, [{ do: "set_ex", date: Y, exercise: legs[0].name, load: 50 }], D).reason, /reopen/);
  }
});
test("« on reprend » relance sans rien valider ; sans demande, il propose", () => {
  const p = broken({ falsely: false });
  assert.equal(sessionToStart(p, { name: "jambes reprise" }, D).resume.id, "s1");
  assert.equal(sessionToStart(p, { date: "hier" }, D).resume.id, "s1");
  assert.match(sessionToStart(p, {}, D).error, /Jambes.*n'est pas finie/);
});
test("prescrit et réalisé sont transmis des jours après", () => {
  const p = broken(), h = coachReport(p, "2027-01-02").history[0];
  assert.equal(h.name, "Jambes"); assert.equal(h.ex[3].planned, "3 × 8 à 10 à 70 kg"); assert.equal(h.ex[3].auto, 3);
  assert.match(h.ex[0].done, /3 × 9 à 40 kg/);
});
