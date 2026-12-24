/**
 * Editable copy for SERVICES, ABOUT and BEHIND THE FRAME.
 * Items marked PLACEHOLDER must be replaced with real information.
 */

export type Service = {
  title: string;
  description: string;
  image: string;
  tags: string[];
};

export const services: Service[] = [
  {
    title: "Рекламный видеопродакшн",
    description:
      "От идеи до финальной копии. Рекламные ролики и продуктовые фильмы, построенные вокруг одной ясной идеи — снятые осознанно и смонтированные так, чтобы удерживать внимание.",
    image: "/media/services/commercial.jpg",
    tags: ["Идея", "Продакшн", "Сдача"],
  },
  {
    title: "Съёмка мероприятий",
    description:
      "Конференции, концерты, презентации и частные события — деликатная съёмка, хайлайт-фильм и готовые нарезки для публикации.",
    image: "/media/services/events.jpg",
    tags: ["Хайлайты", "Мультикамера", "Монтаж в день съёмки"],
  },
  {
    title: "Свадебная видеосъёмка",
    description:
      "Честная и кинематографичная история вашего дня. Настоящие эмоции, естественный свет и фильм, который захочется пересматривать и через двадцать лет.",
    image: "/media/services/wedding.jpg",
    tags: ["Фильм", "Тизер", "Церемония"],
  },
  {
    title: "Брендовые видео",
    description:
      "Истории о людях и деле, которые стоят за брендом, — интервью, документальные моменты и визуал, в котором вы узнаёте себя.",
    image: "/media/services/brand.jpg",
    tags: ["История", "Интервью", "Документалистика"],
  },
  {
    title: "Контент для соцсетей / Рилс",
    description:
      "Вертикальный контент, созданный для первой секунды просмотра. Хуки, темп и звук, которые останавливают ленту.",
    image: "/media/services/social.jpg",
    tags: ["9:16", "Рилс", "Серии"],
  },
  {
    title: "Профессиональный монтаж",
    description:
      "Ваш материал в новом ритме. Структура, темп, саунд-дизайн и титры — от сырых карточек до готового фильма.",
    image: "/media/services/editing.jpg",
    tags: ["Монтаж истории", "Звук", "Анимированные титры"],
  },
  {
    title: "Цветокоррекция",
    description:
      "От плоского лог-исходника к продуманному образу. Естественные оттенки кожи, сведённые камеры и грейд, который передаёт настроение.",
    image: "/media/services/grading.jpg",
    tags: ["Разработка лука", "Сведение камер", "Финализация"],
  },
];

export const about = {
  portrait: "/media/about/portrait.jpg",
  portraitAlt: "За кадром — камера в руках на локации",
  statement: ["Я не просто снимаю моменты.", "Я выстраиваю то, какими их запомнят."],
  /** PLACEHOLDER — replace with Azat's real biography. */
  bio: [
    "Азат — видеограф и видеомонтажёр, стоящий за AZAT.PRODUCTIONS. Создаёт видеоконтент под задачу, снимает мероприятия и коммерческие проекты и сам доводит каждую работу на постпродакшне.",
    "Расскажите здесь свою историю: с чего вы начинали, что снимаете чаще всего, с какими людьми и местами работали.",
  ],
  approach: {
    title: "Творческий подход",
    text: "Каждый проект начинается с разговора, а не с камеры. Сначала мы определяем ощущение — затем выбираем свет, движение и ритм, которые его передадут.",
  },
  philosophy: {
    title: "Философия съёмки",
    text: "Сначала свет. Движение — с целью. Ни одного кадра без причины. Лучшие кадры выглядят лёгкими, потому что всё вокруг них было спланировано.",
  },
  /** PLACEHOLDER — replace `item` with real equipment. Leave empty to hide a row. */
  equipment: [
    { category: "Камера", item: "Укажите модель камеры" },
    { category: "Объективы", item: "Укажите объективы" },
    { category: "Стабилизация", item: "Укажите гимбал / риг" },
    { category: "Аэросъёмка", item: "Укажите дрон (если есть)" },
    { category: "Свет", item: "Укажите световое оборудование" },
    { category: "Звук", item: "Укажите микрофоны / рекордер" },
    { category: "Постпродакшн", item: "Укажите софт для монтажа и цвета" },
  ],
};

export type BtsShot = { title: string; caption: string; image: string };

export const behindTheFrame: BtsShot[] = [
  { title: "Камерные риги", caption: "Собраны под кадр, а не под характеристики.", image: "/media/bts/camera-rig.jpg" },
  { title: "На локации", caption: "Ищу свет до того, как он появится.", image: "/media/bts/on-location.jpg" },
  { title: "Постановка света", caption: "Работа с тенями — половина истории.", image: "/media/bts/lighting.jpg" },
  { title: "Стабилизаторы", caption: "Движение живое, но без тряски.", image: "/media/bts/stabilizer.jpg" },
  { title: "Монтажная станция", caption: "Здесь рождается ритм.", image: "/media/bts/workstation.jpg" },
  { title: "Цветокоррекция", caption: "Каждый кадр выверен, каждый оттенок продуман.", image: "/media/bts/color-grading.jpg" },
];

export const grade = {
  before: "/media/grade/before.jpg",
  after: "/media/grade/after.jpg",
  alt: "Горный пейзаж с одинокой фигурой",
};
