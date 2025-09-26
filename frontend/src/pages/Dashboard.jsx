import React from 'react'
import { fetchAssets } from '../api'
import KpiCard from '../components/KpiCard'
import { LineCard, DonutCard, BarCard, AreaCard } from '../components/ChartCard'

const monthKeys = (n=6) => {
  const out = []
  const d = new Date()
  for (let i=n-1;i>=0;i--) {
    const dd = new Date(d)
    dd.setMonth(dd.getMonth()-i)
    out.push(`${dd.getFullYear()}-${String(dd.getMonth()+1).padStart(2,'0')}`)
  }
  return out
}

const Dashboard = () => {
  const [assets, setAssets] = React.useState([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchAssets({ page_size: 1000 }).then((data) => {
      setAssets(data.results || data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="card">Loading...</div>

  const n = assets.length || 1
  const avg = (arr, k) => (arr.reduce((s,a)=>s+(a[k]||0),0)/n)
  const avgUptime = avg(assets,'uptime_pct')
  const avgMTBF = avg(assets,'mtbf_hours')
  const avgMTTR = avg(assets,'mttr_hours')
  const guestImpact = avg(assets,'guest_impact_index')
  const compliancePct = (assets.filter(a=>a.compliance_ready).length / n) * 100
  const energyDay = avg(assets,'energy_cost_per_day')

  // Trend: failures per month
  const months = monthKeys(6)
  const failureTrend = months.map(m => ({
    month: m,
    failures: assets.filter(a => a.last_failure_date && a.last_failure_date.startsWith(m)).length
  }))

  // Donut: compliance readiness
  const complianceData = [
    { name: 'Ready', value: assets.filter(a=>a.compliance_ready).length },
    { name: 'Not Ready', value: assets.filter(a=>!a.compliance_ready).length },
  ]

  // Bar: Technician load (open WOs by team)
  const teams = [...new Set(assets.map(a=>a.technician_team))]
  const techLoad = teams.map(t => ({ team: t, open: assets.filter(a=>a.technician_team===t).reduce((s,a)=>s+(a.open_wo||0),0) }))

  // Area: Energy cost by category (avg/day)
  const cats = [...new Set(assets.map(a=>a.category))]
  const energyByCat = cats.map(c => ({
    category: c,
    cost: (assets.filter(a=>a.category===c).reduce((s,a)=>s+(a.energy_cost_per_day||0),0) / (assets.filter(a=>a.category===c).length || 1)).toFixed(2)
  }))

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Asset Uptime" value={avgUptime.toFixed(2)} suffix="%" type="uptime" trend={{ delta: 1.4 }}/>
        <KpiCard label="MTBF" value={avgMTBF.toFixed(1)} suffix=" h" type="mtbf" hint="Mean time between failures"/>
        <KpiCard label="MTTR" value={avgMTTR.toFixed(1)} suffix=" h" type="mttr" hint="Mean time to repair"/>
        <KpiCard label="Guest Impact Index" value={guestImpact.toFixed(0)} type="guest" hint="Lower is better"/>
        <KpiCard label="Compliance Ready" value={compliancePct.toFixed(0)} suffix="%" type="compliance"/>
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-4">
        <LineCard title="Monthly Failure Trend" data={failureTrend} xKey="month" yKey="failures" />
        <DonutCard title="Compliance Readiness" data={complianceData} nameKey="name" valueKey="value" />
      </div>

      {/* Ops row */}
      <div className="grid lg:grid-cols-2 gap-4">
        <BarCard title="Technician Load (Open WO)" data={techLoad} xKey="team" bars={[{key:'open'}]} />
        <AreaCard title="Energy Cost by Category (avg/day)" data={energyByCat} xKey="category" yKey="cost" />
      </div>

      {/* Quick note */}
      <div className="card-muted text-sm">
        <div className="font-medium mb-1">Smart Scheduling & Guest-Aware Maintenance</div>
        Prioritize maintenance for high-guest-impact assets during low-occupancy windows; auto-bundle nearby WOs to cut mean time-to-service.
      </div>
    </div>
  )
}

export default Dashboard
