from django.contrib import admin
from .models import PaymentRecord


@admin.register(PaymentRecord)
class PaymentRecordAdmin(admin.ModelAdmin):
    list_display = ('user', 'method', 'amount', 'status', 'reference', 'date')
    list_filter = ('method', 'status')
    search_fields = ('reference',)
    ordering = ('-date',)
