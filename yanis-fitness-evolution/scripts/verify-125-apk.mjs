// Vérifier l'APK 1.25 : une seule démonstration par fiche.
// Une fiche filmée embarque son clip et son poster, plus aucun GIF. Une fiche
// sans clip embarque son GIF et sa miniature. Le bundle actif ne doit annoncer
// aucune association vers un fichier absent.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EXERCISES } from "../src/data/library.js";
import { videoFor } from "../src/data/exercise-videos.js";
import { exerciseGif, gifThumb } from "../src/data/media.js";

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

let films = 0;
let gifs = 0;
for (const ex of EXERCISES) {
  const video = videoFor(ex);
  if (video) {
    films++;
    // La fiche filmée n'annonce plus de GIF, ni dans le code ni dans l'archive.
    if (exerciseGif(ex)) throw new Error("GIF encore annoncé pour " + ex.id);
    for (const p of [video.src, video.poster]) {
      if (!p) continue;
      const entry = "assets/public" + p;
      if (!entries.has(entry)) throw new Error(`Média absent de l'APK : ${entry}`);
      if (sha(unzip(entry)) !== sha(readFileSync("public" + p)))
        throw new Error(`Média différent de la source : ${entry}`);
      if (!bundle.includes(p)) throw new Error(`Chemin absent du bundle : ${p}`);
    }
    // Une vidéo validée sans défaut n'a pas de réserve, c'est normal ; toute
    // vidéo accompagnée doit en revanche porter une consigne écrite et lue.
    if (video.status === "coached" && (!video.coaching?.spoken || !video.coaching?.notice))
      throw new Error("Consigne écrite ou lue absente : " + ex.id);
    continue;
  }
  gifs++;
  const gif = exerciseGif(ex);
  if (!gif) throw new Error("Aucune démonstration pour " + ex.id);
  for (const p of [gif, gifThumb(gif)]) {
    const entry = "assets/public" + p;
    if (!entries.has(entry)) throw new Error(`Repli absent de l'APK : ${entry}`);
    if (sha(unzip(entry)) !== sha(readFileSync("public" + p)))
      throw new Error(`Repli différent de la source : ${entry}`);
  }
}

// Les doublons ont été retirés de l'archive, pas seulement cachés par
// l'interface. Un GIF de fiche filmée peut rester s'il est partagé avec un
// protocole (HIIT, échauffement) : le total doit donc rester très en dessous
// des 379 GIF d'origine.
const gifEntries = [...entries].filter((n) => /^assets\/public\/media\/[^/]+\.gif$/.test(n));
if (gifEntries.length > 300)
  throw new Error(`${gifEntries.length} GIF embarqués : les doublons sont revenus`);

// Le compteur d'assets de l'export portable doit correspondre à l'archive.
const index = JSON.parse(unzip("assets/public/media-index.json").toString());
for (const path of index) {
  if (path.endsWith(".gif") && !entries.has("assets/public" + path))
    throw new Error("Index et archive désaccordés : " + path);
}

// Version et éléments conservés des livraisons précédentes.
for (const marker of ["JARVIS est prêt.", "Terminer en douceur"])
  if (!bundle.includes(marker)) throw new Error("Élément attendu absent : " + marker);
if (!/\b1\.2[0-9]\.[0-9]\b/.test(bundle)) throw new Error("Version absente du bundle");

console.log(
  `APK 1.25 vérifié : ${films} fiches filmées sans GIF, ${gifs} fiches à repli animé, consignes et médias conformes.`,
);
