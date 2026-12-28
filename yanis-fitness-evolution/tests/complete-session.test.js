import test from "node:test";
import assert from "node:assert/strict";
import { completeSession, fillSession } from "../src/engine/complete-session.js";
import { EXERCISES } from "../src/data/library.js";
import { parseCoachCommand } from "../src/engine/coach-voice.js";

const loaded = EXERCISES.filter((e) => !e.bodyweight && !e.timed);
const row = (ex, done, extra = {}) => ({ exerciseId: ex.id, targetSets: 3, repsLow: 8, repsHigh: 10, unit: ex.unit, targetLoad: 40,
  sets: Array.from({ length: done }, (_, i) => ({ completed: true, weight: 50, reps: 9, createdAt: i })), ...extra });
const profile = () => ({ forceTests: [], workout: null, plan: null, sessions: [{ id: "s1", name: "Pectoraux", date: "2026-12-28", status: "partial", exercises: [row(loaded[0], 1), row(loaded[1], 0)] }] });

test("complète la séance partielle avec la dernière charge, sinon la charge prévue", () => {
  const p = profile(), r = completeSession(p, {}, "2026-12-28");
  assert.ok(r.ok, r.text);
  const [a, b] = p.sessions[0].exercises;
  assert.equal(a.sets.length, 3); assert.equal(a.sets[2].weight, 50);
  assert.equal(b.sets.length, 3); assert.equal(b.sets[0].weight, 40); assert.equal(b.sets[0].reps, 8);
  assert.equal(p.sessions[0].status, "completed");
  assert.equal(completeSession(p, {}, "2026-12-28").ok, false);
});
test("sa charge dite prime ; un bilan 1RM n'est jamais inventé", () => {
  const s = { exercises: [row(loaded[0], 0, { targetLoad: null })] };
  assert.equal(fillSession(s).lines.length, 0);
  assert.equal(fillSession(s, [{ exercise: loaded[0].name, kg: 30, reps: 12 }]).lines.length, 1);
  assert.equal(s.exercises[0].sets[0].weight, 30);
  const rm = { exercises: [row(loaded[0], 0, { rm: { lift: "bench", sets: [{ kind: "try" }, { kind: "try" }, { kind: "try" }] } })] };
  assert.equal(fillSession(rm).lines.length, 0);
});
test("commande vocale complete", () => {
  const c = parseCoachCommand(new URLSearchParams(`do=complete&id=abcd&dry=1&json=${encodeURIComponent('[{"exercise":"squat","kg":100,"reps":3}]')}`));
  assert.equal(c.op, "complete"); assert.equal(c.said[0].kg, 100); assert.equal(c.dry, true);
});
