// Vérifier l'APK 1.26 : deux fiches d'épaules filmées par réutilisation.
// Le développé haltères assis en prise neutre et le développé militaire depuis
// les pins n'ont pas de clip propre. Ils reprennent un clip déjà livré, avec une
// consigne écrite, une consigne lue et une réserve qui dit ce que l'image ne
// montre pas. Le GIF d'origine reste sur le disque mais n'est plus annoncé.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EXERCISES } from "../src/data/library.js";
import { videoFor } from "../src/data/exercise-videos.js";
import { exerciseGif } from "../src/data/media.js";

if (!process.argv[2]) throw new Error("Chemin APK requis");
const apk = resolve(process.argv[2]);
const unzip = (p) =>
  execFileSync("unzip", ["-p", apk, p], { maxBuffer: 64 * 1024 * 1024 });
const sha = (b) => createHash("sha256").update(b).digest("hex");
const entries = new Set(
  execFileSync("unzip", ["-Z1", apk], { maxBuffer: 64 * 1024 * 1024 })
    .toString("utf8")
    .trim()
    .split("\n"),
);

const html = unzip("assets/public/index.html").toString();
const js = html.match(/<script[^>]+src="\.\/([^"]+\.js)"/);
if (!js) throw new Error("Bundle actif introuvable");
const bundle = unzip("assets/public/" + js[1]).toString();

const REUSED = [
  {
    id: "developpe-halteres-assis-prise-neutre",
    src: "/videos/developpe-halteres-assis-neutre-pronation.mp4",
    gif: "/media/5d87213f7a64c97e.gif",
    // La réserve doit nommer la prise et le quart d'amplitude non démontrés.
    notice: /prise neutre|paumes face à face/i,
  },
  {
    id: "developpe-militaire-inertie-depuis-les-pins",
    src: "/videos/developpe-militaire-debout.mp4",
    gif: "/media/2e64bf2629810e52.gif",
    // La réserve doit nommer les sécurités et le contact non démontrés.
    notice: /sécurité|securite/i,
  },
];

for (const item of REUSED) {
  const ex = EXERCISES.find((e) => e.id === item.id);
  if (!ex) throw new Error("Fiche absente : " + item.id);
  const video = videoFor(ex);
  if (!video) throw new Error("Aucun clip pour " + item.id);
  if (video.src !== item.src) throw new Error(`Clip inattendu pour ${item.id} : ${video.src}`);
  if (video.status !== "coached") throw new Error(`Statut attendu coached : ${item.id}`);
  if (exerciseGif(ex)) throw new Error("GIF encore annoncé pour " + item.id);
  if (!video.coaching?.spoken || !video.coaching?.notice)
    throw new Error("Consigne écrite ou lue absente : " + item.id);
  if (!item.notice.test(video.coaching.notice))
    throw new Error("La réserve ne dit pas ce qui n'est pas démontré : " + item.id);
  if (video.coaching.spoken.length < 200)
    throw new Error("Consigne lue trop courte : " + item.id);
  for (const p of [video.src, video.poster]) {
    if (!p) continue;
    const entry = "assets/public" + p;
    if (!entries.has(entry)) throw new Error(`Média absent de l'APK : ${entry}`);
    if (sha(unzip(entry)) !== sha(readFileSync("public" + p)))
      throw new Error(`Média différent de la source : ${entry}`);
    if (!bundle.includes(p)) throw new Error(`Chemin absent du bundle : ${p}`);
  }
  // Le GIF d'origine reste sur le disque pour ne pas perdre la référence.
  if (!existsSync("public" + item.gif))
    throw new Error("GIF d'origine disparu du disque : " + item.gif);
}

// Aucune fiche sans démonstration, aucune fiche à deux médias.
let films = 0;
let gifs = 0;
for (const ex of EXERCISES) {
  const video = videoFor(ex);
  const gif = exerciseGif(ex);
  if (video) {
    films++;
    if (gif) throw new Error("GIF encore annoncé pour " + ex.id);
    const entry = "assets/public" + video.src;
    if (!entries.has(entry)) throw new Error(`Clip absent de l'APK : ${entry}`);
    continue;
  }
  gifs++;
  if (!gif) throw new Error("Aucune démonstration pour " + ex.id);
  if (!entries.has("assets/public" + gif)) throw new Error(`GIF absent de l'APK : ${gif}`);
}
// 209 fiches : 200 filmées après les clips du moyen fessier et de la
// respiration. Restent huit fiches d'abduction et la back extension 45.
if (films !== 207) throw new Error(`${films} fiches filmées, 207 attendues`);
if (gifs !== 2) throw new Error(`${gifs} fiches encore au GIF, 2 attendues`);

for (const marker of ["JARVIS est prêt.", "Terminer en douceur"])
  if (!bundle.includes(marker)) throw new Error("Élément attendu absent : " + marker);
if (!/\b1\.26\.0\b/.test(bundle)) throw new Error("Version 1.26.0 absente du bundle");

console.log(
  `APK 1.26 vérifié : ${films} fiches filmées, ${gifs} fiches à repli animé, deux réutilisations d'épaules avec consigne lue et réserve.`,
);
