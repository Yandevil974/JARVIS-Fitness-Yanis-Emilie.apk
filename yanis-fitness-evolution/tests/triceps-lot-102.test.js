import test from "node:test";
import assert from "node:assert/strict";
import { EXERCISES } from "../src/data/library.js";
import { videoFor } from "../src/data/exercise-videos.js";
import { actualSet } from "../src/engine/validation.js";

const byId = (id) => EXERCISES.find((e) => e.id === id);

test("les développés couchés à la barre portent leur charge", () => {
  // Régression : la règle de matériel cherchait le mot « barre » dans le nom.
  // « Développé couché décliné prise serrée » ne le contient pas et héritait du
  // poids du corps : charge facultative, unité « kg ajouté », aucune progression.
  for (const id of [
    "developpe-couche-decline-prise-serree",
    "developpe-couche-prise-serree",
    "developpe-couche-barre-plat",
  ]) {
    const ex = byId(id);
    assert.ok(ex, id);
    assert.equal(ex.bodyweight, false, `${id} ne doit pas être du poids du corps`);
    assert.deepEqual(ex.equipment, ["barbell", "bench"], id);
    assert.equal(ex.unit, "kg total", id);
  }
});

test("la charge d'une série est obligatoire sur le décliné prise serrée", () => {
  const ex = byId("developpe-couche-decline-prise-serree");
  assert.throws(() =>
    actualSet({ reps: 8, rpe: 8, rir: 2, unit: "kg total" }, ex),
  );
  const ok = actualSet(
    { weight: 40, reps: 8, rpe: 8, rir: 2, unit: "kg total" },
    ex,
  );
  assert.equal(ok.weight, 40);
});

test("un vrai exercice au poids du corps reste sans charge", () => {
  for (const id of ["pompes", "squat-au-poids-du-corps"]) {
    const ex = byId(id);
    assert.equal(ex.bodyweight, true, id);
    assert.deepEqual(ex.equipment, ["bodyweight"], id);
  }
});

test("les quatre clips du lot triceps 102 sont raccordés et accompagnés", () => {
  for (const id of [
    "extensions-triceps-halteres-incline",
    "developpe-couche-decline-prise-serree",
    "extensions-triceps-poulie",
  ]) {
    const v = videoFor(id);
    assert.ok(v, `${id} doit avoir une vidéo`);
    assert.equal(v.status, "coached", id);
    assert.ok(v.coaching?.spoken?.length > 200, `${id} doit avoir une consigne lue`);
    assert.ok(v.coaching?.notice, `${id} doit garder sa réserve`);
  }
  // Le clip du banc plat est arrivé le 22/10/2026 (1796042096774.mp4).
  const plat = videoFor("extensions-triceps-halteres-plat");
  assert.ok(plat, "le banc plat doit avoir sa vidéo");
  assert.equal(plat.status, "coached");
  assert.ok(plat.coaching?.spoken?.length > 200);
});
