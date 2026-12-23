import React, { useEffect, useRef, useState } from "react";
import { assetSrc } from "../engine/utils.js";

// Lecteur commun des étapes (échauffement, étirements, chronos, protocoles).
// Un WebView Android n'accorde que peu de décodeurs vidéo : une liste qui
// préparait six ou sept clips d'un coup en laissait plusieurs sur leur image,
// et un clip refusé une seule fois restait une image jusqu'à la fin.
// Ici : seuls les clips les plus proches du centre de l'écran sont chargés, ils
// jouent vraiment, ils rendent leur décodeur en partant, et une lecture refusée
// est retentée.
const MAX_ACTIVE = 3;
const RETRIES = 3;
const clips = new Set();
let frame = 0;

function arbitrate() {
  frame = 0;
  const middle = window.innerHeight / 2;
  const wanted = [...clips]
    .filter((clip) => clip.eager || clip.visible)
    .map((clip) => {
      const box = clip.node.getBoundingClientRect();
      return { clip, far: clip.eager ? -1 : Math.abs(box.top + box.height / 2 - middle) };
    })
    .sort((a, b) => a.far - b.far)
    .slice(0, MAX_ACTIVE)
    .map((item) => item.clip);
  for (const clip of clips) clip.setActive(wanted.includes(clip));
}
function schedule() {
  if (!frame) frame = window.requestAnimationFrame(arbitrate);
}

export default function StepClip({
  src,
  poster,
  title,
  className,
  reducedMotion = false,
  eager = false,
}) {
  const ref = useRef(null);
  const [active, setActive] = useState(eager);
  const [attempt, setAttempt] = useState(0);
  const retry = useRef(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const clip = { node, eager, visible: false, setActive };
    clips.add(clip);
    let observer = null;
    if (typeof IntersectionObserver === "undefined") clip.visible = true;
    else {
      observer = new IntersectionObserver(([entry]) => {
        clip.visible = entry.isIntersecting;
        schedule();
      });
      observer.observe(node);
    }
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    schedule();
    return () => {
      observer?.disconnect();
      document.removeEventListener("scroll", schedule, { capture: true });
      clips.delete(clip);
      window.clearTimeout(retry.current);
      // Rend le décodeur tout de suite, sans attendre le ramasse-miettes.
      node.pause();
      node.removeAttribute("src");
      node.load();
      schedule();
    };
  }, [eager]);

  useEffect(() => setAttempt(0), [src]);

  const playing = active && !!src && !reducedMotion;
  useEffect(() => {
    const node = ref.current;
    if (!node || !src) return;
    const url = assetSrc(src);
    const update = () => {
      if (playing && !document.hidden) {
        if (node.getAttribute("src") !== url || node.error) {
          node.setAttribute("src", url);
          node.load();
        }
        node.play()?.catch(() => {});
      } else {
        node.pause();
        if (!playing && node.hasAttribute("src")) {
          node.removeAttribute("src");
          node.load();
        }
      }
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [playing, src, attempt]);

  return (
    <video
      ref={ref}
      className={className}
      data-clip={src}
      poster={poster ? assetSrc(poster) : undefined}
      title={title}
      muted
      loop
      playsInline
      preload="metadata"
      onError={() => {
        if (!playing || attempt >= RETRIES) return;
        window.clearTimeout(retry.current);
        retry.current = window.setTimeout(
          () => setAttempt((n) => n + 1),
          500 * (attempt + 1),
        );
      }}
    />
  );
}
