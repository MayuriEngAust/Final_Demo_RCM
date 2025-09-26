import React from 'react'
import { fetchAssets } from '../api'
import AssetsTable from '../components/AssetsTable'
import KpiCard from '../components/KpiCard'
import { DonutCard, BarCard } from '../components/ChartCard'
import { Filter, RefreshCw } from 'lucide-react'

const Assets = () => {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [query, setQuery] = React.useState('')
  const [status, setStatus] = React.useState('')
  const [compliance, setCompliance] = React.useState('')

  const doFetch = () => {
    setLoading(true)
    const params = {}
    if (query) params.search = query
    if (status) params.status = status
    if (compliance) params.compliance = compliance
    params.page_size = 1000
    fetchAssets(params).then((data)=>{
      setItems(data.results || data)
      setLoading(false)
    })
  }

  React.useEffect(() => { doFetch() }, [])

  // ---------- Aggregations ----------
  const n = items.length || 1
  const sum = (k) => items.reduce((s,a)=>s+(Number(a[k])||0),0)
  const avg = (k) => (sum(k) / n)

  const running = items.filter(a=>a.status==='Running').length
  const down = items.filter(a=>a.status==='Down').length
  const compliant = items.filter(a=>a.compliance_ready).length
  const compliancePct = (compliant / (items.length || 1)) * 100

  // Donut: status split
  const statusData = [
    { name: 'Running', value: running },
    { name: 'Maintenance', value: items.filter(a=>a.status==='Maintenance').length },
    { name: 'Standby', value: items.filter(a=>a.status==='Standby').length },
    { name: 'Down', value: down },
  ]

  // Donut: compliance split
  const complianceData = [
    { name: 'Ready', value: compliant },
    { name: 'Not Ready', value: items.filter(a=>!a.compliance_ready).length },
  ]

  // Bar: asset count by category
  const categories = [...new Set(items.map(a=>a.category))]
  const byCategoryCounts = categories.map(c => ({
    category: c,
    assets: items.filter(a=>a.category===c).length
  }))

  // Bar: WO backlog by team (open vs overdue)
  const teams = [...new Set(items.map(a=>a.technician_team))]
  const woBacklog = teams.map(t => {
    const subset = items.filter(a=>a.technician_team===t)
    return {
      team: t,
      open: subset.reduce((s,a)=>s+(Number(a.open_wo)||0),0),
      overdue: subset.reduce((s,a)=>s+(Number(a.overdue_wo)||0),0)
    }
  })

  // Category summary table (avg metrics)
  const catSummary = categories.map(c => {
    const subset = items.filter(a=>a.category===c)
    const m = subset.length || 1
    const avgOf = (k) => subset.reduce((s,a)=>s+(Number(a[k])||0),0) / m
    return {
      category: c,
      assets: subset.length,
      avg_health: Number(avgOf('health_score').toFixed(1)),
      avg_uptime: Number(avgOf('uptime_pct').toFixed(1)),
      open_wo: subset.reduce((s,a)=>s+(Number(a.open_wo)||0),0),
      overdue_wo: subset.reduce((s,a)=>s+(Number(a.overdue_wo)||0),0),
      avg_energy_cost_day: Number(avgOf('energy_cost_per_day').toFixed(2)),
    }
  })

  // Top 10 at-risk assets (simple score)
  const riskScore = (a) => {
    let score = (100 - (Number(a.health_score)||0)) + (Number(a.alerts_open)||0)
    if (!a.compliance_ready) score += 10
    if (a.sensor_anomaly) score += 6
    if (a.status === 'Down') score += 12
    return score
  }
  const topRisk = [...items]
    .sort((a,b)=>riskScore(b)-riskScore(a))
    .slice(0,10)
    .map(a => ({
      id: a.asset_id,
      name: a.name,
      category: a.category,
      zone: a.location_zone,
      status: a.status,
      health: Number(a.health_score)||0,
      uptime: Number(a.uptime_pct)||0,
      open_wo: Number(a.open_wo)||0,
      alerts: Number(a.alerts_open)||0,
      risk: Number(riskScore(a).toFixed(1))
    }))

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="card flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-slate-500" />
          <input className="input" placeholder="Search name/category/zone..." value={query} onChange={e=>setQuery(e.target.value)} />
          <select className="select" value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="">Status</option>
            <option>Running</option>
            <option>Maintenance</option>
            <option>Standby</option>
            <option>Down</option>
          </select>
          <select className="select" value={compliance} onChange={e=>setCompliance(e.target.value)}>
            <option value="">Compliance</option>
            <option value="true">Ready</option>
            <option value="false">Not Ready</option>
          </select>
        </div>
        <div className="ml-auto">
          <button className="btn" onClick={doFetch}><RefreshCw size={16}/> Apply</button>
        </div>
      </div>

      {/* KPIs */}
      {!loading && items.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KpiCard label="Total Assets" value={items.length} type="uptime" />
          <KpiCard label="Running" value={running} hint="Currently online" />
          <KpiCard label="Down" value={down} hint="Immediate attention" />
          <KpiCard label="Compliance Ready" value={compliancePct.toFixed(0)} suffix="%" type="compliance" />
          <KpiCard label="Avg. Uptime" value={avg('uptime_pct').toFixed(1)} suffix="%" type="uptime" />
        </div>
      )}

      {/* Charts */}
      {!loading && items.length > 0 && (
        <>
          <div className="grid lg:grid-cols-2 gap-4">
            <DonutCard title="Status Distribution" data={statusData} nameKey="name" valueKey="value" />
            <DonutCard title="Compliance Readiness" data={complianceData} nameKey="name" valueKey="value" />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <BarCard
              title="Assets by Category"
              data={byCategoryCounts}
              xKey="category"
              bars={[{ key:'assets' }]}
            />
            <BarCard
              title="WO Backlog by Team (Open vs Overdue)"
              data={woBacklog}
              xKey="team"
              bars={[{ key:'open', stackId:'a' }, { key:'overdue', stackId:'a' }]}
            />
          </div>
        </>
      )}

      {/* Category Summary Table */}
      {!loading && items.length > 0 && (
        <div className="card overflow-x-auto">
          <div className="font-semibold mb-3">Category Summary</div>
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Assets</th>
                <th>Avg Health</th>
                <th>Avg Uptime %</th>
                <th>Open WO</th>
                <th>Overdue WO</th>
                <th>Avg Energy Cost / Day</th>
              </tr>
            </thead>
            <tbody>
              {catSummary.map(r => (
                <tr key={r.category} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="font-medium">{r.category}</td>
                  <td>{r.assets}</td>
                  <td>{r.avg_health.toFixed(1)}</td>
                  <td>{r.avg_uptime.toFixed(1)}</td>
                  <td>{r.open_wo}</td>
                  <td>{r.overdue_wo}</td>
                  <td>{r.avg_energy_cost_day.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Top 10 At-Risk Assets */}
      {!loading && items.length > 0 && (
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
                <th>Risk Score</th>
              </tr>
            </thead>
            <tbody>
              {topRisk.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td>{r.id}</td>
                  <td className="font-medium">{r.name}</td>
                  <td>{r.category}</td>
                  <td>{r.zone}</td>
                  <td>{r.status}</td>
                  <td>{r.health.toFixed(1)}</td>
                  <td>{r.uptime.toFixed(1)}</td>
                  <td>{r.open_wo}</td>
                  <td>{r.alerts}</td>
                  <td><strong>{r.risk}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            *Risk = (100 − Health) + Alerts + bonuses for anomaly, non-compliance, and down status.
          </div>
        </div>
      )}

      {/* Full asset list */}
      {loading ? <div className="card">Loading...</div> : <AssetsTable items={items} />}
    </div>
  )
}

export default Assets
