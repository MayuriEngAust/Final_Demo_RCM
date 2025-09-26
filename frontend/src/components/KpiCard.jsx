import React from 'react'

const KpiCard = ({ label, value, suffix }) => (
  <div className="card">
    <div className="kpi">{label}</div>
    <div className="kpi-value">{value}{suffix || ''}</div>
  </div>
)

export default KpiCard
