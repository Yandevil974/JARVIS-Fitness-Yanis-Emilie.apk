import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { EXERCISE_VIDEOS, videoFor } from "../src/data/exercise-videos.js";
import {
  STEP_VIDEOS,
  WARMUP_OVERVIEW,
  stepVideoFor,
} from "../src/data/step-videos.js";

// Doc 109 : la consigne lue est courte (10 s). Les repères de technique et les
// réserves sur le clip vivent désormais dans les textes écrits de la fiche.
const written = (v) => [v.coaching.title, v.coaching.handCue, v.coaching.movementCue, v.coaching.notice].filter(Boolean).join(" ");


function publicAssetExists(src) {
  return existsSync(fileURLToPath(new URL(`../public${src}`, import.meta.url)));
}

function releaseAssetExists(src) {
  return existsSync(
    fileURLToPath(new URL(`../release${src}`, import.meta.url)),
  );
}

test("chaque vidéo d'exercice activée et chaque poster sont présents", () => {
  const entries = Object.entries(EXERCISE_VIDEOS);
  assert.ok(entries.length >= 10);
  for (const [id, video] of entries) {
    assert.ok(publicAssetExists(video.poster), `poster absent : ${id}`);
    if (["validated", "coached"].includes(video.status)) {
      assert.ok(publicAssetExists(video.src), `vidéo absente : ${id}`);
      assert.equal(videoFor(id), video);
    } else {
      assert.equal(videoFor(id), null);
    }
  }
});

test("biceps #02 et #09 sont jouables avec correction audio, sans être validés", () => {
  for (const id of [
    "curl-scott-barre-ez-pronation",
    "curl-haltere-supination-banc-scott-90",
  ]) {
    const video = EXERCISE_VIDEOS[id];
    assert.equal(video.status, "coached");
    assert.equal(videoFor(id), video);
    assert.match(written(video), /paumes vers le sol/i);
    assert.match(written(video), /dos des mains vers le haut/i);
    assert.match(written(video), /poignets verrouillés/i);
    assert.match(written(video), /seulement les coudes/i);
    assert.match(video.coaching.notice, /ne reproduisez pas cette rotation/i);
  }
  assert.match(
    EXERCISE_VIDEOS["curl-scott-barre-ez-pronation"].coaching.spoken,
    /barre EZ/i,
  );
  assert.match(
    EXERCISE_VIDEOS["curl-haltere-supination-banc-scott-90"].coaching.spoken,
    /deux haltères/i,
  );
  assert.match(
    EXERCISE_VIDEOS["curl-haltere-supination-banc-scott-90"].coaching.spoken,
    /haltères horizontaux/i,
  );
});

test("biceps #10 et #12 sont intégrés comme vidéos validées", () => {
  for (const id of ["curl-scott-haltere-neutre", "curl-poulie-basse"]) {
    const video = EXERCISE_VIDEOS[id];
    assert.equal(video.status, "validated");
    assert.equal(videoFor(id), video);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${id}`);
  }
  assert.match(
    EXERCISE_VIDEOS["curl-scott-haltere-neutre"].label,
    /haltère neutre/i,
  );
  assert.match(EXERCISE_VIDEOS["curl-poulie-basse"].label, /poulie basse/i);
});

test("Zottman #11 et #13 sont jouables avec leur consigne corrective", () => {
  const cases = [
    {
      id: "curl-zottman-assis",
      equipment: /deux haltères/i,
      tempo: /arrêt en (bas|haut)/i,
    },
    {
      id: "curl-zottman-un-bras-banc-scott",
      equipment: /une seule haltère/i,
      tempo: /arrêt en (bas|haut)/i,
    },
  ];
  for (const { id, equipment, tempo } of cases) {
    const video = EXERCISE_VIDEOS[id];
    assert.equal(video.status, "coached");
    assert.equal(videoFor(id), video);
    assert.match(written(video), equipment);
    assert.match(written(video), tempo);
    assert.match(written(video), /paumes? vers le sol/i);
    assert.match(written(video), /arrêt en (bas|haut)/i);
    assert.match(written(video), /seulement (les coudes|le coude)/i);
    assert.match(written(video), /ne reproduisez|ne copiez|ne sont pas fidèles/i);
    assert.match(video.coaching.notice, /Vidéo IA accélérée/i);
  }
});

test("biceps #14 à #17 sont jouables en coached avec leurs réserves explicites", () => {
  const cases = [
    {
      id: "curl-halteres-incline-supination",
      title: /retour en haut/i,
      hand: /prise neutre en bas/i,
      notice: /termine en bas/i,
    },
    {
      id: "curl-marteau",
      title: /prise marteau neutre/i,
      hand: /pouces vers le haut/i,
      notice: /change d’athlète/i,
    },
    {
      id: "curl-scott-90-haltere-supination",
      title: /coloration sur la cuisse/i,
      hand: /supination fixe/i,
      notice: /coloration musculaire migre sur la cuisse/i,
    },
    {
      id: "curl-zottman",
      title: /sans la remontée supplémentaire/i,
      hand: /descente pronée/i,
      notice: /ajoute une remontée/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
});

test("biceps #18 à #20 sont jouables en coached après accord, sans validation technique", () => {
  const cases = [
    {
      id: "curl-concentration",
      title: /bras contre la cuisse/i,
      hand: /un seul haltère en supination/i,
      notice: /marque des pauses/i,
    },
    {
      id: "curl-halteres-incline-prise-neutre",
      title: /Après le quart en bas/i,
      hand: /prise neutre fixe/i,
      notice: /ne redescend pas après le quart/i,
    },
    {
      id: "curl-barre",
      title: /Restez sur place/i,
      hand: /barre droite en supination/i,
      notice: /part vers un banc/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.notEqual(video.status, "validated", item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
});

test("triceps #02 et #04 sont jouables en coached après dépôt de Yanis", () => {
  const cases = [
    {
      id: "triceps-dips",
      src: "/videos/triceps-dips.mp4",
      poster: "/videos/posters/triceps-dips.jpg",
      gif: "/media/3aea2b016706d5d4.gif",
      title: /buste droit/i,
      hand: /barre parallèle/i,
      notice: /texte parasite/i,
    },
    {
      id: "french-press-poulie-basse",
      src: "/videos/french-press-poulie-basse.mp4",
      poster: "/videos/posters/french-press-poulie-basse.jpg",
      gif: "/media/a40720f67740d2a0.gif",
      title: /deux coudes hauts/i,
      hand: /poulie basse/i,
      notice: /coude partir vers l’avant/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.notEqual(video.status, "validated", item.id);
    assert.equal(video.src, item.src, item.id);
    assert.equal(video.poster, item.poster, item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.equal(publicAssetExists(item.gif), !videoFor(item.id), `GIF public : ${item.id}`);
    assert.ok(
      releaseAssetExists(video.src),
      `vidéo release absente : ${item.id}`,
    );
    assert.ok(
      releaseAssetExists(video.poster),
      `poster release absent : ${item.id}`,
    );
    assert.equal(releaseAssetExists(item.gif), !videoFor(item.id), `GIF release : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
});

test("triceps #03 et #05 à #09 utilisent leurs vidéos accompagnées et conservent les GIF", () => {
  const sharedSrc = "/videos/extensions-triceps-ez-commune-05-06-09.mp4";
  const sharedPoster =
    "/videos/posters/extensions-triceps-ez-commune-05-06-09.jpg";
  const cases = [
    {
      id: "triceps-extensions-halteres-banc-plat",
      src: "/videos/triceps-extensions-halteres-banc-plat.mp4",
      poster: "/videos/posters/triceps-extensions-halteres-banc-plat.jpg",
      gif: "/media/3aea2b016706d5d4.gif",
      title: /coudes appuyés/i,
      hand: /barre fixe du banc/i,
      notice: /pause en bas/i,
    },
    {
      id: "french-press-barre-ez",
      src: sharedSrc,
      poster: "/videos/posters/french-press-barre-ez.jpg",
      gif: "/media/a40720f67740d2a0.gif",
      title: /vers le front/i,
      hand: /poignées intérieures/i,
      notice: /partagée avec #06 et #09/i,
    },
    {
      id: "extensions-triceps-barre-ez",
      src: sharedSrc,
      poster: sharedPoster,
      gif: "/media/3aea2b016706d5d4.gif",
      title: /hauts des bras fixes/i,
      hand: /poignées intérieures/i,
      notice: /sans mouvement de pullover/i,
    },
    {
      id: "barre-au-front-pushdown-triceps",
      src: "/videos/barre-au-front-pushdown-triceps.mp4",
      poster: "/videos/posters/barre-au-front-pushdown-triceps.jpg",
      gif: "/media/4b9f932f0c18e763.gif",
      title: /ralentissez la montée/i,
      hand: /poulie haute/i,
      notice: /drop set 10\/8\/6/i,
    },
    {
      id: "french-press-haltere-un-bras",
      src: "/videos/french-press-haltere-un-bras.mp4",
      poster: "/videos/posters/french-press-haltere-un-bras.jpg",
      gif: "/media/a40720f67740d2a0.gif",
      title: /poignet neutre/i,
      hand: /Un seul haltère/i,
      notice: /orientation du poignet/i,
    },
    {
      id: "extensions-triceps-pullover-barre-ez",
      src: sharedSrc,
      poster: sharedPoster,
      gif: "/media/e9aa82132494b300.gif",
      title: /Combinez pullover/i,
      hand: /poignées intérieures/i,
      notice: /mouvement volontaire des épaules/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.notEqual(video.status, "validated", item.id);
    assert.equal(video.src, item.src, item.id);
    assert.equal(video.poster, item.poster, item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.equal(publicAssetExists(item.gif), !videoFor(item.id), `GIF public : ${item.id}`);
    assert.ok(
      releaseAssetExists(video.src),
      `vidéo release absente : ${item.id}`,
    );
    assert.ok(
      releaseAssetExists(video.poster),
      `poster release absent : ${item.id}`,
    );
    assert.equal(releaseAssetExists(item.gif), !videoFor(item.id), `GIF release : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
  assert.equal(
    new Set(
      [
        "french-press-barre-ez",
        "extensions-triceps-barre-ez",
        "extensions-triceps-pullover-barre-ez",
      ].map((id) => EXERCISE_VIDEOS[id].src),
    ).size,
    1,
    "la dérogation #05/#06/#09 doit utiliser un seul MP4 canonique",
  );
});

test("triceps #10, #12, #13 et #11 sont accompagnés", () => {
  const cases = [
    {
      id: "developpe-couche-prise-serree",
      src: "/videos/developpe-couche-prise-serree.mp4",
      poster: "/videos/posters/developpe-couche-prise-serree.jpg",
      gif: "/media/5e38d08443e26319.gif",
      title: /Descendez en trois secondes/i,
      hand: /prise pronée rapprochée/i,
      notice: /tempo 3010/i,
    },
    {
      id: "pushdown-triceps-cable",
      src: "/videos/pushdown-triceps-cable.mp4",
      poster: "/videos/posters/pushdown-triceps-cable.jpg",
      gif: "/media/028724a3c679a470.gif",
      title: /ne traversez pas le buste/i,
      hand: /poignée D/i,
      notice: /trajectoire croisée/i,
    },
    {
      id: "california-press-barre-au-cou",
      src: "/videos/california-press-barre-au-cou.mp4",
      poster: "/videos/posters/california-press-barre-au-cou.jpg",
      gif: "/media/843d0c24da25ffee.gif",
      title: /charge légère/i,
      hand: /pouces enroulés/i,
      notice: /caméra zoome/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.notEqual(video.status, "validated", item.id);
    assert.equal(video.src, item.src, item.id);
    assert.equal(video.poster, item.poster, item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.equal(publicAssetExists(item.gif), !videoFor(item.id), `GIF public : ${item.id}`);
    assert.ok(
      releaseAssetExists(video.src),
      `vidéo release absente : ${item.id}`,
    );
    assert.ok(
      releaseAssetExists(video.poster),
      `poster release absent : ${item.id}`,
    );
    assert.equal(releaseAssetExists(item.gif), !videoFor(item.id), `GIF release : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
  // #11 a reçu son clip Pixverse le 22/10/2026 (banc incliné, deux haltères,
  // appui sous les bras) : accompagné, jamais validé.
  const incline = EXERCISE_VIDEOS["extensions-triceps-halteres-incline"];
  assert.equal(incline.status, "coached");
  assert.equal(videoFor("extensions-triceps-halteres-incline"), incline);
  assert.ok(publicAssetExists(incline.src));
  assert.ok(releaseAssetExists(incline.src));
  assert.ok(publicAssetExists(incline.poster));
  assert.ok(releaseAssetExists(incline.poster));
  assert.match(written(incline), /coudes? posés? sur le rouleau|quitter le rouleau/i);
  assert.match(incline.coaching.notice, /buste se soulève/i);
  // Le GIF de cette fiche a été retiré : la démonstration est désormais le clip,
  // avec sa consigne écrite et lue.
  assert.equal(publicAssetExists("/media/2ec2c2c1b7eb18a5.gif"), false);
  assert.equal(videoFor("extensions-triceps-halteres-incline").status, "coached");
});

test("pectoraux #01 à #08 sont accompagnés avec leurs réserves propres", () => {
  const cases = [
    {
      id: "pompes-inclinees-mains-surelevees",
      src: "/videos/pompes-inclinees-mains-surelevees.mp4",
      poster: "/videos/posters/pompes-inclinees-mains-surelevees.jpg",
      gif: "/media/7e96ab14f783b338.gif",
      title: /pause haute/i,
      hand: /barre fixe surélevée/i,
      notice: /nouvelle source remise/i,
    },
    {
      id: "developpe-couche-halteres",
      src: "/videos/developpe-couche-halteres.mp4",
      poster: "/videos/posters/developpe-couche-halteres.jpg",
      gif: "/media/e4d9c22e0a05ea25.gif",
      title: /synchronisés/i,
      hand: /Deux haltères indépendants/i,
      notice: /désynchronise les bras/i,
    },
    {
      id: "developpe-incline-halteres",
      src: "/videos/developpe-incline-halteres.mp4",
      poster: "/videos/posters/developpe-incline-halteres.jpg",
      gif: "/media/8de6e89e5395700c.gif",
      title: /tête appuyée/i,
      hand: /Deux haltères indépendants/i,
      notice: /redresse légèrement la tête/i,
    },
    {
      id: "developpe-incline-barre",
      src: "/videos/developpe-incline-barre.mp4",
      poster: "/videos/posters/developpe-incline-barre.jpg",
      gif: "/media/e4d9c22e0a05ea25.gif",
      title: /ligne du sternum/i,
      hand: /barre droite en prise pronée/i,
      notice: /visage et du cou/i,
    },
    {
      id: "developpe-halteres-plat-prise-neutre",
      src: "/videos/developpe-halteres-plat-prise-neutre.mp4",
      poster: "/videos/posters/developpe-halteres-plat-prise-neutre.jpg",
      gif: "/media/8de6e89e5395700c.gif",
      title: /hanches appuyées/i,
      hand: /prise neutre/i,
      notice: /redresse le buste/i,
    },
    {
      id: "ecartes-halteres-decline",
      src: "/videos/ecartes-halteres-decline.mp4",
      poster: "/videos/posters/ecartes-halteres-decline.jpg",
      gif: "/media/bb6790d94f7411fc.gif",
      title: /paumes vers le plafond/i,
      hand: /dos des mains vers le sol/i,
      notice: /désynchronise les bras/i,
    },
    {
      id: "developpe-halteres-incline-30",
      src: "/videos/developpe-halteres-incline-30.mp4",
      poster: "/videos/posters/developpe-halteres-incline-30.jpg",
      gif: "/media/8de6e89e5395700c.gif",
      title: /quatre secondes/i,
      hand: /prise pronée/i,
      notice: /identique à celle du développé incliné #03/i,
    },
    {
      id: "developpe-halteres-decline-prise-neutre",
      src: "/videos/developpe-halteres-decline-prise-neutre.mp4",
      poster: "/videos/posters/developpe-halteres-decline-prise-neutre.jpg",
      gif: "/media/8de6e89e5395700c.gif",
      title: /prise neutre/i,
      hand: /paumes face à face/i,
      notice: /trop rapide pour le tempo 4010/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.notEqual(video.status, "validated", item.id);
    assert.equal(video.src, item.src, item.id);
    assert.equal(video.poster, item.poster, item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.equal(publicAssetExists(item.gif), !videoFor(item.id), `GIF public : ${item.id}`);
    assert.ok(
      releaseAssetExists(video.src),
      `vidéo release absente : ${item.id}`,
    );
    assert.ok(
      releaseAssetExists(video.poster),
      `poster release absent : ${item.id}`,
    );
    assert.equal(releaseAssetExists(item.gif), !videoFor(item.id), `GIF release : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
});

test("pectoraux #09 à #13 sont accompagnés et conservent leurs GIF", () => {
  const cases = [
    {
      id: "developpe-halteres-plat",
      src: "/videos/developpe-halteres-plat.mp4",
      poster: "/videos/posters/developpe-halteres-plat.jpg",
      gif: "/media/8de6e89e5395700c.gif",
      title: /prise pronée/i,
      hand: /paumes vers les pieds/i,
      notice: /identique à celle du #05/i,
    },
    {
      id: "cables-croises",
      src: "/videos/cables-croises.mp4",
      poster: "/videos/posters/cables-croises.jpg",
      gif: "/media/09395898bff010e6.gif",
      title: /coudes souples fixes/i,
      hand: /poulies hautes/i,
      notice: /5,042 secondes/i,
    },
    {
      id: "developpe-couche-barre-plat",
      src: "/videos/developpe-couche-barre-plat.mp4",
      poster: "/videos/posters/developpe-couche-barre-plat.jpg",
      gif: "/media/e4d9c22e0a05ea25.gif",
      title: /prise pectorale standard/i,
      hand: /légèrement plus larges que les épaules/i,
      notice: /triceps #10/i,
    },
    {
      id: "developpe-halteres-incline-45-prise-neutre",
      src: "/videos/developpe-halteres-incline-45-prise-neutre.mp4",
      poster: "/videos/posters/developpe-halteres-incline-45-prise-neutre.jpg",
      gif: "/media/8de6e89e5395700c.gif",
      title: /banc à 45°/i,
      hand: /paumes face à face/i,
      notice: /certifier 45°/i,
    },
    {
      id: "ecartes-halteres",
      src: "/videos/ecartes-halteres.mp4",
      poster: "/videos/posters/ecartes-halteres.jpg",
      gif: "/media/bb6790d94f7411fc.gif",
      title: /remontez toujours en haut/i,
      hand: /coudes légèrement fléchis/i,
      notice: /conservée telle quelle/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.notEqual(video.status, "validated", item.id);
    assert.equal(video.src, item.src, item.id);
    assert.equal(video.poster, item.poster, item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.equal(publicAssetExists(item.gif), !videoFor(item.id), `GIF public : ${item.id}`);
    assert.ok(
      releaseAssetExists(video.src),
      `vidéo release absente : ${item.id}`,
    );
    assert.ok(
      releaseAssetExists(video.poster),
      `poster release absent : ${item.id}`,
    );
    assert.equal(releaseAssetExists(item.gif), !videoFor(item.id), `GIF release : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
});

test("pectoraux #14 à #18 partagent seulement #15/#17 et gardent leurs consignes propres", () => {
  const cases = [
    {
      id: "dips",
      src: "/videos/dips.mp4",
      poster: "/videos/posters/dips.jpg",
      gif: "/media/7e96ab14f783b338.gif",
      title: /buste penché/i,
      hand: /appui parallèle/i,
      notice: /buste se redresse/i,
    },
    {
      id: "developpe-halteres-incline-pronation",
      src: "/videos/developpe-halteres-incline-commun-15-17.mp4",
      poster: "/videos/posters/developpe-halteres-incline-pronation.jpg",
      gif: "/media/7ae94caf326740df.gif",
      title: /environ 30°/i,
      hand: /paumes vers les pieds/i,
      notice: /partagée avec #17/i,
    },
    {
      id: "ecartes-cables-incline",
      src: "/videos/ecartes-cables-incline.mp4",
      poster: "/videos/posters/ecartes-cables-incline.jpg",
      gif: "/media/12340891882ef2ef.gif",
      title: /haut des pectoraux/i,
      hand: /poulies basses/i,
      notice: /au-dessus de la tête/i,
    },
    {
      id: "developpe-halteres-incline-45",
      src: "/videos/developpe-halteres-incline-commun-15-17.mp4",
      poster: "/videos/posters/developpe-halteres-incline-45.jpg",
      gif: "/media/8de6e89e5395700c.gif",
      title: /banc à 45°/i,
      hand: /paumes vers les pieds/i,
      notice: /strictement la même que pour #15/i,
    },
    {
      id: "developpe-halteres-incline",
      src: "/videos/developpe-halteres-incline.mp4",
      poster: "/videos/posters/developpe-halteres-incline.jpg",
      gif: "/media/08aa27f428cbd97f.gif",
      title: /trois secondes/i,
      hand: /paumes vers les pieds/i,
      notice: /temps haut/i,
    },
  ];
  for (const item of cases) {
    const video = EXERCISE_VIDEOS[item.id];
    assert.equal(video.status, "coached", item.id);
    assert.notEqual(video.status, "validated", item.id);
    assert.equal(video.src, item.src, item.id);
    assert.equal(video.poster, item.poster, item.id);
    assert.equal(videoFor(item.id), video, item.id);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${item.id}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${item.id}`);
    assert.equal(publicAssetExists(item.gif), !videoFor(item.id), `GIF public : ${item.id}`);
    assert.ok(
      releaseAssetExists(video.src),
      `vidéo release absente : ${item.id}`,
    );
    assert.ok(
      releaseAssetExists(video.poster),
      `poster release absent : ${item.id}`,
    );
    assert.equal(releaseAssetExists(item.gif), !videoFor(item.id), `GIF release : ${item.id}`);
    assert.match(video.coaching.title, item.title, item.id);
    assert.match(video.coaching.handCue, item.hand, item.id);
    assert.match(video.coaching.notice, item.notice, item.id);
    // Doc 109 : la voix courte ne reprend plus le détail du clip. Ce qui doit
    // rester vrai, c'est qu'elle tient en dix secondes et que la réserve écrite existe.
    assert.ok(
      video.coaching.spoken.split(/\s+/).filter(Boolean).length <= 32,
      `${item.id} : consigne lue trop longue`,
    );
    assert.ok(video.coaching.notice.trim().length > 40, `${item.id} : réserve écrite absente`);

  }
  assert.equal(
    new Set(
      [
        "developpe-halteres-incline-pronation",
        "developpe-halteres-incline-45",
      ].map((id) => EXERCISE_VIDEOS[id].src),
    ).size,
    1,
    "#15 et #17 doivent utiliser un seul MP4 canonique",
  );
  assert.equal(
    new Set(
      [
        "developpe-halteres-incline-pronation",
        "developpe-halteres-incline-45",
      ].map((id) => EXERCISE_VIDEOS[id].poster),
    ).size,
    2,
    "#15 et #17 doivent conserver deux posters d'inclinaison distincts",
  );
});

test("les cinq vidéos de l'échauffement test7 et l'aperçu sont intégrés", () => {
  for (const name of [
    "Mise en route",
    "Mobilité des épaules",
    "Mobilité hanches & chevilles",
    "Activation fessiers",
    "Activation scapulaire",
  ]) {
    const video = stepVideoFor(name);
    assert.ok(video, `association absente : ${name}`);
    assert.ok(publicAssetExists(video.src), `vidéo absente : ${name}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${name}`);
  }
  assert.equal(["mise en route", "mobilite des epaules", "mobilite hanches chevilles", "activation fessiers", "activation scapulaire"].filter((key) => STEP_VIDEOS[key]).length, 5);
  assert.ok(publicAssetExists(WARMUP_OVERVIEW.src));
  assert.ok(publicAssetExists(WARMUP_OVERVIEW.poster));
});

test("aucune étape d'échauffement ne retombe sur un ancien GIF de transition", () => {
  // Coquille signalée le 05/12 : « Échauffement progressif » (cardio et HIIT
  // sans eau) et « Marche sur place / rapide » n'étaient reliés à aucun clip.
  // Le chrono affichait l'ancien GIF d'illustration — un homme qui boit, image
  // de « transition » — alors que le clip de marche existe depuis l'échauffement
  // filmé. Les battements d'échauffement piscine tombaient aussi sur un vieux GIF.
  const attendus = {
    "Échauffement progressif": "/videos/warmup-mise-en-route.mp4",
    "Échauffement": "/videos/warmup-mise-en-route.mp4",
    "Marche sur place": "/videos/warmup-mise-en-route.mp4",
    "Marche rapide": "/videos/warmup-mise-en-route.mp4",
    "Marche sur tapis": "/videos/warmup-mise-en-route.mp4",
    "Échauffement — battements au bord": "/videos/battements-de-jambes.mp4",
    "Échauffement — battements + mobilité": "/videos/battements-de-jambes.mp4",
    "Récupération": "/videos/warmup-mise-en-route.mp4",
    "Récupération active": "/videos/warmup-mise-en-route.mp4",
  };
  for (const [nom, src] of Object.entries(attendus)) {
    const video = stepVideoFor(nom);
    assert.ok(video, `aucun clip pour l'étape d'échauffement « ${nom} »`);
    assert.equal(video.src, src, nom);
    assert.ok(publicAssetExists(video.src), `clip absent : ${nom}`);
    assert.ok(publicAssetExists(video.poster), `poster absent : ${nom}`);
    assert.ok(video.coaching?.spoken, `consigne lue absente : ${nom}`);
  }
  // La marche au sol ne doit jamais envoyer sur le bassin, et la marche
  // aquatique ne doit jamais envoyer sur une salle.
  assert.equal(stepVideoFor("Marche aquatique").src, "/videos/marche-aquatique.mp4");
  assert.notEqual(stepVideoFor("Récup — marche aquatique").src, "/videos/warmup-mise-en-route.mp4");
});

test("les variantes de nom de l'échauffement muscu trouvent aussi leur clip", () => {
  // Le programme écrit « Mobilité hanches et chevilles » (avec « et ») : le nom
  // exact de la table ne suffisait pas, la fiche affichait l'ancien GIF.
  const variantes = {
    "Mobilité hanches et chevilles": "/videos/warmup-mobilite-hanches.mp4",
    "Mobilité hanches & chevilles": "/videos/warmup-mobilite-hanches.mp4",
    "Mobilité épaules": "/videos/warmup-mobilite-epaules.mp4",
    "Activation fessiers (pont fessier)": "/videos/warmup-pont-fessier.mp4",
    "Activation scapulaire (élastique)": "/videos/warmup-activation-scapulaire.mp4",
    "Mise en route — 3 min": "/videos/warmup-mise-en-route.mp4",
  };
  for (const [nom, src] of Object.entries(variantes)) {
    assert.equal(stepVideoFor(nom)?.src, src, nom);
  }
  // La mobilité en piscine reste dans l'eau : elle a désormais son propre clip
  // de bassin (12/12), et ne doit surtout pas hériter d'un clip de salle.
  assert.equal(
    stepVideoFor("Mobilité hanches / chevilles")?.src,
    "/videos/pool-mobilite-hanches.mp4",
  );
});
