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

// 03/12 : Yanis signale que « Élévations latérales » est un exercice à la
// poulie et que l'ancienne consigne (haltères debout, notice « réutilisée »)
// n'avait rien à voir avec l'image. La fiche garde son nom, son GIF et sa
// prescription (3 × 8-10, tempo 3010, 60 s), et gagne l'équipement poulie.
// Le clip est le même fichier, mais la consigne décrit désormais la poulie et
// la réserve interdit de copier la position filmée.
test("épaules #16 : fiche à la poulie, clip conservé, réserve qui interdit de copier", () => {
  const e = EXERCISES.find(x => x.id === "elevations-laterales");
  const old = EXERCISES.find(x => x.id === "elevations-laterales-halteres");
  assert.deepEqual([e.defaultSets, e.repScheme, e.tempo, e.rest, e.gif, e.equipment], [3, "8-10", "3010", 60, "/media/8f4f4491bc6c575d.gif", ["cable"]]);
  const v = videoFor(e), original = videoFor(old);
  assert.equal(v.status, "coached");
  assert.equal(v.src, original.src);
  assert.equal(v.poster, original.poster);
  assert.equal(v.avoidSilentPreview, true);
  assert.match(v.coaching.notice, /ne reproduisez ni la position ni le geste/i);
  assert.match(v.coaching.notice, /poulie basse, un bras à la fois/i);
  assert.doesNotMatch(v.coaching.spoken, /haltère/i);
  assert.match(written(v), /un bras à la fois|hauteur d'épaule/i);
  assert.match(exerciseIntroCue(e, null).text, /trois secondes|tempo/i);
  assert.match(techniqueCue(e, null).text, /trois secondes/i);
  assert.match(written(original), /hauteur d'épaule|à la poulie/i);
  const expected = "468b595c00e0f29072990ccc9a44daa538a7e235e56d86986e7359c6fc0d2f55";
  assert.equal(hash("../1794028540590.mp4"), expected);
  for (const base of ["public", "release"]) {
    assert.equal(hash(`${base}${v.src}`), expected);
    if (!videoFor(e.id)) assert.ok(existsSync(path(`${base}${e.gif}`)));
    assert.ok(existsSync(path(`${base}${v.poster}`)));
  }
});
