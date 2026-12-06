import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

// L'index des médias sert l'export portable (et le contrôle « rien ne manque »).
// Il était figé depuis la 1.31.0 : les neuf clips piscine livrés ensuite
// (aqua-jogging, ciseaux, battements, déplacements, nager en continu, gainage
// vertical, montées de genoux, talons-fesses, pompes au bord) n'y figuraient
// pas, donc l'export portable les oubliait silencieusement.
const index = JSON.parse(readFileSync("public/media-index.json", "utf8"));
const surDisque = (dossier) =>
  readdirSync(`public${dossier}`)
    .filter((f) => /\.(mp4|jpg|jpeg|png|webp|gif)$/.test(f))
    .map((f) => `${dossier}/${f}`);

test("l'index des médias liste chaque clip et chaque poster présent sur le disque", () => {
  const listes = new Set(index);
  const manquants = [...surDisque("/videos"), ...surDisque("/videos/posters")].filter(
    (f) => !listes.has(f),
  );
  assert.deepEqual(manquants, [], `médias absents de public/media-index.json`);
  const fantomes = index.filter((f) => f.startsWith("/videos/") && !existsSync(`public${f}`));
  assert.deepEqual(fantomes, [], "l'index cite des vidéos qui n'existent pas");
});

test("les clips piscine livrés depuis la 1.31.0 sont dans l'index portable", () => {
  for (const clip of [
    "aqua-jogging",
    "battements-de-jambes",
    "ciseaux-au-bord",
    "deplacements-lateraux",
    "nager-en-continu",
    "gainage-vertical",
    "montees-de-genoux",
    "talons-fesses",
    "pompes-au-bord",
  ]) {
    assert.ok(index.includes(`/videos/${clip}.mp4`), `clip absent de l'index : ${clip}`);
    assert.ok(
      index.includes(`/videos/posters/${clip}.jpg`),
      `poster absent de l'index : ${clip}`,
    );
  }
});

test("les deux index, public et release, restent identiques", () => {
  assert.equal(
    readFileSync("public/media-index.json", "utf8"),
    readFileSync("release/media-index.json", "utf8"),
  );
});
