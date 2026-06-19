from django.urls import path
from . import views

urlpatterns = [
    path('insights/', views.AIInsightsView.as_view(), name='ai-insights'),
    path('monthly-summary/', views.MonthlySummaryView.as_view(), name='monthly-summary'),
    path('category-breakdown/', views.CategoryBreakdownView.as_view(), name='category-breakdown'),
]
