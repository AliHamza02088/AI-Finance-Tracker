from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import UserSettings
from .serializers import UserSettingsSerializer


class UserSettingsView(APIView):
    """
    GET/PUT/PATCH /api/v1/settings/ — Get or update user settings.
    Auto-creates settings if they don't exist (with defaults).
    """
    permission_classes = [IsAuthenticated]

    def get_or_create_settings(self, user):
        """Get or create user settings with defaults."""
        settings, _ = UserSettings.objects.get_or_create(user=user)
        return settings

    def get(self, request):
        settings = self.get_or_create_settings(request.user)
        serializer = UserSettingsSerializer(settings)
        return Response({
            'status': 'success',
            'data': serializer.data,
        })

    def put(self, request):
        settings = self.get_or_create_settings(request.user)
        serializer = UserSettingsSerializer(settings, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'status': 'success',
            'data': serializer.data,
        })

    def patch(self, request):
        settings = self.get_or_create_settings(request.user)
        serializer = UserSettingsSerializer(settings, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'status': 'success',
            'data': serializer.data,
        })
