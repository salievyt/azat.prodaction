"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import { useContent } from "@/components/providers/ContentProvider";
import { FadeIn, MediaReveal, RevealLines, SectionLabel } from "@/components/ui/primitives";

/** Asymmetric collage placement + parallax speed per shot. */
const LAYOUT = [
  { cls: "col-span-12 md:col-span-7", aspect: "aspect-[16/10]", speed: -24 },
  { cls: "col-span-10 col-start-3 md:col-span-4 md:col-start-9 md:mt-32", aspect: "aspect-[4/5]", speed: 36 },
  { cls: "col-span-8 md:col-span-3 md:col-start-2 md:mt-0", aspect: "aspect-[3/4]", speed: 16 },
  { cls: "col-span-12 md:col-span-5 md:col-start-6 md:mt-16", aspect: "aspect-[16/11]", speed: -32 },
  { cls: "col-span-12 md:col-span-6 md:col-start-1 md:mt-10", aspect: "aspect-[16/9]", speed: 20 },
  { cls: "col-span-8 col-start-5 md:col-span-4 md:col-start-8 md:mt-40", aspect: "aspect-[4/5]", speed: -20 },
];

function Shot({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const { behindTheFrame } = useContent();
  const s = behindTheFrame[i];
  const l = LAYOUT[i % LAYOUT.length];
  const y = useTransform(progress, [0, 1], [l.speed, -l.speed]);
  return (
    <motion.figure className={l.cls} style={{ y }}>
      <MediaReveal from={i % 2 ? "right" : "left"} className={`relative overflow-hidden bg-coal ${l.aspect}`}>
        <Image
          src={s.image}
          alt={`За кадром — ${s.title}`}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1600ms] ease-[var(--ease-out-expo)] hover:scale-105"
        />
      </MediaReveal>
      <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="label text-rec">СЦ.{String(i + 1).padStart(2, "0")}</span>
        <span className="label whitespace-nowrap text-paper">{s.title}</span>
        <span className="hidden text-sm text-mute lg:inline">— {s.caption}</span>
      </figcaption>
    </motion.figure>
  );
}

function GradeCompare() {
  const { grade } = useContent();
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromX = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <div>
      <div
        ref={box}
        className="relative aspect-[4/3] cursor-ew-resize touch-pan-y select-none overflow-hidden bg-coal md:aspect-[21/9]"
        data-cursor="Тяни"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromX(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && setFromX(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Image src={grade.after} alt={`${grade.alt} — после цветокоррекции`} fill sizes="100vw" className="pointer-events-none object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={grade.before} alt={`${grade.alt} — лог-исходник`} fill sizes="100vw" className="pointer-events-none object-cover" />
        </div>
        <span className="label absolute left-4 top-4 bg-ink/80 px-2.5 py-1.5 md:left-6 md:top-6">Лог · исходник</span>
        <span className="label absolute right-4 top-4 flex items-center gap-2 bg-ink/80 px-2.5 py-1.5 md:right-6 md:top-6">
          <span className="size-1.5 rounded-full bg-rec" aria-hidden="true" /> После грейдинга
        </span>
        <div className="pointer-events-none absolute inset-y-0 w-px bg-paper" style={{ left: `${pos}%` }}>
          <div className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-paper bg-ink/60 text-paper">
            <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden="true">
              <path d="M5 1L1 5l4 4M13 1l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Сравнение до и после цветокоррекции"
          className="peer absolute inset-0 size-full cursor-ew-resize opacity-0"
          tabIndex={0}
          onPointerDown={(e) => e.preventDefault()}
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <p className="label text-paper">До / После — цветокоррекция</p>
        <p className="label text-mute">Потяните, чтобы сравнить</p>
      </div>
    </div>
  );
}

export function BehindTheFrame() {
  const { behindTheFrame } = useContent();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <section aria-label="За кадром" className="relative overflow-hidden border-t border-white/[0.06] bg-coal py-28 md:py-40">
      <div className="gutter mb-20 grid grid-cols-12 gap-y-8 md:mb-28">
        <div className="col-span-12 lg:col-span-8">
          <SectionLabel index="04" className="mb-8">За кадром</SectionLabel>
          <RevealLines lines={["За", <span key="t">кадром<span className="text-rec">.</span></span>]} className="display text-[clamp(3.5rem,11vw,10.5rem)]" />
        </div>
        <FadeIn className="col-span-12 self-end text-lg leading-relaxed text-mute lg:col-span-4">
          Процесс — часть результата. Риги, свет, движение, монтаж и цвет — каждый шаг продуман до того, как включится камера.
        </FadeIn>
      </div>

      <div ref={ref} className="gutter grid grid-cols-12 gap-x-4 gap-y-16 md:gap-x-8 md:gap-y-20">
        {behindTheFrame.map((_, i) => (
          <Shot key={i} i={i} progress={scrollYProgress} />
        ))}
      </div>

      <div className="gutter mt-28 md:mt-40">
        <GradeCompare />
      </div>
    </section>
  );
}
