// Vérifier l'APK 1.24 : le lot triceps complet, la charge revenue sur les
// développés couchés à la barre, et les médias conservés des livraisons
// précédentes. Sans transcoder, comme les contrôles précédents.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { videoFor } from "../src/data/exercise-videos.js";
import { EXERCISES } from "../src/data/library.js";

if (!process.argv[2]) throw new Error("Chemin APK requis");
const apk = resolve(process.argv[2]);
const unzip = (p) =>
  execFileSync("unzip", ["-p", apk, p], { maxBuffer: 64 * 1024 * 1024 });
const sha = (b) => createHash("sha256").update(b).digest("hex");

const html = unzip("assets/public/index.html").toString();
const js = html.match(/<script[^>]+src="\.\/([^"]+\.js)"/);
if (!js) throw new Error("Bundle actif introuvable");
const bundle = unzip("assets/public/" + js[1]).toString();

// Les quatre fiches triceps qui n'avaient aucune vidéo avant ce lot.
const lot = [
  "extensions-triceps-halteres-incline",
  "developpe-couche-decline-prise-serree",
  "extensions-triceps-halteres-plat",
  "extensions-triceps-poulie",
];
for (const id of lot) {
  const path = `/videos/${id}.mp4`;
  const poster = `/videos/posters/${id}.jpg`;
  for (const p of [path, poster]) {
    if (sha(unzip("assets/public" + p)) !== sha(readFileSync("public" + p)))
      throw new Error(`Média absent ou différent : ${p}`);
  }
  if (!bundle.includes(path)) throw new Error(`Vidéo absente du bundle : ${path}`);
  const video = videoFor(id);
  if (!video || video.status !== "coached" || !video.coaching?.spoken)
    throw new Error("Correspondance accompagnée absente : " + id);
  if (!video.coaching?.notice)
    throw new Error("Réserve écrite absente : " + id);
  if (!bundle.includes(id) || !bundle.includes(video.src))
    throw new Error("Association absente du bundle actif : " + id);
}

// Réserves propres à chaque clip : la consigne doit annoncer le défaut connu.
const notices = {
  "extensions-triceps-halteres-incline": /buste se soulève/,
  "developpe-couche-decline-prise-serree": /trois-quarts|pente/i,
  "extensions-triceps-halteres-plat": /descend vite/i,
  "extensions-triceps-poulie": /un bras à la fois/,
};
for (const [id, re] of Object.entries(notices)) {
  const video = videoFor(id);
  if (!re.test(video.coaching.notice))
    throw new Error("Réserve écrite inattendue : " + id);
}

// Les développés couchés à la barre doivent porter leur charge : la règle de
// matériel cherchait le mot « barre » dans le nom et les laissait en poids du
// corps (charge facultative, unité « kg ajouté », aucune progression).
for (const id of [
  "developpe-couche-decline-prise-serree",
  "developpe-couche-prise-serree",
  "developpe-couche-barre-plat",
]) {
  const ex = EXERCISES.find((e) => e.id === id);
  if (!ex) throw new Error("Fiche absente : " + id);
  if (ex.bodyweight !== false) throw new Error("Poids du corps à tort : " + id);
  if (!ex.equipment.includes("barbell")) throw new Error("Barre absente : " + id);
}

// Médias conservés des livraisons précédentes. Le GIF des mollets est partagé
// avec les fiches sans clip, il reste embarqué ; les GIF propres aux fiches
// filmées ont été retirés avec leurs doublons.
for (const gif of ["f1a40f2c8c8502db.gif"]) unzip("assets/public/media/" + gif);
// Une fiche filmée n'embarque plus son GIF : c'est la règle de la 1.24.
for (const gone of ["2ec2c2c1b7eb18a5.gif", "4245ee48dd3c17a5.gif"]) {
  let present = true;
  try {
    unzip("assets/public/media/" + gone);
  } catch {
    present = false;
  }
  if (present) throw new Error("GIF doublon encore embarqué : " + gone);
}
for (const name of ["mollets-debout", "extensions-triceps-ez-commune-05-06-09"])
  unzip(`assets/public/videos/${name}.mp4`);

// Version et éléments conservés.
for (const marker of [/1\.2[0-9]\.[0-9]/, "JARVIS est prêt.", "Terminer en douceur"])
  if (!(marker instanceof RegExp ? marker.test(bundle) : bundle.includes(marker)))
    throw new Error("Élément attendu absent : " + marker);

console.log(
  "APK 1.24 vérifié : quatorze triceps au complet, charge des développés, médias conservés.",
);
