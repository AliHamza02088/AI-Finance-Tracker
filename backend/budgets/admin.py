from django.contrib import admin
from .models import Budget


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = ('user', 'category', 'limit_amount', 'month', 'created_at')
    list_filter = ('category', 'month')
    search_fields = ('category',)
    ordering = ('-month',)
