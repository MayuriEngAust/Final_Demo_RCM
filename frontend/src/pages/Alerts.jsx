import React from 'react'
import { fetchAssets } from '../api'
import { AlertTriangle, Bell } from 'lucide-react'

const Alerts = () => {
  const [items, setItems] = React.useState([])

  React.useEffect(() => {
    fetchAssets({ page_size: 1000 }).then((data)=>{
      const all = data.results || data
      setItems(all.filter(a => a.alerts_open > 0 || a.sensor_anomaly || !a.compliance_ready))
    })
  }, [])

  const severity = (a) => {
    if (!a.compliance_ready || a.status === 'Down') return 'High'
    if (a.sensor_anomaly || a.alerts_open >= 2) return 'Medium'
    return 'Low'
  }

  return (
    <div className="space-y-4">
      <div className="card flex items-center gap-2">
        <Bell size={18}/> <div className="font-semibold">Real-time Alerts (demo)</div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(a => (
          <div key={a.asset_id} className="card">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{a.asset_id} — {a.name}</div>
              <span className={`badge ${severity(a)==='High'?'danger':severity(a)==='Medium'?'warn':'ok'}`}>
                <AlertTriangle size={12} className="mr-1"/>{severity(a)}
              </span>
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{a.category} • {a.location_zone}</div>
            <div className="mt-3 text-sm">
              Alerts: <strong>{a.alerts_open}</strong> • Anomaly: <strong>{a.sensor_anomaly ? 'Yes':'No'}</strong> • Compliance: <strong>{a.compliance_ready ? 'OK':'Fail'}</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Alerts
