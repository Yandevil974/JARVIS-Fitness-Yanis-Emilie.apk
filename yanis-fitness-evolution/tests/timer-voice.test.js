import test from "node:test";
import assert from "node:assert/strict";
import {
  timerStepAnnouncement,
  newTimerMemo,
} from "../src/engine/voice-coach.js";
import { timerCues } from "../src/engine/session-guard.js";
import { stepVideoFor } from "../src/data/step-videos.js";
// Comportement vocal des minuteurs (port 1.5.0 : jalons de repos + compte à
// rebours d'étape, avec anneaux anti-répétition).
const say = (rest, seconds, type = "rest") => {
  // Repos joué par quarts de seconde, comme dans l'appli.
  let memo = newTimerMemo(); const out = [];
  for (let r = rest; r > -0.3; r -= 0.25) {
    const c = timerStepAnnouncement({ remaining: Math.max(0, r), done: r <= 0, index: 0, meta: { type }, steps: [{ kind: "rest", seconds }] }, memo);
    memo = c.memo; if (c.text) out.push(c.text);
  }
  return out;
};
test("chrono de repos : 1 minute, 30, 15, puis 5 4 3 2 1 et le départ, une fois chacun", () => {
  assert.deepEqual(say(90, 90), ["Une minute.", "Trente secondes.", "Quinze secondes.", "5", "4", "3", "2", "1", "C'est reparti."]);
  // Repos d'une minute : pas de « une minute » au moment où il démarre.
  assert.deepEqual(say(60, 60), ["Trente secondes.", "Quinze secondes.", "5", "4", "3", "2", "1", "C'est reparti."]);
  assert.deepEqual(say(15, 15), ["5", "4", "3", "2", "1", "C'est reparti."]);
});
test("pause, changement d'étape et répétition", () => {
  const t = { remaining: 5, steps: [{ name: "Squat", seconds: 40 }], index: 0 };
  const r1 = timerStepAnnouncement(t, newTimerMemo());
  assert.equal(r1.text, "5");
  assert.equal(timerStepAnnouncement(t, r1.memo).text, null);
  assert.equal(timerStepAnnouncement({ ...t, remaining: 4, paused: true }, r1.memo).text, null);
  const next = { ...t, index: 1, remaining: 40, steps: [{ name: "Squat" }, { name: "Développé", seconds: 40 }] };
  assert.equal(timerStepAnnouncement(next, r1.memo).text, "Au suivant : Développé.");
  assert.equal(timerStepAnnouncement({ ...next, steps: [t.steps[0], { kind: "rest", seconds: 40 }] }, r1.memo).text, "Récupération.");
});
test("fin de minuteur : une seule annonce, selon le type", () => {
  const end = (meta) => timerStepAnnouncement({ done: true, meta }, newTimerMemo());
  assert.equal(end({ type: "rest" }).text, "C'est reparti.");
  assert.equal(timerStepAnnouncement({ done: true, meta: { type: "rest" } }, end({ type: "rest" }).memo).text, null);
  assert.equal(end({ name: "Etirements de fin" }).text, "Étirements terminés. Bonne récupération.");
  assert.equal(end({ type: "warmup" }).text, "Échauffement terminé. Tu peux commencer.");
  assert.equal(end({}).text, "Terminé. Bravo.");
});
test("Android en arrière-plan : mêmes rappels, à la seconde, dits sans bip", () => {
  const T0 = 1_800_000_000_000, t = { id: "r", index: 0, deadline: T0 + 90000, steps: [{ name: "Repos", seconds: 90 }], meta: { type: "rest" } };
  const all = timerCues(t, { marks: true, now: T0 });
  assert.deepEqual(all.map((c) => [90 - (c.at - T0) / 1000, c.text, !!c.soft]), [[60, "Une minute.", true], [30, "Trente secondes.", true], [15, "Quinze secondes.", true], [5, "5", true], [4, "4", true], [3, "3", true], [2, "2", true], [1, "1", true], [0, "C'est reparti.", false]]);
  assert.equal(timerCues(t, { marks: true, now: T0 + 70000 }).length, 7);
  assert.equal(timerCues(t).length, 1);
});

test("06/12 : la voix des chronos reste une phrase courte, jamais la consigne entière", () => {
  // Sur un chrono, la consigne est écrite à l'écran. À l'oreille on ne veut
  // qu'un repère bref : le nom de l'étape (+ la réserve si le geste est risqué).
  const t0 = {
    id: "t1",
    meta: { type: "source-combo" },
    steps: [
      { name: "Étape A", seconds: 30, kind: "work" },
      { name: "Ciseaux au bord", seconds: 45, kind: "work" },
    ],
    index: 0,
    remaining: 30,
    done: false,
    paused: false,
  };
  const prime = timerStepAnnouncement(t0, newTimerMemo());
  const t1 = { ...t0, index: 1, remaining: 45 };
  const cue = timerStepAnnouncement(t1, prime.memo);
  assert.equal(cue.text, "Au suivant : Ciseaux au bord.");
  const words = cue.text.split(/\s+/).length;
  const video = stepVideoFor("Ciseaux au bord");
  assert.ok(video.coaching.spoken.split(/\s+/).length > words);
  assert.ok(words <= 6, `annonce trop longue : ${cue.text}`);
});
