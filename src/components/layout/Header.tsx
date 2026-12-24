"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { site as config } from "@/config/site";
import { useContent, useLinks } from "@/components/providers/ContentProvider";
import { useSmoothScroll } from "@/components/providers/Providers";
import { EASE, EASE_OUT, Logo, RecIndicator } from "@/components/ui/primitives";

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const ids = config.nav.map((n) => n.href.slice(1));

export function Header() {
  const { site } = useContent();
  const links = useLinks();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const active = useActiveSection(ids);
  const { scrollY } = useScroll();
  const { lock, unlock } = useSmoothScroll();
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > 300 && y > prev && !open);
  });

  useEffect(() => {
    if (!open) return;
    lock();
    firstLink.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lock, unlock]);

  const close = () => {
    setOpen(false);
    menuBtn.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden ? "-100%" : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE_OUT, delay: hidden ? 0 : 0.2 }}
      >
        <div
          className={`gutter flex h-[var(--header-h)] items-center justify-between border-b transition-[background-color,border-color] duration-500 ${
            solid && !open ? "border-white/[0.06] bg-ink/92" : "border-transparent bg-transparent"
          }`}
        >
          <a href="#home" className="relative z-10 text-[1.35rem] md:text-[1.5rem]" aria-label={`${site.brand} — на главную`}>
            <Logo />
          </a>

          <nav aria-label="Основная навигация" className="hidden md:block">
            <ul className="flex items-center gap-8 lg:gap-10">
              {config.nav.map((item, i) => {
                const isActive = active === item.href.slice(1);
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={isActive ? "true" : undefined}
                      className={`group label flex items-center gap-2 transition-colors duration-300 ${
                        isActive ? "text-paper" : "text-mute hover:text-paper"
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full bg-rec transition-transform duration-300 ${
                          isActive ? "scale-100" : "scale-0 group-hover:scale-100"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-mute/60">0{i + 1}</span>
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-4">
            <a
              href="#contact"
              className="label group hidden items-center gap-2.5 border border-white/20 px-4 py-2.5 transition-colors duration-300 hover:border-rec hover:bg-rec md:flex"
            >
              <span className="size-1.5 rounded-full bg-rec transition-colors group-hover:bg-paper" aria-hidden="true" />
              Заказать съёмку
            </a>

            <button
              ref={menuBtn}
              type="button"
              className="label relative z-10 flex h-10 items-center gap-3 md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="w-16 text-right">{open ? "Закрыть" : "Меню"}</span>
              <span className="relative block h-3 w-6" aria-hidden="true">
                <span
                  className={`absolute left-0 h-px w-full bg-paper transition-all duration-500 ${
                    open ? "top-1.5 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-px bg-rec transition-all duration-500 ${
                    open ? "top-1.5 w-full -rotate-45 bg-paper" : "top-3 w-3/5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Меню"
            className="fixed inset-0 z-40 flex flex-col bg-ink pt-[var(--header-h)] md:hidden"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.7, ease: EASE, delay: 0.15 } }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <motion.span
              className="absolute inset-x-0 bottom-0 h-px origin-left bg-rec"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1, transition: { duration: 1, ease: EASE, delay: 0.3 } }}
              exit={{ scaleX: 0 }}
              aria-hidden="true"
            />
            <nav aria-label="Мобильная навигация" className="gutter flex flex-1 flex-col justify-center">
              <ul className="space-y-1">
                {config.nav.map((item, i) => (
                  <li key={item.href} className="overflow-hidden">
                    <motion.a
                      ref={i === 0 ? firstLink : undefined}
                      href={item.href}
                      onClick={close}
                      className="flex items-baseline gap-4 py-1"
                      initial={{ y: "110%" }}
                      animate={{ y: 0, transition: { duration: 0.9, ease: EASE_OUT, delay: 0.25 + i * 0.06 } }}
                      exit={{ y: "110%", transition: { duration: 0.4, ease: EASE, delay: i * 0.03 } }}
                    >
                      <span className="label w-6 text-rec">0{i + 1}</span>
                      <span className={`display text-[clamp(3.25rem,16vw,6rem)] ${active === item.href.slice(1) ? "text-paper" : "text-paper/55"}`}>
                        {item.label}
                      </span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="gutter flex items-end justify-between gap-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <RecIndicator />
              <div className="label flex flex-col items-end gap-2 text-mute">
                <a href={links.instagram} target="_blank" rel="noreferrer" className="hover:text-paper">
                  Instagram ↗
                </a>
                <a href={links.whatsapp()} target="_blank" rel="noreferrer" className="hover:text-paper">
                  WhatsApp ↗
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
