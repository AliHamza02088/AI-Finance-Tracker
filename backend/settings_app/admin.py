from django.contrib import admin
from .models import UserSettings


@admin.register(UserSettings)
class UserSettingsAdmin(admin.ModelAdmin):
    list_display = ('user', 'dark_mode', 'notifications', 'language', 'currency', 'privacy_mode')
    list_filter = ('dark_mode', 'language', 'currency')
