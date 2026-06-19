from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import PaymentRecord
from .serializers import PaymentRecordSerializer


class PaymentRecordViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Payment Records.

    GET    /api/v1/payments/          — List payments
    POST   /api/v1/payments/          — Process payment (mock)
    GET    /api/v1/payments/{id}/     — Payment detail
    """
    serializer_class = PaymentRecordSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'head', 'options']
    filterset_fields = ['method', 'status']

    def get_queryset(self):
        return PaymentRecord.objects.filter(user=self.request.user)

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

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'status': 'success',
            'data': serializer.data,
        }, status=status.HTTP_201_CREATED)
