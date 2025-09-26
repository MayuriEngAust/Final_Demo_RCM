from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (AssetViewSet, WorkOrderViewSet, PredictionViewSet, ZoneMetricViewSet,
                    SpendRecordViewSet, InventoryItemViewSet, PartPricePointViewSet, BudgetRecordViewSet, EmissionRecordViewSet)

router = DefaultRouter()
router.register(r'assets', AssetViewSet, basename='asset')
router.register(r'workorders', WorkOrderViewSet, basename='workorder')
router.register(r'predictions', PredictionViewSet, basename='prediction')
router.register(r'zonemetrics', ZoneMetricViewSet, basename='zonemetric')
router.register(r'spend', SpendRecordViewSet, basename='spend')
router.register(r'budgets', BudgetRecordViewSet, basename='budgets')
router.register(r'inventory', InventoryItemViewSet, basename='inventory')
router.register(r'partprice', PartPricePointViewSet, basename='partprice')
router.register(r'emissions', EmissionRecordViewSet, basename='emissions')

urlpatterns = [ path('', include(router.urls)), ]
