import { test, expect } from "@playwright/test";
import { STORAGE_KEY } from "../src/app-identity.js";
import { addDays, monday, today } from "../src/engine/utils.js";

test("A confirmed rest week shifts this week and the remaining program by seven days", async ({
  page,
}) => {
  await page.addInitScript((key) => {
    window.__YFE_KEY__ = key;
  }, STORAGE_KEY);
  await page.goto("/");
  await expect(page.locator(".page")).toBeVisible();
  await expect(page.locator(".save-status")).toContainText("Enregistré");

  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Programme", exact: true })
    .click();
  await page.getByRole("tab", { name: "Cette semaine", exact: true }).click();

  const before = await page.evaluate(
    () => JSON.parse(localStorage.getItem(window.__YFE_KEY__)).profiles.elite,
  );
  const weekStart = monday(today());
  await page
    .getByRole("button", { name: "Mettre cette semaine en repos", exact: true })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Mettre cette semaine en repos ?",
  });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("glissent de 7 jours");
  await dialog
    .getByRole("button", {
      name: "Confirmer le décalage de 7 jours",
      exact: true,
    })
    .click();

  await page.waitForFunction((key) => {
    const current = Number(
      document.querySelector(".save-status")?.dataset.revision,
    );
    const raw = localStorage.getItem(key);
    return raw && JSON.parse(raw).updatedAt === current;
  }, STORAGE_KEY);
  const after = await page.evaluate(
    () => JSON.parse(localStorage.getItem(window.__YFE_KEY__)).profiles.elite,
  );
  const byId = new Map(
      after.plan.sessions.map((session) => [session.id, session]),
    ),
    planned = before.plan.sessions.filter(
      (session) => session.status === "planned" && session.date >= weekStart,
    );

  expect(planned.length).toBeGreaterThan(0);
  expect(after.programDeferrals).toHaveLength(1);
  expect(after.programDeferrals[0].weekStart).toBe(weekStart);
  for (const session of planned) {
    expect(byId.get(session.id).date).toBe(addDays(session.date, 7));
    expect(byId.get(session.id).name).toBe(session.name);
    expect(byId.get(session.id).status).toBe("planned");
  }
  await expect(
    page.getByText("Repos · programme décalé", { exact: false }),
  ).toBeVisible();
});

test("A short rest-week request to JARVIS needs confirmation before shifting all planned sessions", async ({
  page,
}) => {
  await page.addInitScript((key) => {
    window.__YFE_KEY__ = key;
  }, STORAGE_KEY);
  await page.goto("/");
  await expect(page.locator(".save-status")).toContainText("Enregistré");
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "JARVIS", exact: true })
    .click();

  const before = await page.evaluate(
    () => JSON.parse(localStorage.getItem(window.__YFE_KEY__)).profiles.elite,
  );
  const weekStart = monday(today());
  await page
    .getByLabel("Votre message à JARVIS")
    .fill("Mets-moi en repos pour la semaine.");
  await page.getByRole("button", { name: "Envoyer à JARVIS" }).click();
  await expect(
    page.getByText(/Je peux mettre cette semaine au repos/),
  ).toBeVisible();
  const confirm = page.getByRole("button", {
    name: "Confirmer le décalage de 7 jours",
    exact: true,
  });
  await expect(confirm).toBeVisible();
  const proposed = await page.evaluate(
    () => JSON.parse(localStorage.getItem(window.__YFE_KEY__)).profiles.elite,
  );
  expect(proposed.programDeferrals).toHaveLength(0);

  await confirm.click();
  await page.waitForFunction((key) => {
    const current = Number(
      document.querySelector(".save-status")?.dataset.revision,
    );
    const raw = localStorage.getItem(key);
    return raw && JSON.parse(raw).updatedAt === current;
  }, STORAGE_KEY);
  const after = await page.evaluate(
    () => JSON.parse(localStorage.getItem(window.__YFE_KEY__)).profiles.elite,
  );
  const byId = new Map(
      after.plan.sessions.map((session) => [session.id, session]),
    ),
    planned = before.plan.sessions.filter(
      (session) => session.status === "planned" && session.date >= weekStart,
    );
  expect(planned.length).toBeGreaterThan(0);
  expect(after.programDeferrals).toHaveLength(1);
  for (const session of planned) {
    expect(byId.get(session.id).date).toBe(addDays(session.date, 7));
    expect(byId.get(session.id).name).toBe(session.name);
  }
});
