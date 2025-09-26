// src/pages/WorkOrders.jsx
import React from 'react'
import { fetchAssets } from '../api'
import KpiCard from '../components/KpiCard'
import { DonutCard, BarCard } from '../components/ChartCard'
import { Filter, RefreshCw } from 'lucide-react'

const SLA_TARGET_HOURS = 12 // adjust per your SLA

const WorkOrders = () => {
  const [allAssets, setAllAssets] = React.useState([])
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [team, setTeam] = React.useState('')

  const load = async () => {
    setLoading(true)
    try {
      const data = await fetchAssets({ page_size: 1000 })
      const all = data.results || data
      setAllAssets(all)
      setItems(team ? all.filter(a => a.technician_team === team) : all)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { load() }, [])           // initial
  React.useEffect(() => {                         // re-filter when team changes
    setItems(team ? allAssets.filter(a => a.technician_team === team) : allAssets)
  }, [team, allAssets])

  // ---------- Aggregations ----------
  const n = items.length || 1
  const sum = k => items.reduce((s, a) => s + (Number(a[k]) || 0), 0)
  const avg = k => sum(k) / n

  const totalOpen = sum('open_wo')
  const totalOverdue = sum('overdue_wo')
  const overdueRate = totalOpen ? (totalOverdue / totalOpen) * 100 : 0
  const avgRes = avg('avg_resolution_time_hours')

  const slaHitCount = items.filter(a => (Number(a.avg_resolution_time_hours) || 0) <= SLA_TARGET_HOURS).length
  const slaMissCount = (items.length || 0) - slaHitCount

  const teamList = [...new Set(allAssets.map(a => a.technician_team).filter(Boolean))]

  // Team performance aggregates
  const teamPerf = teamList.map(t => {
    const subset = items.filter(a => a.technician_team === t)
    const m = subset.length || 1
    const open = subset.reduce((s,a)=> s + (Number(a.open_wo)||0), 0)
    const overdue = subset.reduce((s,a)=> s + (Number(a.overdue_wo)||0), 0)
    const avgResHrs = subset.reduce((s,a)=> s + (Number(a.avg_resolution_time_hours)||0), 0) / m
    const overdueRatePct = open ? (overdue / open) * 100 : 0
    const slaHitPct = (subset.filter(a => (Number(a.avg_resolution_time_hours)||0) <= SLA_TARGET_HOURS).length / m) * 100
    return {
      team: t,
      avg_resolution_h: Number(avgResHrs.toFixed(1)),
      overdue_rate_pct: Number(overdueRatePct.toFixed(0)),
      sla_hit_pct: Number(slaHitPct.toFixed(0))
    }
  })

  // Backlog by team (open vs overdue)
  const woBacklog = teamList.map(t => {
    const subset = items.filter(a => a.technician_team === t)
    return {
      team: t,
      open: subset.reduce((s,a)=> s + (Number(a.open_wo)||0), 0),
      overdue: subset.reduce((s,a)=> s + (Number(a.overdue_wo)||0), 0)
    }
  })

  // Top overdue assets
  const topOverdue = [...items]
    .filter(a => Number(a.overdue_wo) > 0)
    .sort((a,b)=> Number(b.overdue_wo) - Number(a.overdue_wo))
    .slice(0, 20)

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="card flex flex-wrap items-center gap-2">
        <Filter size={18} className="text-slate-500" />
        <select className="select" value={team} onChange={e=>setTeam(e.target.value)}>
          <option value="">All Teams</option>
          {teamList.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <button className="btn ml-auto" onClick={load}><RefreshCw size={16}/> Refresh</button>
      </div>

      {/* KPIs */}
      {!loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KpiCard label="Open WO" value={totalOpen} type="guest" hint="All assets combined"/>
          <KpiCard label="Overdue WO" value={totalOverdue} type="mttr" hint="Need attention"/>
          <KpiCard label="Overdue Rate" value={overdueRate.toFixed(0)} suffix="%" type="guest"/>
          <KpiCard label="Avg Resolution" value={avgRes.toFixed(1)} suffix=" h" type="mttr"/>
          <KpiCard label="SLA Target" value={SLA_TARGET_HOURS} suffix=" h" type="mtbf"/>
        </div>
      )}

      {/* Charts */}
      {!loading && (
        <>
          <div className="grid lg:grid-cols-2 gap-4">
            <BarCard
              title="WO Backlog by Team (Open vs Overdue)"
              data={woBacklog}
              xKey="team"
              bars={[{ key:'open', stackId:'a' }, { key:'overdue', stackId:'a' }]}
            />
            <DonutCard
              title="SLA Hit vs Miss"
              data={[{name:'SLA Hit', value:slaHitCount},{name:'SLA Miss', value:slaMissCount}]}
              nameKey="name"
              valueKey="value"
            />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <BarCard
              title="Avg Resolution Time by Team (h)"
              data={teamPerf}
              xKey="team"
              bars={[{ key:'avg_resolution_h' }]}
            />
            <BarCard
              title="Overdue Rate vs SLA Hit (Team) %"
              data={teamPerf}
              xKey="team"
              bars={[{ key:'overdue_rate_pct' }, { key:'sla_hit_pct' }]}
            />
          </div>
        </>
      )}

      {/* Table: Top Overdue */}
      {!loading && (
        <div className="card overflow-hidden">
          <div className="font-semibold mb-3">Top Overdue Assets</div>

          <div className="overflow-x-auto">
            <table className="table no-sticky table-fixed w-full center">
              <colgroup>
                <col className="w-36" />
                <col className="w-[22rem]" />
                <col className="w-32" />
                <col className="w-40" />
                <col className="w-28" />
                <col className="w-28" />
                <col className="w-28" />
              </colgroup>

              <thead>
                <tr className="uppercase text-xs tracking-wide text-slate-500 dark:text-slate-400 center">
                  <th>Asset ID</th>
                  <th>Name</th>
                  <th>Team</th>
                  <th>Category</th>
                  <th>Open WO</th>
                  <th>Overdue WO</th>
                  <th>Avg Res (h)</th>
                </tr>
              </thead>
              <tbody>
                {topOverdue.map(a => (
                  <tr key={a.asset_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td>{a.asset_id}</td>
                    <td className="font-medium truncate">{a.name}</td>
                    <td>{a.technician_team}</td>
                    <td>{a.category}</td>
                    <td className="num">{a.open_wo}</td>
                    <td className="num font-semibold">{a.overdue_wo}</td>
                    <td className="num">{Number(a.avg_resolution_time_hours||0).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default WorkOrders
