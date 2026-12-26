import React, { useState } from "react";
import { useApp } from "../store/AppContext.jsx";
import { Button, Panel } from "./ui.jsx";
import { exerciseById } from "../data/library.js";
import { draftView, installProgram, keptPlans, missingFor, nextStart, recentTests, switchPlan, wishesOf } from "../engine/claude-program.js";
import { programActive, programPhases } from "../engine/program-phase.js";
import { openYanis } from "../platform/yanis-bridge.js";
import { FORCE_BASES } from "../engine/force.js";
import { today, dateLabel, numberLabel } from "../engine/utils.js";

const long = { weekday: "long", day: "numeric", month: "long" }, short = { day: "numeric", month: "short" };
const reps = (e) => (exerciseById(e.id)?.timed ? `${e.sets} × ${e.reps.replace("-", " à ")} s` : `${e.sets} × ${e.reps.includes(",") ? e.reps.replace(/,/g, "-") : e.reps.replace("-", " à ")}`);
function Phases({ phases }) {
  const now = today();
  return (
    <ul className="cp-list">
      {phases.map((x) => (
        <li key={x.from} className="cp-phase">
          <time>{dateLabel(x.from, short)} au {dateLabel(x.to, short)}</time>
          <div><strong>{x.name}{now >= x.from && now <= x.to ? ", en ce moment" : ""}</strong><span>{x.what}</span></div>
        </li>
      ))}
    </ul>
  );
}
export function ClaudePhases() {
  const { p } = useApp();
  return <Panel className="coach-lines"><h2>Les étapes jusqu'au {dateLabel(programPhases(p).at(-1).to, { day: "numeric", month: "long", year: "numeric" })}</h2><Phases phases={programPhases(p)} /></Panel>;
}
export default function ClaudeProgram() {
  const { p } = useApp();
  return p.coachPlan.draft ? <Draft draft={p.coachPlan.draft} /> : <Prepare />;
}
function Prepare() {
  const { p, navigate, notify } = useApp(), w = wishesOf(p), missing = missingFor(p), tests = recentTests(p);
  const goal = p.id === "emilie" ? "Ventre et fessiers plus fermes, sans régime" : "Plus musclé et dessiné fin juin 2027, abdos et biceps en priorité";
  const ask = async () => { if (!(await openYanis())) notify("Ouvre YANIS sur ton téléphone et dis : « Fais mon programme »."); };
  return (
    <>
      <p className="coach-small cp-intro">Dis à YANIS : « Fais mon programme ». Cette page montre ce qui part chez Claude, avec ton accord : ton objectif, tes 1RM, tes progrès, ton matériel, ton âge, ta taille et ton poids.</p>
      <section className="coach-card-main"><small>Mon objectif</small><h2>{goal}</h2></section>
      <Panel className="coach-lines">
        <h2>Mes demandes</h2>
        <ul className="cp-list">
          <li><strong>Départ :</strong> {dateLabel(nextStart(), long)}{w.direct ? ", à fond" : ""}</li>
          <li><strong>Jambes :</strong> incluses, avec des exercices que tu connais</li>
          <li><strong>Semaines légères :</strong> {w.light ? "permises" : "aucune"}</li>
          <li><strong>Rythme :</strong> {w.days} jours par semaine, {w.minutes} minutes au plus</li>
          <li><strong>Repas :</strong> trois repas et une collation{w.avoid ? `, sans ${w.avoid}` : w.avoid === "" ? ", rien à éviter" : ""}</li>
          {w.note && <li><strong>En plus :</strong> {w.note}</li>}
        </ul>
        <p className="coach-small">Pour changer une ligne, dis-le à YANIS : « pour mon programme, mets 4 jours ».</p>
      </Panel>
      <Panel className="coach-lines">
        <h2>Mes 1RM</h2>
        {tests.length ? <ul className="cp-list">{tests.map((t) => <li key={t.id}><strong>{FORCE_BASES[t.baseKey]?.name} :</strong> {numberLabel(t.estimate)} kg</li>)}</ul> : <p>Pas encore notés. Ils servent à calculer tes charges de départ.</p>}
        <Button variant="secondary" onClick={() => navigate("force")}>Noter mes 1RM</Button>
        <p className="coach-small">Ou à la voix : « Note mon 1RM, développé couché, 90 kilos ».</p>
      </Panel>
      {missing.length > 0 && (
        <Panel className="coach-lines coach-ask">
          <h2>Il me manque</h2>
          <ul>{missing.map((m) => <li key={m.key}>{m.text}</li>)}</ul>
          <p>Pour partir sans, dis à YANIS : « envoie quand même ».</p>
        </Panel>
      )}
      <div className="coach-answers"><Button variant="primary" onClick={ask}>{programActive(p) ? "Parler à YANIS pour refaire mon programme" : "Demander mon programme à YANIS"}</Button></div>
    </>
  );
}
function Draft({ draft }) {
  const { p, updateProfile, notify, navigate } = useApp(), v = draftView(p, draft.spec);
  const yes = () => {
    if (p.workout) return notify("Termine ou arrête d'abord ta séance en cours.", "info");
    updateProfile((q) => { installProgram(q, draft.spec); });
    notify("C'est en place. Ton ancien programme est gardé.");
    navigate("program", "plans");
  };
  const no = () => { updateProfile((q) => { q.coachPlan.draft = null; }); notify("Tu gardes ton programme actuel.", "info"); };
  return (
    <>
      <section className="coach-card-main">
        <small>Proposition de Claude, vérifiée par l'appli</small>
        <h2>{v.weeks} semaines, jusqu'au {dateLabel(v.end, { day: "numeric", month: "long" })}</h2>
        <p>{draft.spec.why}</p>
      </section>
      <Panel className="coach-lines"><h2>Les échéances</h2><Phases phases={v.phases} /><p className="coach-small">Un bilan avec Claude toutes les 4 semaines.</p></Panel>
      <Panel className="coach-lines">
        <h2>Ma semaine type</h2>
        <ul className="cp-list">
          {v.week.map((d, i) => (
            <li key={d.day} className="cp-day">
              <details open={i === 0}>
                <summary><span><strong>{d.label}</strong><span>{d.name}</span></span><b>{d.minutes} min</b></summary>
                <div className="cp-rows">
                  {d.ex.map((e) => <p key={e.id}><span>{exerciseById(e.id)?.name}</span><strong>{reps(e)}</strong></p>)}
                  {d.cardioName && <p><span>{d.cardioName}</span><strong>Cardio</strong></p>}
                </div>
              </details>
            </li>
          ))}
        </ul>
        <p className="coach-small">C'est la semaine de la première étape. Les suivantes peuvent changer.</p>
      </Panel>
      <Panel className="coach-lines">
        <h2>Séries par semaine</h2>
        <table className="coach-table">
          <thead><tr><th>Muscle</th><th>Avant</th><th>Nouveau</th></tr></thead>
          <tbody>{v.sets.map((s) => <tr key={s.name}><th scope="row">{s.name}</th><td>{s.before}</td><td><strong>{s.after}</strong></td></tr>)}</tbody>
        </table>
      </Panel>
      <Panel className="coach-lines">
        <h2>Mes repas</h2>
        {v.meals ? (
          <>
            <p>Lundi, environ {numberLabel(Math.round(v.meals.total.cal / 10) * 10, 0)} kilocalories et {numberLabel(v.meals.total.p, 0)} g de protéines. C'est une estimation.</p>
            <ul className="cp-list">{v.meals.meals.map((m) => <li key={m.name}><strong>{m.name} :</strong> {m.rows.map((r) => `${r.food} ${r.grams} g`).join(", ")}</li>)}</ul>
            <p className="coach-small">Plus de féculents les jours de musculation, un peu moins les autres jours. Toute la semaine et la liste de courses sont dans Nutrition, après ton oui.</p>
          </>
        ) : <p>Les menus sont prêts, mais il me faut ton âge, ta taille et ton poids dans le profil pour calculer les quantités.</p>}
      </Panel>
      {draft.notes?.length > 0 && <Panel className="coach-lines coach-ask"><h2>Vérifié par l'appli</h2><ul>{draft.notes.map((n) => <li key={n}>{n}</li>)}</ul></Panel>}
      <div className="coach-answers">
        <Button variant="primary" onClick={yes}>Oui, je commence {v.start === today() ? "aujourd'hui" : "lundi"}</Button>
        <Button variant="secondary" onClick={no}>Non, je garde mon programme</Button>
        <p className="coach-small">Pour corriger, parle à YANIS : « plus de biceps », « pas de cardio mercredi ». Claude refait une proposition.</p>
      </div>
    </>
  );
}
export function MyPrograms() {
  const { p, updateProfile, notify, navigate } = useApp(), [ask, setAsk] = useState(null);
  const kept = keptPlans(p), name = programActive(p) ? "Programme de Claude" : p.plan?.source === "legacy" ? "Mon programme d'origine" : p.plan?.name;
  const go = () => {
    if (p.workout) return notify("Termine ou arrête d'abord ta séance en cours.", "info");
    updateProfile((q) => { switchPlan(q, ask.id, ask.mode); });
    notify("C'est changé. L'autre programme est gardé ici.");
    setAsk(null);
  };
  return (
    <div className="coach-page">
      <section className="coach-card-main"><small>En cours</small><h2>{name}</h2><p>{programActive(p) ? `${programPhases(p).reduce((n, x) => n + x.weeks, 0)} semaines, jusqu'au ${dateLabel(programPhases(p).at(-1).to, { day: "numeric", month: "long" })}.` : `${p.plan?.weeks || 0} semaines.`}</p></section>
      {kept.map((x) => (
        <Panel className="coach-lines" key={x.id}>
          <h2>{x.name}</h2>
          <p>{x.weeks} semaines, gardé depuis le {dateLabel(x.at, { day: "numeric", month: "long" })}. {x.left ? `Tu en étais à la semaine ${x.week}.` : "Il est terminé."}</p>
          {ask?.id === x.id ? (
            <>
              <p><strong>« {name} » s'arrête et reste gardé ici. {ask.mode === "restart" ? "Tu repars de la première semaine" : "Tu reprends où tu en étais"}, {dateLabel(nextStart(), long)}.</strong></p>
              <Button variant="primary" onClick={go}>Oui, je change</Button>
              <Button variant="secondary" onClick={() => setAsk(null)}>Non, je reste comme ça</Button>
            </>
          ) : (
            <>
              {x.left > 0 && <Button variant="primary" onClick={() => setAsk({ id: x.id, mode: "resume" })}>Reprendre où j'en étais</Button>}
              <Button variant="secondary" onClick={() => setAsk({ id: x.id, mode: "restart" })}>Recommencer au début</Button>
            </>
          )}
        </Panel>
      ))}
      {!kept.length && <Panel className="coach-lines"><h2>Aucun autre programme gardé</h2><p>Quand Claude fera ton programme, celui-ci sera gardé ici.</p><Button variant="secondary" onClick={() => navigate("coach", "program")}>Préparer mon programme</Button></Panel>}
      <Panel className="coach-lines"><p><strong>Toujours gardés :</strong> tes séances faites, tes charges, tes 1RM, tes mesures et tes photos.</p><p><strong>À la voix :</strong> « remets mon ancien programme ». YANIS te demande ton oui.</p></Panel>
    </div>
  );
}
