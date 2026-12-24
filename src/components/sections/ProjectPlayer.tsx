"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { categoryLabel, type Project } from "@/content/projects";
import { useSmoothScroll } from "@/components/providers/Providers";
import { EASE, EASE_OUT } from "@/components/ui/primitives";

function fmt(t: number) {
  if (!Number.isFinite(t)) return "00:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Cinematic fullscreen player. Opens by expanding a clip-path from the
 * clicked frame to the full viewport, and collapses back on close.
 */
export function ProjectPlayer({ project, origin, onClose }: { project: Project; origin: DOMRect; onClose: () => void }) {
  const { lock, unlock } = useSmoothScroll();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const vw = typeof window !== "undefined" ? window.innerWidth : 1;
  const vh = typeof window !== "undefined" ? window.innerHeight : 1;
  const from = `inset(${origin.top}px ${vw - origin.right}px ${vh - origin.bottom}px ${origin.left}px)`;

  useEffect(() => {
    lock();
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    return () => {
      unlock();
      prev?.focus({ preventScroll: true });
    };
  }, [lock, unlock]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const v = video.current;
      if (e.key === "Escape") onClose();
      else if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "m" && v) {
        v.muted = !v.muted;
        setMuted(v.muted);
      } else if (e.key === "f") root.current?.requestFullscreen?.();
      else if (e.key === "ArrowRight" && v) v.currentTime = Math.min(v.duration, v.currentTime + 5);
      else if (e.key === "ArrowLeft" && v) v.currentTime = Math.max(0, v.currentTime - 5);
      else if (e.key === "Tab" && root.current) {
        // Simple focus trap
        const f = root.current.querySelectorAll<HTMLElement>("button, input");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const progress = duration ? time / duration : 0;

  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} — видеоплеер`}
      className="fixed inset-0 z-[80] flex flex-col bg-ink"
      initial={{ clipPath: from }}
      animate={{ clipPath: "inset(0px 0px 0px 0px)" }}
      exit={{ clipPath: from, transition: { duration: 0.8, ease: EASE } }}
      transition={{ duration: 0.9, ease: EASE }}
      data-lenis-prevent
    >
      <video
        ref={video}
        src={project.video}
        poster={project.cover}
        className="absolute inset-0 size-full object-contain"
        autoPlay
        muted={muted}
        loop
        playsInline
        preload="auto"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      {/* Scope bars */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-ink/90 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-ink/95 to-transparent" />

      <motion.div
        className="gutter relative flex items-start justify-between gap-6 pt-6"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.8, ease: EASE_OUT } }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
      >
        <div>
          <p className="label flex items-center gap-2.5 text-paper/80">
            <span className="rec-dot" aria-hidden="true" /> {categoryLabel(project.category)} <span className="text-mute">· {project.year}</span>
          </p>
          <h2 className="display mt-3 text-[clamp(2.5rem,7vw,6.5rem)]">{project.title}</h2>
          <p className="mt-2 max-w-md text-mute">{project.logline}</p>
        </div>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          className="label group flex shrink-0 items-center gap-3 border border-paper/25 px-4 py-3 transition-colors hover:border-rec hover:bg-rec"
          aria-label="Закрыть плеер"
        >
          Закрыть
          <span className="relative block size-3" aria-hidden="true">
            <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-paper" />
            <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-paper" />
          </span>
        </button>
      </motion.div>

      <motion.div
        className="gutter relative mt-auto pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 0.7, duration: 0.8, ease: EASE_OUT } }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
      >
        <div className="label mb-4 flex flex-wrap items-center justify-between gap-3 text-mute">
          <span>{project.role}</span>
          {project.demo && <span className="text-paper/50">Демо-материал — будет заменён реальным фильмом</span>}
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <button type="button" onClick={toggle} className="label w-14 text-left text-paper" aria-label={playing ? "Пауза" : "Воспроизвести"}>
            {playing ? "Пауза" : "Плей"}
          </button>
          <span className="label tabular-nums text-paper/70">{fmt(time)}</span>
          <div className="relative h-6 flex-1">
            <div className="absolute inset-x-0 top-1/2 h-px bg-paper/20" />
            <div className="absolute left-0 top-1/2 h-px bg-rec" style={{ width: `${progress * 100}%` }} />
            <div
              className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rec"
              style={{ left: `${progress * 100}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.01}
              value={time}
              aria-label="Перемотка"
              onChange={(e) => {
                const v = video.current;
                if (v) v.currentTime = Number(e.target.value);
                setTime(Number(e.target.value));
              }}
              className="absolute inset-0 w-full cursor-pointer opacity-0"
            />
          </div>
          <span className="label tabular-nums text-mute">{fmt(duration)}</span>
          <button
            type="button"
            className="label text-paper/80 hover:text-paper"
            onClick={() => {
              const v = video.current;
              if (!v) return;
              v.muted = !v.muted;
              setMuted(v.muted);
            }}
          >
            {muted ? "Звук выкл" : "Звук вкл"}
          </button>
          <button
            type="button"
            className="label hidden text-paper/80 hover:text-paper sm:block"
            onClick={() => {
              const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
              if (root.current?.requestFullscreen) root.current.requestFullscreen();
              else v?.webkitEnterFullscreen?.();
            }}
          >
            Во весь экран
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
