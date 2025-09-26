from django.contrib import admin
from .models import Asset

@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = ('asset_id', 'name', 'category', 'location_zone', 'status', 'health_score', 'uptime_pct', 'compliance_ready')
    list_filter = ('category', 'status', 'compliance_ready', 'technician_team')
    search_fields = ('asset_id', 'name', 'location_zone')
