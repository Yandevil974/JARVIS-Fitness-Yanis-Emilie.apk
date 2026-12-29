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
