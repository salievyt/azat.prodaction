"""Translate demo content in the database to Russian.

Only values that still equal the English demo text are replaced, so anything
edited in the admin stays untouched. Safe to run more than once.
"""

from django.core.management.base import BaseCommand
from django.db import transaction

from cms.i18n import ru_demo as ru
from cms.models import BtsShot, Equipment, Project, Service, SiteSettings


def norm(s: str) -> str:
    return s.replace("\r\n", "\n").strip()


class Command(BaseCommand):
    help = "Replace untouched English demo content with Russian"

    @transaction.atomic
    def handle(self, *args, **opts):
        changed = []

        s = SiteSettings.load()
        for field, (en, ru_val) in ru.SETTINGS.items():
            cur = norm(getattr(s, field))
            if cur == norm(en) or (cur in ru.LEGACY_RU and cur != norm(ru_val)):
                setattr(s, field, ru.LEGACY_RU.get(cur, ru_val) if cur != norm(en) else ru_val)
                changed.append(f"settings.{field}")
        s.save()

        for x in Service.objects.all():
            fields = ("title", "description", "tags")
            if any(getattr(x, f) in ru.LEGACY_RU for f in fields):
                for f in fields:
                    setattr(x, f, ru.LEGACY_RU.get(getattr(x, f), getattr(x, f)))
                x.save()
                changed.append(f"service:{x.title}")
            if x.title in ru.SERVICES:
                t, d, tags = ru.SERVICES[x.title]
                x.title, x.description, x.tags = t, d, tags
                x.save()
                changed.append(f"service:{t}")

        for b in BtsShot.objects.all():
            if b.title in ru.BTS:
                b.title, b.caption = ru.BTS[b.title]
                b.save()
                changed.append(f"bts:{b.title}")

        for e in Equipment.objects.all():
            key = (e.category, e.item)
            if key in ru.EQUIPMENT:
                e.category, e.item = ru.EQUIPMENT[key]
                e.save()
                changed.append(f"equipment:{e.category}")

        for p in Project.objects.all():
            row = ru.PROJECTS.get(p.slug)
            dirty = False
            if row:
                log_en, log_ru, role_en, role_ru = row
                if p.logline == log_en:
                    p.logline, dirty = log_ru, True
                if p.role == role_en:
                    p.role, dirty = role_ru, True
            if p.title in ru.PROJECT_TITLES:
                p.title, dirty = ru.PROJECT_TITLES[p.title], True
            if p.year == ru.YEAR[0]:
                p.year, dirty = ru.YEAR[1], True
            if dirty:
                p.save()
                changed.append(f"project:{p.slug}")

        self.stdout.write(self.style.SUCCESS(f"Translated {len(changed)} items"))
        for c in changed:
            self.stdout.write(f"  · {c}")
