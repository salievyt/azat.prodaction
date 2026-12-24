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

## Deploy

```bash
DEPLOY_HOST=user@host PROXY_NETWORK=<network of the server's reverse proxy> deploy/deploy.sh
```

Images are built locally for `linux/amd64` and sent over SSH; secrets are generated on the
server in `~/azat/.env`. The server's reverse proxy must terminate TLS for the domain and
forward to `azat-proxy:80`. Create the admin account once:

```bash
ssh -t user@host 'cd ~/azat && docker compose exec azat-cms python manage.py createsuperuser'
```

## Production notes

- Django refuses to start without `DJANGO_SECRET_KEY` unless `DJANGO_DEBUG=1`.
- SQLite and uploads live in the `azat_data` and `azat_media` Docker volumes — back them up.
- Videos: H.264 MP4 with `+faststart`, 720p–1080p; keep hover previews short and silent.
