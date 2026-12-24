"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useContent, useLinks } from "@/components/providers/ContentProvider";
import type { Content } from "@/lib/cms";
import { categories, categoryLabel } from "@/content/projects";
import { EASE_OUT, FadeIn, RevealLines, SectionLabel } from "@/components/ui/primitives";

type Fields = { name: string; phone: string; type: string; date: string; location: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const empty: Fields = { name: "", phone: "", type: "", date: "", location: "", message: "" };
const projectTypes = [...categories.map(categoryLabel), "Брендовое видео", "Только монтаж", "Только цветокоррекция", "Другое"];

function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Введите ваше имя.";
  const digits = f.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]+$/.test(f.phone.trim()) || digits.length < 7 || digits.length > 15)
    e.phone = "Введите корректный номер, например +996 555 123 456.";
  if (!f.type) e.type = "Выберите тип проекта.";
  if (f.date && f.date < today()) e.date = "Дата не может быть в прошлом.";
  if (f.message.trim().length < 10) e.message = "Расскажите чуть подробнее (от 10 символов).";
  if (f.message.length > 1500) e.message = "Не более 1500 символов.";
  return e;
}

function buildMessage(f: Fields, site: Content["site"]) {
  return [
    `Здравствуйте, ${site.videographer}! Заявка на съёмку с сайта ${site.brand}`,
    "",
    `Имя: ${f.name.trim()}`,
    `Телефон: ${f.phone.trim()}`,
    `Проект: ${f.type}`,
    f.date ? `Дата: ${f.date}` : null,
    f.location.trim() ? `Локация: ${f.location.trim()}` : null,
    "",
    f.message.trim(),
  ]
    .filter((l) => l !== null)
    .join("\n");
}

function Field({
  id,
  label,
  error,
  required,
  children,
  className = "",
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label flex items-center gap-2 text-mute">
        {label}
        {required && <span className="text-rec" aria-hidden="true">*</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-error`}
            className="mt-2 text-sm text-rec"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Contact() {
  const { site } = useContent();
  const links = useLinks();
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...f, [k]: e.target.value };
    setF(next);
    if (touched) setErrors(validate(next));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`bk-${first}`)?.focus();
      return;
    }
    // Open WhatsApp synchronously (keeps the user gesture, avoids popup blockers)…
    window.open(links.whatsapp(buildMessage(f, site)), "_blank", "noopener,noreferrer");
    setSent(true);
    // …and save the request to the CMS in parallel.
    setSaved("saving");
    fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
      keepalive: true,
    })
      .then((r) => setSaved(r.ok ? "saved" : "failed"))
      .catch(() => setSaved("failed"));
  };

  const aria = (k: keyof Fields) => ({
    id: `bk-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `bk-${k}-error` : undefined,
  });

  return (
    <section id="contact" aria-label="Контакты и бронирование" className="gutter relative border-t border-white/[0.06] py-28 md:py-40">
      <SectionLabel index="05" className="mb-10">Контакты и бронирование</SectionLabel>
      <RevealLines
        lines={["Давайте создадим", <span key="s">что-то незабываемое<span className="text-rec">.</span></span>]}
        className="display text-[clamp(2.6rem,10vw,10rem)]"
      />

      <div className="mt-20 grid grid-cols-12 gap-x-8 gap-y-16 md:mt-28">
        <form noValidate onSubmit={onSubmit} className="col-span-12 lg:col-span-8" aria-label="Форма бронирования">
          <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
            <Field id="bk-name" label="Имя" required error={errors.name}>
              <input {...aria("name")} className="field" autoComplete="name" value={f.name} onChange={set("name")} placeholder="Как к вам обращаться" required />
            </Field>
            <Field id="bk-phone" label="Телефон" required error={errors.phone}>
              <input {...aria("phone")} className="field" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} placeholder="+996 555 123 456" required />
            </Field>
            <Field id="bk-type" label="Тип проекта" required error={errors.type}>
              <select {...aria("type")} className="field" value={f.type} onChange={set("type")} required>
                <option value="" disabled>Выберите…</option>
                {projectTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field id="bk-date" label="Дата съёмки" error={errors.date}>
              <input {...aria("date")} className="field [color-scheme:dark]" type="date" min={touched ? today() : undefined} value={f.date} onChange={set("date")} />
            </Field>
            <Field id="bk-location" label="Локация" error={errors.location} className="sm:col-span-2">
              <input {...aria("location")} className="field" autoComplete="address-level2" value={f.location} onChange={set("location")} placeholder="Город / площадка" />
            </Field>
            <Field id="bk-message" label="Описание проекта" required error={errors.message} className="sm:col-span-2">
              <textarea {...aria("message")} className="field min-h-36 resize-y" value={f.message} onChange={set("message")} placeholder="Что снимаем? Формат, настроение, сроки, референсы…" required />
            </Field>
          </div>

          <div className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <button type="submit" className="label group relative inline-flex items-center justify-center gap-3 overflow-hidden bg-rec px-7 py-5 text-paper">
              <span className="absolute inset-0 origin-left scale-x-0 bg-paper transition-transform duration-500 ease-[var(--ease-cine)] group-hover:scale-x-100" />
              <span className="rec-dot relative !bg-paper group-hover:!bg-rec" aria-hidden="true" />
              <span className="relative transition-colors duration-500 group-hover:text-ink">Отправить заявку в WhatsApp</span>
            </button>
            <p className="label max-w-xs text-mute">Заявка сохранится, а WhatsApp откроется с готовым сообщением.</p>
          </div>
          <AnimatePresence>
            {sent && (
              <motion.p
                role="status"
                className="mt-8 flex items-center gap-3 border-l-2 border-rec pl-4 text-paper/80"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ease: EASE_OUT, duration: 0.6 }}
              >
                WhatsApp открыт в новой вкладке — просто нажмите «Отправить». Если не открылся,{" "}
                <a className="underline decoration-rec underline-offset-4" href={links.whatsapp(buildMessage(f, site))} target="_blank" rel="noreferrer">
                  нажмите здесь
                </a>
                .{saved === "saved" && " Заявка получена ✓"}
              </motion.p>
            )}
          </AnimatePresence>
        </form>

        <aside className="col-span-12 lg:col-span-4" aria-label="Прямые контакты">
          <FadeIn className="space-y-px">
            {[
              { k: "WhatsApp", v: site.contact.phoneDisplay, href: links.whatsapp(`Здравствуйте, ${site.videographer}!`) },
              { k: "Instagram", v: `@${site.contact.instagram}`, href: links.instagram },
              { k: "Почта", v: site.contact.email, href: links.email },
            ].map((c) => (
              <a
                key={c.k}
                href={c.href}
                target={c.k === "Почта" ? undefined : "_blank"}
                rel="noreferrer"
                className="group flex items-center justify-between gap-4 border-t border-white/10 py-6 transition-colors hover:border-rec"
              >
                <span>
                  <span className="label block text-mute">{c.k}</span>
                  <span className="mt-1.5 block text-xl transition-colors group-hover:text-paper md:text-2xl">{c.v}</span>
                </span>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-rec group-hover:bg-rec" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
            <div className="border-t border-white/10 pt-6">
              <p className="label text-mute">{site.contact.location}</p>
              <p className="label mt-2 flex items-center gap-2 text-paper/70">
                <span className="rec-dot" aria-hidden="true" /> {site.contact.responseNote}
              </p>
            </div>
          </FadeIn>
        </aside>
      </div>
    </section>
  );
}
