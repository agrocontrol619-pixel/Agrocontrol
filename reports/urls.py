from django.urls import path
from .views import (
    executive_summary_report,
    FinancialSummaryView,
    LotWeightsReportView,
    ZootechnicalReportView,
    HealthAndPasturesReportView,
)

urlpatterns = [
    path('reports/summary/', executive_summary_report, name='reports_summary'),
    path('reports/financial-summary/', FinancialSummaryView.as_view(), name='reports_financial_summary'),
    path('reports/lot-weights/', LotWeightsReportView.as_view(), name='reports_lot_weights'),
    path('reports/zootechnical/', ZootechnicalReportView.as_view(), name='reports_zootechnical'),
    path('reports/health-pastures/', HealthAndPasturesReportView.as_view(), name='reports_health_pastures'),
]
