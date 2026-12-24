import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { poolStepClip, stepDomain, stepVideoFor } from "../src/data/step-videos.js";
import { legacy, OPTIONAL_POOL_PROTOCOLS, POOL_PROTOCOLS } from "../src/data/library.js";
import { sourceCardioSteps } from "../src/engine/source-schedule.js";

const src = (name, domain) => stepVideoFor(name, domain)?.src ?? null;

test("elliptique : jamais le tapis ni la piscine", () => {
  for (const id of ["endu", "recup", "inter", "hiit"])
    for (const step of sourceCardioSteps(id, 20)) {
      const clip = src(step.name, stepDomain(step, {}, false));
      assert.ok(clip === null || /elliptique/.test(clip), `${step.name} → ${clip}`);
    }
  for (const name of ["Échauffement progressif", "Récupération", "Retour au calme"])
    assert.equal(src(name, "elliptical"), "/videos/cardio-elliptique.mp4");
  assert.equal(src("Retour au calme elliptique"), "/videos/cardio-elliptique.mp4");
});

test("Tabata au sol : le pont fessier est filmé et rien ne se passe dans l'eau", () => {
  assert.equal(src("Ponts fessiers · round 3/8", "ground"), "/videos/warmup-pont-fessier.mp4");
  const water = new Set(
    POOL_PROTOCOLS.flatMap((p) => p.niveaux.flatMap((n) => n.steps.map(([name]) => src(name, "pool")))),
  );
  for (const mode of legacy.elite.TABATA_MODES)
    for (const name of [...mode.exos, "Récupération", "Retour au calme", "Échauffement progressif"]) {
      const clip = src(`${name} · round 1/8`, "ground");
      assert.ok(clip === null || !water.has(clip), `${name} → ${clip}`);
      if (clip) assert.ok(existsSync(`public${clip}`), clip);
    }
});

test("Tabata au sol : chaque exercice est filmé", () => {
  for (const mode of legacy.elite.TABATA_MODES)
    for (const name of mode.exos) {
      const clip = src(`${name} · round 1/8`, "ground");
      assert.ok(clip, `${mode.nom} · ${name}`);
      assert.ok(existsSync(`public${clip.replace("/videos/", "/videos/posters/").replace(".mp4", ".jpg")}`), clip);
    }
  assert.equal(src("Montées de genoux", "ground"), "/videos/sol-montees-de-genoux.mp4");
});

test("échauffement des jambes : trois étapes filmées", () => {
  assert.equal(src("Mise en route", "ground"), "/videos/warmup-mise-en-route.mp4");
  assert.equal(src("Mobilité hanches & chevilles", "ground"), "/videos/warmup-mobilite-hanches.mp4");
  assert.equal(src("Activation fessiers", "ground"), "/videos/warmup-pont-fessier.mp4");
});

test("piscine : la récupération se fait dans l'eau", () => {
  assert.equal(src("Récupération", "pool"), "/videos/marche-aquatique.mp4");
  assert.equal(src("Montées de genoux · round 1/8", "pool"), "/videos/montees-de-genoux.mp4");
});

test("piscine et METCON : chaque étape montre un clip, repos compris", () => {
  const protocols = [...new Set([...POOL_PROTOCOLS, ...OPTIONAL_POOL_PROTOCOLS])];
  assert.ok(protocols.some((p) => p.id === "metcon-piscine"));
  for (const protocol of protocols)
    for (const level of protocol.niveaux)
      level.steps.forEach(([name], i) => {
        const { video, upcoming } = poolStepClip(name, level.steps.slice(i + 1).map(([next]) => next));
        assert.ok(video, `${protocol.nom} · ${name}`);
        assert.ok(existsSync(`public${video.src}`), video.src);
        assert.equal(!!upcoming, stepVideoFor(name, "pool") === null, name);
      });
});

test("cardio : chaque machine montre son propre clip, du début à la fin", () => {
  for (const [modality, name, clip] of [
    ["running", "Course", "cardio-course"],
    ["bike", "Vélo", "cardio-velo"],
    ["elliptical", "Elliptique", "cardio-elliptique"],
    ["rowing", "Rameur", "cardio-rameur"],
    ["walking", "Marche", "warmup-mise-en-route"],
    ["free", "Cardio libre", "warmup-mise-en-route"],
  ])
    for (const step of ["Échauffement progressif", `${name} · effort maîtrisé · 1/8`, `${name} · endurance douce`, `${name} · allure facile`, "Récupération", "Retour au calme"]) {
      const domain = stepDomain({ name: step }, { modality }, false);
      assert.equal(src(step, domain), `/videos/${clip}.mp4`, `${modality} · ${step}`);
      assert.ok(existsSync(`public/videos/posters/${clip}.jpg`));
    }
});

test("nage en longueurs, aqua et récupération : aucune étape sans clip", () => {
  for (const style of ["Crawl", "Brasse", "Dos", "Papillon", "Libre"])
    assert.ok(poolStepClip(`${style} · 25 m prévus · 1/10`).video, style);
  for (const name of ["Marche aquatique douce", "Récupération", "Récupération entre cycles", "Retour au calme", "Gainage au bord (vertical)"])
    assert.ok(poolStepClip(name).video, name);
  for (const name of ["Cercles d’épaules lents", "Rétraction scapulaire douce", "Mobilité thoracique côté gauche", "Mobilité thoracique côté droit", "Mobilité poignets et coudes", "Respiration détendue", "Inspirez doucement", "Expirez et relâchez", "Récupération entre cycles"])
    assert.ok(src(name, "ground"), name);
});
