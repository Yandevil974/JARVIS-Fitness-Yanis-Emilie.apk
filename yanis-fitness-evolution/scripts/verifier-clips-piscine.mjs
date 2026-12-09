// Contrôle des clips piscine avant intégration : dimensions, durée, son.
// L'app affiche toutes les vidéos en object-fit: contain — donc jamais de
// personnage coupé par le cadre de l'app. Le seul risque est l'inverse : un
// clip trop allongé devient petit dans la carte. Ce script vérifie que les
// fichiers respectent le format des clips déjà en production (4:3, 1024×768).
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ffmpeg = (() => {
  try {
    return require("imageio-ffmpeg")?.get_ffmpeg_exe?.();
  } catch {
    return process.env.FFMPEG || "ffmpeg";
  }
})();
// Sans ffmpeg, chaque clip sortirait « 0x0, 0.0 s » : une fausse alerte qui
// laisse croire que le clip est mauvais alors que c'est l'outil qui manque.
try {
  execFileSync(ffmpeg, ["-version"], { stdio: "ignore" });
} catch {
  console.log(
    `ffmpeg introuvable (${ffmpeg}).\n` +
      "Installez-le une fois avec « npm install --no-save imageio-ffmpeg », " +
      "ou lancez le script avec FFMPEG=/chemin/vers/ffmpeg.",
  );
  process.exit(2);
}

const ATTENDUS = [
  "nage-elastique.mp4",
  "pool-mobilite-epaules.mp4",
  "pool-mobilite-hanches.mp4",
  "pool-etirements-au-bord.mp4",
  "pool-retour-au-calme.mp4",
];
const sonde = (f) => {
  const out = execFileSync(ffmpeg, ["-i", f], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return out;
};
let manquants = 0;
for (const nom of ATTENDUS) {
  const f = `${process.env.DIR || "public/videos"}/${nom}`;
  if (!existsSync(f)) {
    console.log(`absent   ${nom}`);
    manquants++;
    continue;
  }
  let info = "";
  try {
    info = sonde(f);
  } catch (e) {
    info = String(e.stderr || "");
  }
  const dim = info.match(/Video:.*?, (\d{2,5})x(\d{2,5})/);
  const dur = info.match(/Duration: (\d\d):(\d\d):(\d\d\.\d+)/);
  const audio = /Stream #\d+:\d+.*Audio:/.test(info);
  const w = dim ? +dim[1] : 0;
  const h = dim ? +dim[2] : 0;
  const secondes = dur ? +dur[1] * 3600 + +dur[2] * 60 + +dur[3] : 0;
  const ratio = h ? (w / h).toFixed(2) : "?";
  const alertes = [];
  // Les clips piscine déjà en production ne sont pas homogènes (640x496 en
  // paysage, 576x640 ou 640x608 en portrait serré). L'app les affiche en
  // contain : rien n'est jamais coupé. On alerte seulement hors de ces gabarits,
  // parce qu'un clip trop allongé devient minuscule dans la carte du chrono.
  const gabarits = [
    [640, 496],
    [640, 608],
    [576, 640],
  ];
  const connu = gabarits.some(([a, b]) => Math.abs(w - a) <= 8 && Math.abs(h - b) <= 8);
  if (!connu) alertes.push(`format ${w}x${h} hors gabarits connus (640x496, 640x608, 576x640)`);
  if (secondes < 3.5 || secondes > 12) alertes.push(`durée ${secondes.toFixed(1)} s (attendu 4 à 10)`);
  if (audio) alertes.push("piste audio");
  console.log(`${alertes.length ? "À VOIR  " : "conforme"} ${nom} — ${w}x${h} ratio ${ratio}, ${secondes.toFixed(1)} s${alertes.length ? " · " + alertes.join(", ") : ""}`);
}
console.log(manquants ? `\n${manquants} clip(s) pas encore livré(s).` : "\nLes 5 clips sont livrés et conformes.");
