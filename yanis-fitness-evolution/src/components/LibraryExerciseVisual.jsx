import React, { useEffect, useRef, useState } from "react";
import { assetSrc } from "../engine/utils.js";
import { videoFor } from "../data/exercise-videos.js";
import { exerciseGif, gifThumb } from "../data/media.js";
import { Icon } from "./ui.jsx";

// Une fiche filmée n'a qu'une démonstration : sa vidéo. Sur ordinateur, seule
// la carte visible charge le clip, les autres gardent le poster. Sur téléphone,
// un WebView ne décode qu'une vidéo à la fois : une seule carte joue, les
// autres montrent le poster du même clip. Jamais d'anatomie à la place d'un
// clip, jamais de GIF en secours d'une fiche filmée.

const ANATOMY_MUSCLES = ["dos", "fes", "isc", "moy", "tri", "lom", "epP"];

const anatomyFor = (exercise) =>
  `/human/${ANATOMY_MUSCLES.includes(exercise.muscle) ? "back" : "front"}-card.webp`;

export default function LibraryExerciseVisual({ exercise, onOpen, reducedMotion }) {
  const video = videoFor(exercise);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [centered, setCentered] = useState(true);
  const [failed, setFailed] = useState(false);
  // Un WebView Android abandonne les vidéos au-delà de une ou deux : sur petit
  // écran, on réserve la lecture à la carte entièrement visible.
  const [singleVideo, setSingleVideo] = useState(false);

  const gif = exerciseGif(exercise);
  const animatedGif = gif && !reducedMotion ? gif : null;
  const playable = !!video && !failed && visible && !reducedMotion && (!singleVideo || centered);
  // Le poster du clip est la seule image de la carte. Sans clip seulement, on
  // descend vers la vignette du GIF, puis vers l'anatomie.
  const still = assetSrc(
    video?.poster ? video.poster : gif ? gifThumb(gif) : anatomyFor(exercise),
  );

  useEffect(() => {
    setFailed(false);
    setVisible(false);
  }, [exercise.id, video?.src]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 700px)");
    const apply = () => setSingleVideo(query.matches);
    apply();
    query.addEventListener?.("change", apply);
    return () => query.removeEventListener?.("change", apply);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      // Le navigateur écarte une vidéo qu'il juge hors zone utile : on ne joue
      // que la carte entièrement à l'écran.
      const rect = entry.boundingClientRect;
      setCentered(entry.isIntersecting && rect.top >= -80 && rect.bottom <= window.innerHeight + 80);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [exercise.id, !!video, singleVideo]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => {
      if (playable && !document.hidden) node.play()?.catch(() => {});
      else node.pause();
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      node.pause();
    };
  }, [playable]);

  return (
    <button
      className="exercise-card-visual"
      onClick={() => onOpen(exercise.id)}
      aria-label={`Démonstration ${exercise.name}`}
    >
      {video && !failed ? (
        <video
          ref={ref}
          className="library-video-preview"
          src={playable ? assetSrc(video.src) : undefined}
          poster={still}
          preload="none"
          autoPlay={playable}
          muted
          loop
          playsInline
          aria-hidden="true"
          // Le poster du clip reste affiché : la carte change d'image et
          // d'étiquette uniquement si aucune image du clip n'est disponible.
          onError={() => {
            if (playable) setFailed(true);
          }}
        />
      ) : (
        <img
          className={video || gif ? undefined : "library-anatomy-preview"}
          loading="lazy"
          src={still}
          alt=""
          onError={(event) => {
            const image = event.currentTarget;
            if (!image.dataset.fallback && !video && animatedGif) {
              image.dataset.fallback = "gif";
              image.src = assetSrc(animatedGif);
            } else if (image.dataset.fallback !== "anatomy") {
              image.dataset.fallback = "anatomy";
              image.src = assetSrc(anatomyFor(exercise));
            }
          }}
        />
      )}
      <span className="play-circle"><Icon name="Play" size={16} /></span>
      <span className="visual-label">
        {video ? "DÉMONSTRATION · AVEC CONSIGNE" : gif ? "GUIDE HUMAIN · SANS CLIP" : "ANATOMIE RÉALISTE"}
      </span>
    </button>
  );
}
