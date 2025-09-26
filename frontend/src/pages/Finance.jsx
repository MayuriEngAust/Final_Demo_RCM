import React from 'react'
import { fetchSpend, fetchBudgets, fetchEmissions } from '../api'
import { BarCard, DonutCard } from '../components/ChartCard'


const Finance = () => {
  const [spend, setSpend] = React.useState([])
  const [budgets, setBudgets] = React.useState([])
  const [emiss, setEmiss] = React.useState([])

  React.useEffect(() => {
    Promise.all([fetchSpend({page_size:2000}), fetchBudgets({page_size:1000}), fetchEmissions({page_size:1000})])
      .then(([s,b,e]) => { setSpend(s.results||s); setBudgets(b.results||b); setEmiss(e.results||e) })
  }, [])

  const months = [...new Set(spend.filter(x=>x.capex_opex==='OpEx').map(x=>x.month))].sort()
  const series = months.map(m => ({
    month: m,
    actual: spend.filter(x=>x.month===m && x.capex_opex==='OpEx').reduce((s,x)=>s+Number(x.amount||0),0),
    budget: budgets.filter(x=>x.month===m).reduce((s,x)=>s+Number(x.budget||0),0)
  }))

  const capexTotal = spend.filter(x=>x.capex_opex==='CapEx').reduce((s,x)=>s+Number(x.amount||0),0)
  const opexTotal  = spend.filter(x=>x.capex_opex==='OpEx').reduce((s,x)=>s+Number(x.amount||0),0)
  const drivers = Object.entries(spend.reduce((acc,x)=>{ acc[x.category]=(acc[x.category]||0)+Number(x.amount||0); return acc }, {}))
    .map(([k,v])=>({category:k, amount: Number(v.toFixed(2))})).sort((a,b)=>b.amount-a.amount).slice(0,5)

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card"><div className="text-xs uppercase text-slate-500">Total OpEx</div><div className="text-2xl font-semibold">${opexTotal.toFixed(0)}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Total CapEx</div><div className="text-2xl font-semibold">${capexTotal.toFixed(0)}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">CO₂e (kg, 12 mo)</div><div className="text-2xl font-semibold">{(emiss.reduce((s,x)=>s+Number(x.co2e_kg||0),0)).toFixed(0)}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">kWh (12 mo)</div><div className="text-2xl font-semibold">{(emiss.reduce((s,x)=>s+Number(x.kwh||0),0)).toFixed(0)}</div></div>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <BarCard title="Budget vs Actual (Monthly)" data={series} xKey="month" bars={[{key:'budget'}, {key:'actual'}]} />
        <DonutCard title="Top 5 Cost Drivers" data={drivers} nameKey="category" valueKey="amount" />
      </div>
    </div>

    
  )
}
export default Finance
