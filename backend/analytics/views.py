from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum
from django.utils import timezone
from transactions.models import Transaction
from .utils import generate_insights


class AIInsightsView(APIView):
    """GET /api/v1/analytics/insights/ — AI-generated financial insights."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        transactions = Transaction.objects.filter(user=request.user)
        insights = generate_insights(list(transactions))

        return Response({
            'status': 'success',
            'data': insights,
        })


class MonthlySummaryView(APIView):
    """
    GET /api/v1/analytics/monthly-summary/ — Monthly income vs expense comparison.
    Returns last 6 months of data.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        months_count = int(request.query_params.get('months', 6))
        now = timezone.now()
        data = []

        for i in range(months_count - 1, -1, -1):
            # Calculate the month
            month_date = now.replace(day=1)
            for _ in range(i):
                month_date = (month_date - timezone.timedelta(days=1)).replace(day=1)

            month_str = month_date.strftime('%Y-%m')
            month_label = month_date.strftime('%b %Y')

            transactions = Transaction.objects.filter(
                user=request.user,
                date__startswith=month_str,
            )

            income = transactions.filter(type='income').aggregate(
                total=Sum('amount')
            )['total'] or 0

            expense = transactions.filter(type='expense').aggregate(
                total=Sum('amount')
            )['total'] or 0

            data.append({
                'month': month_label,
                'income': str(income),
                'expense': str(expense),
            })

        return Response({
            'status': 'success',
            'data': data,
        })


class CategoryBreakdownView(APIView):
    """
    GET /api/v1/analytics/category-breakdown/ — Expense/income breakdown by category.
    Query params: type (income|expense), month (YYYY-MM)
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tx_type = request.query_params.get('type', 'expense')
        month = request.query_params.get('month')

        transactions = Transaction.objects.filter(
            user=request.user,
            type=tx_type,
        )

        if month:
            transactions = transactions.filter(date__startswith=month)

        # Group by category
        breakdown = transactions.values('category').annotate(
            amount=Sum('amount')
        ).order_by('-amount')

        # Add colors
        category_colors = {
            'Salary': '#10B981', 'Freelance': '#6C63FF', 'Investment': '#3B82F6',
            'Business': '#F59E0B', 'Rental': '#8B5CF6', 'Gift': '#EC4899',
            'Food & Dining': '#EF4444', 'Transportation': '#F59E0B',
            'Shopping': '#EC4899', 'Entertainment': '#8B5CF6',
            'Bills & Utilities': '#3B82F6', 'Health': '#10B981',
            'Education': '#6C63FF', 'Housing': '#14B8A6', 'Travel': '#0EA5E9',
        }

        data = [
            {
                'category': item['category'],
                'amount': str(item['amount']),
                'color': category_colors.get(item['category'], '#6B7280'),
            }
            for item in breakdown
        ]

        return Response({
            'status': 'success',
            'data': data,
        })
