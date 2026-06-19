from django.db import models
from django.conf import settings


class UserSettings(models.Model):
    """User app settings — matches frontend AppSettings type."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='app_settings',
    )
    dark_mode = models.BooleanField(default=False)
    notifications = models.BooleanField(default=True)
    language = models.CharField(max_length=10, default='en')
    currency = models.CharField(max_length=10, default='USD')
    privacy_mode = models.BooleanField(default=False)
    biometric_lock = models.BooleanField(default=False)

    class Meta:
        db_table = 'user_settings'
        verbose_name = 'User Settings'
        verbose_name_plural = 'User Settings'

    def __str__(self):
        return f"Settings for {self.user.email}"
