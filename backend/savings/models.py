from django.db import models
from django.conf import settings


class SavingsGoal(models.Model):
    """Savings Goal — matches frontend SavingsGoal type."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='savings_goals',
    )
    name = models.CharField(max_length=255)
    target_amount = models.DecimalField(max_digits=12, decimal_places=2)
    deadline = models.DateField(blank=True, null=True)
    icon = models.CharField(max_length=50)
    color = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'savings_goals'
        ordering = ['-created_at']
        verbose_name = 'Savings Goal'
        verbose_name_plural = 'Savings Goals'

    def __str__(self):
        return f"{self.name} — Target: {self.target_amount}"

    @property
    def current_amount(self):
        """Sum of all contributions for this goal."""
        result = self.contributions.aggregate(total=models.Sum('amount'))
        return result['total'] or 0


class SavingsContribution(models.Model):
    """Contribution to a savings goal — matches frontend SavingsContribution type."""

    goal = models.ForeignKey(
        SavingsGoal,
        on_delete=models.CASCADE,
        related_name='contributions',
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    date = models.DateTimeField(auto_now_add=True)
    note = models.TextField(blank=True, default='')

    class Meta:
        db_table = 'savings_contributions'
        ordering = ['-date']
        verbose_name = 'Savings Contribution'
        verbose_name_plural = 'Savings Contributions'

    def __str__(self):
        return f"{self.goal.name} — +{self.amount}"
