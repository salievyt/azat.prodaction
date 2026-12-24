"""Russian versions of the demo content: English original → Russian.

Used by `seed_demo` and by the `translate_demo_ru` command, which only touches
values that still equal the English demo text (manual edits are never overwritten).
"""

SERVICES = {
    "Commercial Video Production": (
        "Рекламный видеопродакшн",
        "От идеи до финальной копии. Рекламные ролики и продуктовые фильмы, построенные вокруг одной ясной идеи — снятые осознанно и смонтированные так, чтобы удерживать внимание.",
        "Идея, Продакшн, Сдача",
    ),
    "Event Filming": (
        "Съёмка мероприятий",
        "Конференции, концерты, презентации и частные события — деликатная съёмка, хайлайт-фильм и готовые нарезки для публикации.",
        "Хайлайты, Мультикамера, Монтаж в день съёмки",
    ),
    "Wedding Cinematography": (
        "Свадебная видеосъёмка",
        "Честная и кинематографичная история вашего дня. Настоящие эмоции, естественный свет и фильм, который захочется пересматривать и через двадцать лет.",
        "Фильм, Тизер, Церемония",
    ),
    "Brand Videos": (
        "Брендовые видео",
        "Истории о людях и деле, которые стоят за брендом, — интервью, документальные моменты и визуал, в котором вы узнаёте себя.",
        "История, Интервью, Документалистика",
    ),
    "Social Media Content / Reels": (
        "Контент для соцсетей / Reels",
        "Вертикальный контент, созданный для первой секунды просмотра. Хуки, темп и звук, которые останавливают ленту.",
        "9:16, Reels, Серии",
    ),
    "Professional Video Editing": (
        "Профессиональный монтаж",
        "Ваш материал в новом ритме. Структура, темп, саунд-дизайн и титры — от сырых карточек до готового фильма.",
        "Монтаж истории, Звук, Анимированные титры",
    ),
    "Color Grading": (
        "Цветокоррекция",
        "От плоского log-исходника к продуманному образу. Естественные оттенки кожи, сведённые камеры и грейд, который передаёт настроение.",
        "Разработка лука, Сведение камер, Финализация",
    ),
}

BTS = {
    "Camera rigs": ("Камерные риги", "Собраны под кадр, а не под характеристики."),
    "On location": ("На локации", "Ищу свет до того, как он появится."),
    "Lighting setup": ("Постановка света", "Работа с тенями — половина истории."),
    "Stabilisers": ("Стабилизаторы", "Движение живое, но без тряски."),
    "Editing workstation": ("Монтажная станция", "Здесь рождается ритм."),
    "Color grading": ("Цветокоррекция", "Каждый кадр выверен, каждый оттенок продуман."),
}

EQUIPMENT = {
    ("Camera", "Add camera body"): ("Камера", "Укажите модель камеры"),
    ("Lenses", "Add lens set"): ("Объективы", "Укажите объективы"),
    ("Stabilisation", "Add gimbal / rig"): ("Стабилизация", "Укажите гимбал / риг"),
    ("Aerial", "Add drone (if any)"): ("Аэросъёмка", "Укажите дрон (если есть)"),
    ("Lighting", "Add lighting kit"): ("Свет", "Укажите световое оборудование"),
    ("Audio", "Add microphones / recorder"): ("Звук", "Укажите микрофоны / рекордер"),
    ("Post", "Add editing & grading software"): ("Постпродакшн", "Укажите софт для монтажа и цвета"),
}

# slug → (logline_en, logline_ru, role_en, role_ru)
PROJECTS = {
    "after-hours": ("Night drive. Long lens, low light, red tail lights.", "Ночная дорога. Длинный фокус, мало света, красные стоп-сигналы.", "Direction · Camera · Edit · Grade", "Режиссура · Съёмка · Монтаж · Цвет"),
    "golden-hour-vows": ("An intimate wedding film told through light and detail.", "Камерный свадебный фильм, рассказанный через свет и детали.", "Camera · Edit · Grade", "Съёмка · Монтаж · Цвет"),
    "main-stage": ("Festival energy captured from the pit to the crowd.", "Энергия фестиваля — от сцены до последнего ряда.", "Multi-cam filming · Edit", "Мультикамерная съёмка · Монтаж"),
    "yellow-season": ("A bold fashion spot built around one colour.", "Смелый фэшн-ролик, построенный вокруг одного цвета.", "Direction · Camera · Edit", "Режиссура · Съёмка · Монтаж"),
    "still-water": ("A quiet short about distance, stars and silence.", "Тихая короткометражка о расстоянии, звёздах и тишине.", "Concept · Camera · Edit · Grade", "Идея · Съёмка · Монтаж · Цвет"),
    "front-row": ("Vertical-first reels cut for the scroll.", "Вертикальные рилс, смонтированные под ленту.", "Filming · Reels edit", "Съёмка · Монтаж рилс"),
    "keynote": ("Conference coverage, highlights and speaker cut-downs.", "Съёмка конференции: хайлайты и нарезки выступлений.", "Event filming · Edit", "Съёмка мероприятия · Монтаж"),
    "the-celebration": ("Big day, open air, a hundred red balloons.", "Большой день под открытым небом и сотня красных шаров.", "Camera · Edit", "Съёмка · Монтаж"),
    "grey-line": ("A muscle car study in overcast monochrome.", "Этюд о маслкаре в пасмурном монохроме.", "Camera · Edit · Grade", "Съёмка · Монтаж · Цвет"),
}
YEAR = ("Demo", "Демо")

SEO_EN = (
    "AZAT.PRODUCTIONS — cinematic video production, event filming, wedding cinematography, brand films, "
    "reels and professional post-production by videographer and editor Azat."
)
SEO_RU = (
    "AZAT.PRODUCTIONS — кинематографичный видеопродакшн: съёмка мероприятий, свадеб, рекламы, брендовых фильмов "
    "и Reels, профессиональный монтаж и цветокоррекция. Видеограф и монтажёр Азат."
)

# SiteSettings field → (english demo value, russian value)
SETTINGS = {
    "videographer": ("Azat", "Азат"),
    "role": ("Videographer & Video Editor", "Видеограф и видеомонтажёр"),
    "tagline": ("Every frame. A story.", "Каждый кадр. История."),
    "disciplines": ("Cinematography, Video Production, Post-Production", "Видеосъёмка, Видеопродакшн, Постпродакшн"),
    "marquee": ("Commercial, Events, Weddings, Automotive, Creative films, Reels", "Реклама, Мероприятия, Свадьбы, Авто, Арт-фильмы, Reels"),
    "seo_description": (SEO_EN, SEO_RU),
    "hero_shots": ("On set, Live event, Automotive, Creative film, Wedding", "На площадке, Концерт, Авто, Арт-фильм, Свадьба"),
    "location": ("Based in — your city · Available worldwide", "Ваш город · Выезд по всему миру"),
    "response_note": ("Replies within 24 hours", "Отвечаю в течение 24 часов"),
    "portrait_alt": ("Behind the scenes — camera in hand on location (placeholder image)", "За кадром — камера в руках на локации"),
    "statement": ("I don’t just record moments.\nI frame how they’re remembered.", "Я не просто снимаю моменты.\nЯ выстраиваю то, какими их запомнят."),
    "bio": (
        "Azat is a videographer and video editor behind AZAT.PRODUCTIONS — creating custom video content, filming events and commercial projects, and finishing every piece in post-production.\n\n"
        "Add your story here: where you started, what you shoot most, the places and people you’ve worked with.",
        "Азат — видеограф и видеомонтажёр, стоящий за AZAT.PRODUCTIONS. Создаёт видеоконтент под задачу, снимает мероприятия и коммерческие проекты и сам доводит каждую работу на постпродакшне.\n\n"
        "Расскажите здесь свою историю: с чего вы начинали, что снимаете чаще всего, с какими людьми и местами работали.",
    ),
    "approach_title": ("Creative approach", "Творческий подход"),
    "approach_text": (
        "Every project starts with a conversation, not a camera. We define the feeling first — then choose the light, the movement and the rhythm that will carry it.",
        "Каждый проект начинается с разговора, а не с камеры. Сначала мы определяем ощущение — затем выбираем свет, движение и ритм, которые его передадут.",
    ),
    "philosophy_title": ("Filming philosophy", "Философия съёмки"),
    "philosophy_text": (
        "Light first. Movement with purpose. No shot without a reason. The best frames feel effortless because everything around them was planned.",
        "Сначала свет. Движение — с целью. Ни одного кадра без причины. Лучшие кадры выглядят лёгкими, потому что всё вокруг них было спланировано.",
    ),
    "grade_alt": ("Mountain landscape with a lone figure", "Горный пейзаж с одинокой фигурой"),
}

# ── Round 2: titles + "Reels" → "Рилс" ──────────────────────────────
PROJECT_TITLES = {
    "After Hours": "После полуночи",
    "Golden Hour Vows": "Клятвы в золотой час",
    "Main Stage": "Главная сцена",
    "Yellow Season": "Жёлтый сезон",
    "Still Water": "Тихая вода",
    "Front Row": "Первый ряд",
    "Keynote": "Выступление",
    "The Celebration": "Торжество",
    "Grey Line": "Серая линия",
}

# Values from the first Russian pass that still contain English words: old → new
LEGACY_RU = {
    "Контент для соцсетей / Reels": "Контент для соцсетей / Рилс",
    "9:16, Reels, Серии": "9:16, Рилс, Серии",
    "Реклама, Мероприятия, Свадьбы, Авто, Арт-фильмы, Reels": "Реклама, Мероприятия, Свадьбы, Авто, Арт-фильмы, Рилс",
    SEO_RU: SEO_RU.replace("и Reels", "и Рилс"),
    "От плоского log-исходника к продуманному образу. Естественные оттенки кожи, сведённые камеры и грейд, который передаёт настроение.":
        "От плоского лог-исходника к продуманному образу. Естественные оттенки кожи, сведённые камеры и грейд, который передаёт настроение.",
}


def _apply_legacy():
    global SERVICES, SETTINGS
    fix = lambda v: LEGACY_RU.get(v, v)  # noqa: E731
    SERVICES = {k: tuple(fix(x) for x in v) for k, v in SERVICES.items()}
    SETTINGS = {k: (en, fix(r)) for k, (en, r) in SETTINGS.items()}


_apply_legacy()
