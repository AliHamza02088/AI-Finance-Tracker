from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Category
from .serializers import CategorySerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Read-only ViewSet for Categories.

    GET /api/v1/categories/          — List all categories
    GET /api/v1/categories/?type=income  — Filter by type
    GET /api/v1/categories/{id}/     — Category detail
    """
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['type']
    pagination_class = None  # Return all categories without pagination

    def get_queryset(self):
        return Category.objects.all()

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'status': 'success',
            'data': serializer.data,
        })

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({
            'status': 'success',
            'data': serializer.data,
        })
