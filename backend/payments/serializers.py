from rest_framework import serializers
from .models import PaymentRecord


class PaymentRecordSerializer(serializers.ModelSerializer):
    """Serializer for PaymentRecord — maps to frontend PaymentRecord type."""

    class Meta:
        model = PaymentRecord
        fields = ['id', 'method', 'amount', 'status', 'date', 'reference']
        read_only_fields = ['id', 'date']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user

        # Generate reference based on method
        import time
        method = validated_data.get('method', 'unknown')
        prefix = {
            'stripe': 'STRIPE',
            'easypaisa': 'EP',
            'jazzcash': 'JC',
        }.get(method, 'PAY')
        validated_data['reference'] = f"{prefix}_{int(time.time() * 1000)}"

        # Mock payment processing — set status to success
        # In production, integrate actual payment gateway here
        if 'status' not in validated_data or not validated_data['status']:
            validated_data['status'] = 'success'

        return super().create(validated_data)
