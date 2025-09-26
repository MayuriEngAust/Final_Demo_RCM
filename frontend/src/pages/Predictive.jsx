import React from 'react'
import { fetchAssets, fetchPredictions, fetchZoneMetrics } from '../api'
import { LineCard, BarCard, DonutCard } from '../components/ChartCard'
import Heatmap from '../components/Heatmap'



const Predictive = () => {
  const [preds, setPreds] = React.useState([])
  const [zones, setZones] = React.useState([])

  React.useEffect(() => {
    Promise.all([fetchPredictions({ page_size: 2000 }), fetchZoneMetrics({ page_size: 5000 })])
      .then(([p, z]) => { setPreds(p.results||p); setZones(z.results||z) })
  }, [])

  const atRisk = [...preds].sort((x,y)=>y.prob_fail_30d - x.prob_fail_30d).slice(0,10)
    .map(p => ({ id: p.asset_id, prob7: p.prob_fail_7d, prob30: p.prob_fail_30d, prob90: p.prob_fail_90d, rul: p.rul_days, drift: p.sensor_drift_score }))

  const heat = [...preds].sort((a,b)=>b.prob_fail_30d - a.prob_fail_30d).slice(0,100)
    .map(p => ({ label: p.asset_id, value: p.prob_fail_30d }))

  const byZone = {}
  zones.forEach(z => {
    byZone[z.zone] = byZone[z.zone] || { zone: z.zone, comfort: [], readiness: [], noise: [] }
    byZone[z.zone].comfort.push(z.guest_comfort_index)
    byZone[z.zone].readiness.push(z.room_readiness_score)
    byZone[z.zone].noise.push(z.noise_alerts)
  })
  const zoneSummary = Object.values(byZone).map(z => ({
    zone: z.zone,
    comfort: (z.comfort.reduce((s,v)=>s+v,0)/z.comfort.length).toFixed(0),
    readiness: (z.readiness.reduce((s,v)=>s+v,0)/z.readiness.length).toFixed(0),
    noise: (z.noise.reduce((s,v)=>s+v,0)/z.noise.length).toFixed(1),
  }))

  return (
    <div className="space-y-4">
      {/* <div className="card"><div className="font-semibold">Failure Probability Heatmap (Top 100 by 30d risk)</div></div> */}
      {/* <Heatmap data={heat} rows={10} cols={10} valueKey="value" labelKey="label" /> */}
      {/* <Heatmap data={heat} rows={5} cols={5} valueKey="value" labelKey="label" colorRange={['#f0f9e8', '#bae4bc', '#7bccc4', '#43a2ca', '#0868ac']} /> */}
      <div className="grid lg:grid-cols-2 gap-4">
        <BarCard title="RUL (days) — Top at Risk" data={atRisk} xKey="id" bars={[{key:'rul'}]} />
        <BarCard title="Sensor Drift (score) — Top at Risk" data={atRisk} xKey="id" bars={[{key:'drift'}]} />
      </div>

      <div className="card overflow-x-auto">
        <div className="font-semibold mb-2">Guest Experience — Zone Summary</div>
        <table className="table w-full center">
          <thead><tr><th>Zone</th><th>Comfort</th><th>Room Readiness</th><th>Noise Alerts / day</th></tr></thead>
          <tbody>
            {zoneSummary.map(z => (
              <tr key={z.zone}>
                <td className="font-medium">{z.zone}</td><td>{z.comfort}</td><td>{z.readiness}</td><td>{z.noise}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
export default Predictive
