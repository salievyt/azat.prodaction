# Django CMS. Build for the server's architecture: --platform linux/amd64
FROM python:3.14-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
# The key here only lets collectstatic import the settings.
RUN DJANGO_SECRET_KEY=collectstatic-only python manage.py collectstatic --noinput \
 && useradd --uid 10001 --create-home app \
 && mkdir -p data media && chown app:app data media
USER app
CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi --bind 0.0.0.0:8000 --workers 1 --threads 4 --timeout 300 --access-logfile -"]
