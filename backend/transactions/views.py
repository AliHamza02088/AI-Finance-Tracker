from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Q
from django.utils import timezone
from .models import Transaction
from .serializers import TransactionSerializer


class TransactionViewSet(viewsets.ModelViewSet):
    """
    CRUD ViewSet for Transactions.

    GET    /api/v1/transactions/          — List (with filters)
    POST   /api/v1/transactions/          — Create
    GET    /api/v1/transactions/{id}/     — Detail
    PUT    /api/v1/transactions/{id}/     — Update
    PATCH  /api/v1/transactions/{id}/     — Partial update
    DELETE /api/v1/transactions/{id}/     — Delete
    GET    /api/v1/transactions/summary/  — Monthly summary
    """
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['type', 'category']
    search_fields = ['description', 'note', 'category']
    ordering_fields = ['date', 'amount', 'created_at']

    def get_queryset(self):
        """Return transactions for the authenticated user only."""
        queryset = Transaction.objects.filter(user=self.request.user)

        # Filter by month (YYYY-MM)
        month = self.request.query_params.get('month')
        if month:
            queryset = queryset.filter(date__startswith=month)

        # Filter by date range
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)

        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            paginated = self.get_paginated_response(serializer.data)
            return Response({
                'status': 'success',
                'count': paginated.data['count'],
                'next': paginated.data['next'],
                'previous': paginated.data['previous'],
                'data': paginated.data['results'],
            })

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

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'status': 'success',
            'data': serializer.data,
        })

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response({
            'status': 'success',
            'message': 'Transaction deleted successfully.',
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """GET /api/v1/transactions/summary/ — Monthly income/expense summary."""
        month = request.query_params.get('month')
        if not month:
            month = timezone.now().strftime('%Y-%m')

        transactions = Transaction.objects.filter(
            user=request.user,
            date__startswith=month,
        )

        income = transactions.filter(type='income').aggregate(
            total=Sum('amount')
        )['total'] or 0

        expenses = transactions.filter(type='expense').aggregate(
            total=Sum('amount')
        )['total'] or 0

        return Response({
            'status': 'success',
            'data': {
                'month': month,
                'total_income': str(income),
                'total_expenses': str(expenses),
                'net_balance': str(income - expenses),
                'transaction_count': transactions.count(),
            }
        })
