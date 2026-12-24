"""Tell the Next.js frontend to drop its cached content when anything changes."""

import json
import logging
import threading
import urllib.request

from django.conf import settings
from django.db import transaction
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import BtsShot, Equipment, Project, Service, SiteSettings

log = logging.getLogger(__name__)
CONTENT_MODELS = (SiteSettings, Project, Service, Equipment, BtsShot)


def _ping():
    url = settings.FRONTEND_REVALIDATE_URL
    if not url or not settings.REVALIDATE_SECRET:
        return
    req = urllib.request.Request(
        url,
        data=json.dumps({"tag": "cms"}).encode(),
        headers={"Content-Type": "application/json", "X-Revalidate-Secret": settings.REVALIDATE_SECRET},
        method="POST",
    )
    try:
        urllib.request.urlopen(req, timeout=3).read()
    except Exception as exc:  # frontend may be offline — content refreshes on its own cache lifetime
        log.warning("Frontend revalidation failed: %s", exc)


@receiver([post_save, post_delete])
def revalidate_frontend(sender, **kwargs):
    if sender in CONTENT_MODELS:
        # Ping only after the admin transaction commits — the frontend then reads
        # fresh data and never competes with the open write transaction.
        transaction.on_commit(lambda: threading.Thread(target=_ping, daemon=True).start())
