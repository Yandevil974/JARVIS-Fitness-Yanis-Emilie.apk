import { test, expect } from "@playwright/test";
import { EXERCISES, ALL_POOL_PROTOCOLS, legacy, RECOVERY_EXERCISES } from "../src/data/library.js";
import { videoFor } from "../src/data/exercise-videos.js";
import { poolStepClip, stepVideoFor } from "../src/data/step-videos.js";

test.use({ viewport: { width: 390, height: 844 } });

// Chaque clip cité par l'appli se décode réellement dans le navigateur.
test("tous les clips de l'appli se lisent", async ({ page }) => {
  test.setTimeout(400_000);
  const clips = new Set(EXERCISES.map((e) => videoFor(e).src));
  for (const e of RECOVERY_EXERCISES) clips.add(stepVideoFor(e.name, "ground").src);
  for (const m of legacy.elite.TABATA_MODES) for (const n of m.exos) clips.add(stepVideoFor(n, "ground").src);
  for (const p of ALL_POOL_PROTOCOLS) for (const l of p.niveaux) l.steps.forEach(([n], i) => clips.add(poolStepClip(n, l.steps.slice(i + 1).map((s) => s[0])).video.src));
  for (const m of ["running", "bike", "elliptical", "rowing"]) clips.add(stepVideoFor("Récupération", m).src);
  await page.goto("/");
  const bad = await page.evaluate(async (list) => {
    const out = [];
    for (const src of list) {
      const v = document.createElement("video");
      v.muted = true; v.src = src;
      const ok = await new Promise((r) => { v.onloadeddata = () => r(v.videoWidth > 0 && v.duration > 1); v.onerror = () => r(false); setTimeout(() => r(false), 15000); });
      if (!ok) out.push(src);
      v.removeAttribute("src"); v.load();
    }
    return out;
  }, [...clips]);
  console.log("clips lus :", clips.size);
  expect(bad).toEqual([]);
});

for (const [label, modality, clip] of [["Course", "running", "cardio-course"], ["Vélo", "bike", "cardio-velo"], ["Elliptique", "elliptical", "cardio-elliptique"], ["Rameur", "rowing", "cardio-rameur"]])
  test(`cardio guidé ${label} : clip de la machine`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/");
    await page.locator(".sidebar").getByRole("button", { name: "Cardio & piscine", exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator(".modality-grid button", { hasText: label }).click();
    await page.getByRole("button", { name: "Lancer le cardio guidé" }).click();
    await expect(page.locator(".timer-modal video").first()).toHaveAttribute("data-clip", new RegExp(clip));
    await page.screenshot({ path: `/tmp/cardio-${modality}.png` });
  });
