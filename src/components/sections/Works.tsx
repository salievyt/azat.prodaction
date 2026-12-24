"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { categories, categoryLabel, type Project } from "@/content/projects";
import { useContent } from "@/components/providers/ContentProvider";
import { EASE_OUT, RevealLines, SectionLabel, useMediaQuery } from "@/components/ui/primitives";
import { ProjectPlayer } from "@/components/sections/ProjectPlayer";

/** Editorial placement per slot on large screens (cycles). */
const SLOTS = [
  "lg:col-span-8 lg:col-start-1",
  "lg:col-span-4 lg:col-start-9 lg:mt-48",
  "lg:col-span-5 lg:col-start-2 lg:-mt-24",
  "lg:col-span-6 lg:col-start-7 lg:mt-24",
  "lg:col-span-10 lg:col-start-2",
  "lg:col-span-4 lg:col-start-1 lg:mt-16",
  "lg:col-span-7 lg:col-start-6 lg:mt-40",
];

const ASPECT: Record<Project["format"], string> = {
  landscape: "aspect-[16/10]",
  portrait: "aspect-[4/5]",
  wide: "aspect-[21/9]",
};

function WorkItem({
  project,
  index,
  slot,
  onOpen,
}: {
  project: Project;
  index: number;
  slot: string;
  onOpen: (p: Project, el: HTMLElement) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [hover, setHover] = useState(false);
  const [armed, setArmed] = useState(false);
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const enter = () => {
    if (!canHover) return;
    setArmed(true);
    setHover(true);
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (hover) v.play().catch(() => {});
    else v.pause();
  }, [hover]);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.3 } }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.1, ease: EASE_OUT }}
      className={`col-span-12 ${slot}`}
    >
      <button
        type="button"
        className="group block w-full text-left"
        onClick={() => frame.current && onOpen(project, frame.current)}
        onPointerEnter={enter}
        onPointerLeave={() => setHover(false)}
        onFocus={enter}
        onBlur={() => setHover(false)}
        aria-label={`Смотреть «${project.title}» — ${categoryLabel(project.category)}`}
        data-cursor="Смотреть"
      >
        <div ref={frame} className={`relative overflow-hidden bg-coal ${ASPECT[project.format]}`}>
          <Image
            src={project.cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover transition-[transform,filter] duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04] [filter:saturate(0.85)] group-hover:[filter:saturate(1)]"
          />
          {canHover && (
            <video
              ref={video}
              src={armed ? project.preview ?? project.video : undefined}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className={`absolute inset-0 size-full scale-[1.04] object-cover transition-opacity duration-700 ${hover ? "opacity-100" : "opacity-0"}`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
          {/* Hover chrome */}
          <div className="corners pointer-events-none absolute inset-3 text-rec opacity-0 transition-all duration-500 group-hover:inset-4 group-hover:opacity-100 md:inset-4 md:group-hover:inset-5" />
          <div className="label absolute left-4 top-4 flex items-center gap-2 opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:left-6 md:top-6">
            <span className="rec-dot" aria-hidden="true" /> Превью
          </div>
          {project.demo && (
            <span className="label absolute right-4 top-4 border border-paper/30 px-2 py-1 !text-[9px] text-paper/70 md:right-6 md:top-6">
              Демо
            </span>
          )}
          {/* Mobile play affordance */}
          <span className="absolute bottom-4 right-4 flex size-11 items-center justify-center rounded-full bg-rec md:hidden" aria-hidden="true">
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor"><path d="M0 0l12 7-12 7z" /></svg>
          </span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-4 md:mt-5">
          <div className="flex items-baseline gap-4">
            <span className="label text-rec">{String(index + 1).padStart(2, "0")}</span>
            <h3 className="display text-[clamp(1.9rem,3.6vw,3.4rem)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1.5">
              {project.title}
            </h3>
          </div>
          <p className="label mt-2 shrink-0 text-right text-mute">
            {categoryLabel(project.category)}
            <br />
            <span className="text-paper/50">{project.year}</span>
          </p>
        </div>
      </button>
    </motion.li>
  );
}

export function Works() {
  const { projects } = useContent();
  const [filter, setFilter] = useState<string>("All");
  const [open, setOpen] = useState<{ project: Project; rect: DOMRect } | null>(null);

  const list = useMemo(
    () => (filter === "All" ? projects : projects.filter((p) => p.category === filter)),
    [filter, projects],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { All: projects.length };
    projects.forEach((p) => (c[p.category] = (c[p.category] ?? 0) + 1));
    return c;
  }, [projects]);

  const openProject = useCallback((project: Project, el: HTMLElement) => {
    setOpen({ project, rect: el.getBoundingClientRect() });
    history.replaceState(null, "", `?work=${project.slug}#works`);
  }, []);

  const closeProject = useCallback(() => {
    setOpen(null);
    history.replaceState(null, "", window.location.pathname + "#works");
  }, []);

  // Deep link: /?work=slug opens the player.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("work");
    const p = projects.find((x) => x.slug === slug);
    if (!p) return;
    const id = requestAnimationFrame(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setOpen({ project: p, rect: new DOMRect(w * 0.25, h * 0.3, w * 0.5, h * 0.4) });
    });
    return () => cancelAnimationFrame(id);
  }, [projects]);

  const filters = ["All", ...categories];
  const filterLabel = (f: string) => (f === "All" ? "Все" : categoryLabel(f));

  return (
    <section id="works" aria-label="Избранные работы" className="gutter relative py-28 md:py-40">
      <div className="mb-14 grid grid-cols-12 gap-y-10 md:mb-24">
        <div className="col-span-12 lg:col-span-7">
          <SectionLabel index="01" className="mb-8">Избранные работы</SectionLabel>
          <RevealLines
            lines={[
              "Избранные",
              <span key="w" className="inline-flex items-start gap-3">
                работы
                <sup className="label mt-[0.6em] text-rec !text-sm">({String(projects.length).padStart(2, "0")})</sup>
              </span>,
            ]}
            className="display text-[clamp(4rem,13vw,12rem)]"
          />
        </div>
        <div className="col-span-12 flex flex-col justify-end lg:col-span-5">
          <p className="max-w-md text-lg leading-relaxed text-mute">
            Реклама, мероприятия, свадьбы и короткие фильмы — подборка кадров. Наведите, чтобы увидеть превью, нажмите, чтобы смотреть.
          </p>
          {projects.some((p) => p.demo) && <p className="label mt-4 text-paper/40">Демо-подборка · реальные проекты скоро</p>}
        </div>
      </div>

      <div
        role="toolbar"
        aria-label="Фильтр по категориям"
        className="-mx-[var(--gutter)] mb-14 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] md:mb-20 md:flex-wrap"
        data-lenis-prevent-wheel
      >
        {filters.map((f) => {
          const active = f === filter;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              disabled={!counts[f]}
              className={`label flex shrink-0 items-center gap-2 border px-4 py-2.5 transition-colors duration-300 disabled:opacity-30 ${
                active ? "border-paper bg-paper text-ink" : "border-white/15 text-mute hover:border-white/40 hover:text-paper"
              }`}
            >
              {active && <span className="size-1.5 rounded-full bg-rec" aria-hidden="true" />}
              {filterLabel(f)}
              <span className={active ? "text-ink/50" : "text-mute/60"}>{counts[f] ?? 0}</span>
            </button>
          );
        })}
      </div>

      <ul className="grid grid-cols-12 gap-x-6 gap-y-16 md:gap-y-24 lg:gap-x-8">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <WorkItem key={p.slug} project={p} index={i} slot={SLOTS[i % SLOTS.length]} onOpen={openProject} />
          ))}
        </AnimatePresence>
      </ul>

      <AnimatePresence>
        {open && <ProjectPlayer key={open.project.slug} project={open.project} origin={open.rect} onClose={closeProject} />}
      </AnimatePresence>
    </section>
  );
}
