from django.core.validators import FileExtensionValidator, RegexValidator
from django.db import models

VIDEO_EXT = FileExtensionValidator(["mp4", "webm", "mov", "m4v"])


def lines(value: str) -> list[str]:
    """Split a comma / newline separated admin field into clean items."""
    return [x.strip() for x in value.replace("\n", ",").split(",") if x.strip()]


class Ordered(models.Model):
    order = models.PositiveIntegerField("Порядок", default=0, db_index=True)
    is_published = models.BooleanField("Опубликовано", default=True)

    class Meta:
        abstract = True
        ordering = ["order", "id"]


class SiteSettings(models.Model):
    """Singleton: brand, contacts, hero, about, colour grade."""

    # Brand / SEO
    brand = models.CharField("Бренд", max_length=80, default="AZAT.PRODUCTIONS")
    videographer = models.CharField("Имя видеографа", max_length=80, default="Azat")
    role = models.CharField("Роль", max_length=120, default="Videographer & Video Editor")
    tagline = models.CharField("Слоган", max_length=160, default="Every frame. A story.")
    disciplines = models.CharField(
        "Направления (через запятую)", max_length=255,
        default="Cinematography, Video Production, Post-Production",
    )
    marquee = models.CharField(
        "Бегущая строка (через запятую)", max_length=255,
        default="Commercial, Events, Weddings, Automotive, Creative films, Reels",
    )
    logo = models.ImageField("Логотип (необязательно)", upload_to="brand/", blank=True)
    seo_description = models.TextField("SEO-описание", blank=True)

    # Hero
    hero_video = models.FileField("Hero-видео 16:9", upload_to="hero/", blank=True, validators=[VIDEO_EXT])
    hero_video_mobile = models.FileField("Hero-видео 9:16 (мобильное)", upload_to="hero/", blank=True, validators=[VIDEO_EXT])
    hero_poster = models.ImageField("Постер 16:9", upload_to="hero/", blank=True)
    hero_poster_mobile = models.ImageField("Постер 9:16", upload_to="hero/", blank=True)
    hero_shots = models.CharField(
        "Подписи шотов в видоискателе (через запятую)", max_length=255,
        default="On set, Live event, Automotive, Creative film, Wedding",
    )
    hero_shot_length = models.FloatField("Длина одного шота, сек", default=4.2)

    # Contacts
    whatsapp = models.CharField(
        "WhatsApp (только цифры, с кодом страны)", max_length=20, default="70000000000",
        validators=[RegexValidator(r"^\d{7,15}$", "Только цифры, 7–15 символов, без +")],
    )
    phone_display = models.CharField("Телефон для отображения", max_length=40, default="+7 000 000 00 00")
    instagram = models.CharField("Instagram (без @)", max_length=60, default="azat.productions")
    email = models.EmailField("Email", default="hello@azat.productions")
    location = models.CharField("Локация", max_length=160, default="Based in — your city · Available worldwide")
    response_note = models.CharField("Время ответа", max_length=80, default="Replies within 24 hours")

    # About
    portrait = models.ImageField("Портрет / BTS-фото", upload_to="about/", blank=True)
    portrait_alt = models.CharField("Alt-текст портрета", max_length=200, blank=True)
    statement = models.TextField(
        "Заявление (каждая строка — новая строка заголовка)",
        default="I don’t just record moments.\nI frame how they’re remembered.",
    )
    bio = models.TextField("Биография (абзацы через пустую строку)", blank=True)
    approach_title = models.CharField("Заголовок: подход", max_length=80, default="Creative approach")
    approach_text = models.TextField("Текст: подход", blank=True)
    philosophy_title = models.CharField("Заголовок: философия", max_length=80, default="Filming philosophy")
    philosophy_text = models.TextField("Текст: философия", blank=True)

    # Colour grade comparison
    grade_before = models.ImageField("Грейдинг: ДО (log)", upload_to="grade/", blank=True)
    grade_after = models.ImageField("Грейдинг: ПОСЛЕ", upload_to="grade/", blank=True)
    grade_alt = models.CharField("Alt-текст сравнения", max_length=200, blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Настройки сайта"
        verbose_name_plural = "Настройки сайта"

    def __str__(self):
        return "Настройки сайта"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls) -> "SiteSettings":
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Project(Ordered):
    CATEGORIES = [
        ("Commercial", "Реклама"),
        ("Events", "Мероприятия"),
        ("Weddings", "Свадьбы"),
        ("Automotive", "Авто"),
        ("Creative Films", "Арт-фильмы"),
        ("Social Media Content", "Контент для соцсетей"),
    ]
    FORMATS = [("landscape", "Горизонтальный 16:10"), ("portrait", "Вертикальный 4:5"), ("wide", "Широкий 21:9")]

    title = models.CharField("Название", max_length=120)
    slug = models.SlugField("URL-слаг", max_length=120, unique=True)
    category = models.CharField("Категория", max_length=40, choices=CATEGORIES)
    year = models.CharField("Год", max_length=10, default="2026")
    logline = models.CharField("Короткое описание", max_length=240, blank=True)
    role = models.CharField("Роль в проекте", max_length=160, blank=True, help_text="Напр.: Direction · Camera · Edit · Grade")
    cover = models.ImageField("Обложка", upload_to="works/")
    video = models.FileField("Видео (полное)", upload_to="works/", validators=[VIDEO_EXT])
    preview = models.FileField(
        "Превью при наведении (короткое, без звука)", upload_to="works/", blank=True, validators=[VIDEO_EXT],
        help_text="Необязательно. Если пусто — используется полное видео.",
    )
    format = models.CharField("Формат кадра", max_length=20, choices=FORMATS, default="landscape")
    is_demo = models.BooleanField("Демо-проект", default=False, help_text="Показывает плашку DEMO на сайте")

    class Meta(Ordered.Meta):
        verbose_name = "Проект"
        verbose_name_plural = "Проекты (портфолио)"

    def __str__(self):
        return self.title


class Service(Ordered):
    title = models.CharField("Название", max_length=120)
    description = models.TextField("Описание")
    image = models.ImageField("Изображение", upload_to="services/")
    tags = models.CharField("Теги (через запятую)", max_length=200, blank=True)

    class Meta(Ordered.Meta):
        verbose_name = "Услуга"
        verbose_name_plural = "Услуги"

    def __str__(self):
        return self.title


class Equipment(Ordered):
    category = models.CharField("Категория", max_length=60)
    item = models.CharField("Оборудование", max_length=160)

    class Meta(Ordered.Meta):
        verbose_name = "Оборудование"
        verbose_name_plural = "Оборудование"

    def __str__(self):
        return f"{self.category}: {self.item}"


class BtsShot(Ordered):
    title = models.CharField("Название", max_length=80)
    caption = models.CharField("Подпись", max_length=200, blank=True)
    image = models.ImageField("Изображение", upload_to="bts/")

    class Meta(Ordered.Meta):
        verbose_name = "Кадр Behind the frame"
        verbose_name_plural = "Behind the frame"

    def __str__(self):
        return self.title


class BookingRequest(models.Model):
    STATUS = [
        ("new", "Новая"),
        ("contacted", "Связались"),
        ("confirmed", "Подтверждена"),
        ("done", "Выполнена"),
        ("declined", "Отклонена"),
    ]
    name = models.CharField("Имя", max_length=120)
    phone = models.CharField("Телефон", max_length=40)
    project_type = models.CharField("Тип проекта", max_length=80)
    shoot_date = models.DateField("Дата съёмки", null=True, blank=True)
    location = models.CharField("Локация", max_length=200, blank=True)
    message = models.TextField("Описание проекта")
    status = models.CharField("Статус", max_length=20, choices=STATUS, default="new", db_index=True)
    notes = models.TextField("Внутренние заметки", blank=True)
    created_at = models.DateTimeField("Получена", auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Заявка"
        verbose_name_plural = "Заявки на съёмку"

    def __str__(self):
        return f"{self.name} — {self.project_type}"
