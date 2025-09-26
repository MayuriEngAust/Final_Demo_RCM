from rest_framework import viewsets, filters
from .models import Asset, WorkOrder, Prediction, ZoneMetric, SpendRecord, InventoryItem, PartPricePoint, BudgetRecord, EmissionRecord
from .serializers import (AssetSerializer, WorkOrderSerializer, PredictionSerializer, ZoneMetricSerializer,
                          SpendRecordSerializer, InventoryItemSerializer, PartPricePointSerializer, BudgetRecordSerializer, EmissionRecordSerializer)
from .pagination import StandardResultsSetPagination

class AssetViewSet(viewsets.ModelViewSet):
    queryset = Asset.objects.all().order_by('asset_id')
    serializer_class = AssetSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['asset_id','name','category','location_zone','technician_team','status','failure_cause']
    ordering_fields = ['health_score','uptime_pct','mtbf_hours','mttr_hours','open_wo','alerts_open']

class WorkOrderViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = WorkOrder.objects.all().order_by('-created_at')
    serializer_class = WorkOrderSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['woid','asset__asset_id','asset__name','team','supplier','category']
    ordering_fields = ['created_at','response_time_hours','resolution_time_hours','cost_total']

class PredictionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Prediction.objects.select_related('asset').all().order_by('-prob_fail_7d')
    serializer_class = PredictionSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['asset__asset_id','asset__name','asset__category','asset__location_zone']
    ordering_fields = ['prob_fail_7d','prob_fail_30d','prob_fail_90d','rul_days','sensor_drift_score']

class ZoneMetricViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ZoneMetric.objects.all().order_by('-date')
    serializer_class = ZoneMetricSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['zone']
    ordering_fields = ['guest_comfort_index','room_readiness_score','noise_alerts','energy_kwh','water_m3','crowd_density_index']

class SpendRecordViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SpendRecord.objects.all().order_by('month')
    serializer_class = SpendRecordSerializer
    pagination_class = StandardResultsSetPagination

class BudgetRecordViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = BudgetRecord.objects.all().order_by('month')
    serializer_class = BudgetRecordSerializer
    pagination_class = StandardResultsSetPagination

class InventoryItemViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = InventoryItem.objects.all()
    serializer_class = InventoryItemSerializer
    pagination_class = StandardResultsSetPagination

class PartPricePointViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PartPricePoint.objects.all().order_by('month')
    serializer_class = PartPricePointSerializer
    pagination_class = StandardResultsSetPagination

class EmissionRecordViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = EmissionRecord.objects.all().order_by('month')
    serializer_class = EmissionRecordSerializer
    pagination_class = StandardResultsSetPagination
