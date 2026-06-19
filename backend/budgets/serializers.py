from rest_framework import serializers
from .models import Budget


class BudgetSerializer(serializers.ModelSerializer):
    """
    Serializer for Budget — maps to frontend Budget type.
    'spent' is a computed read-only field.
    'limit_amount' maps to frontend's 'limit'.
    """
    spent = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )
    # Map frontend 'limit' to model's 'limit_amount'
    limit = serializers.DecimalField(
        source='limit_amount', max_digits=12, decimal_places=2
    )

    class Meta:
        model = Budget
        fields = ['id', 'category', 'limit', 'spent', 'month', 'created_at']
        read_only_fields = ['id', 'spent', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
