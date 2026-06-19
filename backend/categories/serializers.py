from rest_framework import serializers
from .models import Category


class CategorySerializer(serializers.ModelSerializer):
    """Serializer for Category — maps to frontend Category type."""

    class Meta:
        model = Category
        fields = ['id', 'name', 'icon', 'color', 'type', 'is_default']
        read_only_fields = ['id']
