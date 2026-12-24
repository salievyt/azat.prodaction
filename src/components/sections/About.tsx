"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useContent } from "@/components/providers/ContentProvider";
import { FadeIn, MediaReveal, RevealLines, SectionLabel } from "@/components/ui/primitives";

export function About() {
  const { about, site } = useContent();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const equipment = about.equipment.filter((e) => e.item);

  return (
    <section id="about" ref={ref} aria-label="Обо мне" className="gutter relative border-t border-white/[0.06] py-28 md:py-40">
      <SectionLabel index="03" className="mb-12 md:mb-20">Обо мне</SectionLabel>

      <div className="grid grid-cols-12 gap-x-8 gap-y-14">
        <div className="col-span-12 md:col-span-5 lg:col-span-4">
          <MediaReveal className="relative aspect-[4/5] overflow-hidden bg-coal">
            <motion.div className="absolute inset-[-10%]" style={{ y: imgY }}>
              <Image src={about.portrait} alt={about.portraitAlt} fill sizes="(min-width: 768px) 35vw, 100vw" className="object-cover grayscale-[35%]" />
            </motion.div>
            <div className="corners pointer-events-none absolute inset-4 text-paper/40" />
            <p className="label absolute bottom-5 left-5 flex items-center gap-2">
              <span className="rec-dot" aria-hidden="true" /> {site.videographer} — за кадром
            </p>
          </MediaReveal>
        </div>

        <div className="col-span-12 md:col-span-7 lg:col-span-7 lg:col-start-6">
          <RevealLines
            as="h2"
            lines={about.statement.map((l, i) =>
              i === about.statement.length - 1 ? <span key={i} className="text-paper">{l}</span> : <span key={i} className="text-paper/40">{l}</span>,
            )}
            className="display text-[clamp(2.5rem,5.6vw,5.5rem)] leading-[0.92]"
          />

          <div className="mt-12 space-y-5 text-lg leading-relaxed text-paper/75 md:mt-16">
            {about.bio.map((p, i) => (
              <FadeIn as="p" key={i} delay={i * 0.08} className="max-w-2xl">
                {p}
              </FadeIn>
            ))}
          </div>

          <div className="mt-14 grid gap-10 sm:grid-cols-2">
            {[about.approach, about.philosophy].map((b, i) => (
              <FadeIn key={b.title} delay={i * 0.1} className="border-t border-white/10 pt-6">
                <h3 className="label mb-4 flex items-center gap-2 text-paper">
                  <span className="size-1.5 bg-rec" aria-hidden="true" /> {b.title}
                </h3>
                <p className="leading-relaxed text-mute">{b.text}</p>
              </FadeIn>
            ))}
          </div>

          {equipment.length > 0 && (
            <FadeIn className="mt-16">
              <h3 className="label mb-5 flex items-center justify-between text-paper">
                <span>Оборудование</span>
                <span className="text-mute">Комплект</span>
              </h3>
              <dl className="border-t border-white/10">
                {equipment.map((e, i) => (
                  <div key={e.category} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 border-b border-white/10 py-4">
                    <span className="label text-mute">{String(i + 1).padStart(2, "0")}</span>
                    <dt className="label text-paper/80">{e.category}</dt>
                    <dd className="text-right text-mute transition-colors group-hover:text-paper">{e.item}</dd>
                  </div>
                ))}
              </dl>
            </FadeIn>
          )}
        </div>
      </div>
    </section>
  );
}
