import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { EXERCISES } from "../src/data/library.js";
import { videoFor } from "../src/data/exercise-videos.js";
import { exerciseIntroCue, techniqueCue } from "../src/engine/voice-coach.js";

// Doc 109 : la consigne lue est courte (10 s). Les repères de technique et les
// réserves sur le clip vivent désormais dans les textes écrits de la fiche.
const written = (v) => [v.coaching.title, v.coaching.handCue, v.coaching.movementCue, v.coaching.notice].filter(Boolean).join(" ");

const path = name => fileURLToPath(new URL(`../${name}`, import.meta.url));
const hash = name => createHash("sha256").update(readFileSync(path(name))).digest("hex");

// La fiche se fait à la poulie basse, un bras à la fois. Le clip le plus proche
// est l'élévation un bras au poteau ; la réserve dit ce qui change.
test("épaules #16 : fiche à la poulie, clip un bras, réserve explicite", () => {
  const e = EXERCISES.find(x => x.id === "elevations-laterales");
  assert.deepEqual([e.defaultSets, e.repScheme, e.tempo, e.rest, e.equipment], [3, "8-10", "3010", 60, ["cable"]]);
  const v = videoFor(e);
  assert.equal(v.status, "coached");
  assert.equal(v.src, "/videos/elevations-laterales-incline-au-poteau.mp4");
  assert.match(v.coaching.notice, /haltère/i);
  assert.match(v.coaching.notice, /poulie basse/i);
  assert.doesNotMatch(v.coaching.spoken, /haltère/i);
  assert.match(written(v), /un bras à la fois/i);
  assert.match(exerciseIntroCue(e, null).text, /trois secondes|tempo/i);
  assert.match(techniqueCue(e, null).text, /trois secondes/i);
  for (const base of ["public", "release"]) {
    assert.equal(hash(`${base}${v.src}`), hash(`public${v.src}`));
    assert.ok(existsSync(path(`${base}${v.poster}`)));
  }
});
