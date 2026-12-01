import { test, expect } from "@playwright/test";

async function openLibrary(page) {
  await page.goto("/");
  await expect(page.locator(".page")).toBeVisible();
  await page.locator(".sidebar").getByRole("button", { name: "Entraînement", exact: true }).click();
  await page.getByRole("tab", { name: /Bibliothèque/ }).click();
}
async function findCard(page, name) {
  await page.getByLabel("Rechercher un exercice").fill(name);
  const button = page.getByRole("button", { name: `Démonstration ${name}`, exact: true });
  await button.scrollIntoViewIfNeeded();
  return button;
}

test("les cartes montrent les vidéos disponibles sans recadrer, et ouvrent la fiche correspondante", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await openLibrary(page);
  const name = "Squat au poids du corps";
  const button = await findCard(page, name);
  const video = button.locator("video");
  await expect(video).toHaveAttribute("src", "/videos/squat-au-poids-du-corps.mp4");
  await expect(video).toHaveAttribute("poster", "/videos/posters/squat-au-poids-du-corps.jpg");
  await expect(button.locator("img")).toHaveCount(0);
  await expect(button.locator(".visual-label")).toHaveText("DÉMONSTRATION · AVEC CONSIGNE");
  expect(await video.evaluate(v => v.muted && v.loop && v.playsInline)).toBe(true);
  await expect.poll(() => video.evaluate(v => v.currentTime), { timeout: 15000 }).toBeGreaterThan(0);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await button.scrollIntoViewIfNeeded();
    await expect(video).toHaveCSS("object-fit", "contain");
    await expect(video).toHaveAttribute("src", "/videos/squat-au-poids-du-corps.mp4");
    const box = await video.boundingBox();
    expect(box.width).toBeGreaterThan(0);
    expect(await page.locator(".exercise-library").evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  }
  await button.click();
  const dialog = page.getByRole("dialog", { name, exact: true });
  await expect(dialog.locator(".movement-video")).toHaveAttribute("src", "/videos/squat-au-poids-du-corps.mp4");
  await expect(dialog.locator(".movement-coaching-note")).toContainText(/boucle/i);
  await dialog.getByRole("button", { name: "Fermer", exact: true }).last().click();

  // Fiche sans clip : le front squat a reçu sa vidéo au lot quadriceps, donc on
  // éprouve le repli animé sur une fiche encore sans vidéo.
  const fallback = await findCard(page, "Clamshell à l'élastique");
  await expect(fallback.locator("video")).toHaveCount(0);
  await expect(fallback.locator("img")).toHaveAttribute("src", "/thumbs/491a14439fa13d26.webp");
  await expect.poll(() => fallback.locator("img").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await fallback.click();
  await expect(page.getByRole("dialog", { name: "Clamshell à l'élastique", exact: true }).locator(".movement-media")).toHaveAttribute("src", "/media/491a14439fa13d26.gif");
  expect(errors).toEqual([]);
});

test("mouvement réduit : poster vidéo, pas de lecture automatique ; retour à la vidéo ensuite", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLibrary(page);
  const button = await findCard(page, "Squat au poids du corps");
  const video = button.locator("video");
  await expect(video).toHaveAttribute("poster", "/videos/posters/squat-au-poids-du-corps.jpg");
  await expect(video).not.toHaveAttribute("src", /.+/);
  expect(await video.evaluate(v => v.paused)).toBe(true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(video).toHaveAttribute("src", "/videos/squat-au-poids-du-corps.mp4");
});

test("les vidéos avec geste imparfait affichent leur réserve, et un échec vidéo conserve le guide", async ({ page }) => {
  await page.route("**/videos/squat-au-poids-du-corps.mp4", route => route.abort());
  await openLibrary(page);
  const corrected = await findCard(page, "Élévations latérales haltères — myo-reps");
  await expect(corrected.locator("video")).toHaveAttribute("src", "/videos/elevations-laterales-halteres-myo-reps.mp4");
  await expect(corrected.locator("..").locator(".library-video-warning")).toContainText(/buste penché/i);
  const failed = await findCard(page, "Squat au poids du corps");
  await expect(failed.locator("video")).toHaveCount(0);
  // La fiche a un clip : si la vidéo échoue, on ne ressuscite pas un GIF retiré
  // et on ne montre pas l'anatomie à la place du clip. La carte garde l'image
  // du clip, son poster, et reste annoncée comme filmée.
  await expect(failed.locator("img")).toHaveAttribute("src", "/videos/posters/squat-au-poids-du-corps.jpg");
  await expect(failed.locator(".visual-label")).toHaveText("DÉMONSTRATION · AVEC CONSIGNE");
});


test("sur téléphone, une carte filmée montre l'image de son clip, jamais l'anatomie", async ({ page }) => {
  await openLibrary(page);
  // On passe en largeur téléphone après l'ouverture : la barre latérale y est
  // repliée, mais c'est la grille des cartes qu'on éprouve ici.
  await page.setViewportSize({ width: 390, height: 844 });
  const cards = page.locator(".exercise-library .exercise-card");
  await expect(cards.first()).toBeVisible();
  const total = await cards.count();
  let filmed = 0;
  for (let index = 0; index < Math.min(total, 18); index += 1) {
    const card = cards.nth(index);
    const visual = card.locator(".exercise-card-visual");
    const hasVideo = (await visual.locator("video").count()) > 0;
    if (!hasVideo) {
      // Fiche sans clip : GIF ou anatomie, jamais une étiquette de démonstration.
      await expect(visual.locator(".visual-label")).not.toHaveText(/DÉMONSTRATION/);
      continue;
    }
    filmed += 1;
    await expect(visual.locator(".visual-label")).toHaveText("DÉMONSTRATION · AVEC CONSIGNE");
    await expect(visual.locator("img")).toHaveCount(0);
    const poster = await visual.locator("video").getAttribute("poster");
    expect(poster).toMatch(/^\/videos\/posters\/.+\.jpg$/);
    const decoded = await visual.locator("video").evaluate(
      v => new Promise(resolve => {
        const probe = new Image();
        probe.onload = () => resolve(probe.naturalWidth);
        probe.onerror = () => resolve(0);
        probe.src = v.poster;
      }),
    );
    expect(decoded).toBeGreaterThan(0);
  }
  expect(filmed).toBeGreaterThan(5);
});

test("les vidéos hors écran libèrent leur source et reprennent quand on revient", async ({ page }) => {
  await openLibrary(page);
  const video = page.locator(".exercise-library video.library-video-preview").first();
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("src", /\/videos\/.+\.mp4/);
  await page.getByRole("button", { name: "Afficher 24 exercices supplémentaires" }).scrollIntoViewIfNeeded();
  await expect(video).not.toHaveAttribute("src", /.+/);
  expect(await video.evaluate(v => v.paused)).toBe(true);
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("src", /\/videos\/.+\.mp4/);
});

test("ischios reçus : vidéos distinctes et réserves visibles dans la bibliothèque et les fiches", async ({ page }) => {
  await openLibrary(page);
  for (const [name, src, warning] of [
    ["Soulevé de terre roumain unilatéral haltère", "/videos/roumain-unilateral-un-haltere.mp4", /haltère.*plus clairement visible/i],
    ["Back extension horizontal", "/videos/back-extension-horizontal.mp4", /Ne copiez pas l'extension/i],
    ["Leg curl allongé, pieds fléchis", "/videos/leg-curl-allonge-pieds-flechis.mp4", /rouleau semble se détacher/i],
    ["Glute ham raise", "/videos/glute-ham-raise.mp4", /appuis des deux genoux et chevilles/i],
    ["Leg curl allongé, pieds pointés", "/videos/leg-curl-allonge-pieds-pointes.mp4", /liaison du rouleau/i],
    ["Leg curl allongé, 1 1/4 en haut", "/videos/leg-curl-allonge-un-quart-en-haut.mp4", /deux montées et descentes complètes/i],
  ]) {
    const button = await findCard(page, name);
    await expect(button.locator("video")).toHaveAttribute("src", src);
    await expect(button.locator("..").locator(".library-video-warning")).toContainText(warning);
    await button.click();
    const dialog = page.getByRole("dialog", { name, exact: true });
    await expect(dialog.locator(".movement-video")).toHaveAttribute("src", src);
    await expect(dialog.locator(".movement-coaching-note")).toContainText(warning);
    await expect(dialog.getByRole("button", { name: "Écouter le descriptif" })).toBeVisible();
    await dialog.getByRole("button", { name: "Fermer", exact: true }).last().click();
  }
});

test("ischios debout : vidéos et consignes distinctes pour les deux fiches de soulevé de terre", async ({ page }) => {
  await openLibrary(page);
  for (const [name, src, warning] of [
    ["Leg curl debout", "/videos/leg-curl-debout.mp4", /boucle saute/i],
    ["Soulevé de terre", "/videos/souleve-de-terre-conventionnel.mp4", /pause de deux secondes/i],
    ["Soulevé de terre — test 1RM", "/videos/souleve-de-terre-conventionnel.mp4", /pas une charge maximale/i],
  ]) {
    const button = await findCard(page, name);
    await expect(button.locator("video")).toHaveAttribute("src", src);
    await expect(button.locator("..").locator(".library-video-warning")).toContainText(warning);
    await button.click();
    const dialog = page.getByRole("dialog", { name, exact: true });
    await expect(dialog.locator(".movement-video")).toHaveAttribute("src", src);
    await expect(dialog.locator(".movement-coaching-note")).toContainText(warning);
    await expect(dialog.getByRole("button", { name: "Écouter le descriptif" })).toBeVisible();
    await dialog.getByRole("button", { name: "Fermer", exact: true }).last().click();
  }
});
