import React from 'react'
import { fetchAssets } from '../api'
import { FileText } from 'lucide-react'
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

const Reports = () => {
  const [assets, setAssets] = React.useState([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchAssets({ page_size: 1000 }).then((data)=>{
      setAssets(data.results || data)
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="card">Loading...</div>

  const n = assets.length || 1
  const avg = (arr, k) => (arr.reduce((s,a)=>s+(Number(a[k])||0),0)/n)

  const avgHealth = avg(assets, 'health_score')
  const uptimePct = avg(assets, 'uptime_pct')
  const avgMTBF = avg(assets, 'mtbf_hours')
  const avgMTTR = avg(assets, 'mttr_hours')
  const compliancePct = (assets.filter(a=>a.compliance_ready).length / n) * 100

  // --- Charts data ---
  // 1) Monthly failure trend (last 6 months)
  const months = monthKeys(6)
  const failureTrend = months.map(m => ({
    month: m,
    failures: assets.filter(a => a.last_failure_date && String(a.last_failure_date).startsWith(m)).length
  }))

  // 2) Cost vs Downtime by category
  // Downtime (hrs/month) ≈ (1 - uptime%) * 24 * 30
  const cats = [...new Set(assets.map(a=>a.category))]
  const costVsDowntime = cats.map(c => {
    const subset = assets.filter(a=>a.category===c)
    const m = subset.length || 1
    const avgEnergy = subset.reduce((s,a)=>s+(Number(a.energy_cost_per_day)||0),0)/m
    const avgDowntimeHrs = subset.reduce((s,a)=> {
      const up = Number(a.uptime_pct)||0
      return s + ((100 - up)/100) * 24 * 30
    }, 0)/m
    return { category: c, energy_cost_day: Number(avgEnergy.toFixed(2)), downtime_hrs_month: Number(avgDowntimeHrs.toFixed(1)) }
  })

  // 3) Compliance donut
  const complianceData = [
    { name: 'Ready', value: assets.filter(a=>a.compliance_ready).length },
    { name: 'Not Ready', value: assets.filter(a=>!a.compliance_ready).length },
  ]

  // 4) WO backlog by technician team (Open vs Overdue)
  const teams = [...new Set(assets.map(a=>a.technician_team))]
  const woBacklog = teams.map(t => {
    const subset = assets.filter(a=>a.technician_team===t)
    return {
      team: t,
      open: subset.reduce((s,a)=>s+(Number(a.open_wo)||0),0),
      overdue: subset.reduce((s,a)=>s+(Number(a.overdue_wo)||0),0),
    }
  })

  // --- Top 10 at-risk assets table ---
  // Score = (100 - health) + alerts + (Sensor anomaly bonus) + (Not compliant bonus) + (Down status bonus)
  const riskScore = (a) => {
    let score = (100 - (Number(a.health_score)||0)) + (Number(a.alerts_open)||0)
    if (!a.compliance_ready) score += 10
    if (a.sensor_anomaly) score += 6
    if (a.status === 'Down') score += 12
    return score
  }
  const topRisk = [...assets]
    .sort((a,b)=>riskScore(b)-riskScore(a))
    .slice(0,10)
    .map(a => ({
      asset_id: a.asset_id,
      name: a.name,
      category: a.category,
      zone: a.location_zone,
      status: a.status,
      health: Number(a.health_score)||0,
      uptime: Number(a.uptime_pct)||0,
      open_wo: Number(a.open_wo)||0,
      alerts: Number(a.alerts_open)||0,
      energy_cost_day: Number(a.energy_cost_per_day)||0,
      risk: Number(riskScore(a).toFixed(1))
    }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card flex items-center gap-2">
        <FileText size={18}/> <div className="font-semibold">Executive Summaries</div>
      </div>

      {/* Summary (grid for perfect alignment) */}
      <div className="card">
        <div className="font-semibold mb-3">Weekly Asset Health Summary</div>

        {/* labels */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
          <div>Avg Health</div>
          <div>Avg Uptime %</div>
          <div>Avg MTBF (h)</div>
          <div>Avg MTTR (h)</div>
          <div>Compliance Ready %</div>
          <div>Total Assets</div>
        </div>

        {/* values */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 mt-2 text-lg">
          <div>{avgHealth.toFixed(1)}</div>
          <div>{uptimePct.toFixed(1)}</div>
          <div>{avgMTBF.toFixed(1)}</div>
          <div>{avgMTTR.toFixed(1)}</div>
          <div>{compliancePct.toFixed(0)}%</div>
          <div>{n}</div>
        </div>
      </div>
      
      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-4">
        <LineCard title="Monthly Failure Trend" data={failureTrend} xKey="month" yKey="failures" />
        <DonutCard title="Compliance Readiness" data={complianceData} nameKey="name" valueKey="value" />
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-4">
        <BarCard
          title="Cost vs Downtime by Category"
          data={costVsDowntime}
          xKey="category"
          bars={[
            { key:'energy_cost_day' },
            { key:'downtime_hrs_month' }
          ]}
        />
        <BarCard
          title="WO Backlog by Team (Open vs Overdue)"
          data={woBacklog}
          xKey="team"
          bars={[
            { key:'open', stackId:'a' },
            { key:'overdue', stackId:'a' }
          ]}
        />
      </div>

      {/* Top at-risk assets table */}
      <div className="card overflow-x-auto">
        <div className="font-semibold mb-3">Top 10 At-Risk Assets</div>
        <table className="table">
          <thead>
            <tr>
              <th>Asset ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Zone</th>
              <th>Status</th>
              <th>Health</th>
              <th>Uptime %</th>
              <th>Open WO</th>
              <th>Alerts</th>
              <th>Energy Cost / Day</th>
              <th>Risk Score</th>
            </tr>
          </thead>
          <tbody>
            {topRisk.map(r => (
              <tr key={r.asset_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td>{r.asset_id}</td>
                <td className="font-medium">{r.name}</td>
                <td>{r.category}</td>
                <td>{r.zone}</td>
                <td>{r.status}</td>
                <td>{r.health.toFixed(1)}</td>
                <td>{r.uptime.toFixed(1)}</td>
                <td>{r.open_wo}</td>
                <td>{r.alerts}</td>
                <td>{r.energy_cost_day.toFixed(2)}</td>
                <td><strong>{r.risk}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          *Risk Score = (100 − Health) + Alerts + bonuses for anomaly, non-compliance, and down status. Adjust formula as needed.
        </div>
      </div>

      <div className="text-slate-500 dark:text-slate-400 text-sm">
        “For management, CARL delivers clear, actionable reports.”
      </div>
    </div>
  )
}

export default Reports
