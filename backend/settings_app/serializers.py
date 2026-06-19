from rest_framework import serializers
from .models import UserSettings


class UserSettingsSerializer(serializers.ModelSerializer):
    """
    Serializer for UserSettings — maps to frontend AppSettings type.
    Uses camelCase field names to match frontend convention.
    """
    darkMode = serializers.BooleanField(source='dark_mode')
    privacyMode = serializers.BooleanField(source='privacy_mode')
    biometricLock = serializers.BooleanField(source='biometric_lock')

    class Meta:
        model = UserSettings
        fields = [
            'darkMode', 'notifications', 'language',
            'currency', 'privacyMode', 'biometricLock',
        ]
