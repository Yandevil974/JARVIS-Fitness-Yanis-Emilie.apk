import { test, expect } from "@playwright/test";
import { startSourceWorkout } from "./helpers.js";
// Faux téléphone : Capacitor accepte une plate-forme fournie par la page.
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.calls = [];
    window.files = {};
    const log = (name, result) => async (o) => {
      window.calls.push([name, o ? JSON.parse(JSON.stringify(o)) : null]);
      return typeof result === "function" ? result(o) : result;
    };
    window.CapacitorCustomPlatform = { name: "android" };
    const plugins = {
        SessionGuard: { keepAwake: log("keepAwake"), startTimer: log("startTimer"), stopTimer: log("stopTimer") },
        JarvisSpeech: { speak: log("speak"), stop: log("stop") },
        JarvisBackup: { readBundled: log("bundled", {}) },
        YanisBridge: { publish: log("publish"), callYanis: log("callYanis", () => ({ state: window.yanis || "called" })), takePending: log("takePending", () => { const urls = window.waiting || []; window.waiting = []; return { urls }; }), addListener: null },
        LocalNotifications: {
          checkPermissions: log("check", () => ({ display: window.asked ? "granted" : "prompt" })),
          requestPermissions: log("request", () => { window.asked = true; return { display: "granted" }; }),
          createChannel: log("channel"), getPending: log("pending", { notifications: [{ id: 5 }] }),
          cancel: log("cancel"), schedule: log("schedule", { notifications: [] }),
        },
        Filesystem: {
          readFile: async ({ path }) => { if (!(path in window.files)) throw new Error("absent"); return { data: window.files[path] }; },
          writeFile: log("write", (o) => { window.files[o.path] = o.data; return { uri: "file://" + o.path }; }),
          stat: async ({ path }) => ({ size: (window.files[path] || "").length }),
          readdir: async () => ({ files: Object.keys(window.files).filter((f) => f.startsWith("Yanis Fitness/")).map((f) => ({ name: f.slice(14) })) }),
          deleteFile: log("delete"),
        },
        BluetoothLe: {
          initialize: log("ble-init"), isEnabled: async () => ({ value: true }), isLocationEnabled: async () => ({ value: true }),
          setDisplayStrings: async () => {}, requestDevice: log("ble-request", { deviceId: "AA", name: "Polar H10" }),
          connect: log("ble-connect"), startNotifications: log("ble-start"), stopNotifications: async () => {}, disconnect: log("ble-disconnect"),
          read: async () => ({ value: "55" }), addListener: null, removeListener: async () => {},
        },
        App: { addListener: async () => ({ remove() {} }) },
        Haptics: { notification: log("haptic") }, Preferences: { get: async () => ({ value: null }), set: async () => {} },
    };
    // Même contrat que le vrai pont : méthodes annoncées, puis appelées par nom.
    window.Capacitor = {
      PluginHeaders: Object.entries(plugins).map(([name, methods]) => ({
        name,
        methods: Object.keys(methods).map((m) => ({ name: m, rtype: m === "addListener" ? "callback" : "promise" })),
      })),
      nativePromise: (name, method, options) => plugins[name][method](options),
      nativeCallback: (name, method, options, callback) => {
        if (options?.eventName) window.listeners = { ...window.listeners, [options.eventName]: callback };
        return Promise.resolve("1");
      },
    };
  });
});
const calls = (page, name) => page.evaluate((n) => window.calls.filter(([c]) => c === n).map(([, o]) => o), name);
test("séance : écran allumé", async ({ page }) => {
  await page.goto("/");
  await startSourceWorkout(page);
  await expect.poll(async () => (await calls(page, "keepAwake")).at(-1)).toEqual({ on: true });
});
test("cardio guidé : toutes les étapes sont programmées, la pause arrête le service", async ({ page }) => {
  await page.goto("/");
  await page.locator(".mobile-nav").getByRole("button", { name: "Autres modules" }).click();
  await page.locator(".sidebar").getByRole("button", { name: "Cardio & piscine", exact: true }).click();
  await page.locator(".modality-grid button", { hasText: "Course" }).click();
  await page.getByRole("button", { name: "Lancer le cardio guidé" }).click();
  await expect.poll(async () => (await calls(page, "startTimer")).length).toBeGreaterThan(0);
  const first = (await calls(page, "startTimer"))[0];
  expect(first.cues.length).toBeGreaterThan(1);
  expect(first.cues.at(-1).text).toBe("Protocole terminé.");
  for (let i = 1; i < first.cues.length; i += 1) expect(first.cues[i].at).toBeGreaterThan(first.cues[i - 1].at);
  await page.getByRole("button", { name: /pause/i }).first().click();
  await expect.poll(async () => (await calls(page, "stopTimer")).length).toBe(1);
  await expect.poll(async () => (await calls(page, "keepAwake")).at(-1)).toEqual({ on: false });
});
test("rappels demandés une fois puis programmés depuis le planning", async ({ page }) => {
  await page.goto("/");
  await expect.poll(async () => (await calls(page, "schedule")).length, { timeout: 15000 }).toBeGreaterThan(0);
  const [{ notifications }] = await calls(page, "schedule");
  expect(notifications.length).toBeGreaterThan(0);
  for (const n of notifications) {
    expect(n.channelId).toBe("rappels");
    expect(new Date(n.schedule.at).getTime()).toBeGreaterThan(Date.now());
  }
  expect(await calls(page, "cancel")).toEqual([{ notifications: [{ id: 5 }] }]);
  await page.reload();
  await page.waitForTimeout(4000);
  expect(await calls(page, "request")).toEqual([]);
});
test("sauvegarde automatique écrite dans Documents, sans clé de service, affichée dans Profil", async ({ page }) => {
  await page.addInitScript(() => { window.asked = true; });
  await page.goto("/");
  await expect(page.locator(".page")).toBeVisible();
  await page.waitForTimeout(9500);
  expect((await calls(page, "write")).filter((w) => w.directory === "DOCUMENTS")).toEqual([]);
  await page.locator(".mobile-nav").getByRole("button", { name: "Autres modules" }).click();
  await page.locator(".sidebar").getByRole("button", { name: "Données & paramètres" }).click();
  await expect(page.getByRole("heading", { name: "Sauvegarde automatique" })).toBeVisible();
  await page.getByRole("button", { name: "Sauvegarder maintenant" }).click();
  await expect.poll(async () => (await calls(page, "write")).filter((w) => w.directory === "DOCUMENTS").length).toBe(1);
  const [file] = (await calls(page, "write")).filter((w) => w.directory === "DOCUMENTS");
  expect(file.path).toMatch(/^Yanis Fitness\/sauvegarde-\d{4}-\d{2}-\d{2}\.json$/);
  expect(JSON.parse(file.data).profiles.elite).toBeTruthy();
  await expect(page.getByText(/Dernière copie/)).toBeVisible();
  await page.screenshot({ path: "/tmp/sauvegarde.png", fullPage: true });
});

test("ceinture : connexion, pouls en direct pendant le chrono, reprise si le signal coupe", async ({ page }) => {
  await page.goto("/");
  await page.locator(".mobile-nav").getByRole("button", { name: "Autres modules" }).click();
  await page.locator(".sidebar").getByRole("button", { name: "Mon profil", exact: true }).click();
  await page.getByRole("tab", { name: "Matériel & préférences" }).click();
  await page.getByRole("button", { name: "Connecter un capteur" }).click();
  await expect(page.getByText("Polar H10").first()).toBeVisible();
  expect((await calls(page, "ble-init"))[0]).toEqual({ androidNeverForLocation: true });
  await page.evaluate(() => {
    const key = Object.keys(window.listeners).find((k) => k.startsWith("notification|"));
    window.beat = setInterval(() => window.listeners[key]({ value: "00 8a" }), 500);
  });
  await expect(page.locator(".bpm-value")).toHaveText("138");
  await page.locator(".mobile-nav").getByRole("button", { name: "Autres modules" }).click();
  await page.locator(".sidebar").getByRole("button", { name: "Cardio & piscine", exact: true }).click();
  await page.getByRole("button", { name: "Lancer le cardio guidé" }).click();
  await expect(page.locator(".heart-chip strong")).toHaveText("138");
  await page.screenshot({ path: "/tmp/ceinture.png" });
  await page.evaluate(() => {
    clearInterval(window.beat);
    window.listeners[Object.keys(window.listeners).find((k) => k.startsWith("disconnected|"))]({});
  });
  await expect(page.locator(".heart-chip strong")).toHaveText("—");
  await expect.poll(async () => (await calls(page, "ble-connect")).length, { timeout: 15000 }).toBeGreaterThan(1);
});

test("YANIS au coach : série notée, charge gardée, proposition de Claude acceptée puis annulée", async ({ page }) => {
  await page.goto("/");
  await startSourceWorkout(page);
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  let n = 0;
  const send = async (query) => {
    const id = `essai-${++n}`;
    await page.evaluate(([i, q]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${q}` }), [id, query]);
    let got;
    await expect.poll(async () => {
      got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id);
      return !!got;
    }).toBe(true);
    return got;
  };
  const spoken = (await calls(page, "speak")).length;
  const set = await send("do=set&reps=10&kg=40&feel=easy");
  expect(set.ok, set.text).toBe(true);
  expect(set.text).toMatch(/Série 1 sur \d notée/);
  expect((await calls(page, "speak")).length, "Fitness ne parle pas en même temps que YANIS").toBe(spoken);
  await page.waitForTimeout(500);
  expect((await send("do=set&kg=40")).ok).toBe(false);
  expect((await send("do=light")).ok, "séance déjà commencée").toBe(false);
  const json = encodeURIComponent(JSON.stringify({ title: "Deux semaines de maintien", why: "Tu en as besoin.", changes: [{ type: "phase", kind: "maintain", weeks: 2 }, { type: "effacer" }] }));
  const got = await send(`do=claude&json=${json}`);
  expect(got.ok, got.text).toBe(true);
  await expect(page.getByRole("heading", { name: "Deux semaines de maintien" })).toBeVisible();
  await page.screenshot({ path: "/tmp/shots/claude.png", fullPage: true });
  expect((await send("do=answer&target=claude&yes=1")).ok).toBe(true);
  await expect(page.getByText("Dernier changement")).toBeVisible();
  expect((await send("do=undo")).text).toMatch(/J'ai annulé : Deux semaines de maintien/);
  let report;
  await expect.poll(async () => {
    report = (await calls(page, "publish")).filter((c) => c.kind === "coach").map((c) => JSON.parse(c.json)).at(-1);
    return report?.workout?.exercise || "";
  }).not.toBe("");
  expect(report.muscles.length).toBeGreaterThan(5);
});
test("YANIS au coach : une proposition reçue appli fermée arrive à l'ouverture, une seule fois", async ({ page }) => {
  await page.addInitScript(() => {
    const json = encodeURIComponent(JSON.stringify({ title: "Plus d'épaules", why: "Elles stagnent.", changes: [{ type: "muscle", key: "epaules", sets: 2 }] }));
    const url = `yanisfit://cmd/coach?id=attente-1&do=claude&json=${json}`;
    window.waiting = [url, url];
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Plus d'épaules" })).toBeVisible();
  await page.waitForTimeout(800);
  expect((await calls(page, "publish")).filter((c) => c.kind === "result").length).toBe(1);
  await page.getByRole("button", { name: "Oui, on y va" }).click();
  await expect(page.getByText("Dernier changement")).toBeVisible();
});

test("YANIS au coach : le programme de Claude s'affiche, s'installe après un oui, l'ancien se reprend", async ({ page }) => {
  const { answer } = await import("./fixtures-claude-program.mjs");
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  const send = async (id, q) => {
    await page.evaluate(([i, x]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${x}` }), [id, q]);
    let got;
    await expect.poll(async () => { got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id); return !!got; }).toBe(true);
    return got;
  };
  expect((await send("prog-1", "do=rm&lift=bench&kg=100")).ok).toBe(true);
  expect((await send("prog-2", "do=wish&days=5&avoid=rien")).ok).toBe(true);
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/open?page=coach" }));
  await page.locator(".coach-page").getByText("Programme", { exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Il me manque" })).toBeVisible();
  await page.screenshot({ path: "/tmp/shots/prog-preparer.png", fullPage: true });
  await expect.poll(async () => (await calls(page, "publish")).some((c) => c.kind === "program" && c.json.length < 60000 && c.json.includes("GB Performance"))).toBe(true);
  const got = await send("prog-3", `do=program&json=${encodeURIComponent(JSON.stringify(answer()))}`);
  expect(got.ok, got.text).toBe(true);
  await expect(page.getByRole("heading", { name: "Ma semaine type" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Mes repas" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.waitForTimeout(400);
  await page.screenshot({ path: "/tmp/shots/prog-claude.png", fullPage: true });
  // « Mon programme » montre celui qui attend un oui, jamais l'ancien.
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/open?page=dashboard" }));
  await expect(page.getByRole("button", { name: /Oui, je commence/ })).toHaveCount(0);
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/open?page=program" }));
  await page.getByRole("button", { name: /Oui, je commence/ }).click();
  await expect(page.getByRole("heading", { name: "Mon programme d'origine" })).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "/tmp/shots/prog-mes.png", fullPage: true });
  await page.getByText("Vue du cycle", { exact: true }).first().click();
  await expect(page.getByText("Sèche douce")).toBeVisible();
  await page.getByText("Mes programmes", { exact: true }).first().click();
  await page.getByRole("button", { name: "Reprendre où j'en étais" }).click();
  await page.getByRole("button", { name: "Oui, je change" }).click();
  await expect(page.locator(".coach-card-main h2")).toHaveText("Mon programme d'origine");
  expect((await send("prog-4", "do=switch&which=claude")).ok).toBe(true);
});

test("YANIS coach complet : il écrit le bilan 1RM, le guide, l'enregistre, puis annule et corrige", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  let n = 0;
  const send = async (q) => {
    const id = `total-${++n}`;
    await page.evaluate(([i, x]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${x}` }), [id, q]);
    let got;
    await expect.poll(async () => { got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id); return !!got; }).toBe(true);
    await page.waitForTimeout(450);
    return got;
  };
  const j = (e) => encodeURIComponent(JSON.stringify(e)), ask = j([{ do: "rm_session", date: "aujourd'hui", replace: true, lifts: ["bench", "curl"] }]);
  const dry = await send(`do=edit&dry=1&json=${ask}`);
  expect(dry.ok, dry.text).toBe(true); expect(dry.text).toContain("bilan 1RM");
  expect((await send(`do=edit&json=${ask}`)).ok).toBe(true);
  await expect(page.locator(".page").getByText("Votre semaine complète")).toBeVisible();
  const go = await send("do=start&name=bilan%201rm");
  expect(go.ok, go.text).toBe(true); expect(go.text).toMatch(/C'est parti : Bilan 1RM.*Échauffement 1/);
  await expect(page.getByText("MODE SÉANCE")).toBeVisible();
  expect((await send("do=set&reps=8&kg=40&feel=easy")).text).toMatch(/Échauffement suivant/);
  await page.screenshot({ path: "/tmp/shots/rm.png", fullPage: true });
  expect((await send("do=go&to=skip_rest")).ok).toBe(true);
  await send("do=set&reps=4&kg=60&feel=easy");
  expect((await send("do=set&reps=2&kg=75&feel=right")).text).toMatch(/Premier essai/);
  expect((await send("do=set&reps=3&kg=85&feel=right")).text).toMatch(/Essai suivant/);
  const stop = await send("do=set&reps=2&kg=90&feel=hard");
  expect(stop.text).toMatch(/On s'arrête là.*1RM noté : 96 kilos.*Curl barre/);
  expect((await send("do=fix&reps=3")).text).toMatch(/C'est corrigé.*3 fois à 90/);
  await send("do=set&reps=8&kg=20&feel=right"); await send("do=set&reps=4&kg=30&feel=right"); await send("do=set&reps=2&kg=35&feel=right");
  expect((await send("do=set&failed=1")).text).toMatch(/Pas de 1RM noté/);
  let live;
  await expect.poll(async () => { live = (await calls(page, "publish")).filter((c) => c.kind === "coach").map((c) => JSON.parse(c.json)).at(-1)?.live; return live?.finished; }).toBe(true);
  // Un signe de présence ne publie rien : il ne doit pas écraser la réponse à une vraie commande.
  const before = (await calls(page, "publish")).filter((c) => c.kind === "result").length;
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/coach?do=presence&id=presence1&on=1" }));
  await page.waitForTimeout(300);
  expect((await calls(page, "publish")).filter((c) => c.kind === "result").length).toBe(before);
  const end = await send("do=finish&rpe=8");
  expect(end.text).toMatch(/Séance enregistrée.*Développé couché barre, 99 kilos/);
  expect((await send(`do=edit&json=${j([{ do: "note", text: "Préfère le soir" }])}`)).ok).toBe(true);
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/open?page=coach" }));
  await expect(page.getByText("Préfère le soir", { exact: true })).toBeVisible();
  expect((await send("do=undo")).text).toMatch(/J'ai annulé : Je note dans ton carnet/);
});

test("YANIS au coach : la construction commence tout de suite, le plan affiché suit", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-26T11:00:00+04:00") });
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/coach?id=depart-1&do=build" }));
  await expect.poll(async () => (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === "depart-1")?.text || "").toMatch(/lundi 28 décembre, pour 12 semaines/);
  await page.clock.runFor(3000);
  await expect.poll(async () => (await calls(page, "publish")).filter((c) => c.kind === "coach").map((c) => JSON.parse(c.json)).at(-1)?.program?.steps?.[0]?.weeks).toBe(12);
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/open?page=coach" }));
  await page.clock.runFor(1000);
  await page.getByRole("tab", { name: "Plan" }).or(page.getByRole("button", { name: "Plan", exact: true })).first().click();
  const steps = page.locator(".coach-steps li");
  await expect(steps.first()).toContainText("Construction");
  await expect(page.locator(".coach-steps")).not.toContainText("Réglage");
  await page.screenshot({ path: "/tmp/shots/plan.png" });
});

test("série avec YANIS : relue, notée après le oui, ressenti une fois par exercice, chrono parlé", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("JARVIS", { exact: false })).toHaveCount(0);
  await expect(page.locator(".mobile-nav").getByRole("button", { name: "Mon coach" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  let n = 0;
  const send = async (query) => {
    const id = `serie-${++n}`;
    await page.evaluate(([i, q]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${q}` }), [id, query]);
    let got;
    await expect.poll(async () => {
      got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id);
      return !!got;
    }).toBe(true);
    return got;
  };
  // Une séance simple : quatre séries puis l'exercice suivant.
  const made = await send(`do=edit&json=${encodeURIComponent(JSON.stringify([{ do: "session", date: "aujourd'hui", name: "Essai", ex: [["curl marteau", 4, "8-10", 60, ""], ["élévations latérales assises", 3, "12-15", 60, ""]], replace: true }]))}`);
  expect(made.ok, made.text).toBe(true);
  const go = await send("do=start&name=Essai");
  expect(go.ok, go.text).toBe(true);
  await expect(page.getByText("Série 1 sur 4").first()).toBeVisible();
  await expect(page.getByText(/RPE|RIR/)).toHaveCount(0);
  await expect(page.getByText("Cet exercice, c'était comment ?")).toHaveCount(0);
  // Relue, affichée en grand, pas notée.
  const seen = await send("do=set&reps=10&kg=14&dry=1");
  expect(seen.text).toMatch(/série 1 sur 4 : 10 répétitions à 14 kilos/i);
  await expect(page.locator(".yanis-ask")).toContainText("10 répétitions à 14 kilos");
  await page.screenshot({ path: "/tmp/shots/oui.png", fullPage: true });
  await expect(page.locator(".logged-sets")).toHaveCount(0);
  // Non : l'écran se vide, rien n'est noté.
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/coach?id=presence1&do=presence&on=1&clear=1" }));
  await expect(page.locator(".yanis-ask")).toHaveCount(0);
  for (let i = 1; i <= 4; i++) {
    await send("do=set&reps=10&kg=14&dry=1");
    const r = await send("do=set&reps=10&kg=14&feel=easy".replace(i < 4 ? "" : "&feel=easy", ""));
    expect(r.text).toMatch(new RegExp(`Série ${i} sur 4 notée`));
    if (i < 4) expect(r.text).not.toMatch(/comment/); else expect(r.text).toMatch(/c'était comment \? Facile, juste ou dur/);
    await expect(page.locator(".yanis-ask")).toHaveCount(0);
    await page.waitForTimeout(450);
  }
  await expect(page.locator(".feel-ask")).toContainText("c'était comment ?");
  await page.screenshot({ path: "/tmp/shots/ressenti.png", fullPage: true });
  // Fitness n'a plus de voix.
  await page.evaluate(() => window.listeners.yanisCommand({ url: "yanisfit://cmd/coach?id=presence2&do=presence&on=1" }));
  const before = (await calls(page, "speak")).map((c) => c.text);
  expect(before.filter((t) => !/minute|secondes|^[1-5]$|reparti/.test(t))).toEqual([]);
  const feel = await send("do=feel&feel=right");
  expect(feel.text).toMatch(/^Juste.*Ensuite : /);
  await expect(page.locator(".feel-ask")).toHaveCount(0);
  await expect(page.locator(".exercise-stage-head h2")).not.toContainText("Curl marteau");
  expect((await send("do=feel&feel=right")).ok).toBe(false);
  expect((await send("do=load&kg=16&dry=1")).text).toMatch(/passer à 16 kilos/);
  await send("do=load&kg=16");
  await expect(page.getByLabel("Charge réalisée")).toHaveValue("16");
  expect((await calls(page, "speak")).length).toBe(0);
});

test("YANIS tient le chrono : passer, pause, reprendre, arrêter ; la série referme l'échauffement", async ({ page }) => {
  await page.goto("/");
  await startSourceWorkout(page);
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  let n = 0;
  const send = async (query) => {
    const id = `chrono-${++n}`;
    await page.evaluate(([i, q]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${q}` }), [id, query]);
    let got;
    await expect.poll(async () => !!(got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id))).toBe(true);
    await page.waitForTimeout(450);
    return got;
  };
  const report = async () => { await page.waitForTimeout(1100); await expect.poll(async () => (await calls(page, "publish")).some((c) => c.kind === "coach")).toBe(true); return JSON.parse((await calls(page, "publish")).filter((c) => c.kind === "coach").at(-1).json); };
  await send("do=go&to=warmup");
  expect((await report()).drill.steps.length).toBeGreaterThan(1);
  expect((await send("do=go&to=next")).text).toMatch(/^On passe à : /);
  expect((await send("do=go&to=pause")).ok).toBe(true);
  expect((await report()).drill).toBeUndefined();
  expect((await send("do=go&to=resume")).text).toMatch(/repart/);
  const set = await send("do=set&reps=10&kg=20");
  expect(set.ok, set.text).toBe(true);
  const after = await report();
  expect(after.drill).toBeUndefined(); expect(after.live.made).toBe(1);
  await expect(page.locator(".timer-modal")).toHaveCount(0);
  await send("do=go&to=warmup");
  expect((await send("do=go&to=stop")).text).toMatch(/arrêté/);
  const fix = encodeURIComponent(JSON.stringify([{ do: "fix_set", reps: 8 }]));
  expect((await send(`do=edit&json=${fix}`)).ok).toBe(true);
  await send("do=finish&discard=1");
  expect((await send("do=cardio&kind=hiit&minutes=15")).text).toMatch(/C'est lancé/);
  expect((await report()).drill.title).toMatch(/HIIT/);
  expect((await send("do=go&to=stop")).ok).toBe(true);
});

test("séance validée par erreur : rouverte, reprise au bon exercice, prescrit et réalisé visibles", async ({ page }) => {
  await page.goto("/");
  await startSourceWorkout(page);
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  let n = 0;
  const send = async (query) => {
    const id = `ouvre-${++n}`;
    await page.evaluate(([i, q]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${q}` }), [id, query]);
    let got;
    await expect.poll(async () => !!(got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id))).toBe(true);
    await page.waitForTimeout(500);
    return got;
  };
  const report = async () => { await page.waitForTimeout(1200); return JSON.parse((await calls(page, "publish")).filter((c) => c.kind === "coach").at(-1).json); };
  expect((await send("do=set&reps=10&kg=20")).ok).toBe(true);
  expect((await send("do=complete")).ok).toBe(true);
  expect((await report()).live.made).toBeGreaterThan(1);
  expect((await send("do=undo")).ok).toBe(true);
  expect((await report()).live.made).toBe(1);
  await send("do=complete");
  await send("do=finish");
  const h = (await report()).history[0];
  expect(h.ex[0].planned).toMatch(/×/); expect(h.ex.some((e) => e.auto)).toBe(true);
  const json = encodeURIComponent(JSON.stringify([{ do: "reopen", resume: true }]));
  const seen = await send(`do=edit&dry=1&json=${json}`);
  expect(seen.ok, seen.text).toBe(true);
  expect((await send(`do=edit&json=${json}`)).text).toMatch(/On reprend à/);
  expect((await report()).live.made).toBe(1);
  await send("do=finish");
  await page.locator(".history-exercises, details summary").first().click();
  await expect(page.getByText(/Prescrit : .*Réalisé : /).first()).toBeVisible();
  await page.screenshot({ path: "/tmp/w/hist.png" });
});

test("la séance s'enchaîne : échauffement, musculation avec vidéo au repos, étirements, séance validée", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto("/");
  await startSourceWorkout(page);
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  let n = 0;
  const send = async (query) => {
    const id = `suite-${++n}`;
    await page.evaluate(([i, q]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${q}` }), [id, query]);
    let got;
    await expect.poll(async () => !!(got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id))).toBe(true);
    await page.waitForTimeout(450);
    return got;
  };
  const report = async () => { await page.waitForTimeout(1300); return JSON.parse((await calls(page, "publish")).filter((c) => c.kind === "coach").at(-1).json); };
  await expect.poll(async () => (await calls(page, "publish")).filter((c) => c.kind === "coach" && JSON.parse(c.json).live).length).toBeGreaterThan(0);
  const first = await report();
  expect(first.live.warm).toBe(false); expect(first.openedAt).toBeGreaterThan(0);
  await send("do=go&to=warmup");
  const steps = (await report()).drill.steps.length;
  let last;
  for (let i = 0; i < steps; i++) last = await send("do=go&to=next");
  expect(last.text).toMatch(/terminé\. .*série 1 sur/);
  expect((await report()).live.warm).toBe(true);
  await expect(page.locator(".timer-modal")).toHaveCount(0);
  // Dans un enchaînement de deux exercices, le repos vient après le second.
  for (let i = 0; i < 4 && !(await page.locator(".floating-timer").count()); i++) expect((await send("do=set&reps=10&kg=20")).ok).toBe(true);
  const made = (await report()).live.made;
  await page.locator(".floating-timer").click();
  await expect(page.locator(".timer-modal video").first()).toBeVisible();
  await expect(page.locator(".timer-modal .timer-step-visual img")).toHaveCount(0);
  await page.screenshot({ path: "/tmp/w/repos.png" });
  // Il reste des séries : les étirements ne closent rien.
  await send("do=go&to=stop");
  await send("do=go&to=stretch");
  const k = (await report()).drill.steps.length;
  for (let i = 0; i < k; i++) await send("do=go&to=next");
  expect((await report()).live.made).toBe(made);
  // Tout est fait : la fin des étirements valide la séance.
  const text = (await send("do=complete")).text, missing = (text.split("Il me manque la charge pour : ")[1] || "").replace(/\.$/, "").split(", ").filter(Boolean);
  if (missing.length) await send(`do=complete&json=${encodeURIComponent(JSON.stringify(missing.map((exercise) => ({ exercise, kg: 20 }))))}`);
  expect((await report()).live.finished).toBe(true);
  await send("do=go&to=stretch");
  // Le temps passe tout seul : personne ne touche l'écran ni ne dit « suivant ».
  expect((await report()).drill.steps.length).toBeGreaterThan(1);
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 3600000; });
  await expect.poll(async () => JSON.parse((await calls(page, "publish")).filter((c) => c.kind === "coach").at(-1).json).live, { timeout: 15000 }).toBeNull();
  const end = await report();
  expect(end.live).toBeNull(); expect(end.history[0].status).toBe("completed"); expect(end.history[0].id).toBe(first.live.id);
});

test("un chrono sans YANIS l'appelle, et le rappelle s'il est coupé", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  await page.waitForTimeout(1500);
  const before = (await calls(page, "callYanis")).length;
  await startSourceWorkout(page);
  await expect.poll(async () => (await calls(page, "callYanis")).length).toBeGreaterThan(before);
  const n = (await calls(page, "callYanis")).length;
  await expect.poll(async () => (await calls(page, "callYanis")).length, { timeout: 15000 }).toBeGreaterThan(n);
});

test("piscine : le temps passe seul, YANIS sait qu'elle est finie, la voix l'enregistre", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => !!window.listeners?.yanisCommand)).toBe(true);
  const send = async (id, query) => {
    await page.evaluate(([i, q]) => window.listeners.yanisCommand({ url: `yanisfit://cmd/coach?id=${i}&${q}` }), [id, query]);
    let got;
    await expect.poll(async () => !!(got = (await calls(page, "publish")).filter((c) => c.kind === "result").map((c) => JSON.parse(c.json)).find((r) => r.id === id))).toBe(true);
    return got;
  };
  const coach = async () => JSON.parse((await calls(page, "publish")).filter((c) => c.kind === "coach").at(-1)?.json || "{}");
  expect((await send("pool-1", "do=cardio&kind=aqua%20tabata&level=1")).text).toMatch(/C'est lancé/);
  await expect.poll(async () => (await coach()).drill?.steps.length || 0).toBeGreaterThan(40);
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 3600000; });
  await expect.poll(async () => (await coach()).cardioDone?.minutes || 0, { timeout: 15000 }).toBeGreaterThan(15);
  const r = await send("pool-2", "do=finish");
  expect(r.ok).toBe(true); expect(r.text).toMatch(/enregistré : \d+ minutes/);
  await expect.poll(async () => (await coach()).cardioDone).toBeUndefined();
  expect((await send("pool-3", "do=finish")).ok).toBe(false);
});
