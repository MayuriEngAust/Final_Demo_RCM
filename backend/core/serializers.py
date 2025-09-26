from rest_framework import serializers
from .models import Asset, WorkOrder, Prediction, ZoneMetric, SpendRecord, InventoryItem, PartPricePoint, BudgetRecord, EmissionRecord

class AssetSerializer(serializers.ModelSerializer):
    class Meta: model = Asset; fields = '__all__'

class PredictionSerializer(serializers.ModelSerializer):
    asset_id = serializers.CharField(source='asset.asset_id', read_only=True)
    class Meta: model = Prediction; fields = '__all__'

class WorkOrderSerializer(serializers.ModelSerializer):
    asset_id = serializers.CharField(source='asset.asset_id', read_only=True)
    class Meta: model = WorkOrder; fields = '__all__'

class ZoneMetricSerializer(serializers.ModelSerializer):
    class Meta: model = ZoneMetric; fields = '__all__'

class SpendRecordSerializer(serializers.ModelSerializer):
    class Meta: model = SpendRecord; fields = '__all__'

class BudgetRecordSerializer(serializers.ModelSerializer):
    class Meta: model = BudgetRecord; fields = '__all__'

class InventoryItemSerializer(serializers.ModelSerializer):
    class Meta: model = InventoryItem; fields = '__all__'

class PartPricePointSerializer(serializers.ModelSerializer):
    class Meta: model = PartPricePoint; fields = '__all__'

class EmissionRecordSerializer(serializers.ModelSerializer):
    class Meta: model = EmissionRecord; fields = '__all__'
