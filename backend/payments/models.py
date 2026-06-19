from django.db import models
from django.conf import settings


class PaymentRecord(models.Model):
    """Payment record — matches frontend PaymentRecord type."""

    PAYMENT_METHODS = (
        ('stripe', 'Stripe'),
        ('easypaisa', 'EasyPaisa'),
        ('jazzcash', 'JazzCash'),
    )

    PAYMENT_STATUS = (
        ('success', 'Success'),
        ('failed', 'Failed'),
        ('pending', 'Pending'),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='payments',
    )
    method = models.CharField(max_length=20, choices=PAYMENT_METHODS)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=10, choices=PAYMENT_STATUS, default='pending')
    date = models.DateTimeField(auto_now_add=True)
    reference = models.CharField(max_length=255, blank=True, default='')

    class Meta:
        db_table = 'payment_records'
        ordering = ['-date']
        verbose_name = 'Payment Record'
        verbose_name_plural = 'Payment Records'

    def __str__(self):
        return f"{self.method} — {self.amount} — {self.status}"
