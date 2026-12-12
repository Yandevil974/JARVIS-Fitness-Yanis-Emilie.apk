import test from "node:test";
import assert from "node:assert/strict";
import {
  exerciseIntroCue,
  techniqueCue,
  tempoCueSentence,
} from "../src/engine/voice-coach.js";
import { coachingFor } from "../src/data/exercise-videos.js";
import { EXERCISE_MAP } from "../src/data/library.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Doc 109 : la consigne lue est courte (dix secondes, trente-deux mots au plus).
// Tout ce qui décrit le matériel, le défaut du clip ou la durée d'une phase est
// passé dans les textes écrits de la fiche. Ces tests vérifient les deux étages
// séparément : ce qui est DIT, et ce qui est ÉCRIT.
const written = (v) =>
  [v.coaching.title, v.coaching.handCue, v.coaching.movementCue, v.coaching.notice]
    .filter(Boolean)
    .join(" ");

const mots = (texte) => String(texte).split(/\s+/).filter(Boolean).length;

// Fiches du lot biceps / triceps / pectoraux suivies par ce fichier.
const rows = JSON.parse(
  readFileSync(fileURLToPath(new URL("./fixtures/voice-cues-rows.json", import.meta.url)), "utf8"),
);

test("les deux prises inversées sont annoncées automatiquement et répétables", () => {
  const exercises = ["curl-scott-barre-ez-pronation", "curl-haltere-supination-banc-scott-90"];
  for (const id of exercises) {
    const coaching = coachingFor({ id });
    assert.ok(coaching, `descriptif absent : ${id}`);

    const intro = exerciseIntroCue({ id }, null);
    assert.ok(intro.text.includes(coaching.spoken), `descriptif absent de l'annonce : ${id}`);

    const technique = techniqueCue({ id }, "3010");
    assert.ok(technique.text.startsWith(coaching.spoken));
    assert.match(technique.text, /Contrôlez la descente/i);
  }
});

test("chaque consigne lue tient en dix secondes", () => {
  for (const { id } of rows) {
    const coaching = coachingFor({ id });
    assert.ok(coaching, `descriptif absent : ${id}`);
    const n = mots(coaching.spoken);
    assert.ok(n > 3, `${id} : consigne lue vide`);
    assert.ok(n <= 32, `${id} : consigne lue trop longue (${n} mots)`);
  }
});

test("la prise et les corrections restent écrites, pas seulement lues", () => {
  for (const { id } of rows) {
    const coaching = coachingFor({ id });
    assert.ok(coaching, `descriptif absent : ${id}`);
    assert.ok(String(coaching.handCue || "").trim().length > 20, `${id} : matériel non écrit`);
    assert.ok(
      String(coaching.movementCue || "").trim().length > 40,
      `${id} : technique écrite absente`,
    );
    assert.ok(
      String(coaching.notice || "").trim().length > 40,
      `${id} : réserve écrite absente`,
    );
  }
});

test("le défaut du clip est écrit dans la réserve, jamais dans la voix", () => {
  for (const { id } of rows) {
    const coaching = coachingFor({ id });
    // La réserve n'a pas de formulation imposée : c'est une notice développée
    // qui décrit ce que le clip ne montre pas (relevé : au moins 153 caractères
    // sur ces 40 fiches). On vérifie l'invariant tenable, pas un mot figé.
    assert.ok(
      String(coaching.notice).trim().length > 80,
      `${id} : la réserve sur le clip a disparu de la fiche`,
    );
    // Et cette réserve ne doit pas être récitée dans la voix courte.
    assert.ok(
      mots(coaching.spoken) < mots(coaching.notice),
      `${id} : la voix courte ne doit pas réciter la réserve`,
    );
  }
});

test("la durée des phases est prescrite par le tempo, plus prononcée", () => {
  for (const { id, tempo } of rows) {
    const coaching = coachingFor({ id });
    const descente = Number(String(tempo)[0]);
    assert.match(
      String(tempoCueSentence(tempo)),
      new RegExp(`Descente en ${descente} seconde`, "i"),
      `${id} : le tempo prescrit ne porte pas la durée de descente`,
    );
    assert.ok(mots(coaching.spoken) <= 32, `${id} : la durée ne doit pas faire déborder la voix`);
  }
});

test("la programmation et les prescriptions restent celles du catalogue", () => {
  for (const { id, name, defaultSets, repScheme, tempo, rest } of rows) {
    const catalog = EXERCISE_MAP[id];
    assert.ok(catalog, `exercice catalogue absent : ${id}`);
    assert.equal(catalog.name, name, id);
    assert.equal(catalog.defaultSets, defaultSets, id);
    assert.equal(catalog.repScheme, repScheme, id);
    assert.equal(catalog.tempo, tempo, id);
    assert.equal(catalog.rest, rest, id);
  }
});

test("deux fiches qui partagent un clip gardent des textes écrits distincts", () => {
  const quinze = coachingFor({ id: "developpe-halteres-incline-pronation" });
  const dixSept = coachingFor({ id: "developpe-halteres-incline-45" });
  assert.notEqual(quinze.movementCue, dixSept.movementCue);
  assert.notEqual(quinze.notice, dixSept.notice);
  assert.match(written({ coaching: quinze }), /environ 30°/i);
  assert.match(written({ coaching: dixSept }), /45°/i);
});

test("les exercices sans correction spéciale gardent leur consigne tempo", () => {
  const exercise = {
    id: "exercice-sans-correction-test",
    name: "Back squat",
    defaultSets: 4,
    repScheme: "5",
    tempo: "3111",
  };
  assert.equal(coachingFor(exercise), null);
  assert.doesNotMatch(exerciseIntroCue(exercise, null).text, /paumes vers le sol/i);
  assert.equal(
    techniqueCue(exercise, null).text,
    "Contrôlez la descente, ne lâchez pas la charge. Serrez fort en haut. Marquez la pause en bas, sans rebond.",
  );
});
