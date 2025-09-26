import React from 'react'
import { ShieldCheck, AlertTriangle, Activity } from 'lucide-react'

const headers = [
  { key: 'asset_id', label: 'Asset ID' },
  { key: 'name', label: 'Name' },
  { key: 'category', label: 'Category' },
  { key: 'location_zone', label: 'Zone' },
  { key: 'status', label: 'Status' },
  { key: 'health_score', label: 'Health' },
  { key: 'uptime_pct', label: 'Uptime %' },
  { key: 'open_wo', label: 'Open WO' },
  { key: 'alerts_open', label: 'Alerts' },
  { key: 'compliance_ready', label: 'Compliance' }
]

const pill = (text, tone='info') => (
  <span className={`badge ${tone}`}>
    {tone === 'ok' && <ShieldCheck size={12} className="mr-1" />} 
    {tone === 'warn' && <AlertTriangle size={12} className="mr-1" />} 
    {tone === 'info' && <Activity size={12} className="mr-1" />} 
    {text}
  </span>
)

const AssetsTable = ({ items }) => {
  return (
    <div className="card overflow-auto">
      <table className="table">
        <thead>
          <tr>
            {headers.map(h => <th key={h.key}>{h.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.asset_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td>{r.asset_id}</td>
              <td className="font-medium">{r.name}</td>
              <td>{r.category}</td>
              <td>{r.location_zone}</td>
              <td>
                {r.status === 'Running' && pill('Running','ok')}
                {r.status === 'Maintenance' && pill('Maintenance','info')}
                {r.status === 'Standby' && pill('Standby','warn')}
                {r.status === 'Down' && pill('Down','danger')}
              </td>
              <td>{r.health_score}</td>
              <td>{r.uptime_pct}</td>
              <td>{r.open_wo}</td>
              <td>{r.alerts_open}</td>
              <td>{r.compliance_ready ? pill('Ready','ok') : pill('Fail','danger')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AssetsTable
