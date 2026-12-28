import test from "node:test";
import assert from "node:assert/strict";
import { debrief, projection } from "../src/engine/coach-progress.js";
import { EXERCISES as exercises } from "../src/data/library.js";

const bench = exercises.find((e) => e.name === "Développé couché barre plat");
const session = (i, date, weight, done = 3) => ({ id: `s${i}`, date, status: "completed", exercises: [{ exerciseId: bench.id, unit: "kg", targetSets: 3, sets: Array.from({ length: done }, () => ({ completed: true, weight, reps: 5, unit: "kg" })) }] });
const dates = ["2027-01-04", "2027-01-13", "2027-01-22", "2027-02-01", "2027-02-10", "2027-02-19"];
const growing = { sessions: dates.map((d, i) => session(i, d, 70 + i * 2)) };

test("débriefing : record et une seule chose à changer", () => {
  const t = debrief(growing, "2027-02-19");
  assert.match(t, /Record : Développé couché barre plat/);
  assert.equal(t.match(/Une seule chose/g).length, 1);
  assert.equal(debrief(growing, "2027-02-20"), null);
});
test("débriefing : la stagnation est dite", () => {
  const flat = { sessions: dates.map((d, i) => session(i, d, 80)) };
  assert.match(debrief(flat, "2027-02-19"), /Ça stagne sur Développé couché barre plat/);
});
test("projection : une fourchette, seulement avec assez de recul", () => {
  assert.match(projection(growing, "2027-02-20"), /estimation : Développé couché barre plat : 100 kilos/);
  assert.match(projection({ sessions: growing.sessions.slice(0, 3) }, "2027-01-23"), /Pas encore assez/);
  assert.match(projection({ sessions: dates.map((d, i) => session(i, d, 80)) }, "2027-02-20"), /Pas de progression assez nette/);
});
