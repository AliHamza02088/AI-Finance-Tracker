"""
URL configuration for Finance Tracker project.
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    # API v1
    path('api/v1/auth/', include('accounts.urls')),
    path('api/v1/transactions/', include('transactions.urls')),
    path('api/v1/budgets/', include('budgets.urls')),
    path('api/v1/savings/', include('savings.urls')),
    path('api/v1/payments/', include('payments.urls')),
    path('api/v1/categories/', include('categories.urls')),
    path('api/v1/analytics/', include('analytics.urls')),
    path('api/v1/settings/', include('settings_app.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
