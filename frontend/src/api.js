const API_BASE = 'http://192.168.1.53:8000/api'

async function get(path, params = {}) {
  const q = new URLSearchParams(params).toString()
  const resp = await fetch(`${API_BASE}/${path}/${q ? '?' + q : ''}`)
  if (!resp.ok) throw new Error('Failed: ' + path)
  return resp.json()
}

export const fetchAssets      = (p={}) => get('assets', p)
export const fetchWorkOrders  = (p={}) => get('workorders', p)
export const fetchPredictions = (p={}) => get('predictions', p)
export const fetchZoneMetrics = (p={}) => get('zonemetrics', p)
export const fetchSpend       = (p={}) => get('spend', p)
export const fetchBudgets     = (p={}) => get('budgets', p)
export const fetchEmissions   = (p={}) => get('emissions', p)
export const fetchInventory   = (p={}) => get('inventory', p) // <-- required by Finance.jsx
