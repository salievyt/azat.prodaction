# AZAT.PRODUCTIONS

Cinematic portfolio — **Next.js 16** (frontend) + **Django / Jazzmin** (admin & content API).

```
src/            Next.js app (sections, motion, player, booking form)
backend/        Django project: cms app, Jazzmin admin, JSON API
public/media/   Demo media (also used as fallback when the CMS is offline)
```

## Run locally

```bash
# 1. Backend (first time)
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_demo          # loads the demo content + media
.venv/bin/python manage.py createsuperuser
.venv/bin/python manage.py runserver 8000     # admin: http://localhost:8000/admin/

# 2. Frontend (new terminal, project root)
cp .env.example .env.local
npm install
npm run dev                                   # site: http://localhost:3000
```

## How it fits together

- **Content**: Next.js reads `CMS_URL/api/content/` (cached, tag `cms`). If the CMS is
  unreachable, it falls back to `src/config/site.ts` + `src/content/*` — the site never breaks.
- **Instant updates**: every save/delete in the admin calls `POST /api/revalidate` on the
  frontend (`REVALIDATE_SECRET`), so changes appear on the next page load.
- **Bookings**: the form posts to `/api/booking` (Next.js) → `CMS_URL/api/bookings/`
  (`BOOKING_API_KEY`), and opens WhatsApp with the message pre-filled. Requests appear in
  *Admin → Заявки на съёмку* with status tracking and a one-click WhatsApp reply.

## Admin sections

| Section | What it controls |
| --- | --- |
| Заявки на съёмку | Booking requests, statuses, internal notes |
| Проекты (портфолио) | Works: cover, video, hover preview, category, frame format, order |
| Услуги | Services list with image and tags |
| Behind the frame | BTS collage images and captions |
| Оборудование | Equipment list in About |
| Настройки сайта | Brand, SEO, hero video/posters, contacts, About text, colour-grade images |

## Production notes

- Set real secrets in `backend/.env` and `.env.local` (`DJANGO_SECRET_KEY`, `REVALIDATE_SECRET`,
  `BOOKING_API_KEY`), `DJANGO_DEBUG=0`, proper `DJANGO_ALLOWED_HOSTS` / `CSRF_TRUSTED_ORIGINS`.
- Serve `backend/media/` and `backend/staticfiles/` with nginx (or S3/CDN) — Django only serves
  media in DEBUG. Set `PUBLIC_MEDIA_BASE` / `CMS_MEDIA_URL` to that public host.
- Run Django with gunicorn; use PostgreSQL instead of SQLite if several people edit content.
- Videos: H.264 MP4 with `+faststart`, 720p–1080p; keep hover previews short and silent.
