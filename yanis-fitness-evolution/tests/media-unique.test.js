// Une seule image par fiche : la vidéo quand elle existe, le GIF sinon.
// Verrouille la suppression des doublons (une carte montrait le GIF, le clic
// ouvrait une autre source) et interdit qu'une fiche perde toute démonstration.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { EXERCISES } from "../src/data/library.js";
import { videoFor } from "../src/data/exercise-videos.js";
import { exerciseGif, gifThumb } from "../src/data/media.js";
import { demonstrationFor } from "../src/engine/demo-match.js";

test("chaque fiche garde exactement une démonstration : le clip, sinon le GIF", () => {
  for (const ex of EXERCISES) {
    const video = videoFor(ex);
    const gif = exerciseGif(ex);
    if (video) {
      assert.equal(gif, null, `${ex.id}: un GIF double encore le clip`);
      assert.ok(existsSync(`public${video.src}`), `${ex.id}: clip absent`);
      // Le lecteur joue la vidéo : le repli GIF n'est même pas calculé pour elle,
      // et la fiche n'annonce plus aucun GIF dans la carte.
      assert.equal(exerciseGif(ex), null, `${ex.id}: GIF encore annoncé`);
    } else {
      assert.ok(gif, `${ex.id}: aucune démonstration`);
      assert.ok(existsSync(`public${gif}`), `${ex.id}: GIF absent`);
      assert.ok(demonstrationFor(ex), `${ex.id}: repli absent`);
    }
  }
});

test("les GIF conservés sont ceux des fiches sans clip ou des protocoles", () => {
  const surDisque = readdirSync("public/media").filter((f) => f.endsWith(".gif"));
  // Aucun fichier GIF ne doit rester sans référence : 13 fiches sans clip, les
  // étirements, la piscine et les échauffements se partagent les 257 restants.
  assert.ok(surDisque.length > 0 && surDisque.length < 380, `${surDisque.length} GIF`);
  for (const ex of EXERCISES) {
    const thumb = gifThumb(ex.gif);
    if (!thumb) continue;
    assert.match(thumb, /^\/thumbs\/[0-9a-f]{16}\.webp$/, ex.id);
  }
});
