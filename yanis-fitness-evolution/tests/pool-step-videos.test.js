import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { POOL_GUIDES, CARDIO_STEPS, SOURCE_POOL_PROTOCOLS, OPTIONAL_POOL_PROTOCOLS } from "../src/data/library.js";
import { STEP_VIDEOS, stepVideoFor } from "../src/data/step-videos.js";

// Doc 109 : la consigne lue est courte (10 s). Les repères de technique et les
// réserves sur le clip vivent désormais dans les textes écrits de la fiche.
const written = (v) => [v.coaching.title, v.coaching.handCue, v.coaching.movementCue, v.coaching.notice].filter(Boolean).join(" ");


// Les clips piscine et cardio arrivent au compte-gouttes. Ce test garantit que
// chaque clip déclaré existe vraiment sur le disque, avec son poster, et que
// les étapes auxquelles il est rattaché le trouvent par correspondance de nom.

test("chaque clip d'étape existe sur le disque avec son poster", () => {
  for (const [cle, video] of Object.entries(STEP_VIDEOS)) {
    const mp4 = new URL(`../public${video.src}`, import.meta.url).pathname;
    assert.ok(existsSync(mp4), `clip manquant pour « ${cle} » : ${video.src}`);
    assert.ok(
      readFileSync(mp4).length > 10000,
      `clip trop petit pour « ${cle} » : ${video.src}`,
    );
    if (video.poster) {
      const jpg = new URL(`../public${video.poster}`, import.meta.url).pathname;
      assert.ok(existsSync(jpg), `poster manquant pour « ${cle} » : ${video.poster}`);
    }
    if (video.status === "coached") {
      assert.ok(
        video.coaching?.spoken,
        `clip « ${cle} » déclaré coached sans consigne lue`,
      );
      assert.ok(
        video.coaching?.notice,
        `clip « ${cle} » déclaré coached sans réserve écrite`,
      );
    }
  }
});

test("la marche aquatique couvre toutes ses étapes de protocole", () => {
  const noms = new Set();
  for (const p of [...SOURCE_POOL_PROTOCOLS, ...OPTIONAL_POOL_PROTOCOLS]) {
    for (const lvl of p.niveaux || []) {
      for (const step of lvl.steps || []) noms.add(Array.isArray(step) ? step[0] : step);
    }
  }
  const marche = [...noms].filter((n) => /marche aquatique/i.test(n));
  assert.ok(marche.length >= 5, "des étapes de marche aquatique doivent exister");
  for (const nom of marche) {
    const video = stepVideoFor(nom);
    assert.ok(video, `aucun clip trouvé pour l'étape « ${nom} »`);
    assert.equal(video.src, "/videos/marche-aquatique.mp4");
  }
});

test("l'aqua-jogging couvre ses variantes d'effort et de récupération", () => {
  const noms = new Set();
  for (const p of [...SOURCE_POOL_PROTOCOLS, ...OPTIONAL_POOL_PROTOCOLS]) {
    for (const lvl of p.niveaux || []) {
      for (const step of lvl.steps || []) noms.add(Array.isArray(step) ? step[0] : step);
    }
  }
  const jogging = [...noms].filter((n) => /aqua-?jogging/i.test(n));
  assert.ok(jogging.length >= 3, "les variantes d'aqua-jogging doivent exister");
  for (const nom of jogging) {
    assert.equal(
      stepVideoFor(nom)?.src,
      "/videos/aqua-jogging.mp4",
      `l'étape « ${nom} » doit trouver le clip d'aqua-jogging`,
    );
  }
});

test("les guides piscine restent illustrés tant qu'ils n'ont pas de clip", () => {
  for (const guide of POOL_GUIDES) {
    const video = stepVideoFor(guide.t);
    assert.ok(
      video || guide.img,
      `le guide « ${guide.t} » n'a ni clip ni image`,
    );
  }
});

test("les ciseaux au bord couvrent leurs variantes d'effort et de mains", () => {
  // Le clip du 04/12 ouvre et referme les jambes sans les croiser : la réserve
  // doit le dire, sinon on laisse croire que le ciseau est démontré.
  const video = stepVideoFor("Ciseaux au bord");
  assert.equal(video?.src, "/videos/ciseaux-au-bord.mp4");
  assert.equal(video.status, "coached");
  assert.match(video.coaching.notice, /sans les croiser/i);
  assert.match(written(video), /se croisent/i);
  for (const nom of ["Ciseaux au bord effort", "Ciseaux mains au bord", "Ciseaux aubord"]) {
    assert.equal(stepVideoFor(nom)?.src, "/videos/ciseaux-au-bord.mp4", nom);
  }
});

test("les battements de jambes au bord trouvent leur clip", () => {
  const video = stepVideoFor("Battements de jambes au bord");
  assert.equal(video?.src, "/videos/battements-de-jambes.mp4");
  assert.match(written(video), /trente centimètres/i);
  assert.match(video.coaching.notice, /bassin/i);
  for (const nom of ["Battements jambes au bord", "Battements de jambes"]) {
    assert.equal(stepVideoFor(nom)?.src, "/videos/battements-de-jambes.mp4", nom);
  }
});

test("nager en continu couvre le fractionné, les sprints et les pyramides", () => {
  const noms = new Set();
  for (const p of [...SOURCE_POOL_PROTOCOLS, ...OPTIONAL_POOL_PROTOCOLS]) {
    for (const lvl of p.niveaux || []) {
      for (const step of lvl.steps || []) noms.add(Array.isArray(step) ? step[0] : step);
    }
  }
  const nage = [...noms].filter((n) => /nag|crawl|longueur|fractionn|sprint|pyramide/i.test(n));
  const effort = nage.filter(
    (n) => !/douce|calme|echauffement|échauffement|statique|respiration|gainage|marche/i.test(n),
  );
  assert.ok(effort.length >= 40, "les séries de nage d'effort doivent exister");
  for (const nom of effort) {
    assert.equal(stepVideoFor(nom)?.src, "/videos/nager-en-continu.mp4", nom);
  }
  // La nage douce et le retour au calme ne doivent pas hériter du crawl
  // soutenu : ces étapes se nagent lentement, le clip d'effort est faux.
  for (const nom of nage.filter((n) => /douce|calme/i.test(n))) {
    assert.notEqual(stepVideoFor(nom)?.src, "/videos/nager-en-continu.mp4", nom);
  }
  // 09/12 : la nage statique a désormais son clip, tourné à l'élastique et
  // sur place. Elle ne doit pas partir sur le crawl qui traverse le bassin.
  for (const nom of nage.filter((n) => /statique/i.test(n))) {
    assert.equal(stepVideoFor(nom)?.src, "/videos/nage-elastique.mp4", nom);
  }
});

test("les déplacements latéraux couvrent leurs variantes d'effort", () => {
  const noms = new Set();
  for (const p of [...SOURCE_POOL_PROTOCOLS, ...OPTIONAL_POOL_PROTOCOLS]) {
    for (const lvl of p.niveaux || []) {
      for (const step of lvl.steps || []) noms.add(Array.isArray(step) ? step[0] : step);
    }
  }
  const lateraux = [...noms].filter((n) => /d[eé]placements? lat[eé]ra|pas chass/i.test(n));
  assert.ok(lateraux.length >= 4, "les déplacements latéraux doivent exister");
  for (const nom of lateraux) {
    assert.equal(stepVideoFor(nom)?.src, "/videos/deplacements-lateraux.mp4", nom);
  }
  // La marche aquatique ne doit pas être capturée par les déplacements latéraux.
  assert.equal(stepVideoFor("Marche aquatique")?.src, "/videos/marche-aquatique.mp4");
  const v = stepVideoFor("Déplacements latéraux (4 m)");
  assert.match(v.coaching.notice, /ne se croisent jamais|pas chassés/i);
  assert.match(written(v), /quatre pas/i);
});

test("les pompes au bord disent que les genoux ne plient pas", () => {
  const guide = POOL_GUIDES.find((g) => /pompes au bord/i.test(g.t));
  assert.ok(guide, "le guide des pompes au bord doit exister");
  const texte = guide.h.join(" ");
  assert.match(texte, /genoux ne plient jamais/i);
  assert.match(texte, /tendues et immobiles/i);
  assert.match(texte, /coudes/i);
  assert.doesNotMatch(texte, /jambes tendues derrière/i);
});

test("les pompes au bord ont leur clip et nomment l'erreur des genoux", () => {
  const video = stepVideoFor("Pompes au bord");
  assert.equal(video?.src, "/videos/pompes-au-bord.mp4");
  assert.equal(video.avoidSilentPreview, true);
  assert.match(video.coaching.notice, /genoux/i);
  assert.match(written(video), /ne plient jamais|genoux restent tendus|jambes tendues/i);
  assert.equal(stepVideoFor("Pompes au bord — EFFORT")?.src, "/videos/pompes-au-bord.mp4");
});

test("06/12 : la réserve du gainage vertical décrit la position réelle du clip", () => {
  // Défaut corrigé : la notice affirmait « les bras sont au-dessus de la tête
  // plutôt que sur la margelle » alors que le clip montre les mains sur la
  // margelle au-dessus de la tête. Un texte qui contredit l'image trompe plus
  // qu'il n'aide : il ne doit plus jamais demander de « ne pas reproduire ».
  const video = stepVideoFor("Gainage vertical");
  assert.equal(video?.src, "/videos/gainage-vertical.mp4");
  assert.match(written(video), /margelle/i);
  assert.doesNotMatch(video.coaching.notice, /ne reproduisez pas/i);
  assert.doesNotMatch(video.coaching.notice, /plutôt que sur la margelle/i);
  assert.match(video.coaching.notice, /mains .*margelle|margelle/i);
});
