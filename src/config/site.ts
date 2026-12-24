/**
 * ─────────────────────────────────────────────────────────────
 *  AZAT.PRODUCTIONS — central site configuration
 * ─────────────────────────────────────────────────────────────
 *  Everything a non-developer needs to change lives here or in
 *  `src/content/*`. Values marked `PLACEHOLDER` are demo values
 *  and must be replaced with real information before launch.
 */

export const site = {
  /** Brand */
  brand: "AZAT.PRODUCTIONS",
  /** Split version used by the logo (the dot is rendered in red). */
  brandParts: ["AZAT", "PRODUCTIONS"] as const,
  videographer: "Азат",
  role: "Видеограф и видеомонтажёр",
  tagline: "Каждый кадр. История.",
  disciplines: ["Видеосъёмка", "Видеопродакшн", "Постпродакшн"],

  /**
   * Optional logo image (SVG/PNG in /public). When `null`, the
   * typographic wordmark is used instead.
   */
  logo: null as string | null,

  /** Public address, used for canonical links, Open Graph and the sitemap. */
  url: process.env.SITE_URL || "https://azat.bsc.kg",
  description:
    "AZAT.PRODUCTIONS — кинематографичный видеопродакшн: съёмка мероприятий, свадеб, рекламы, брендовых фильмов и Рилс, профессиональный монтаж и цветокоррекция. Видеограф и монтажёр Азат.",
  keywords: [
    "видеограф",
    "видеосъёмка",
    "видеомонтаж",
    "съёмка мероприятий",
    "свадебная видеосъёмка",
    "рекламное видео",
    "цветокоррекция",
    "рилс",
  ],
  ogImageAlt: "AZAT.PRODUCTIONS — Каждый кадр. История.",

  /** Hero media. Desktop is 16:9, mobile is 9:16. */
  hero: {
    video: "/media/hero/hero.mp4",
    videoMobile: "/media/hero/hero-mobile.mp4",
    poster: "/media/hero/hero-poster.jpg",
    posterMobile: "/media/hero/hero-poster-mobile.jpg",
    /** Labels shown in the viewfinder while the reel plays (one per shot). */
    shots: ["На площадке", "Концерт", "Авто", "Арт-фильм", "Свадьба"],
    /** Seconds per shot in the reel — used to sync the shot counter. */
    shotLength: 4.2,
  },

  /** Contact — PLACEHOLDER values. */
  contact: {
    /** International format, digits only, no "+" (used for wa.me links). */
    whatsapp: "996222211265",
    /** Human readable version of the phone number. */
    phoneDisplay: "+996 222 211 265",
    instagram: "project.azat",
    email: "hello@azat.productions",
    /** Shown in the contact section. */
    location: "Кыргызстан, Ош · Выезд по всему миру",
    responseNote: "Отвечаю в течение 24 часов",
  },

  nav: [
    { label: "Главная", href: "#home" },
    { label: "Работы", href: "#works" },
    { label: "Услуги", href: "#services" },
    { label: "Обо мне", href: "#about" },
    { label: "Контакты", href: "#contact" },
  ],
} as const;

export const links = {
  whatsapp: (text?: string) =>
    `https://wa.me/${site.contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`,
  instagram: `https://instagram.com/${site.contact.instagram}`,
  email: `mailto:${site.contact.email}`,
};
