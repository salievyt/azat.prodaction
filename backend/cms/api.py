"""Public JSON API consumed by the Next.js frontend (no DRF needed)."""

import datetime
import hmac
import json
import re

from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .models import BookingRequest, BtsShot, Equipment, Project, Service, SiteSettings, lines


def _url(request, f):
    if not f:
        return None
    base = settings.PUBLIC_MEDIA_BASE or request.build_absolute_uri("/").rstrip("/")
    return f"{base}{f.url}"


@require_GET
def content(request):
    s = SiteSettings.load()
    u = lambda f: _url(request, f)  # noqa: E731
    data = {
        "site": {
            "brand": s.brand,
            "videographer": s.videographer,
            "role": s.role,
            "tagline": s.tagline,
            "disciplines": lines(s.disciplines),
            "marquee": lines(s.marquee),
            "logo": u(s.logo),
            "description": s.seo_description,
            "hero": {
                "video": u(s.hero_video),
                "videoMobile": u(s.hero_video_mobile),
                "poster": u(s.hero_poster),
                "posterMobile": u(s.hero_poster_mobile),
                "shots": lines(s.hero_shots),
                "shotLength": s.hero_shot_length,
            },
            "contact": {
                "whatsapp": s.whatsapp,
                "phoneDisplay": s.phone_display,
                "instagram": s.instagram,
                "email": s.email,
                "location": s.location,
                "responseNote": s.response_note,
            },
        },
        "projects": [
            {
                "slug": p.slug,
                "title": p.title,
                "category": p.category,
                "year": p.year,
                "logline": p.logline,
                "cover": u(p.cover),
                "video": u(p.video),
                "preview": u(p.preview),
                "format": p.format,
                "role": p.role,
                "demo": p.is_demo,
            }
            for p in Project.objects.filter(is_published=True)
        ],
        "services": [
            {"title": x.title, "description": x.description, "image": u(x.image), "tags": lines(x.tags)}
            for x in Service.objects.filter(is_published=True)
        ],
        "about": {
            "portrait": u(s.portrait),
            "portraitAlt": s.portrait_alt,
            "statement": [l.strip() for l in s.statement.splitlines() if l.strip()],
            "bio": [p.strip() for p in re.split(r"\n\s*\n", s.bio) if p.strip()],
            "approach": {"title": s.approach_title, "text": s.approach_text},
            "philosophy": {"title": s.philosophy_title, "text": s.philosophy_text},
            "equipment": [
                {"category": e.category, "item": e.item} for e in Equipment.objects.filter(is_published=True)
            ],
        },
        "behindTheFrame": [
            {"title": b.title, "caption": b.caption, "image": u(b.image)} for b in BtsShot.objects.filter(is_published=True)
        ],
        "grade": {"before": u(s.grade_before), "after": u(s.grade_after), "alt": s.grade_alt},
    }
    return JsonResponse(data)


PHONE_RE = re.compile(r"^\+?[\d\s()-]+$")


@csrf_exempt
@require_POST
def booking(request):
    """Server-to-server endpoint: the Next.js route handler forwards the form here."""
    key = request.headers.get("X-Api-Key", "")
    if not settings.BOOKING_API_KEY or not hmac.compare_digest(key, settings.BOOKING_API_KEY):
        return JsonResponse({"error": "forbidden"}, status=403)
    try:
        d = json.loads(request.body)
    except (ValueError, TypeError):
        return JsonResponse({"error": "invalid json"}, status=400)
    if not isinstance(d, dict):
        return JsonResponse({"error": "invalid json"}, status=400)

    get = lambda k, n: str(d.get(k, "")).strip()[:n]  # noqa: E731
    name, phone, ptype = get("name", 120), get("phone", 40), get("type", 80)
    date_s, location, message = get("date", 10), get("location", 200), get("message", 1500)

    errors = {}
    digits = re.sub(r"\D", "", phone)
    if len(name) < 2:
        errors["name"] = "required"
    if not PHONE_RE.match(phone) or not 7 <= len(digits) <= 15:
        errors["phone"] = "invalid"
    if not ptype:
        errors["type"] = "required"
    if len(message) < 10:
        errors["message"] = "too short"
    shoot_date = None
    if date_s:
        try:
            shoot_date = datetime.date.fromisoformat(date_s)
        except ValueError:
            errors["date"] = "invalid"
    if errors:
        return JsonResponse({"errors": errors}, status=422)

    b = BookingRequest.objects.create(
        name=name, phone=phone, project_type=ptype, shoot_date=shoot_date, location=location, message=message
    )
    return JsonResponse({"ok": True, "id": b.id}, status=201)
