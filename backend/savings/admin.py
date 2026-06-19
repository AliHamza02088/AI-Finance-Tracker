from django.contrib import admin
from .models import SavingsGoal, SavingsContribution


class ContributionInline(admin.TabularInline):
    model = SavingsContribution
    extra = 0
    readonly_fields = ('date',)


@admin.register(SavingsGoal)
class SavingsGoalAdmin(admin.ModelAdmin):
    list_display = ('user', 'name', 'target_amount', 'current_amount', 'deadline', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name',)
    inlines = [ContributionInline]


@admin.register(SavingsContribution)
class SavingsContributionAdmin(admin.ModelAdmin):
    list_display = ('goal', 'amount', 'date', 'note')
    list_filter = ('date',)
