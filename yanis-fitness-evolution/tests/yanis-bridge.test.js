import test from "node:test";
import assert from "node:assert/strict";
import { newProfile } from "../src/store/model.js";
import { buildSummary, parseCommand, daysBetween, BRIDGE_VERSION } from "../src/engine/yanis-bridge.js";

const day = "2026-12-20";
function profile() {
  const p = newProfile("elite");
  p.user.startDate = "2026-08-10";
  return p;
}
test("résumé du jour : structure et absence de données personnelles", () => {
  const p = profile();
  p.measurements.push({ id: "m1", date: "2026-12-11", weight: 81.5, bodyFat: 18, values: { waist: 90 } });
  p.photos.push({ id: "ph1", date: "2026-11-20", data: "data:image/jpeg;base64,AAAA" });
  p.nutrition.logs.push({ id: "n1", date: day, food: "pizza-journal", grams: 150 });
  p.checkIns[day] = { fatigue: 2, sleep: 7 };
  const s = buildSummary(p, day, 123);
  assert.equal(s.v, BRIDGE_VERSION);
  assert.equal(s.ready, true);
  assert.equal(s.daysSinceWeighIn, 9);
  assert.equal(s.daysSincePhoto, 30);
  assert.equal(s.nutritionToday, true);
  assert.equal(s.checkInToday, true);
  assert.equal(s.painToday, false);
  assert.equal(s.workout.active, false);
  const json = JSON.stringify(s);
  assert.ok(!json.includes("81.5"), "le poids ne sort pas");
  assert.ok(!json.includes("base64"), "aucune photo ne sort");
  assert.ok(!json.includes("pizza-journal"), "le journal alimentaire ne sort pas");
  assert.ok(json.length < 9000, "résumé court");
});
test("séance en cours : avancement sans détail de charge", () => {
  const p = profile();
  p.workout = {
    id: "w1",
    name: "Haut du corps",
    exercises: [
      { exerciseId: "a", targetSets: 3, sets: [{ completed: true, weight: 40, reps: 10 }, { completed: true, weight: 40, reps: 10 }, { completed: true, weight: 40, reps: 9 }] },
      { exerciseId: "b", targetSets: 2, sets: [{ completed: true, weight: 20, reps: 12 }] },
    ],
  };
  const s = buildSummary(p, day, 1);
  assert.deepEqual(s.workout, { active: true, name: "Haut du corps", exercisesTotal: 2, exercisesDone: 1, setsDone: 4, setsTotal: 5, stopped: false });
  assert.ok(!JSON.stringify(s).includes('"weight"'));
});
test("douleur du jour : seulement un booléen", () => {
  const p = profile();
  p.checkIns[day] = { painReported: true };
  const s = buildSummary(p, day, 1);
  assert.equal(s.painToday, true);
});
test("profil absent", () => {
  assert.deepEqual(buildSummary(null, day, 5), { v: 1, at: 5, ready: false });
});
test("dates sans simulation ni date incertaine", () => {
  const p = profile();
  p.photos.push({ id: "a", date: "2026-12-19", simulated: true, data: "x" }, { id: "b", date: "", needsDate: true, data: "x" });
  assert.equal(buildSummary(p, day, 1).daysSincePhoto, null);
  assert.equal(daysBetween("2026-12-01", "2026-12-20"), 19);
  assert.equal(daysBetween("pas une date", day), null);
});
test("commandes de YANIS : liste fermée", () => {
  assert.deepEqual(parseCommand("yanisfit://cmd/start"), { type: "start" });
  assert.deepEqual(parseCommand("yanisfit://cmd/open?page=progress"), { type: "open", page: "progress" });
  assert.equal(parseCommand("yanisfit://cmd/open?page=../etc"), null);
  // L'ancienne discussion est partie avec JARVIS : une phrase libre n'est plus une commande.
  assert.equal(parseCommand("yanisfit://cmd/say?text=12%20r%C3%A9p%C3%A9titions"), null);
  assert.equal(parseCommand("yanisfit://cmd/open?page=jarvis"), null);
  assert.equal(parseCommand("yanisfit://cmd/delete"), null);
  assert.equal(parseCommand("https://cmd/start"), null);
  assert.equal(parseCommand("n importe quoi"), null);
});

test("plan de repas : trois jours, par date, sans journal", () => {
  const p = profile();
  p.user.weight = 80; p.user.height = 180; p.user.age = 30; p.user.frequency = 4;
  const s = buildSummary(p, day, 1);
  assert.ok(Array.isArray(s.mealPlans));
  if (s.mealPlans.length) {
    assert.deepEqual(s.mealPlans.map((m) => m.date), ["2026-12-20", "2026-12-21", "2026-12-22"]);
    const m = s.mealPlans[1];
    assert.ok(m.kcal > 800 && m.meals.length >= 3);
    assert.ok(m.meals.every((x) => x.name && x.kcal > 0 && x.items.length > 0 && typeof x.items[0][1] === "number"));
  }
  assert.ok(JSON.stringify(s).length < 12000);
});
