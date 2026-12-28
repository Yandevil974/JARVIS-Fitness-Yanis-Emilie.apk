import test from "node:test";
import assert from "node:assert/strict";
import { liveDrill, cooldownStretches } from "../src/engine/session-drills.js";
import { createTimer, pauseTimer, skipTimer } from "../src/engine/timer.js";
import { parseCoachCommand } from "../src/engine/coach-voice.js";

test("le déroulé donne l'heure de fin de chaque étape, à la même place après un saut", () => {
  const t = createTimer([{ name: "A", seconds: 60 }, { name: "B", seconds: 30, instruction: "<b>Lent</b>" }], { type: "warmup", name: "Échauffement guidé" }, 1000);
  const d = liveDrill({ timer: t }, 1000);
  assert.deepEqual(d.steps.map((s) => s.endsAt), [61000, 91000]);
  assert.equal(d.steps[1].instruction, "Lent");
  const s = liveDrill({ timer: skipTimer(t, 5000) }, 5000);
  assert.deepEqual(s.steps.map((x) => x.endsAt), [0, 35000]);
  assert.equal(liveDrill({ timer: pauseTimer(t, 2000) }, 2000), null);
  assert.equal(liveDrill({ timer: { ...t, meta: { type: "rest" } } }, 1000), null);
});

test("étirements proposés et commandes vocales", () => {
  assert.ok(cooldownStretches(null).length > 0);
  for (const to of ["warmup", "stretch"]) assert.equal(parseCoachCommand(new URLSearchParams(`do=go&id=abcd&to=${to}`)).to, to);
});
