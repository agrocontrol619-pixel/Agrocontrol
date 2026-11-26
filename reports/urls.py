from django.urls import path
from .views import executive_summary_report

urlpatterns = [
    path('reports/summary/', executive_summary_report, name='reports_summary'),
]
