# scripts/generate_carl_iot_advanced.py
import os, random
from datetime import datetime, timedelta
import numpy as np
import pandas as pd

random.seed(7); np.random.seed(7)

OUT = os.path.join(os.path.dirname(__file__), "..", "data", "carl_iot_advanced.xlsx")
os.makedirs(os.path.dirname(OUT), exist_ok=True)

# --- Build 500 demo assets (adjust as needed) ---
zones = ["Beachfront","Lobby","Spa","Restaurant","Garden","Pathway","Back-of-House","Generator Room","Boiler Room","Main Switchboard","Reception","Penthouse","Villa"]
cats = ["HVAC Systems","Water Systems","Kitchen Equipment","Guest Amenities","Outdoor Facilities","Backup Systems"]
names = {
    "HVAC Systems":["Beachfront AC Unit","Lobby Chiller","Room Split AC","Ducted AHU"],
    "Water Systems":["Pool Pump","Water Heater","RO Plant","Bore Pump"],
    "Kitchen Equipment":["Industrial Oven","Refrigerator","Dishwasher","Exhaust Hood"],
    "Guest Amenities":["Spa Heater","Elevator","Room Lighting Panel","Jacuzzi Pump"],
    "Outdoor Facilities":["Garden Irrigation","Pathway Lighting","Fountain Pump","Landscape Controller"],
    "Backup Systems":["Diesel Generator","UPS Module","ATS Panel","Fuel Transfer Pump"],
}
assets=[]
for i in range(1,501):
    cat = random.choice(cats)
    name = f"{random.choice(names[cat])} {random.randint(1,60)}"
    health = float(np.clip(np.random.normal(76,18), 5, 100))
    uptime = float(np.clip(np.random.normal(96,3), 75, 100))
    kwh = float(np.clip(np.random.normal(60,20), 5, 180))
    assets.append({
        "AssetID": f"ASSET-{i:04d}",
        "AssetCategory": cat,
        "AssetName": name,
        "LocationZone": random.choice(zones),
        "Status": random.choice(["Running","Maintenance","Standby","Down"]),
        "HealthScore": round(health,1),
        "Uptime_pct": round(uptime,2),
        "EnergyUse_kWh_per_day": round(kwh,2),
        "UnitRate_per_kWh": 0.34,
        "EnergyCost_per_day": round(kwh*0.34,2),
        "SensorAnomaly": random.random()<0.09,
        "AlertsOpen": int(np.random.poisson(0.6)),
        "TechnicianTeam": random.choice(["Team A","Team B","Team C","Contractor"]),
        "OpenWO": int(np.clip(np.random.poisson(1.5),0,10)),
        "OverdueWO": int(np.clip(np.random.poisson(0.5),0,10)),
        "AvgResolutionTimeHours": round(float(np.clip(np.random.normal(12,6),1,72)),2),
    })
assets_df = pd.DataFrame(assets)
asset_ids = assets_df["AssetID"].tolist()
zones_unique = sorted(assets_df["LocationZone"].unique())
now = datetime.now()

# --- Predictions (Failure prob 7/30/90, RUL, Drift) ---
def prob_from_health(h): return np.clip(1 - h/100.0, 0.01, 0.99)
pred=[]
for _, r in assets_df.iterrows():
    h = float(r["HealthScore"])
    anomaly = bool(r["SensorAnomaly"])
    risk = prob_from_health(h)
    p7 = float(np.clip(np.random.beta(2 + 6*risk, 8 - 6*risk) * (1.3 if anomaly else 1.0), 0, 0.95))
    p30 = float(np.clip(p7*2.2, 0, 0.98))
    p90 = float(np.clip(p7*3.2, 0, 0.995))
    rul = int(np.clip(np.random.normal(90 + (h-50)*2, 30) / (1.5 if anomaly else 1.0), 5, 365))
    drift = int(np.clip(np.random.normal(40*(1-risk) + (20 if anomaly else 0), 15), 0, 100))
    anomalies_30d = int(np.clip(np.random.poisson(0.3 + (1 if anomaly else 0)), 0, 10))
    pred.append({
        "AssetID": r["AssetID"],
        "ProbFail_7d": round(p7,3),
        "ProbFail_30d": round(p30,3),
        "ProbFail_90d": round(p90,3),
        "RUL_days": rul,
        "SensorDriftScore": drift,
        "Anomalies_Last30d": anomalies_30d,
        "LastAnomaly": (now - timedelta(days=np.random.randint(0,30))).date().isoformat() if anomalies_30d>0 else ""
    })
pred_df = pd.DataFrame(pred)

# --- Anomaly timeline (weekly, sparse) ---
weeks = [(now - timedelta(days=7*i)).date().isoformat() for i in range(11,-1,-1)]
anom=[]
for aid in random.sample(asset_ids, min(120, len(asset_ids))):
    for w in weeks:
        cnt = np.random.poisson(0.2) + (1 if random.random()<0.1 else 0)
        if cnt>0: anom.append({"AssetID":aid,"WeekStart":w,"Anomalies":int(cnt)})
anom_df = pd.DataFrame(anom)

# --- Zone metrics (30 days) ---
zm=[]
for d in range(30):
    day = (now - timedelta(days=29-d)).date().isoformat()
    for z in zones_unique:
        zm.append({
            "Date": day, "Zone": z,
            "GuestComfortIndex": int(np.clip(np.random.normal(82,7), 40, 100)),
            "RoomReadinessScore": int(np.clip(np.random.normal(88,6), 50, 100)),
            "NoiseAlerts": int(np.clip(np.random.poisson(0.3), 0, 6)),
            "Energy_kWh": round(float(np.clip(np.random.normal(120,25), 40, 240)), 2),
            "Water_m3": round(float(np.clip(np.random.normal(18,6), 5, 60)), 2),
            "CrowdDensityIndex": int(np.clip(np.random.normal(55,20), 0, 100)),
        })
zone_df = pd.DataFrame(zm)

# --- Work orders (WO cost meter, response/resolution, FTF) ---
teams = ["Team A","Team B","Team C","Contractor"]
categories = sorted(assets_df["AssetCategory"].unique())
suppliers = ["CoolTech Ltd","Island Spares","MarineWorks","Pacific Power","AquaPro","KitchenCo"]
wo=[]; wo_id=1
for _ in range(1200):
    aid = random.choice(asset_ids)
    created = now - timedelta(days=random.randint(0,170), hours=random.randint(0,23))
    assigned = created + timedelta(hours=random.randint(1,12))
    resolved = assigned + timedelta(hours=max(1, int(np.random.normal(10,5)))) if random.random()>0.1 else None
    open_ = resolved is None
    overdue = open_ and random.random()<0.4
    first_time_fix = random.random()<0.82
    parts = float(np.clip(np.random.normal(120,80), 0, 1200))
    labor = float(np.clip(np.random.normal(150,90), 30, 1500))
    wo.append({
        "WOID": f"WO-{wo_id:05d}","AssetID":aid,"Category":random.choice(categories),
        "CreatedAt": created.isoformat(),"AssignedAt": assigned.isoformat(),"ResolvedAt": resolved.isoformat() if resolved else "",
        "Team": random.choice(teams),"Supplier": random.choice(suppliers),
        "Open": open_,"Overdue": overdue,"FirstTimeFix": first_time_fix,
        "ResponseTimeHours": round((assigned-created).total_seconds()/3600,1),
        "ResolutionTimeHours": round(((resolved-assigned).total_seconds()/3600),1) if resolved else "",
        "CostLabor": round(labor,2),"CostParts": round(parts,2),"CostTotal": round(labor+parts,2)
    })
    wo_id+=1
wo_df = pd.DataFrame(wo)

# --- Spend / Budgets / Emissions ---
months = [(datetime(now.year, now.month, 1) - pd.DateOffset(months=i)).date().isoformat() for i in range(11,-1,-1)]
spend=[]; budgets=[]; emiss=[]
for m in months:
    for c,base in [("Labor",26000),("Parts",17000),("Emergency Repairs",7000)]:
        amt = float(np.clip(np.random.normal(base, 5000), 1500, 80000))
        spend.append({"Month":m,"Category":c,"CapexOpex":"OpEx","Amount":round(amt,2)})
        budgets.append({"Month":m,"Category":c,"Budget":round(base,2)})
for m in months[::3]:
    spend.append({"Month":m,"Category":"Equipment Replacement","CapexOpex":"CapEx","Amount":round(float(np.random.uniform(20000,90000)),2)})
for m in months:
    kwh=float(np.clip(np.random.normal(32000,5000),15000,60000))
    emiss.append({"Month":m,"kWh":round(kwh,1),"CO2e_kg":round(kwh*0.4,1)})
spend_df=pd.DataFrame(spend); budgets_df=pd.DataFrame(budgets); emiss_df=pd.DataFrame(emiss)

# --- Inventory & Part price trend ---
parts = [("HVAC Filter MERV-13","CoolTech Ltd"),("Chiller Pump Seal","Island Spares"),("RO Membrane","AquaPro"),
         ("Elevator Motor Relay","MarineWorks"),("LED Panel 24W","KitchenCo"),("Generator Oil 20L","Pacific Power")]
inv=[]; price=[]
for i,(name,supp) in enumerate(parts, start=1):
    unit = float(np.random.uniform(20,800))
    inv.append({"PartID":f"P-{i:03d}","PartName":name,"Supplier":supp,"StockQty":random.randint(2,40),
                "ReorderLevel":random.randint(2,10),"LeadTimeDays":random.randint(3,21),"UnitCost":round(unit,2)})
    for m in months[-6:]:
        price.append({"PartID":f"P-{i:03d}","Month":m,"UnitCost":round(max(1, unit + np.random.normal(0, unit*0.05)),2)})
inv_df=pd.DataFrame(inv); price_df=pd.DataFrame(price)

# --- Write workbook ---
engine = "xlsxwriter"  # reliable for fresh envs
with pd.ExcelWriter(OUT, engine=engine) as w:
    assets_df.to_excel(w, index=False, sheet_name="Assets")
    pred_df.to_excel(w, index=False, sheet_name="Predictions")
    anom_df.to_excel(w, index=False, sheet_name="AnomalyTimeline")
    zone_df.to_excel(w, index=False, sheet_name="ZoneMetrics")
    wo_df.to_excel(w, index=False, sheet_name="WorkOrders")
    spend_df.to_excel(w, index=False, sheet_name="Spend")
    budgets_df.to_excel(w, index=False, sheet_name="Budgets")
    inv_df.to_excel(w, index=False, sheet_name="Inventory")
    price_df.to_excel(w, index=False, sheet_name="PartPriceTrend")
    emiss_df.to_excel(w, index=False, sheet_name="Emissions")

print(f"Saved: {os.path.abspath(OUT)}")
