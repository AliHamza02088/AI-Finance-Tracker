from rest_framework import serializers
from .models import SavingsGoal, SavingsContribution


class SavingsContributionSerializer(serializers.ModelSerializer):
    """Serializer for SavingsContribution."""

    class Meta:
        model = SavingsContribution
        fields = ['id', 'amount', 'date', 'note']
        read_only_fields = ['id', 'date']


class SavingsGoalSerializer(serializers.ModelSerializer):
    """
    Serializer for SavingsGoal — maps to frontend SavingsGoal type.
    Includes nested contributions and computed current_amount.
    """
    contributions = SavingsContributionSerializer(many=True, read_only=True)
    current_amount = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = SavingsGoal
        fields = [
            'id', 'name', 'target_amount', 'current_amount',
            'deadline', 'icon', 'color', 'contributions', 'created_at',
        ]
        read_only_fields = ['id', 'current_amount', 'contributions', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SavingsGoalListSerializer(serializers.ModelSerializer):
    """Lighter serializer for list view (without full contributions)."""
    current_amount = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )
    contribution_count = serializers.SerializerMethodField()

    class Meta:
        model = SavingsGoal
        fields = [
            'id', 'name', 'target_amount', 'current_amount',
            'deadline', 'icon', 'color', 'contribution_count', 'created_at',
        ]

    def get_contribution_count(self, obj):
        return obj.contributions.count()
