from django.core.management.base import BaseCommand, CommandError
from openpyxl import load_workbook
from core.models import Asset, WorkOrder, Prediction, ZoneMetric, SpendRecord, InventoryItem, PartPricePoint, BudgetRecord, EmissionRecord

class Command(BaseCommand):
    help = 'Load advanced CARL+IoT demo data from Excel.'
    def add_arguments(self, parser):
        parser.add_argument('excel_path', nargs='?', default='data/carl_iot_advanced.xlsx')

    def handle(self, *args, **opts):
        path = opts['excel_path']
        try:
            wb = load_workbook(filename=path, data_only=True)
        except Exception as e:
            raise CommandError(f'Excel open failed: {e}')

        # Assets
        if 'Assets' in wb.sheetnames:
            ws = wb['Assets']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                if not r[idx['AssetID']]: continue
                Asset.objects.update_or_create(
                    asset_id=r[idx['AssetID']],
                    defaults=dict(
                        category=r[idx['AssetCategory']], name=r[idx['AssetName']], location_zone=r[idx['LocationZone']],
                        status=r[idx.get('Status','Status')] if 'Status' in idx else 'Running',
                        health_score=float(r[idx.get('HealthScore',0)] or 0),
                        uptime_pct=float(r[idx.get('Uptime_pct',0)] or 0),
                        sensor_anomaly=bool(r[idx.get('SensorAnomaly',False)] or False),
                        energy_use_kwh_per_day=float(r[idx.get('EnergyUse_kWh_per_day',0)] or 0),
                        unit_rate_per_kwh=float(r[idx.get('UnitRate_per_kWh',0)] or 0),
                        energy_cost_per_day=float(r[idx.get('EnergyCost_per_day',0)] or 0),
                        open_wo=int(r[idx.get('OpenWO',0)] or 0),
                        overdue_wo=int(r[idx.get('OverdueWO',0)] or 0),
                        avg_resolution_time_hours=float(r[idx.get('AvgResolutionTimeHours',0)] or 0),
                        alerts_open=int(r[idx.get('AlertsOpen',0)] or 0),
                        technician_team=r[idx.get('TechnicianTeam','')] or '',
                    )
                )
            self.stdout.write(self.style.SUCCESS('Assets loaded/updated.'))

        # Predictions
        if 'Predictions' in wb.sheetnames:
            Prediction.objects.all().delete()
            ws = wb['Predictions']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                aid=r[idx['AssetID']]; 
                if not aid: continue
                asset=Asset.objects.filter(asset_id=aid).first()
                if not asset: continue
                Prediction.objects.create(
                    asset=asset,
                    prob_fail_7d=float(r[idx['ProbFail_7d']] or 0),
                    prob_fail_30d=float(r[idx['ProbFail_30d']] or 0),
                    prob_fail_90d=float(r[idx['ProbFail_90d']] or 0),
                    rul_days=int(r[idx['RUL_days']] or 0),
                    sensor_drift_score=int(r[idx['SensorDriftScore']] or 0),
                    anomalies_last30d=int(r[idx['Anomalies_Last30d']] or 0),
                    last_anomaly_at=r[idx['LastAnomaly']] or None
                )
            self.stdout.write(self.style.SUCCESS('Predictions loaded.'))

        # WorkOrders
        if 'WorkOrders' in wb.sheetnames:
            WorkOrder.objects.all().delete()
            ws = wb['WorkOrders']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                asset=Asset.objects.filter(asset_id=r[idx['AssetID']]).first()
                if not asset: continue
                WorkOrder.objects.create(
                    woid=r[idx['WOID']], asset=asset, category=r[idx['Category']], team=r[idx['Team']], supplier=r[idx['Supplier']],
                    created_at=r[idx['CreatedAt']], assigned_at=r[idx['AssignedAt']], resolved_at=r[idx['ResolvedAt']] or None,
                    open=bool(r[idx['Open']]), overdue=bool(r[idx['Overdue']]), first_time_fix=bool(r[idx['FirstTimeFix']]),
                    response_time_hours=float(r[idx['ResponseTimeHours']] or 0), resolution_time_hours=float(r[idx['ResolutionTimeHours']] or 0),
                    cost_labor=float(r[idx['CostLabor']] or 0), cost_parts=float(r[idx['CostParts']] or 0), cost_total=float(r[idx['CostTotal']] or 0),
                )
            self.stdout.write(self.style.SUCCESS('WorkOrders loaded.'))

        # ZoneMetrics
        if 'ZoneMetrics' in wb.sheetnames:
            ZoneMetric.objects.all().delete()
            ws = wb['ZoneMetrics']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                ZoneMetric.objects.create(
                    date=r[idx['Date']], zone=r[idx['Zone']],
                    guest_comfort_index=int(r[idx['GuestComfortIndex']] or 0),
                    room_readiness_score=int(r[idx['RoomReadinessScore']] or 0),
                    noise_alerts=int(r[idx['NoiseAlerts']] or 0),
                    energy_kwh=float(r[idx['Energy_kWh']] or 0.0),
                    water_m3=float(r[idx['Water_m3']] or 0.0),
                    crowd_density_index=int(r[idx['CrowdDensityIndex']] or 0),
                )
            self.stdout.write(self.style.SUCCESS('ZoneMetrics loaded.'))

        # Spend / Budgets / Emissions / Inventory / PartPrice
        if 'Spend' in wb.sheetnames:
            SpendRecord.objects.all().delete()
            ws = wb['Spend']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                SpendRecord.objects.create(
                    month=r[idx['Month']], category=r[idx['Category']], capex_opex=r[idx['CapexOpex']], amount=float(r[idx['Amount']] or 0.0)
                )
        if 'Budgets' in wb.sheetnames:
            BudgetRecord.objects.all().delete()
            ws = wb['Budgets']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                BudgetRecord.objects.create(month=r[idx['Month']], category=r[idx['Category']], budget=float(r[idx['Budget']] or 0.0))
        if 'Inventory' in wb.sheetnames:
            InventoryItem.objects.all().delete()
            ws = wb['Inventory']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                InventoryItem.objects.create(
                    part_id=r[idx['PartID']], name=r[idx['PartName']], supplier=r[idx['Supplier']],
                    stock_qty=int(r[idx['StockQty']] or 0), reorder_level=int(r[idx['ReorderLevel']] or 0),
                    lead_time_days=int(r[idx['LeadTimeDays']] or 0), unit_cost=float(r[idx['UnitCost']] or 0.0),
                )
        if 'PartPriceTrend' in wb.sheetnames:
            PartPricePoint.objects.all().delete()
            ws = wb['PartPriceTrend']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                PartPricePoint.objects.create(part_id=r[idx['PartID']], month=r[idx['Month']], unit_cost=float(r[idx['UnitCost']] or 0.0))
        if 'Emissions' in wb.sheetnames:
            EmissionRecord.objects.all().delete()
            ws = wb['Emissions']; hdr=[c.value for c in ws[1]]; idx={h:i for i,h in enumerate(hdr)}
            for r in ws.iter_rows(min_row=2, values_only=True):
                EmissionRecord.objects.create(month=r[idx['Month']], kwh=float(r[idx['kWh']] or 0.0), co2e_kg=float(r[idx['CO2e_kg']] or 0.0))

        self.stdout.write(self.style.SUCCESS('Advanced data load complete.'))
