import React, { useState } from "react";
import { useApp } from "../store/AppContext.jsx";
import { Button, PageHeading, Panel, Tabs, Icon } from "../components/ui.jsx";
import {
  coachActive, coachTimeline, currentBlock, coachGroups, muscleReport, coachTest, buildReview, answerReview, dueReview, nextReview,
  weekDays, shortenWeek, restoreWeek, sequelDue, continueProgram,
} from "../engine/coach-plan.js";
import { answerClaude } from "../engine/coach-voice.js";
import { generatePlan } from "../engine/planner.js";
import { undoCoach } from "../engine/claude-program.js";
import { programActive } from "../engine/program-phase.js";
import ClaudeProgram from "../components/ClaudeProgram.jsx";
import { today, dateLabel, numberLabel, addDays, monday, dayDiff } from "../engine/utils.js";

const long = { day: "numeric", month: "long" }, short = { day: "numeric", month: "short" };
export default function Coach() {
  const { p, tab, setTab } = useApp();
  if (!p.coachPlan) return null;
  const value = ["program", "muscles", "review", "plan"].includes(tab) ? tab : p.coachPlan.draft ? "program" : "muscles";
  return (
    <div className="coach-page">
      <PageHeading eyebrow="MON COACH" title={value === "program" ? "Claude fait ton programme, YANIS le gère avec toi." : value === "plan" ? "Le plan, phase par phase." : value === "review" ? "Le bilan." : "Un plan pour chaque muscle."} description={p.id === "emilie" ? "Fessiers et ventre plus fermes, sans régime." : "Construire du muscle, puis le dessiner."} />
      <Tabs value={value} onChange={setTab} items={[["program", "Programme"], ["muscles", "Mes muscles"], ["review", "Bilan"], ["plan", "Plan"]]} />
      {value === "program" ? <ClaudeProgram /> : value === "muscles" ? <Muscles /> : value === "review" ? <Review /> : <Plan />}
    </div>
  );
}
function Trend({ report }) {
  const t = report.trend, main = t?.main || [];
  if (main.length < 2) return null;
  const f = report.forecast, end = main.at(-1), from = main[0].date, W = 320, H = 130;
  const span = Math.max(14, dayDiff(end.date, from)) + (f ? 28 : 0);
  const vals = [...main.map((r) => r.v), ...(f ? [f.loV, f.hiV] : [])], lo = Math.min(...vals), hi = Math.max(...vals), d = hi - lo || hi * 0.1;
  const x = (days) => 6 + (days / span) * (W - 12), y = (v) => 10 + (1 - (v - lo) / d) * (H - 26);
  const last = [x(dayDiff(end.date, from)), y(end.v)];
  return (
    <figure className="coach-trend">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${report.exercise} : ${main.length} séances notées${f ? ", avec une prévision à quatre semaines" : ""}`}>
        <line x1="0" y1={H - 6} x2={W} y2={H - 6} className="axis" />
        {f && <polygon className="band" points={`${last.join(",")} ${W - 6},${y(f.hiV)} ${W - 6},${y(f.loV)}`} />}
        <polyline className="past" points={main.map((r) => `${x(dayDiff(r.date, from))},${y(r.v)}`).join(" ")} />
        <circle cx={last[0]} cy={last[1]} r="4.5" />
      </svg>
      <figcaption><span>{dateLabel(from, short)}</span>{f ? <span>Prévision, {dateLabel(f.date, short)}</span> : <span>{dateLabel(end.date, short)}</span>}</figcaption>
    </figure>
  );
}
function Muscles() {
  const { p, navigate } = useApp();
  const groups = coachGroups(p.id), [key, setKey] = useState(groups[0].key);
  const group = groups.find((g) => g.key === key) || groups[0], r = muscleReport(p, group), test = coachTest(p);
  const boost = Number(p.coachPlan.boosts?.[group.key]) || 0;
  const doing = group.own
    ? "Je note tes séances et je garde tes choix, sans rien modifier."
    : boost ? `${boost} séries de plus par semaine, comme validé au bilan.` : r.status === "flat" || r.status === "down" ? "Je garde le programme et je te proposerai plus de travail ici au prochain bilan." : "Je garde le cap. La charge s'ajuste entre tes séries.";
  return (
    <>
      <div className="coach-chips" role="group" aria-label="Choisir un muscle">
        {groups.map((g) => <button key={g.key} type="button" aria-pressed={g.key === group.key} className={g.key === group.key ? "active" : ""} onClick={() => setKey(g.key)}>{g.name}</button>)}
      </div>
      <section className="coach-card-main">
        <h2>{r.verdict}</h2>
        <Trend report={r} />
        {r.exercise ? (
          <dl className="coach-facts">
            <div><dt>{r.exercise}{r.context ? `, ${r.context}` : ""}</dt><dd>{r.now}</dd></div>
            <div><dt>Dans 4 semaines</dt><dd>{group.own ? "Pas de prévision" : r.forecastLabel || "Encore trop tôt"}</dd></div>
          </dl>
        ) : <p>Note au moins quatre séances de ce muscle et je pourrai te dire où tu vas.</p>}
      </section>
      <Panel className="coach-lines">
        <p><strong>Ce que je fais :</strong> {doing}</p>
        <p><strong>Cette semaine :</strong> {r.week ? `${r.week} séries prévues au programme.` : "aucune série prévue au programme."}</p>
        {r.trend && <p><strong>Fiabilité :</strong> {r.trust}, {r.trend.count} mesure{r.trend.count > 1 ? "s" : ""} sur 8 semaines. Je compare séparément les séries classiques et les enchaînements.</p>}
      </Panel>
      {test && test.phase !== "before" && (
        <Panel className="coach-test">
          <h2>{test.phase === "done" ? "Le test des biceps est fini" : "Le test en cours sur toi"}</h2>
          <p>Un passage de biceps en plus chaque semaine : est-ce que ça te fait progresser davantage ?</p>
          <div>
            <span><small>Rythme normal</small><strong>{test.phase === "a" ? `Jusqu'au ${dateLabel(addDays(test.mid, -1), short)}` : test.a?.enough ? `${numberLabel(test.a.slope * 100)} % par semaine` : "Trop peu de séries"}</strong></span>
            <span><small>Un passage de plus</small><strong>{test.phase === "a" ? `Dès le ${dateLabel(test.mid, short)}` : test.phase === "b" ? `Verdict le ${dateLabel(addDays(test.end, 1), short)}` : test.b?.enough ? `${numberLabel(test.b.slope * 100)} % par semaine` : "Trop peu de séries"}</strong></span>
          </div>
          {test.verdict && <p><strong>{test.verdict}</strong></p>}
        </Panel>
      )}
      <Button variant="secondary" onClick={() => navigate("coach", "plan")}>Voir le plan</Button>
    </>
  );
}
function Review() {
  const { p, updateProfile, notify, navigate } = useApp();
  const due = dueReview(p), next = nextReview(p);
  const past = [...(p.coachPlan.reviews || [])].reverse();
  const last = p.coachPlan.log?.[0];
  const answer = (a, kind) => {
    updateProfile((q) => { answerReview(q, a); });
    notify(a === "yes" ? (kind === "keep" ? "C'est noté, on continue." : "C'est noté. Tu peux annuler ici quand tu veux.") : "D'accord, rien ne change.");
  };
  const undo = () => {
    updateProfile((q) => { undoCoach(q); });
    notify("Le dernier changement est annulé.");
  };
  const claude = coachActive(p) ? p.coachPlan.claude : null;
  const replyClaude = (yes) => {
    updateProfile((q) => { answerClaude(q, yes); });
    notify(yes ? "C'est appliqué. Tu peux annuler ici quand tu veux." : "D'accord, rien ne change.");
  };
  if (claude)
    return (
      <>
        <section className="coach-card-main">
          <small>Proposition de Claude, vérifiée par l'appli</small>
          <h2>{claude.title}</h2>
          <p>{claude.why}</p>
        </section>
        <Panel className="coach-lines">
          <h2>Ce qui change</h2>
          {claude.lines.length ? <ul>{claude.lines.map((c) => <li key={c}>{c}</li>)}</ul> : <p>Rien. On continue pareil.</p>}
          <p><strong>Ce qui ne change pas :</strong> tes grands exercices, tes charges et tes jours.</p>
        </Panel>
        <div className="coach-answers">
          <Button variant="primary" onClick={() => replyClaude(true)}>{claude.changes.length ? "Oui, on y va" : "D'accord, on continue"}</Button>
          {claude.changes.length > 0 && <Button variant="secondary" onClick={() => replyClaude(false)}>Non, ne change rien</Button>}
        </div>
      </>
    );
  if (!coachActive(p) || !due)
    return (
      <>
        <Panel className="coach-lines">
          <h2>Pas de bilan aujourd'hui</h2>
          <p>{coachActive(p) ? (next ? `Le prochain est le ${dateLabel(next, long)}. Prends ton tour de taille et ton poids la veille ou le matin même.` : "Le prochain sera indiqué dans le plan.") : "Active d'abord ton coach depuis l'accueil."}</p>
        </Panel>
        {last && <Panel className="coach-lines"><p><strong>Dernier changement :</strong> {last.label}, le {dateLabel(last.date, long)}.</p><Button variant="secondary" onClick={undo}>Annuler ce changement</Button></Panel>}
        <Notebook />
        {past.length > 0 && <Panel className="coach-lines"><h2>Bilans passés</h2>{past.slice(0, 8).map((r) => <p key={r.id}><strong>{dateLabel(r.date, long)} :</strong> {r.title}. {r.answer === "yes" ? "Accepté." : r.answer === "no" ? "Refusé." : "Remis à plus tard."}</p>)}</Panel>}
      </>
    );
  const r = buildReview(p), x = r.proposal, sign = (n) => `${n > 0 ? "+" : ""}${numberLabel(n)}`;
  const measures = [["Tour de taille", r.waist, "cm"], [p.id === "emilie" ? "Tour de fessiers" : "Tour de bras", p.id === "emilie" ? r.hips : r.arm, "cm"], ["Poids", r.weight, "kg"]];
  const missing = !r.waist.fresh;
  return (
    <>
      {missing && (
        <Panel className="coach-lines coach-ask">
          <p><strong>Il me manque ton tour de taille récent.</strong> Le bilan marche sans, mais il sera moins juste.</p>
          <Button variant="secondary" onClick={() => navigate("progress")}>Ajouter mes mesures</Button>
        </Panel>
      )}
      <Panel className="coach-lines">
        <h2>Prévu et réel</h2>
        <table className="coach-table">
          <thead><tr><th>Muscle</th><th>Prévu</th><th>Aujourd'hui</th></tr></thead>
          <tbody>
            {r.muscles.map((m) => <tr key={m.key}><th scope="row">{m.name}</th><td>{m.planned?.replace(" par haltère", "") || "Pas encore"}</td><td>{m.now?.replace(" par haltère", "") || "Rien de noté"}{m.result && <small>{m.result}</small>}</td></tr>)}
          </tbody>
        </table>
        <table className="coach-table">
          <thead><tr><th>Mesure</th><th>Changement</th><th>Aujourd'hui</th></tr></thead>
          <tbody>
            {measures.map(([name, m, unit]) => <tr key={name}><th scope="row">{name}</th><td>{m.delta == null ? "Inconnu" : `${sign(m.delta)} ${unit}`}</td><td>{m.now ? `${numberLabel(m.now.value)} ${unit}` : "À mesurer"}</td></tr>)}
            <tr><th scope="row">Séances</th><td>{r.sessions.planned} prévues</td><td>{r.sessions.done} faites</td></tr>
          </tbody>
        </table>
      </Panel>
      <section className="coach-card-main">
        <small>Ce que je te propose</small>
        <h2>{x.title}</h2>
        <p>{x.why}</p>
      </section>
      <Panel className="coach-lines">
        {x.changes.length > 0 && <><h2>Ce qui change</h2><ul>{x.changes.map((c) => <li key={c}>{c}</li>)}</ul></>}
        <p><strong>Ce qui ne change pas :</strong> {x.keep}</p>
        {x.stop && <p>{x.stop}</p>}
      </Panel>
      <div className="coach-answers">
        {x.type === "keep" ? (
          <Button variant="primary" onClick={() => answer("yes", "keep")}>D'accord, on continue</Button>
        ) : (
          <>
            <Button variant="primary" onClick={() => answer("yes")}>Oui, on y va</Button>
            <Button variant="secondary" onClick={() => answer("no")}>Non, garde ce qui est prévu</Button>
          </>
        )}
      </div>
    </>
  );
}
function Notebook() {
  const { p, updateProfile, notify } = useApp(), rows = p.coachPlan.notebook || [];
  return (
    <Panel className="coach-lines">
      <h2>Mon carnet de coach</h2>
      <p className="coach-small">Ce que YANIS et Claude savent de toi. Dis « retiens que je préfère m'entraîner le soir », ou efface une ligne ici.</p>
      {rows.length > 0 && <ul className="cp-list">{rows.map((n) => <li key={n.id} className="cp-note"><span>{n.text}</span><Button variant="secondary small" onClick={() => { updateProfile((q) => { q.coachPlan.notebook = (q.coachPlan.notebook || []).filter((x) => x.id !== n.id); }); notify("Effacé du carnet."); }}>Effacer</Button></li>)}</ul>}
    </Panel>
  );
}
function Plan() {
  const { p, updateProfile, notify, setTab } = useApp();
  const blocks = coachTimeline(p), last = blocks.findIndex((b) => b.kind === "final"), [more, setMore] = useState(false);
  const nowIndex = Math.max(0, blocks.findIndex((b) => b.to >= today())), active = coachActive(p);
  const first = nowIndex <= last ? 0 : nowIndex, shown = blocks.slice(first, more ? undefined : nowIndex <= last ? last + 1 : first + 4);
  const [week, setWeek] = useState(monday()), days = weekDays(p, week), skipped = days.some((d) => d.skipped.length);
  const count = days.filter((d) => d.sessions.length).length, cur = currentBlock(p);
  const shorten = () => {
    updateProfile((q) => { shortenWeek(q, week); });
    notify("Un jour en moins cette semaine, l'essentiel est gardé.");
  };
  return (
    <>
      <ol className="coach-steps">
        {shown.map((b) => {
          const now = today() >= b.from && today() <= b.to;
          return (
            <li key={b.key} className={now ? "now" : b.kind === "final" ? "goal" : ""}>
              <time>{dateLabel(b.from, short)} au {dateLabel(b.to, short)}</time>
              <div>
                <strong>{b.name}</strong>
                <span>{b.what}</span>
                {active && (b.applied === "origin" ? <em>Tu as gardé le programme d'origine</em> : b.waiting ? <em>Attend ton oui au bilan</em> : null)}
              </div>
            </li>
          );
        })}
      </ol>
      {!more && <button type="button" className="text-link coach-more" onClick={() => setMore(true)}>Voir la suite, elle ne s'arrête pas</button>}
      {cur && <p className="coach-small">Un bilan peut changer l'ordre ou la durée des phases, toujours avec ton oui.</p>}
      {active && sequelDue(p) && (
        <Panel className="coach-lines coach-ask">
          <h2>Ton programme arrive au bout</h2>
          <p>{programActive(p) ? "Claude peut préparer la suite à partir de tes vrais résultats. Tes séances faites restent là." : "Je peux préparer un nouveau cycle d'un an après ta dernière séance. L'ancien est archivé, tes séances faites restent là."}</p>
          {programActive(p) ? <Button variant="primary" onClick={() => setTab("program")}>Préparer la suite avec Claude</Button> : <Button variant="primary" onClick={() => { updateProfile((q) => { continueProgram(q, generatePlan); }); notify("La suite est prête. Ton historique est gardé."); }}>Préparer la suite</Button>}
        </Panel>
      )}
      {active && (
        <Panel className="coach-lines">
          <h2>Ma semaine</h2>
          <div className="coach-weeks" role="group" aria-label="Choisir la semaine">
            {[monday(), addDays(monday(), 7)].map((d, i) => <button key={d} type="button" aria-pressed={week === d} className={week === d ? "active" : ""} onClick={() => setWeek(d)}>{i ? "Semaine prochaine" : "Cette semaine"}</button>)}
          </div>
          <ul className="coach-days">
            {days.map((d) => (
              <li key={d.date} className={d.skipped.length ? "skipped" : ""}>
                <span>{dateLabel(d.date, { weekday: "short", day: "numeric" })}</span>
                <strong>{[...d.sessions, ...d.skipped].map((s) => s.name).join(", puis ") || "Repos"}</strong>
              </li>
            ))}
          </ul>
          {skipped ? (
            <Button variant="secondary" onClick={() => { updateProfile((q) => { restoreWeek(q, week); }); notify("La semaine complète est remise."); }}>Remettre la semaine complète</Button>
          ) : (
            <Button variant="secondary" disabled={count < 2} onClick={shorten}>J'ai un jour de moins cette semaine</Button>
          )}
          <p className="coach-small">J'enlève le jour le moins utile pour ta phase et je garde tes muscles prioritaires.</p>
        </Panel>
      )}
    </>
  );
}
