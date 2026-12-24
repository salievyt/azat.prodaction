"""Load the demo content shipped with the frontend (public/media) into the database.

    python manage.py seed_demo          # only fills empty tables
    python manage.py seed_demo --force  # wipes content tables first (bookings are kept)
"""

from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db.models.signals import post_delete, post_save

from cms.models import BtsShot, Equipment, Project, Service, SiteSettings
from cms.signals import revalidate_frontend, _ping

MEDIA = Path(settings.BASE_DIR).parent / "public" / "media"

PROJECTS = [
    ("after-hours", "After Hours", "Automotive", "Night drive. Long lens, low light, red tail lights.", "automotive-night", "wide", "Direction · Camera · Edit · Grade"),
    ("golden-hour-vows", "Golden Hour Vows", "Weddings", "An intimate wedding film told through light and detail.", "wedding-film", "portrait", "Camera · Edit · Grade"),
    ("main-stage", "Main Stage", "Events", "Festival energy captured from the pit to the crowd.", "live-event", "landscape", "Multi-cam filming · Edit"),
    ("yellow-season", "Yellow Season", "Commercial", "A bold fashion spot built around one colour.", "commercial-campaign", "portrait", "Direction · Camera · Edit"),
    ("still-water", "Still Water", "Creative Films", "A quiet short about distance, stars and silence.", "creative-film", "wide", "Concept · Camera · Edit · Grade"),
    ("front-row", "Front Row", "Social Media Content", "Vertical-first reels cut for the scroll.", "social-reel", "landscape", "Filming · Reels edit"),
    ("keynote", "Keynote", "Events", "Conference coverage, highlights and speaker cut-downs.", "conference", "landscape", "Event filming · Edit"),
    ("the-celebration", "The Celebration", "Weddings", "Big day, open air, a hundred red balloons.", "wedding-celebration", "landscape", "Camera · Edit"),
    ("grey-line", "Grey Line", "Automotive", "A muscle car study in overcast monochrome.", "automotive-street", "portrait", "Camera · Edit · Grade"),
]

SERVICES = [
    ("Commercial Video Production", "Concept to final master. Spots and product films built around one clear idea, shot with intention and cut to hold attention.", "commercial", "Concept, Production, Delivery"),
    ("Event Filming", "Conferences, concerts, launches and private events — covered discreetly, delivered as a highlight film and ready-to-post cut-downs.", "events", "Highlights, Multi-cam, Same-day edits"),
    ("Wedding Cinematography", "An honest, cinematic record of your day. Real emotion, natural light and a film you will want to watch again in twenty years.", "wedding", "Film, Teaser, Ceremony"),
    ("Brand Videos", "Stories about the people and craft behind a brand — interviews, documentary moments and visuals that feel like you.", "brand", "Story, Interview, Documentary"),
    ("Social Media Content / Reels", "Vertical-first content designed for the first second of the scroll. Hooks, pacing and sound that make people stop.", "social", "9:16, Reels, Series"),
    ("Professional Video Editing", "Your footage, re-shaped with rhythm. Structure, pacing, sound design and titles — from raw cards to a finished film.", "editing", "Story edit, Sound, Motion titles"),
    ("Color Grading", "From flat log footage to a deliberate look. Consistent skin tones, matched cameras and a grade that carries the mood.", "grading", "Look dev, Matching, Finishing"),
]

BTS = [
    ("Camera rigs", "Built for the shot, not the spec sheet.", "camera-rig"),
    ("On location", "Scouting the light before the light arrives.", "on-location"),
    ("Lighting setup", "Shaping shadows is half the story.", "lighting"),
    ("Stabilisers", "Movement that feels human, never shaky.", "stabilizer"),
    ("Editing workstation", "Where the rhythm is found.", "workstation"),
    ("Color grading", "Every frame matched, every tone deliberate.", "color-grading"),
]

EQUIPMENT = [
    ("Camera", "Add camera body"), ("Lenses", "Add lens set"), ("Stabilisation", "Add gimbal / rig"),
    ("Aerial", "Add drone (if any)"), ("Lighting", "Add lighting kit"), ("Audio", "Add microphones / recorder"),
    ("Post", "Add editing & grading software"),
]


def attach(field, rel):
    path = MEDIA / rel
    with path.open("rb") as fh:
        field.save(path.name, File(fh), save=False)


class Command(BaseCommand):
    help = "Seed demo content from ../public/media"

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Delete existing content first")

    def handle(self, *args, force=False, **opts):
        if not MEDIA.exists():
            self.stderr.write(f"Media folder not found: {MEDIA}")
            return
        post_save.disconnect(revalidate_frontend)
        post_delete.disconnect(revalidate_frontend)
        try:
            self._seed(force)
        finally:
            post_save.connect(revalidate_frontend)
            post_delete.connect(revalidate_frontend)
        call_command("translate_demo_ru", verbosity=0)
        _ping()
        self.stdout.write(self.style.SUCCESS("Demo content loaded."))

    def _seed(self, force):
        if force:
            for m in (Project, Service, BtsShot, Equipment, SiteSettings):
                m.objects.all().delete()

        s = SiteSettings.load()
        if not s.hero_video:
            attach(s.hero_video, "hero/hero.mp4")
            attach(s.hero_video_mobile, "hero/hero-mobile.mp4")
            attach(s.hero_poster, "hero/hero-poster.jpg")
            attach(s.hero_poster_mobile, "hero/hero-poster-mobile.jpg")
            attach(s.portrait, "about/portrait.jpg")
            attach(s.grade_before, "grade/before.jpg")
            attach(s.grade_after, "grade/after.jpg")
            s.portrait_alt = "Behind the scenes — camera in hand on location (placeholder image)"
            s.grade_alt = "Mountain landscape with a lone figure"
            s.seo_description = (
                "AZAT.PRODUCTIONS — cinematic video production, event filming, wedding cinematography, brand films, "
                "reels and professional post-production by videographer and editor Azat."
            )
            s.bio = (
                "Azat is a videographer and video editor behind AZAT.PRODUCTIONS — creating custom video content, "
                "filming events and commercial projects, and finishing every piece in post-production.\n\n"
                "Add your story here: where you started, what you shoot most, the places and people you’ve worked with."
            )
            s.approach_text = (
                "Every project starts with a conversation, not a camera. We define the feeling first — then choose "
                "the light, the movement and the rhythm that will carry it."
            )
            s.philosophy_text = (
                "Light first. Movement with purpose. No shot without a reason. The best frames feel effortless "
                "because everything around them was planned."
            )
            s.save()

        if not Project.objects.exists():
            for i, (slug, title, cat, logline, f, fmt, role) in enumerate(PROJECTS):
                p = Project(slug=slug, title=title, category=cat, year="Demo", logline=logline, format=fmt, role=role, is_demo=True, order=i)
                attach(p.cover, f"works/{f}.jpg")
                attach(p.video, f"works/{f}.mp4")
                p.save()

        if not Service.objects.exists():
            for i, (title, desc, img, tags) in enumerate(SERVICES):
                x = Service(title=title, description=desc, tags=tags, order=i)
                attach(x.image, f"services/{img}.jpg")
                x.save()

        if not BtsShot.objects.exists():
            for i, (title, cap, img) in enumerate(BTS):
                b = BtsShot(title=title, caption=cap, order=i)
                attach(b.image, f"bts/{img}.jpg")
                b.save()

        if not Equipment.objects.exists():
            Equipment.objects.bulk_create(Equipment(category=c, item=it, order=i) for i, (c, it) in enumerate(EQUIPMENT))
