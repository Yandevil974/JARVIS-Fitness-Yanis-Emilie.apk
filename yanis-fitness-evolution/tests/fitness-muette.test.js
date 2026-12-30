import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { liveDrill } from "../src/engine/session-drills.js";

const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${d}/${e.name}`) : [`${d}/${e.name}`]));

test("Fitness n'a plus aucune voix : ni dans l'appli, ni écran éteint", () => {
  for (const f of files("src")) assert.doesNotMatch(readFileSync(f, "utf8"), /speechSynthesis\.speak|NativeSpeech\.speak|[^.\w]speak\(/, f);
  for (const f of files("android/app/src/main/java")) assert.doesNotMatch(readFileSync(f, "utf8"), /TextToSpeech|\.speak\(/, f);
});
test("tout chrono qui n'est pas un repos est transmis à YANIS avec le nom de l'exercice", () => {
  const t = { id: "t", meta: { type: "protocol", name: "Gainage" }, index: 0, deadline: 10_000, steps: [{ name: "Planche", seconds: 10 }] };
  assert.equal(liveDrill({ timer: t }, 0).steps[0].name, "Planche");
  assert.equal(liveDrill({ timer: { ...t, meta: { type: "rest" } } }, 0), null);
});

import { rmSession } from "../src/engine/coach-write.js";
import { nextWorkoutStep } from "../src/engine/workout-flow.js";
import { initialState } from "../src/store/model.js";

test("bilan 1RM : un repos suit chaque série, échauffement compris", () => {
  const p = initialState().profiles.elite;
  p.equipment = ["barbell", "bench", "rack", "dumbbells", "machine", "cable", "pullup-bar", "legpress", ...p.equipment];
  const { session } = rmSession(p, { date: "2026-12-29" });
  session.exercises.forEach((e, i) => {
    const w = structuredClone(session);
    w.currentIndex = i;
    w.exercises[i].sets = [{ completed: true }];
    assert.ok(nextWorkoutStep(w, i).rest >= 60, `${e.exerciseId} : ${JSON.stringify(nextWorkoutStep(w, i))}`);
  });
});

import { coachReport, liveWorkout } from "../src/engine/coach-voice.js";
import { prepareWorkout } from "../src/engine/planner.js";
import { defaultCoachPlan } from "../src/engine/coach-plan.js";

test("aucun bip : Fitness ne fait plus que vibrer", () => {
  assert.doesNotMatch(readFileSync("android/app/src/main/java/app/yanis/fitness/evolution/TimerService.java", "utf8"), /ToneGenerator|AudioFocus|startTone/);
});
test("YANIS connaît la séance qui attend et l'étape où il en est", () => {
  const p = initialState().profiles.elite, D = "2026-12-29";
  p.coachPlan = { ...defaultCoachPlan("elite", D), status: "active" };
  const { session } = rmSession({ ...p, equipment: ["barbell", "bench", "rack", "machine", "cable", ...p.equipment] }, { date: D });
  p.plan = { ...p.plan, sessions: [{ ...session, date: D, status: "planned", type: "strength" }] };
  const r = coachReport(p, D, Date.now(), 1234);
  assert.equal(r.openedAt, 1234); assert.equal(r.todo.name, session.name);
  p.workout = prepareWorkout(p, p.plan.sessions[0]);
  assert.equal(coachReport(p, D).todo, null);
  const l = liveWorkout(p);
  assert.deepEqual([l.warm, l.fresh, l.stretched], [false, true, false]);
});
