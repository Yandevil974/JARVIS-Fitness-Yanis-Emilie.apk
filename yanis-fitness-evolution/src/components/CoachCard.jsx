import React from "react";
import { useApp } from "../store/AppContext.jsx";
import { Icon, Button } from "./ui.jsx";
import {
  coachActive, coachTimeline, currentBlock, blockWeek, coachGroups, muscleReport, dueReview, nextReview, sequelDue, todayChoice, phaseText,
} from "../engine/coach-plan.js";
import { nextSession } from "../engine/planner.js";
import { today, dateLabel, dayDiff } from "../engine/utils.js";

const long = { day: "numeric", month: "long" };
const nice = (list) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} et ${list.at(-1)}`).toLowerCase();
/** Une phrase vraie, tirée des séries notées. */
export function coachMessage(p, date = today()) {
  const reports = coachGroups(p.id).filter((g) => !g.own).map((g) => muscleReport(p, g, date));
  const names = (k) => reports.filter((r) => r.status === k).map((r) => r.name);
  const up = names("up"), flat = [...names("flat"), ...names("down")];
  const say = (l, one, many) => `${nice(l).replace(/^./, (c) => c.toUpperCase())} : ${l.length > 1 ? many : one}`;
  if (!up.length && !flat.length) return "Note tes séries avec facile, juste ou dur : c'est comme ça que j'apprends à te connaître.";
  return [up.length ? say(up, "ça progresse.", "ça progresse.") : "", flat.length ? say(flat, "ça stagne, je regarde.", "ça stagne, je regarde.") : ""].filter(Boolean).join(" ");
}
export function PhaseBar({ blocks, date = today() }) {
  return (
    <div className="coach-bar" role="img" aria-label="Avancement des phases" style={{ gridTemplateColumns: blocks.map((b) => `${b.weeks}fr`).join(" ") }}>
      {blocks.map((b) => {
        const done = Math.min(100, Math.max(0, (dayDiff(date, b.from) / (b.weeks * 7)) * 100));
        return <i key={b.key}><b style={{ width: `${done}%` }} /></i>;
      })}
    </div>
  );
}
export function TodayChoice() {
  const { p, updateProfile, notify } = useApp();
  const next = nextSession(p);
  if (!coachActive(p) || p.workout || next?.date !== today()) return null;
  const choice = todayChoice(p) || "planned";
  const pick = (value, text) => {
    updateProfile((q) => { q.coachPlan.today = { date: today(), choice: value }; });
    notify(text, "info");
  };
  return (
    <div className="coach-today">
      <strong>Tu te sens comment ? C'est toi qui choisis.</strong>
      <div role="group" aria-label="Séance d'aujourd'hui">
        {[
          ["planned", "Séance prévue", "Séance prévue gardée."],
          ["light", "Allégée", "Séance allégée pour aujourd'hui."],
          ["origin", "D'origine", "Séance d'origine, sans le coach, pour aujourd'hui."],
        ].map(([value, label, text]) => (
          <button key={value} type="button" aria-pressed={choice === value} className={choice === value ? "active" : ""} onClick={() => pick(value, text)}>{label}</button>
        ))}
      </div>
    </div>
  );
}
export default function CoachCard() {
  const { p, navigate, updateProfile, notify } = useApp();
  const c = p.coachPlan;
  if (!c || c.status === "off") return null;
  if (c.status === "proposed")
    return (
      <section className="coach-card-main" aria-label="Mon coach">
        <small>Mon coach</small>
        <h2>{p.id === "emilie" ? "Fessiers et ventre plus fermes, sans régime" : "Un plan jusqu'à fin juin"}</h2>
        <p>Je peux suivre tes séances, ajuster la charge entre deux séries et te proposer la suite toutes les quatre semaines environ. Rien ne change sans ton oui.</p>
        <Button variant="primary" onClick={() => { updateProfile((q) => { q.coachPlan.status = "active"; }); notify("Le coach est activé pour toi."); }}>Oui, je veux mon coach</Button>
        <button className="coach-link" type="button" onClick={() => navigate("coach", "plan")}>Voir le plan d'abord</button>
      </section>
    );
  const block = currentBlock(p), due = dueReview(p), next = nextReview(p);
  const all = coachTimeline(p), last = all.findIndex((b) => b.kind === "final"), shown = all.slice(0, last + 1);
  const end = all[last]?.to, before = end && today() <= end;
  const applied = block && block.applied !== block.kind;
  const weeks = before ? Math.max(0, Math.ceil(dayDiff(end, today()) / 7)) : 0;
  return (
    <section className="coach-card-main" aria-label="Mon coach">
      <small>{before && p.id === "elite" ? "Cap sur fin juin" : "Mon coach"}</small>
      <h2>{!block ? "Ton coach est prêt" : applied && block.applied === "build" ? phaseText(p.id, "build")[0] : block.name}</h2>
      {before && <PhaseBar blocks={shown} />}
      <p className="coach-small">
        {!block
          ? `On commence le ${dateLabel(c.start, long)}. D'ici là, rien ne change.`
          : `Semaine ${blockWeek(block)} sur ${block.weeks}.${before ? ` ${p.id === "elite" ? "Bilan de fin juin" : "Grand bilan"} dans ${weeks} semaine${weeks > 1 ? "s" : ""}.` : ""}`}
      </p>
      {block && <p>{coachMessage(p)}</p>}
      <TodayChoice />
      {c.draft ? (
        <Button variant="primary" icon="ClipboardCheck" onClick={() => navigate("coach", "program")}>Ton programme est prêt</Button>
      ) : c.claude ? (
        <Button variant="primary" icon="ClipboardCheck" onClick={() => navigate("coach", "review")}>Claude a une proposition</Button>
      ) : due ? (
        <Button variant="primary" icon="ClipboardCheck" onClick={() => navigate("coach", "review")}>Ton bilan est prêt</Button>
      ) : sequelDue(p) ? (
        <Button variant="primary" onClick={() => navigate("coach", "plan")}>Préparer la suite du programme</Button>
      ) : (
        <Button variant="primary" onClick={() => navigate("coach", "muscles")}>Voir mon coach</Button>
      )}
      {!due && next && <p className="coach-small">Prochain bilan le {dateLabel(next, long)}.</p>}
    </section>
  );
}
/** Ce que le coach a changé dans la séance, avant de la lancer. */
export function CoachChanges({ note }) {
  if (!note?.why) return null;
  return (
    <div className="coach-note">
      <Icon name="Sparkles" size={17} />
      <div>
        <strong>{note.why}</strong>
        {note.changes.length > 0 && (
          <details>
            <summary>{note.changes.length} changement{note.changes.length > 1 ? "s" : ""}, voir le détail</summary>
            <ul>{note.changes.map((t) => <li key={t}>{t}</li>)}</ul>
          </details>
        )}
      </div>
    </div>
  );
}
