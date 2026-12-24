"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useContent } from "@/components/providers/ContentProvider";
import { EASE, EASE_OUT, RevealLines, SectionLabel } from "@/components/ui/primitives";

export function Services() {
  const { services } = useContent();
  const [active, setActive] = useState(0);
  const current = services[Math.min(active, services.length - 1)];
  if (!current) return null;

  return (
    <section id="services" aria-label="Услуги" className="gutter relative border-t border-white/[0.06] py-28 md:py-40">
      <div className="mb-16 grid grid-cols-12 gap-y-8 md:mb-24">
        <div className="col-span-12 lg:col-span-8">
          <SectionLabel index="02" className="mb-8">Услуги</SectionLabel>
          <RevealLines
            lines={["От первого кадра", <span key="l">до финального <span className="text-rec">монтажа.</span></span>]}
            className="display text-[clamp(3rem,8.5vw,8.5rem)]"
          />
        </div>
        <p className="col-span-12 self-end text-lg leading-relaxed text-mute lg:col-span-4">
          Съёмка и постпродакшн в одних руках — тот, кто выстраивает кадр, доводит его до финала.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-x-8">
        {/* Sticky preview (desktop) */}
        <div className="relative col-span-5 hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+2rem)]">
            <div className="relative aspect-[4/5] overflow-hidden bg-coal">
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.image}
                  className="absolute inset-0"
                  initial={{ clipPath: "inset(0% 0% 100% 0%)", scale: 1.15 }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.4 } }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  <Image src={current.image} alt="" fill sizes="40vw" className="object-cover" />
                  <div className="absolute inset-0 bg-ink/20" />
                </motion.div>
              </AnimatePresence>
              <div className="corners pointer-events-none absolute inset-4 text-paper/40" />
              <div className="label absolute left-6 top-6 flex items-center gap-2.5">
                <span className="rec-dot" aria-hidden="true" />
                {String(active + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
              </div>
              <div className="absolute inset-x-6 bottom-6 flex flex-wrap gap-2">
                {current.tags.map((t) => (
                  <span key={t} className="label bg-ink/80 px-2.5 py-1.5 text-paper/80">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ol className="col-span-12 border-t border-white/10 lg:col-span-7">
          {services.map((s, i) => {
            const isActive = i === active;
            return (
              <motion.li
                key={s.title}
                className="border-b border-white/10"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -5% 0px" }}
                transition={{ duration: 0.9, ease: EASE_OUT, delay: i * 0.05 }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              >
                <button
                  type="button"
                  aria-expanded={isActive}
                  onClick={() => setActive(i)}
                  className="group flex w-full items-baseline gap-5 py-7 text-left md:gap-8 md:py-9"
                >
                  <span className={`label w-8 shrink-0 transition-colors ${isActive ? "text-rec" : "text-mute"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`display flex-1 text-[clamp(2rem,4.6vw,4.25rem)] transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] ${
                      isActive ? "translate-x-2 text-paper" : "text-paper/35 group-hover:text-paper/70"
                    }`}
                  >
                    {s.title}
                  </span>
                  <span
                    className={`mt-3 hidden size-2 shrink-0 rounded-full bg-rec transition-transform duration-500 md:block ${isActive ? "scale-100" : "scale-0"}`}
                    aria-hidden="true"
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-700 ease-[var(--ease-out-expo)] ${
                    isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="flex flex-col gap-6 pb-9 pl-[3.25rem] md:pl-16">
                      <p className="max-w-xl text-lg leading-relaxed text-paper/75">{s.description}</p>
                      <div className="relative aspect-[16/9] overflow-hidden lg:hidden">
                        <Image src={s.image} alt="" fill sizes="100vw" className="object-cover" />
                      </div>
                      <p className="label text-mute">{s.tags.join("  ·  ")}</p>
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
