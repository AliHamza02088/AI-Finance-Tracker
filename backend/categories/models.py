from django.db import models


class Category(models.Model):
    """Category for transactions — matches frontend Category type."""

    CATEGORY_TYPES = (
        ('income', 'Income'),
        ('expense', 'Expense'),
    )

    name = models.CharField(max_length=100)
    icon = models.CharField(max_length=100)
    color = models.CharField(max_length=20)
    type = models.CharField(max_length=10, choices=CATEGORY_TYPES)
    is_default = models.BooleanField(default=False)

    class Meta:
        db_table = 'categories'
        ordering = ['type', 'name']
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'

    def __str__(self):
        return f"{self.name} ({self.type})"
