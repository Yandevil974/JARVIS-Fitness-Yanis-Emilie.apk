import React from "react";
import { useApp, speak, stopSpeech } from "../../store/AppContext.jsx";
import {
  Modal,
  Button,
  Icon,
  IconButton,
  Badge,
  SectionHeading,
  ProgressBar,
} from "../ui.jsx";
import Movement, { demonstration } from "../Movement.jsx";
import HumanAnim from "../HumanAnim.jsx";
import {
  POOL_PROTOCOLS,
  OPTIONAL_POOL_PROTOCOLS,
  POOL_GUIDES,
  RECOVERY_EXERCISES,
  stretchImage,
  exerciseById,
  findExercise,
} from "../../data/library.js";
import { stepGuide } from "../../data/visuals.js";
import {
  isPoolTimerStep,
  resolveTimerStepGif,
} from "../../data/visuals-gifs.js";
import {
  isOptionalPoolProtocol,
  optionalPoolStepGif,
} from "../../data/pool-diversity.js";
import { warmup, recoveryScore } from "../../engine/fitness.js";
import { advanceTimer, pauseTimer, skipTimer } from "../../engine/timer.js";
import { useNow } from "../RestTimer.jsx";
import HeartChip from "../HeartChip.jsx";
import { durationLabel, today, norm, assetSrc } from "../../engine/utils.js";
import { poolRecoveryGate } from "../../engine/source-schedule.js";
import {
  stepDomain,
  poolStepClip,
  stepVideoFor,
  WARMUP_OVERVIEW,
} from "../../data/step-videos.js";
import StepClip from "../StepClip.jsx";
import { videoFor } from "../../data/exercise-videos.js";
export function TimerModal() {
  const { p, updateProfile, closeModal, setModal, notify } = useApp();
  const now = useNow();
  if (!p.timer) return null;
  const t = advanceTimer(p.timer, now),
    step = t.steps[t.index],
    total = t.steps.reduce((n, s) => n + s.seconds, 0);
  const progress = t.done
    ? 100
    : ((t.steps.slice(0, t.index).reduce((n, s) => n + s.seconds, 0) +
        step.seconds -
        t.remaining) /
        total) *
      100;
  // Le segment « post » est aussi utilisé par le bloc piscine après musculation.
  // Le type/composant du chrono permet de rétablir son vrai domaine visuel.
  const isPool = isPoolTimerStep(step, t.meta);
  const domain = stepDomain(step, t.meta, isPool);
  const guide = stepGuide(
    step.name,
    isPool ? "pool" : domain === "elliptical" ? "cardio" : step.segment,
    isPool ? POOL_GUIDES : [],
  );
  // Résout d'abord le GIF humain du domaine piscine avant d'analyser le texte :
  // « récupération active » dans une prescription de nage ne signifie pas vélo.
  const stepImage = resolveTimerStepGif(step, p.id, {
    pool: isPool,
    domain,
    guideImg: guide?.img,
    exerciseGif: findExercise(step.name)?.gif,
  });
  // Vidéo 3D validée de l’étape en cours (chronomètre guidé), sinon image actuelle.
  // Règle du 06/12 : « simple, précis, court ». La consigne est écrite à l'écran
  // et annoncée en une phrase par le coach vocal (nom de l'étape + repère), pas
  // relue en entier pendant l'effort.
  // Si l'étape est filmée, son clip reste la SEULE démonstration ; StepClip
  // garde le poster du clip et retente la lecture si l'appareil la refuse.
  // Au bassin, un repos court montre le mouvement suivant, annoncé « À suivre ».
  const { video: stepVideo, upcoming } = t.done
    ? { video: null, upcoming: null }
    : domain === "pool"
      ? poolStepClip(step.name, t.steps.slice(t.index + 1, t.index + 4).map((s) => s.name))
      : { video: stepVideoFor(step.name, domain), upcoming: null };
  // Étape adossée à un exercice (approches d'échauffement) : sa démo
  // (vidéo 3D validée sinon GIF) au lieu de l'image générique dupliquée.
  const stepExercise =
    !t.done && !stepVideo && step.exerciseId
      ? exerciseById(step.exerciseId)
      : null;
  function complete() {
    if (t.meta.type === "rest") {
      updateProfile((q) => {
        q.timer = null;
      });
      closeModal();
      return;
    }
    if (t.meta.type === "warmup") {
      // Un retour au calme (« Étirements guidés ») ne valide pas l’échauffement.
      const cooldown = /tirements/i.test(t.meta.name || "");
      updateProfile((q) => {
        // Garde stricte : un minuteur d’échauffement sans séance liée
        // (workoutId absent, séance terminée) ne doit pas écrire sur un
        // workout null — l’original 1.5.0 crashait ici (« Cannot set
        // properties of null (setting 'warmupDone') »), vérifié sur les deux
        // applications avec la même sauvegarde.
        if (!cooldown && q.workout && q.workout.id === t.meta.workoutId)
          q.workout.warmupDone = true;
        q.timer = null;
      });
      notify(
        cooldown
          ? "Étirements terminés. Bonne récupération."
          : "Échauffement validé. Commencez avec une charge maîtrisée.",
      );
      closeModal();
      return;
    }
    setModal({
      type:
        t.meta.type === "source-combo"
          ? "source-extra-results"
          : "log-activity",
      data: t.meta,
      timerResult: t,
    });
  }
  return (
    <Modal
      title={t.meta.name || "Votre séance guidée"}
      subtitle={`${t.meta.type === "rest" ? "Repos entre séries" : "Protocole guidé"} · ${t.index + 1} / ${t.steps.length} étapes`}
      onClose={closeModal}
      className="timer-modal"
    >
      <div className={`timer-stage ${step.kind || ""}`}>
        <Badge
          color={t.done ? "mint" : step.kind === "work" ? "amber" : "blue"}
          dot
        >
          {t.done
            ? "PROTOCOLE TERMINÉ"
            : t.paused
              ? "EN PAUSE"
              : step.kind === "work"
                ? "EFFORT"
                : "À VOTRE RYTHME"}
        </Badge>
        <h2>{t.done ? "Prenez une dernière respiration." : step.name}</h2>
        <div className="timer-display">
          {durationLabel(t.done ? 0 : t.remaining)}
        </div>
        <HeartChip />
        {!t.done &&
          (stepVideo ? (
            <button
              type="button"
              className="timer-step-visual has-video"
              title="Agrandir la vidéo"
              onClick={() =>
                setModal({
                  type: "image",
                  src: stepVideo.src,
                  poster: stepVideo.poster,
                  title: stepVideo.label,
                  notice: stepVideo.coaching?.notice,
                  noticeTitle: stepVideo.coaching?.title,
                  // Pendant un chrono, la consigne est écrite à l'écran : on ne
                  // la relit pas dans la visionneuse (trop long à l'écoute).
                  spoken: null,
                })
              }
            >
              <StepClip
                key={stepVideo.src}
                src={stepVideo.src}
                poster={stepVideo.poster}
                title={stepVideo.label}
                reducedMotion={p.preferences.reducedMotion}
                eager
              />
              {upcoming && <span className="clip-upcoming">À suivre</span>}
              <Icon name="Maximize2" size={15} />
            </button>
          ) : stepExercise ? (
            <Movement exercise={stepExercise} small controls={false} />
          ) : stepImage ? (
            <button
              type="button"
              className="timer-step-visual"
              title="Agrandir"
              onClick={() =>
                setModal({ type: "image", src: stepImage, title: step.name })
              }
            >
              <img src={assetSrc(stepImage)} alt={step.name} />
              <Icon name="Maximize2" size={15} />
            </button>
          ) : (
            <Movement
              movementName={step.name}
              pattern={step.pattern || "breathe"}
              small
              controls={false}
            />
          ))}
        <p>
          {step.instruction ||
            (t.done
              ? "Le chrono est terminé. Aucun résultat n’est encore ajouté à votre historique."
              : "Adaptez l’intensité à votre ressenti. La technique prime sur le chrono.")}
        </p>
        {stepVideo?.coaching && (
          <p className="movement-media-note movement-coaching-note">
            {upcoming && <>À suivre : {upcoming}. </>}
            <strong>{stepVideo.coaching.title}</strong> {stepVideo.coaching.notice}
          </p>
        )}
        <ProgressBar value={progress} />
        <div className="timer-progress-meta">
          <span>{Math.round(t.elapsed)} s chronométrées</span>
          <span>{Math.round(total / 60)} min prévues</span>
        </div>
        {t.done ? (
          <Button variant="primary" icon="Check" onClick={complete}>
            {t.meta.type === "rest"
              ? "Série suivante prête"
              : t.meta.type === "warmup"
                ? "Valider l’échauffement"
                : "Confirmer mes résultats"}
          </Button>
        ) : (
          <div className="main-timer-actions">
            <IconButton
              icon="Square"
              label="Arrêter le protocole"
              onClick={() => setModal({ type: "stop-timer" })}
            />
            <Button
              variant="primary"
              icon={t.paused ? "Play" : "Pause"}
              onClick={() => {
                if (t.paused && t.safetyStopped) {
                  notify(
                    "Ce protocole a été suspendu après un signalement de douleur. Arrêtez-le plutôt que reprendre l’effort.",
                    "error",
                  );
                  return;
                }
                updateProfile((q) => {
                  q.timer = pauseTimer(q.timer);
                });
              }}
            >
              {t.paused ? "Reprendre" : "Pause"}
            </Button>
            <IconButton
              icon="SkipForward"
              label="Passer cette étape"
              onClick={() =>
                updateProfile((q) => {
                  q.timer = skipTimer(q.timer);
                })
              }
            />
          </div>
        )}
        {guide && !t.done && (
          <details className="timer-guide">
            <summary>
              <Icon name="Info" size={15} /> Consignes du mouvement
            </summary>
            {guide.img && !stepVideo && (
              <img src={assetSrc(guide.img)} alt={guide.t} />
            )}
            <ul>
              {guide.h.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </details>
        )}
        <button className="text-link" onClick={closeModal}>
          Réduire le minuteur, il reste actif{" "}
          <Icon name="Minimize2" size={14} />
        </button>
      </div>
    </Modal>
  );
}
export function ProtocolModal({ protocolId, level = 0 }) {
  const { p, setTimer, setModal, closeModal, notify, updateProfile } = useApp();
  const pr =
    POOL_PROTOCOLS.find((p) => p.id === protocolId) ||
    OPTIONAL_POOL_PROTOCOLS.find((p) => p.id === protocolId);
  const lv = pr?.niveaux[level];
  if (!lv) return null;
  const key = `${today()}-${protocolId}-${level}`,
    checked = p.protocolChecks?.[key] || [];
  const minutes = Math.round(lv.steps.reduce((s, r) => s + r[1], 0) / 60),
    score = recoveryScore(p).score,
    softMetconRecovery = poolRecoveryGate(pr.id, score).soft;
  function startProtocol(target, targetLevel, targetIndex) {
    const optional = isOptionalPoolProtocol(target.id);
    setTimer(
      targetLevel.steps.map(([name, seconds]) => {
        const pattern = /repos|respiration|r[ée]cup/i.test(name)
          ? "breathe"
          : "swim";
        return {
          name,
          seconds,
          pattern,
          kind: /repos|r[ée]cup|calme/i.test(name) ? "rest" : "work",
          ...(optional
            ? {
                img: optionalPoolStepGif(name, p.id, pattern),
              }
            : {}),
        };
      }),
      {
        type: [
          "aquahiit",
          "aquatabata",
          "metcon-aquatabata",
          "circuit-aqua-variable",
        ].includes(target.id)
          ? "aqua"
          : "swim",
        name: target.nom,
        protocolId: target.id,
        level: targetIndex,
      },
    );
  }
  function launch(forceMetcon = false) {
    const currentScore = recoveryScore(p).score,
      gate = poolRecoveryGate(pr.id, currentScore, forceMetcon);
    if (gate.blocked) {
      if (!gate.soft)
        notify(
          "Récupération faible : choisissez Aqua Recovery ou une nage très facile aujourd’hui.",
          "info",
        );
      return;
    }
    startProtocol(pr, lv, level);
  }
  function launchRecovery() {
    const recovery = POOL_PROTOCOLS.find((item) => item.id === "recovery"),
      recoveryLevel = recovery?.niveaux[0];
    if (recovery && recoveryLevel) startProtocol(recovery, recoveryLevel, 0);
  }
  return (
    <Modal
      title={pr.nom}
      subtitle={`${lv.n} · ${minutes} minutes prévues · petit bassin, base temps`}
      onClose={closeModal}
      wide
    >
      <div className="protocol-detail">
        <div className="info-line">
          <Icon name="Info" />
          <p>
            {lv.conseil.replace(/zéro risque/gi, "faible impact")} Les cases
            mémorisent vos étapes cochées, mais ne créent pas une performance.
          </p>
        </div>
        {softMetconRecovery && (
          <div className="metcon-recovery-warning" role="status">
            <Icon name="HeartPulse" size={20} />
            <div>
              <strong>Récupération {score}/100 aujourd’hui</strong>
              <p>
                Aqua Recovery est recommandé. Vous gardez la possibilité de
                lancer le METCON si vous le décidez.
              </p>
            </div>
          </div>
        )}
        <div className="protocol-steps">
          {lv.steps.map(([name, sec], i) => {
            const guide = POOL_GUIDES.find((g) =>
              g.k.some((k) => norm(name).includes(norm(k))),
            );
            const guideImage =
              guide && isOptionalPoolProtocol(pr.id)
                ? optionalPoolStepGif(
                    name,
                    p.id,
                    /repos|respiration|r[ée]cup/i.test(name)
                      ? "breathe"
                      : "swim",
                  ) || guide.img
                : guide?.img;
            const { video: clip, upcoming } = poolStepClip(
              name,
              lv.steps.slice(i + 1, i + 4).map(([next]) => next),
            );
            return (
              <div key={i}>
                {clip && (
                  <button
                    type="button"
                    className="pool-step-thumb has-video protocol-step-clip"
                    title="Agrandir la vidéo"
                    onClick={() =>
                      setModal({
                        type: "image",
                        src: clip.src,
                        poster: clip.poster,
                        title: clip.label,
                        notice: clip.coaching?.notice,
                        noticeTitle: clip.coaching?.title,
                      })
                    }
                  >
                    <StepClip
                      src={clip.src}
                      poster={clip.poster}
                      title={clip.label}
                      reducedMotion={p.preferences.reducedMotion}
                    />
                    {upcoming && <span className="clip-upcoming">À suivre</span>}
                  </button>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={checked.includes(i)}
                    onChange={(e) =>
                      updateProfile((q) => {
                        q.protocolChecks = q.protocolChecks || {};
                        const a = q.protocolChecks[key] || [];
                        q.protocolChecks[key] = e.target.checked
                          ? [...a, i]
                          : a.filter((v) => v !== i);
                      })
                    }
                  />
                  <span className="protocol-step-index">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <strong>{name}</strong>
                </label>
                <span>{durationLabel(sec)}</span>
                {guide && (
                  <details>
                    <summary>
                      Technique <Icon name="ChevronDown" size={12} />
                    </summary>
                    <div className="pool-guide-content">
                      {!clip && guideImage && (
                        <img
                          loading="lazy"
                          src={assetSrc(guideImage)}
                          alt={guide.t}
                        />
                      )}
                      <ul>
                        {guide.h.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </details>
                )}
              </div>
            );
          })}
        </div>
        <div
          className={`modal-actions ${softMetconRecovery ? "metcon-modal-actions" : ""}`}
        >
          {softMetconRecovery ? (
            <>
              <Button variant="primary" icon="Waves" onClick={launchRecovery}>
                Lancer Aqua Recovery (recommandé)
              </Button>
              <Button
                variant="secondary"
                icon="Play"
                onClick={() => launch(true)}
              >
                Lancer le METCON quand même
              </Button>
              <Button
                variant="secondary"
                icon="NotebookPen"
                onClick={() =>
                  setModal({
                    type: "log-activity",
                    data: { type: "swim", name: pr.nom },
                  })
                }
              >
                Saisir sans chrono
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                icon="NotebookPen"
                onClick={() =>
                  setModal({
                    type: "log-activity",
                    data: { type: "swim", name: pr.nom },
                  })
                }
              >
                Saisir sans chrono
              </Button>
              <Button variant="primary" icon="Play" onClick={launch}>
                Lancer le protocole
              </Button>
            </>
          )}
        </div>
        <p className="small-subtitle">
          Pas de distance déduite d’une nage statique. Pas d’apnée. Conditions
          de baignade adaptées et surveillées.
        </p>
      </div>
    </Modal>
  );
}
export function WarmupModal({ session }) {
  const { p, setTimer, updateProfile, notify, closeModal, setModal } = useApp();
  const s = session || p.workout;
  const steps = warmup(p, s);
  return (
    <Modal
      title="Bien commencer, c’est déjà progresser."
      subtitle="Échauffement spécifique · environ 8 minutes, à prolonger selon votre besoin."
      onClose={closeModal}
      wide
    >
      <div className="warmup-detail">
        {steps.map((st, i) => {
          // Vidéo 3D validée si l’étape en a une, sinon démo de l’exercice
          // adossé (approches), sinon image actuelle.
          const v = stepVideoFor(st.name, "ground");
          const stepEx =
            !v && st.exerciseId ? exerciseById(st.exerciseId) : null;
          const stepExVideo = stepEx ? videoFor(stepEx) : null;
          const stepExDemo = stepEx && !stepExVideo ? demonstration(stepEx) : null;
          return (
            <div key={i}>
              <span className="warmup-step-number">0{i + 1}</span>
              {v ? (
                <button
                  type="button"
                  className="warmup-step-thumb has-video"
                  title="Agrandir la vidéo"
                  onClick={() =>
                    setModal({
                      type: "image",
                      src: v.src,
                      poster: v.poster,
                      title: v.label,
                    })
                  }
                >
                  <StepClip
                    className="warmup-step-video"
                    src={v.src}
                    poster={v.poster}
                    title={v.label}
                    reducedMotion={p.preferences.reducedMotion}
                  />
                  <Icon name="Maximize2" size={13} />
                </button>
              ) : stepExVideo ? (
                <button
                  type="button"
                  className="warmup-step-thumb has-video"
                  title="Agrandir la vidéo"
                  onClick={() =>
                    setModal({
                      type: "image",
                      src: stepExVideo.src,
                      poster: stepExVideo.poster,
                      title: stepExVideo.label,
                      notice: stepExVideo.status === "coached" ? stepExVideo.coaching?.notice : null,
                      noticeTitle: stepExVideo.status === "coached" ? stepExVideo.coaching?.title : null,
                      spoken: stepExVideo.status === "coached" ? stepExVideo.coaching?.spoken : null,
                    })
                  }
                >
                  <StepClip
                    className="warmup-step-video"
                    src={stepExVideo.src}
                    poster={stepExVideo.poster}
                    title={stepExVideo.label}
                    reducedMotion={p.preferences.reducedMotion}
                  />
                  <Icon name="Maximize2" size={13} />
                </button>
              ) : stepExDemo ? (
                <button
                  type="button"
                  className="warmup-step-thumb"
                  title="Agrandir"
                  onClick={() =>
                    setModal({
                      type: "image",
                      src: stepExDemo.path,
                      title: stepExDemo.name,
                    })
                  }
                >
                  <img
                    className="warmup-step-img"
                    loading="lazy"
                    src={assetSrc(stepExDemo.path)}
                    alt={stepExDemo.name}
                  />
                  <Icon name="Maximize2" size={13} />
                </button>
              ) : (
                st.img && (
                  <button
                    type="button"
                    className="warmup-step-thumb"
                    title="Agrandir"
                    onClick={() =>
                      setModal({ type: "image", src: st.img, title: st.name })
                    }
                  >
                    <img
                      className="warmup-step-img"
                      loading="lazy"
                      src={assetSrc(st.img)}
                      alt={st.name}
                    />
                    <Icon name="Maximize2" size={13} />
                  </button>
                )
              )}
              <div>
                <h3>{st.name}</h3>
                <p>{st.instruction}</p>
              </div>
              <Badge>{durationLabel(st.seconds)}</Badge>
            </div>
          );
        })}
      </div>
      <div className="warmup-visual">
        <button
          type="button"
          className="warmup-overview"
          title="Voir tout l’échauffement en vidéo"
          onClick={() =>
            setModal({
              type: "image",
              src: WARMUP_OVERVIEW.src,
              poster: WARMUP_OVERVIEW.poster,
              title: WARMUP_OVERVIEW.label,
            })
          }
        >
          <StepClip
            src={WARMUP_OVERVIEW.src}
            poster={WARMUP_OVERVIEW.poster}
            title={WARMUP_OVERVIEW.label}
            reducedMotion={p.preferences.reducedMotion}
          />
          <span>
            <Icon name="Play" size={12} /> Tout l’échauffement ·{" "}
            {WARMUP_OVERVIEW.duration}
          </span>
        </button>
        <div>
          <h3>Préparez, sans vous épuiser.</h3>
          <p>
            Conservez une marge confortable. Les charges d’approche sont
            arrondies selon votre incrément et peuvent être ajustées au
            matériel.
          </p>
          <p>
            En cas de douleur, ne cherchez pas à la faire disparaître en
            chargeant davantage.
          </p>
        </div>
      </div>
      <div className="modal-actions">
        <Button
          icon="Play"
          onClick={() =>
            setTimer(
              steps.map((x) => ({
                name: x.name,
                seconds: x.seconds,
                instruction: x.instruction,
                img: x.img,
                pattern: x.pattern,
                exerciseId: x.exerciseId || null,
              })),
              {
                type: "warmup",
                name: "Échauffement guidé",
                workoutId: p.workout?.id,
              },
            )
          }
        >
          Lancer l’échauffement guidé
        </Button>
        <Button
          variant="secondary"
          icon="Check"
          onClick={() => {
            if (p.workout)
              updateProfile((q) => {
                q.workout.warmupDone = true;
                if (
                  q.timer?.meta.type === "warmup" &&
                  q.timer.meta.workoutId === q.workout.id
                )
                  q.timer = null;
              });
            notify("Échauffement déclaré effectué.");
            closeModal();
          }}
        >
          Déjà effectué
        </Button>
        <Button
          variant="primary"
          icon="Play"
          onClick={() =>
            setTimer(steps, {
              type: "warmup",
              name: "Échauffement spécifique",
              workoutId: p.workout?.id,
            })
          }
        >
          Démarrer le guide
        </Button>
      </div>
    </Modal>
  );
}
// Retour au calme ciblé sur les muscles réellement travaillés dans la séance
// portée (port exact du comportement 1.5.0).
export function CooldownModal({ session }) {
  const { p, closeModal, setModal, setTimer } = useApp();
  const s = session || p.workout;
  const muscles = new Set();
  for (const row of s?.exercises || []) {
    const ex = exerciseById(row.exerciseId);
    if (ex) {
      muscles.add(ex.muscle);
      for (const sec of ex.secondary || []) muscles.add(sec);
    }
  }
  const all = RECOVERY_EXERCISES.filter((e) => e.pattern === "stretch");
  const targeted = all.filter((e) => muscles.has(e.muscle));
  const chosen = (targeted.length ? targeted : all).slice(0, 8);
  const total = chosen.reduce((n, e) => n + (e.seconds || 30), 0);
  return (
    <Modal
      title="Terminer en douceur."
      subtitle={`Retour au calme · ${chosen.length} étirements ciblés sur les muscles travaillés, environ ${Math.round(total / 60)} minutes.`}
      onClose={closeModal}
      wide
    >
      <div className="warmup-detail">
        {chosen.map((ex, i) => {
          // Vidéo 3D validée si l'étirement en a une (comme dans le chrono
          // et la fiche détaillée), sinon le GIF actuel.
          const video = stepVideoFor(ex.name, "ground");
          return (
          <div key={ex.id}>
            <span className="warmup-step-number">
              {String(i + 1).padStart(2, "0")}
            </span>
            {video ? (
              <button
                type="button"
                className="warmup-step-thumb has-video"
                title="Agrandir la vidéo"
                onClick={() =>
                  setModal({
                    type: "image",
                    src: video.src,
                    poster: video.poster,
                    title: video.label,
                    notice: video.coaching?.notice,
                    noticeTitle: video.coaching?.title,
                    spoken: p.preferences.voice
                      ? video.coaching?.spoken
                      : null,
                  })
                }
              >
                <StepClip
                    className="warmup-step-video"
                    src={video.src}
                    poster={video.poster}
                    title={video.label}
                    reducedMotion={p.preferences.reducedMotion}
                  />
                <Icon name="Maximize2" size={13} />
              </button>
            ) : (
              stretchImage(ex, p.id) && (
                <button
                  type="button"
                  className="warmup-step-thumb"
                  title="Agrandir"
                  onClick={() =>
                    setModal({
                      type: "image",
                      src: stretchImage(ex, p.id),
                      title: ex.name,
                    })
                  }
                >
                  <img
                    className="warmup-step-img"
                    loading="lazy"
                    src={assetSrc(stretchImage(ex, p.id))}
                    alt={ex.name}
                  />
                  <Icon name="Maximize2" size={13} />
                </button>
              )
            )}
            <div>
              <h3>{ex.name}</h3>
              <p>{ex.instruction}</p>
            </div>
            <Badge>{durationLabel(ex.seconds || 30)}</Badge>
          </div>
          );
        })}
      </div>
      <div className="modal-actions">
        <Button
          icon="Play"
          onClick={() =>
            setTimer(
              chosen.map((e) => ({
                name: e.name,
                seconds: e.seconds || 30,
                instruction: e.instruction,
                img: stretchImage(e, p.id),
                pattern: "stretch",
              })),
              { type: "warmup", name: "Étirements guidés" },
            )
          }
        >
          Lancer les étirements guidés
        </Button>
        <Button
          variant="secondary"
          icon="BookOpen"
          onClick={() => setModal({ type: "stretch", exercise: chosen[0] })}
        >
          Voir en détail
        </Button>
        <Button icon="Check" onClick={closeModal}>
          Terminé
        </Button>
      </div>
    </Modal>
  );
}
// Visionneuse : agrandit une vidéo 3D, une image d’étape,
// ou agrandit l’animation créée.
export function ImageViewer({
  src,
  title,
  motion,
  poster,
  notice,
  noticeTitle,
  spoken,
}) {
  const { closeModal } = useApp();
  const videoRef = React.useRef(null);
  React.useEffect(() => {
    const element = videoRef.current;
    return () => {
      element?.pause();
      stopSpeech();
    };
  }, [src]);
  if (!src && !motion) return null;
  const isVideo = typeof src === "string" && /\.(mp4|webm)(\?|#|$)/i.test(src);
  return (
    <Modal title={title || "Mouvement"} onClose={closeModal} wide>
      <div className="image-viewer">
        {isVideo ? (
          <video
            ref={videoRef}
            src={assetSrc(src)}
            poster={poster ? assetSrc(poster) : undefined}
            controls
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="movement-video zoomed"
          />
        ) : src ? (
          <img src={assetSrc(src)} alt={title || "Mouvement"} />
        ) : (
          <HumanAnim spec={motion} className="zoomed" />
        )}
      </div>
      {notice && (
        <p className="movement-media-note movement-coaching-note">
          <strong>{noticeTitle || "Consigne de prise prioritaire."}</strong>{" "}
          {notice}
        </p>
      )}
      <div className="modal-actions">
        {spoken && (
          <Button
            variant="secondary"
            icon="Volume2"
            onClick={() => speak(spoken, true)}
          >
            Écouter le descriptif
          </Button>
        )}
        <Button icon="X" onClick={closeModal}>
          Fermer
        </Button>
      </div>
    </Modal>
  );
}
export function StretchModal({ exercise }) {
  const { p, setModal, closeModal, setTimer } = useApp();
  const visuel = stretchImage(exercise, p.id);
  const video = stepVideoFor(exercise.name, "ground");
  return (
    <Modal
      title={exercise.name}
      subtitle={`${exercise.duration} · étirement doux, jamais douloureux`}
      onClose={closeModal}
    >
      {video ? (
        <button
          type="button"
          className="timer-step-visual has-video"
          title="Agrandir la vidéo"
          onClick={() => setModal({
            type: "image", src: video.src, poster: video.poster, title: video.label,
            notice: video.coaching?.notice, noticeTitle: video.coaching?.title,
            spoken: p.preferences.voice ? video.coaching?.spoken : null,
          })}
        >
          <StepClip
            src={video.src}
            poster={video.poster}
            title={video.label}
            reducedMotion={p.preferences.reducedMotion}
            eager
          />
          <Icon name="Maximize2" size={15} />
        </button>
      ) : visuel ? (
        <button
          type="button"
          className="timer-step-visual"
          title="Agrandir"
          onClick={() =>
            setModal({ type: "image", src: visuel, title: exercise.name })
          }
        >
          <img src={assetSrc(visuel)} alt={exercise.name} />
          <Icon name="Maximize2" size={15} />
        </button>
      ) : (
        <Movement exercise={exercise} />
      )}
      <p className="stretch-instruction">{exercise.instruction}</p>
      {video?.coaching && (
        <p className="movement-media-note movement-coaching-note">
          <strong>{video.coaching.title}</strong> {video.coaching.notice}
        </p>
      )}
      <div className="info-line">
        <Icon name="Wind" />
        <span>
          Respirez lentement, sans rebond et sans bloquer l’air. L’illustration
          montre un mouvement type : suivez en priorité les consignes de
          position.
        </span>
      </div>
      <div className="modal-actions">
        <Button
          variant="primary"
          icon="Play"
          onClick={() =>
            setTimer(
              [
                {
                  name: exercise.name,
                  seconds: 30,
                  pattern: "stretch",
                  instruction: exercise.instruction,
                  img: visuel,
                },
              ],
              { type: "recovery", name: exercise.name },
            )
          }
        >
          Lancer 30 secondes
        </Button>
      </div>
    </Modal>
  );
}
