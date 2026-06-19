from django.db import models
from django.conf import settings


class Budget(models.Model):
    """
    Budget model — matches frontend Budget type.
    'spent' is computed dynamically from transactions.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='budgets',
    )
    category = models.CharField(max_length=100)
    limit_amount = models.DecimalField(max_digits=12, decimal_places=2)
    month = models.CharField(max_length=7)  # YYYY-MM format
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'budgets'
        ordering = ['-month', 'category']
        verbose_name = 'Budget'
        verbose_name_plural = 'Budgets'
        unique_together = ['user', 'category', 'month']

    def __str__(self):
        return f"{self.category} — {self.month} — Limit: {self.limit_amount}"

    @property
    def spent(self):
        """Calculate spent amount from user's expense transactions for this category and month."""
        from transactions.models import Transaction
        result = Transaction.objects.filter(
            user=self.user,
            type='expense',
            category=self.category,
            date__startswith=self.month,
        ).aggregate(total=models.Sum('amount'))
        return result['total'] or 0
