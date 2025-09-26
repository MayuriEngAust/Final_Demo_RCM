from django.db import models

class Asset(models.Model):
    asset_id = models.CharField(max_length=20, unique=True)
    category = models.CharField(max_length=64)
    name = models.CharField(max_length=128)
    location_zone = models.CharField(max_length=64)
    criticality = models.CharField(max_length=16, blank=True, default='')
    status = models.CharField(max_length=16, blank=True, default='Running')
    health_score = models.FloatField(default=0)
    failure_risk = models.CharField(max_length=16, blank=True, default='')
    sensor_anomaly = models.BooleanField(default=False)
    mtbf_hours = models.FloatField(default=0)
    mttr_hours = models.FloatField(default=0)
    uptime_pct = models.FloatField(default=0)
    guest_impact_index = models.IntegerField(default=0)
    energy_efficiency_score = models.IntegerField(default=0)
    compliance_ready = models.BooleanField(default=True)
    last_safety_check = models.DateField(null=True, blank=True)
    next_maintenance_due = models.DateField(null=True, blank=True)
    open_wo = models.IntegerField(default=0)
    overdue_wo = models.IntegerField(default=0)
    avg_resolution_time_hours = models.FloatField(default=0)
    technician_team = models.CharField(max_length=32, blank=True, default='')
    peak_hours = models.CharField(max_length=32, blank=True, default='')
    energy_use_kwh_per_day = models.FloatField(default=0)
    unit_rate_per_kwh = models.FloatField(default=0)
    energy_cost_per_day = models.FloatField(default=0)
    alerts_open = models.IntegerField(default=0)
    last_failure_date = models.DateField(null=True, blank=True)
    failure_cause = models.CharField(max_length=32, default='N/A')
    iot_notes = models.CharField(max_length=64, default='Normal')
    def __str__(self): return f"{self.asset_id} - {self.name}"

class Prediction(models.Model):
    asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='predictions')
    prob_fail_7d = models.FloatField(default=0)
    prob_fail_30d = models.FloatField(default=0)
    prob_fail_90d = models.FloatField(default=0)
    rul_days = models.IntegerField(default=0)
    sensor_drift_score = models.IntegerField(default=0)
    anomalies_last30d = models.IntegerField(default=0)
    last_anomaly_at = models.DateField(null=True, blank=True)

class WorkOrder(models.Model):
    woid = models.CharField(max_length=20, unique=True)
    asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='workorders')
    category = models.CharField(max_length=64, blank=True, default='')
    team = models.CharField(max_length=32, blank=True, default='')
    supplier = models.CharField(max_length=64, blank=True, default='')
    created_at = models.DateTimeField()
    assigned_at = models.DateTimeField()
    resolved_at = models.DateTimeField(null=True, blank=True)
    open = models.BooleanField(default=False)
    overdue = models.BooleanField(default=False)
    first_time_fix = models.BooleanField(default=False)
    response_time_hours = models.FloatField(default=0)
    resolution_time_hours = models.FloatField(default=0)
    cost_labor = models.FloatField(default=0)
    cost_parts = models.FloatField(default=0)
    cost_total = models.FloatField(default=0)

class ZoneMetric(models.Model):
    date = models.DateField()
    zone = models.CharField(max_length=64)
    guest_comfort_index = models.IntegerField(default=0)
    room_readiness_score = models.IntegerField(default=0)
    noise_alerts = models.IntegerField(default=0)
    energy_kwh = models.FloatField(default=0)
    water_m3 = models.FloatField(default=0)
    crowd_density_index = models.IntegerField(default=0)

class SpendRecord(models.Model):
    month = models.DateField()
    category = models.CharField(max_length=64)
    capex_opex = models.CharField(max_length=8, default='OpEx')
    amount = models.FloatField(default=0)

class BudgetRecord(models.Model):
    month = models.DateField()
    category = models.CharField(max_length=64)
    budget = models.FloatField(default=0)

class InventoryItem(models.Model):
    part_id = models.CharField(max_length=20)
    name = models.CharField(max_length=128)
    supplier = models.CharField(max_length=64)
    stock_qty = models.IntegerField(default=0)
    reorder_level = models.IntegerField(default=0)
    lead_time_days = models.IntegerField(default=0)
    unit_cost = models.FloatField(default=0)

class PartPricePoint(models.Model):
    part_id = models.CharField(max_length=20)
    month = models.DateField()
    unit_cost = models.FloatField(default=0)

class EmissionRecord(models.Model):
    month = models.DateField()
    kwh = models.FloatField(default=0)
    co2e_kg = models.FloatField(default=0)
