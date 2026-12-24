from django.conf import settings
from django.contrib import admin, messages
from django.http import HttpResponseRedirect
from django.urls import reverse
from django.utils.html import format_html
from urllib.parse import quote

from .models import BookingRequest, BtsShot, Equipment, Project, Service, SiteSettings

admin.site.site_title = "AZAT.PRODUCTIONS"
admin.site.site_header = "AZAT.PRODUCTIONS"
admin.site.index_title = "Управление сайтом"


def thumb(file, h=56, ratio="16/10"):
    if not file:
        return format_html('<span style="color:#858585">—</span>')
    return format_html(
        '<img src="{}" style="height:{}px;aspect-ratio:{};object-fit:cover;border-radius:2px;border:1px solid #222">',
        file.url, h, ratio,
    )


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    readonly_fields = ("hero_poster_preview", "portrait_preview", "updated_at")
    fieldsets = (
        ("Бренд и SEO", {"fields": ("brand", "videographer", "role", "tagline", "disciplines", "marquee", "logo", "seo_description")}),
        ("Hero", {"fields": ("hero_video", "hero_video_mobile", "hero_poster", "hero_poster_preview", "hero_poster_mobile", "hero_shots", "hero_shot_length")}),
        ("Контакты", {"fields": ("whatsapp", "phone_display", "instagram", "email", "location", "response_note")}),
        ("Обо мне", {"fields": ("portrait", "portrait_preview", "portrait_alt", "statement", "bio", "approach_title", "approach_text", "philosophy_title", "philosophy_text")}),
        ("Цветокоррекция до/после", {"fields": ("grade_before", "grade_after", "grade_alt")}),
        ("Служебное", {"fields": ("updated_at",)}),
    )

    @admin.display(description="Превью постера")
    def hero_poster_preview(self, obj):
        return thumb(obj.hero_poster, 120, "16/9")

    @admin.display(description="Превью портрета")
    def portrait_preview(self, obj):
        return thumb(obj.portrait, 160, "4/5")

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        obj = SiteSettings.load()
        return HttpResponseRedirect(reverse("admin:cms_sitesettings_change", args=[obj.pk]))


class OrderedAdmin(admin.ModelAdmin):
    list_editable = ("order", "is_published")
    list_filter = ("is_published",)
    actions = ("publish", "unpublish")

    @admin.action(description="Опубликовать выбранные")
    def publish(self, request, qs):
        for o in qs:
            o.is_published = True
            o.save()

    @admin.action(description="Скрыть выбранные")
    def unpublish(self, request, qs):
        for o in qs:
            o.is_published = False
            o.save()


@admin.register(Project)
class ProjectAdmin(OrderedAdmin):
    list_display = ("cover_thumb", "title", "category", "year", "format", "is_demo", "order", "is_published")
    list_display_links = ("cover_thumb", "title")
    list_filter = ("category", "format", "is_demo", "is_published")
    search_fields = ("title", "logline", "role")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("cover_preview", "video_preview")
    fieldsets = (
        ("Проект", {"fields": ("title", "slug", "category", "year", "logline", "role", "format")}),
        ("Медиа", {"fields": ("cover", "cover_preview", "video", "video_preview", "preview")}),
        ("Публикация", {"fields": ("order", "is_published", "is_demo")}),
    )

    @admin.display(description="Обложка")
    def cover_thumb(self, obj):
        return thumb(obj.cover)

    @admin.display(description="Превью обложки")
    def cover_preview(self, obj):
        return thumb(obj.cover, 180)

    @admin.display(description="Плеер")
    def video_preview(self, obj):
        if not obj.video:
            return "—"
        return format_html('<video src="{}" controls muted style="max-height:220px;max-width:100%;background:#000"></video>', obj.video.url)


@admin.register(Service)
class ServiceAdmin(OrderedAdmin):
    list_display = ("image_thumb", "title", "tags", "order", "is_published")
    list_display_links = ("image_thumb", "title")
    search_fields = ("title", "description")

    @admin.display(description="Фото")
    def image_thumb(self, obj):
        return thumb(obj.image)


@admin.register(Equipment)
class EquipmentAdmin(OrderedAdmin):
    list_display = ("category", "item", "order", "is_published")
    search_fields = ("category", "item")


@admin.register(BtsShot)
class BtsShotAdmin(OrderedAdmin):
    list_display = ("image_thumb", "title", "caption", "order", "is_published")
    list_display_links = ("image_thumb", "title")

    @admin.display(description="Фото")
    def image_thumb(self, obj):
        return thumb(obj.image)


@admin.register(BookingRequest)
class BookingRequestAdmin(admin.ModelAdmin):
    list_display = ("created_at", "name", "phone_link", "project_type", "shoot_date", "location", "status")
    list_display_links = ("created_at", "name")
    list_editable = ("status",)
    list_filter = ("status", "project_type", "shoot_date", "created_at")
    search_fields = ("name", "phone", "location", "message")
    date_hierarchy = "created_at"
    readonly_fields = ("created_at", "whatsapp_link")
    fields = ("status", "name", "phone", "whatsapp_link", "project_type", "shoot_date", "location", "message", "notes", "created_at")
    actions = ("mark_contacted", "mark_confirmed")

    STATUS_COLORS = {"new": "#E50914", "contacted": "#f0ad4e", "confirmed": "#3fb950", "done": "#858585", "declined": "#555"}

    @admin.display(description="Статус", ordering="status")
    def status_badge(self, obj):
        return format_html(
            '<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:{}"></span>{}</span>',
            self.STATUS_COLORS.get(obj.status, "#858585"), obj.get_status_display(),
        )

    @admin.display(description="Телефон")
    def phone_link(self, obj):
        return format_html('<a href="tel:{}">{}</a>', obj.phone, obj.phone)

    @admin.display(description="Написать в WhatsApp")
    def whatsapp_link(self, obj):
        digits = "".join(c for c in obj.phone if c.isdigit())
        text = quote(f"Здравствуйте, {obj.name}! Это Azat, AZAT.PRODUCTIONS — по вашей заявке: {obj.project_type}.")
        return format_html('<a class="btn btn-danger btn-sm" target="_blank" href="https://wa.me/{}?text={}">Открыть чат WhatsApp</a>', digits, text)

    @admin.action(description="Отметить: связались")
    def mark_contacted(self, request, qs):
        n = qs.update(status="contacted")
        self.message_user(request, f"Обновлено заявок: {n}", messages.SUCCESS)

    @admin.action(description="Отметить: подтверждена")
    def mark_confirmed(self, request, qs):
        n = qs.update(status="confirmed")
        self.message_user(request, f"Обновлено заявок: {n}", messages.SUCCESS)


admin.site.site_url = settings.FRONTEND_URL
