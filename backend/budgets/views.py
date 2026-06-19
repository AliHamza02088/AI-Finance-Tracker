from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Budget
from .serializers import BudgetSerializer


class BudgetViewSet(viewsets.ModelViewSet):
    """
    CRUD ViewSet for Budgets.

    GET    /api/v1/budgets/          — List (filter by month)
    POST   /api/v1/budgets/          — Create
    GET    /api/v1/budgets/{id}/     — Detail
    PUT    /api/v1/budgets/{id}/     — Update
    PATCH  /api/v1/budgets/{id}/     — Partial update
    DELETE /api/v1/budgets/{id}/     — Delete
    """
    serializer_class = BudgetSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['category', 'month']

    def get_queryset(self):
        """Return budgets for the authenticated user only."""
        queryset = Budget.objects.filter(user=self.request.user)

        month = self.request.query_params.get('month')
        if month:
            queryset = queryset.filter(month=month)

        return queryset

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
            'message': 'Budget deleted successfully.',
        }, status=status.HTTP_200_OK)
