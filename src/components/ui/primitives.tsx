"use client";

import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useContent } from "@/components/providers/ContentProvider";

export const EASE = [0.76, 0, 0.24, 1] as const;
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Subscribes to a media query; false during SSR. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/* ── Logo ─────────────────────────────────────────────────── */

export function Logo({ className = "" }: { className?: string }) {
  const brand = useContent().site.brand;
  const i = brand.indexOf(".");
  const [a, b] = i > 0 ? [brand.slice(0, i), brand.slice(i + 1)] : [brand, ""];
  return (
    <span className={`display inline-flex items-baseline whitespace-nowrap ${className}`}>
      {a}
      {b && <span className="text-rec">.</span>}
      {b}
    </span>
  );
}

/* ── REC indicator ────────────────────────────────────────── */

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

/** Running SMPTE-style timecode (HH:MM:SS:FF @ 25fps) from mount. */
export function useTimecode(running = true) {
  const [tc, setTc] = useState("00:00:00:00");
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let raf = 0;
    let last = "";
    const tick = () => {
      const ms = performance.now() - start;
      const f = Math.floor((ms / 40) % 25);
      const s = Math.floor(ms / 1000);
      const next = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
      if (next !== last) {
        last = next;
        setTc(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);
  return tc;
}

export function RecIndicator({ showTimecode = true, className = "" }: { showTimecode?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const tc = useTimecode(showTimecode && !reduce);
  return (
    <span className={`label inline-flex items-center gap-2.5 ${className}`}>
      <span className="rec-dot" aria-hidden="true" />
      <span className="font-medium text-paper">REC</span>
      {showTimecode && (
        <span className="tabular-nums text-paper/70" aria-hidden="true">
          {tc}
        </span>
      )}
    </span>
  );
}

/* ── Section label ────────────────────────────────────────── */

export function SectionLabel({ index, children, className = "" }: { index: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`label flex items-center gap-3 text-mute ${className}`}>
      <span className="inline-block size-1.5 bg-rec" aria-hidden="true" />
      <span className="text-paper">{index}</span>
      <span className="h-px w-8 bg-mute/50" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/* ── Masked line reveal ───────────────────────────────────── */

const lineVariants: Variants = {
  hidden: { y: "108%" },
  show: (i: number) => ({
    y: "0%",
    transition: { duration: 1.1, ease: EASE_OUT, delay: i * 0.09 },
  }),
};

/**
 * Reveals each line from behind a mask, like a title card.
 * Pass `as` for semantic headings; lines are rendered as block spans.
 */
export function RevealLines({
  lines,
  as: Tag = "h2",
  className = "",
  lineClassName = "",
  delay = 0,
  once = true,
  animateNow,
}: {
  lines: React.ReactNode[];
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  lineClassName?: string;
  delay?: number;
  once?: boolean;
  /** Force animation regardless of viewport (e.g. hero after intro). */
  animateNow?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: "0px 0px -12% 0px" });
  const show = animateNow ?? inView;
  return (
    <Tag ref={ref as never} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pt-[0.14em] -mt-[0.14em] pb-[0.1em] -mb-[0.1em]">
          <motion.span
            className={`block will-change-transform ${lineClassName}`}
            variants={lineVariants}
            initial="hidden"
            animate={show ? "show" : "hidden"}
            custom={i + delay / 0.09}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/* ── Fade-up for paragraphs/blocks ───────────────────────── */

export function FadeIn({
  children,
  className = "",
  delay = 0,
  y = 24,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "p" | "li" | "ul" | "span";
}) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: EASE_OUT, delay }}
    >
      {children}
    </Comp>
  );
}

/* ── Clip-path media reveal ───────────────────────────────── */

export function MediaReveal({
  children,
  className = "",
  from = "bottom",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  from?: "bottom" | "left" | "right" | "top";
  delay?: number;
}) {
  const hidden = {
    bottom: "inset(100% 0% 0% 0%)",
    top: "inset(0% 0% 100% 0%)",
    left: "inset(0% 100% 0% 0%)",
    right: "inset(0% 0% 0% 100%)",
  }[from];
  return (
    <motion.div
      className={className}
      initial={{ clipPath: hidden }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.3, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ── Marquee ─────────────────────────────────────────────── */

export function Marquee({ items, className = "" }: { items: readonly string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="display px-6 text-[clamp(2.5rem,7vw,6.5rem)] md:px-10">{item}</span>
          <span className="size-2.5 rounded-full bg-rec md:size-3.5" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
