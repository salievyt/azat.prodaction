"use client";

import { getImageProps } from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useContent } from "@/components/providers/ContentProvider";
import { EASE, EASE_OUT, RecIndicator, RevealLines } from "@/components/ui/primitives";

const common = { alt: "", sizes: "100vw", fetchPriority: "high" as const, loading: "eager" as const };

const MOBILE_MQ = "(max-width: 767px) and (orientation: portrait)";

/** Intro timing (seconds) — letterbox opens, then type rolls in. */
const INTRO = 1.25;

export function Hero() {
  const { site } = useContent();
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src: site.hero.poster, width: 1920, height: 1080 });
  const {
    props: { srcSet: mobileSrcSet, ...posterRest },
  } = getImageProps({ ...common, src: site.hero.posterMobile, width: 720, height: 1280 });
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [shot, setShot] = useState(0);
  const [ready, setReady] = useState(false);

  // Choose the right reel for the device after hydration, skip on reduced motion / data saver.
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduce || conn?.saveData) return () => cancelAnimationFrame(id);
    const mq = window.matchMedia(MOBILE_MQ);
    const pick = () => setVideoSrc(mq.matches ? site.hero.videoMobile : site.hero.video);
    pick();
    mq.addEventListener("change", pick);
    return () => {
      cancelAnimationFrame(id);
      mq.removeEventListener("change", pick);
    };
  }, [reduce, site.hero.video, site.hero.videoMobile]);

  // Pause the reel when the hero is off-screen.
  useEffect(() => {
    const v = videoRef.current;
    const el = ref.current;
    if (!v || !el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [videoSrc]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  // Letterbox closes toward 2.39:1 as you scroll away.
  const bar = useTransform(scrollYProgress, [0, 0.8], ["0vh", "13vh"]);

  const show = ready;
  const d = reduce ? 0 : INTRO;

  return (
    <section
      id="home"
      ref={ref}
      aria-label="Вступление"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-ink"
    >
      {/* Media */}
      <motion.div className="absolute inset-0" style={{ scale: reduce ? 1 : videoScale }}>
        <picture>
          <source media={MOBILE_MQ} srcSet={mobileSrcSet} />
          <source srcSet={desktopSrcSet} />
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img {...posterRest} className="absolute inset-0 size-full object-cover" />
        </picture>
        {videoSrc && (
          <video
            ref={videoRef}
            key={videoSrc}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-[1500ms] ${playing ? "opacity-100" : "opacity-0"}`}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
            onTimeUpdate={(e) => {
              const i = Math.min(
                site.hero.shots.length - 1,
                Math.floor(e.currentTarget.currentTime / site.hero.shotLength),
              );
              setShot((s) => (s === i ? s : i));
            }}
          />
        )}
        {/* Grade + legibility */}
        <div className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(8_8_8/0.75)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
      </motion.div>

      {/* Letterbox — opens on load, closes toward scope on scroll */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-20 bg-ink"
        initial={{ height: reduce ? "0vh" : "50.5vh" }}
        animate={{ height: "0vh" }}
        transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-20 bg-ink"
        initial={{ height: reduce ? "0vh" : "50.5vh" }}
        animate={{ height: "0vh" }}
        transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
      />
      {!reduce && (
        <>
          <motion.div aria-hidden="true" className="absolute inset-x-0 top-0 z-20 bg-ink" style={{ height: bar }} />
          <motion.div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-20 bg-ink" style={{ height: bar }} />
        </>
      )}

      {/* Viewfinder */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[var(--gutter)] bottom-5 top-[calc(var(--header-h)+0.5rem)] z-10 text-paper/35 md:bottom-7"
        initial={{ opacity: 0, scale: 1.04 }}
        animate={show ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 1.2, ease: EASE_OUT, delay: d }}
      >
        <div className="corners absolute inset-0" />
        <div className="absolute left-4 top-4 md:left-6 md:top-5">
          <RecIndicator />
        </div>
        <div className="label absolute right-4 top-4 text-right text-paper/70 md:right-6 md:top-5">
          <span className="tabular-nums">ШОТ {String(shot + 1).padStart(2, "0")}/{String(site.hero.shots.length).padStart(2, "0")}</span>
          <span className="ml-3 hidden text-paper/45 sm:inline">{site.hero.shots[shot]}</span>
        </div>
        <div className="absolute left-1/2 top-1/2 hidden size-6 -translate-x-1/2 -translate-y-1/2 lg:block">
          <span className="absolute left-1/2 top-0 h-full w-px bg-paper/30" />
          <span className="absolute left-0 top-1/2 h-px w-full bg-paper/30" />
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        className="gutter relative z-10 flex h-full flex-col justify-end pb-16 md:pb-20"
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <div className="px-0 md:px-6">
          <motion.p
            className="label mb-5 flex items-center gap-3 text-paper/80 md:mb-7"
            initial={{ opacity: 0, x: -16 }}
            animate={show ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 1, ease: EASE_OUT, delay: d + 0.05 }}
          >
            <span className="text-paper">{site.brand}</span>
            <span className="h-px w-10 bg-rec" aria-hidden="true" />
            <span className="text-mute">Шоурил</span>
          </motion.p>

          <RevealLines
            as="h1"
            animateNow={show}
            delay={d}
            className="display text-[clamp(3.4rem,14vw,14rem)] leading-[0.94] tracking-[-0.01em]"
            lines={[
              <>
                <span className="sr-only">{site.brand} — </span>Каждый кадр<span className="text-rec">.</span>
              </>,
              <span key="b" className="block pl-[0.9em] md:pl-[1.6em]">
                История<span className="text-rec">.</span>
              </span>,
            ]}
          />

          <div className="mt-8 flex flex-col gap-7 md:mt-10 md:flex-row md:items-end md:justify-between">
            <motion.p
              className="label max-w-md text-paper/80"
              initial={{ opacity: 0, y: 12 }}
              animate={show ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1, ease: EASE_OUT, delay: d + 0.35 }}
            >
              {site.disciplines.map((item, i) => (
                <span key={item} className="whitespace-nowrap">
                  {i > 0 && <span className="mx-2 text-rec">/</span>}
                  {item}
                </span>
              ))}
            </motion.p>

            <motion.div
              className="flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 12 }}
              animate={show ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1, ease: EASE_OUT, delay: d + 0.45 }}
            >
              <a
                href="#works"
                className="label group relative inline-flex items-center gap-3 overflow-hidden bg-paper px-5 py-4 text-ink md:px-6"
              >
                <span className="absolute inset-0 origin-left scale-x-0 bg-rec transition-transform duration-500 ease-[var(--ease-cine)] group-hover:scale-x-100" />
                <span className="relative transition-colors duration-500 group-hover:text-paper">Смотреть работы</span>
                <span className="relative transition-[color,transform] duration-500 group-hover:translate-x-1 group-hover:text-paper" aria-hidden="true">
                  →
                </span>
              </a>
              <a
                href="#contact"
                className="label group inline-flex items-center gap-3 border border-paper/30 px-5 py-4 transition-colors duration-300 hover:border-paper md:px-6"
              >
                <span className="size-1.5 rounded-full bg-rec" aria-hidden="true" />
                Заказать съёмку
              </a>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.a
        href="#works"
        aria-label="Прокрутить к работам"
        className="label absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-3 text-paper/60 hover:text-paper lg:flex"
        initial={{ opacity: 0 }}
        animate={show ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: d + 0.8 }}
        style={reduce ? undefined : { opacity: contentOpacity }}
      >
        <span>Листайте</span>
        <span className="relative block h-8 w-px overflow-hidden bg-paper/20">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2s_var(--ease-cine)_infinite] bg-rec motion-reduce:animate-none" />
        </span>
      </motion.a>
    </section>
  );
}
