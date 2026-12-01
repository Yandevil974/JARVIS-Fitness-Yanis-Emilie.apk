// Une seule image de démonstration par fiche.
// ---------------------------------------------------------------------------
// Avant : la carte affichait le GIF, et le clic ouvrait une autre source
// (vidéo ou GIF), donc le même exercice apparaissait deux fois dans deux
// styles différents. Désormais la vidéo est la seule source quand elle existe.
//
// Le GIF d'origine n'est conservé que pour les fiches qui n'ont pas encore de
// clip (abducteurs, clamshell, back extension, deux épaules, respiration) et
// pour les étirements, échauffements et protocoles, qui n'ont pas de fiche
// d'exercice. Ces GIF sont des guides humains, pas des doublons de vidéo.
//
// La miniature .webp ne sert qu'au repli quand le GIF est animé et que le
// mouvement est réduit : c'est la première image du GIF, jamais une autre
// source.
import { EXERCISE_VIDEOS } from "./exercise-videos.js";

/** Chemin du GIF de repli d'une fiche, seulement s'il n'y a pas de clip. */
export function exerciseGif(exercise) {
  if (!exercise?.gif) return null;
  const video = EXERCISE_VIDEOS[exercise.id];
  const hasVideo =
    video && ["validated", "coached"].includes(video.status) && video.src;
  return hasVideo ? null : exercise.gif;
}

/** Vignette fixe du GIF, utilisée avec `prefers-reduced-motion`. */
export function gifThumb(gif) {
  return gif
    ? gif.replace("/media/", "/thumbs/").replace(/\.gif$/, ".webp")
    : null;
}
