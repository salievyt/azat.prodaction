from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path
from django.views.generic import RedirectView

from cms import api

urlpatterns = [
    path("", RedirectView.as_view(url="/admin/", permanent=False)),
    path("admin/redirect-to-site/", RedirectView.as_view(url=settings.FRONTEND_URL, permanent=False)),
    path("admin/", admin.site.urls),
    path("api/content/", api.content, name="api-content"),
    path("api/bookings/", api.booking, name="api-booking"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
