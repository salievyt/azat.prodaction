/**
 * Portfolio data — the single source of truth for SELECTED WORKS.
 *
 * To add a real project:
 *  1. Put the cover image in  /public/media/works/<slug>.jpg
 *  2. Put the video in        /public/media/works/<slug>.mp4  (H.264, 720p–1080p, +faststart)
 *     Optionally a short muted loop for hover previews: <slug>-preview.mp4
 *  3. Add an entry below and set `demo: false`.
 *
 * All entries below are DEMO content built from licensed stock photography
 * (Unsplash) — they are not real clients or real productions.
 */

export const categories = [
  "Commercial",
  "Events",
  "Weddings",
  "Automotive",
  "Creative Films",
  "Social Media Content",
] as const;

export type Category = (typeof categories)[number];

/** Russian display labels — data keys stay stable (they match the CMS). */
export const categoryLabels: Record<string, string> = {
  Commercial: "Реклама",
  Events: "Мероприятия",
  Weddings: "Свадьбы",
  Automotive: "Авто",
  "Creative Films": "Арт-фильмы",
  "Social Media Content": "Контент для соцсетей",
};

export const categoryLabel = (c: string) => categoryLabels[c] ?? c;

export type Project = {
  slug: string;
  title: string;
  category: Category;
  year: string;
  /** Short line shown in the player. */
  logline: string;
  cover: string;
  /** Full video opened in the cinematic player. */
  video: string;
  /** Short muted loop for hover previews. Falls back to `video`. */
  preview?: string;
  /** Frame shape in the editorial layout. */
  format: "landscape" | "portrait" | "wide";
  /** Your role on the project. */
  role: string;
  demo: boolean;
};

export const projects: Project[] = [
  {
    slug: "after-hours",
    title: "После полуночи",
    category: "Automotive",
    year: "Демо",
    logline: "Ночная дорога. Длинный фокус, мало света, красные стоп-сигналы.",
    cover: "/media/works/automotive-night.jpg",
    video: "/media/works/automotive-night.mp4",
    format: "wide",
    role: "Режиссура · Съёмка · Монтаж · Цвет",
    demo: true,
  },
  {
    slug: "golden-hour-vows",
    title: "Клятвы в золотой час",
    category: "Weddings",
    year: "Демо",
    logline: "Камерный свадебный фильм, рассказанный через свет и детали.",
    cover: "/media/works/wedding-film.jpg",
    video: "/media/works/wedding-film.mp4",
    format: "portrait",
    role: "Съёмка · Монтаж · Цвет",
    demo: true,
  },
  {
    slug: "main-stage",
    title: "Главная сцена",
    category: "Events",
    year: "Демо",
    logline: "Энергия фестиваля — от сцены до последнего ряда.",
    cover: "/media/works/live-event.jpg",
    video: "/media/works/live-event.mp4",
    format: "landscape",
    role: "Мультикамерная съёмка · Монтаж",
    demo: true,
  },
  {
    slug: "yellow-season",
    title: "Жёлтый сезон",
    category: "Commercial",
    year: "Демо",
    logline: "Смелый фэшн-ролик, построенный вокруг одного цвета.",
    cover: "/media/works/commercial-campaign.jpg",
    video: "/media/works/commercial-campaign.mp4",
    format: "portrait",
    role: "Режиссура · Съёмка · Монтаж",
    demo: true,
  },
  {
    slug: "still-water",
    title: "Тихая вода",
    category: "Creative Films",
    year: "Демо",
    logline: "Тихая короткометражка о расстоянии, звёздах и тишине.",
    cover: "/media/works/creative-film.jpg",
    video: "/media/works/creative-film.mp4",
    format: "wide",
    role: "Идея · Съёмка · Монтаж · Цвет",
    demo: true,
  },
  {
    slug: "front-row",
    title: "Первый ряд",
    category: "Social Media Content",
    year: "Демо",
    logline: "Вертикальные рилс, смонтированные под ленту.",
    cover: "/media/works/social-reel.jpg",
    video: "/media/works/social-reel.mp4",
    format: "landscape",
    role: "Съёмка · Монтаж рилс",
    demo: true,
  },
  {
    slug: "keynote",
    title: "Выступление",
    category: "Events",
    year: "Демо",
    logline: "Съёмка конференции: хайлайты и нарезки выступлений.",
    cover: "/media/works/conference.jpg",
    video: "/media/works/conference.mp4",
    format: "landscape",
    role: "Съёмка мероприятия · Монтаж",
    demo: true,
  },
  {
    slug: "the-celebration",
    title: "Торжество",
    category: "Weddings",
    year: "Демо",
    logline: "Большой день под открытым небом и сотня красных шаров.",
    cover: "/media/works/wedding-celebration.jpg",
    video: "/media/works/wedding-celebration.mp4",
    format: "landscape",
    role: "Съёмка · Монтаж",
    demo: true,
  },
  {
    slug: "grey-line",
    title: "Серая линия",
    category: "Automotive",
    year: "Демо",
    logline: "Этюд о маслкаре в пасмурном монохроме.",
    cover: "/media/works/automotive-street.jpg",
    video: "/media/works/automotive-street.mp4",
    format: "portrait",
    role: "Съёмка · Монтаж · Цвет",
    demo: true,
  },
];
