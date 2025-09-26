import React from 'react'

// --------- color helpers ----------
const hexToRgb = (hex) => {
  const h = hex.replace('#', '')
  const bigint = parseInt(h, 16)
  return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 }
}
const mix = (c1, c2, t) => {
  const a = hexToRgb(c1), b = hexToRgb(c2)
  const r = Math.round(a.r + (b.r - a.r) * t)
  const g = Math.round(a.g + (b.g - a.g) * t)
  const b2 = Math.round(a.b + (b.b - a.b) * t)
  return `rgb(${r},${g},${b2})`
}
// green -> yellow -> red ramp
const ramp = (t) => (t < 0.5)
  ? mix('#2ECC71', '#F1C40F', t * 2)
  : mix('#F1C40F', '#E74C3C', (t - 0.5) * 2)

// choose white/black text for contrast
const textOn = (rgb) => {
  const m = rgb.match(/\d+/g).map(Number)
  const [r,g,b] = m
  const L = (0.2126*r + 0.7152*g + 0.0722*b) / 255 // relative luminance
  return L > 0.6 ? '#111827' /* slate-900 */ : '#ffffff'
}

// --------- component ----------
/**
 * props:
 * - data: [{ label, value }] with value in [0..1] or [0..100]
 * - rows, cols: grid shape
 * - valueKey, labelKey: field keys
 * - sort: 'desc' | 'asc' | 'none'
 * - title: optional heading
 * - topList: number (show Top-N list on the right)
 */
export default function Heatmap({
  data = [],
  rows = 10,
  cols = 10,
  valueKey = 'value',
  labelKey = 'label',
  sort = 'desc',
  title = 'Heatmap',
  topList = 0,
}) {
  // normalize values to [0,1]
  const raw = data
    .map(d => ({ ...d, _v: Number(d[valueKey] ?? 0) }))
    .filter(d => Number.isFinite(d._v))

  const allVals = raw.map(x => x._v)
  const looksLikePercent = allVals.some(v => v > 1.0001)
  const vals01 = raw.map(x => ({
    ...x,
    _p: looksLikePercent ? Math.max(0, Math.min(1, x._v / 100)) : Math.max(0, Math.min(1, x._v))
  }))

  // sort (helps bring hottest risks to top-left)
  const sorted = sort === 'none'
    ? vals01
    : [...vals01].sort((a, b) => sort === 'asc' ? a._p - b._p : b._p - a._p)

  const grid = sorted.slice(0, rows * cols)

  // legend gradient
  const legendBg = 'linear-gradient(90deg, #2ECC71, #F1C40F, #E74C3C)'

  // optional Top-N list
  const top = topList > 0 ? [...vals01].sort((a,b)=> b._p - a._p).slice(0, topList) : []

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold">{title}</div>
        <div className="flex items-center gap-3 w-48">
          <div className="h-2 flex-1 rounded" style={{ background: legendBg }} />
          <div className="text-[10px] text-slate-400">Low</div>
          <div className="text-[10px] text-slate-400">High</div>
        </div>
      </div>

      <div className={`grid ${topList ? 'lg:grid-cols-[1fr_220px]' : ''} gap-4`}>
        {/* heatmap grid */}
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {grid.map((d, i) => {
            const bg = ramp(d._p)
            const fg = textOn(bg)
            const pct = Math.round(d._p * 100)
            const label = String(d[labelKey] ?? '')
            const short = label.length > 12 ? label.slice(0, 12) + '…' : label

            return (
              <div
                key={i}
                className="rounded-lg p-2 aspect-square flex flex-col items-center justify-center"
                style={{ background: bg, color: fg }}
                title={`${label}: ${pct}%`}
              >
                <div className="text-sm font-semibold">{pct}%</div>
                <div className="text-[10px] opacity-85 text-center leading-tight">
                  {short}
                </div>
              </div>
            )
          })}
        </div>

        {/* optional Top N list */}
        {topList > 0 && (
          <div className="rounded-xl bg-slate-900/20 p-3">
            <div className="text-xs uppercase tracking-wide text-slate-400 mb-2">Top {topList}</div>
            <ol className="space-y-2">
              {top.map((t, i) => {
                const pct = Math.round(t._p * 100)
                return (
                  <li key={i} className="flex items-center justify-between">
                    <span className="truncate pr-2">{t[labelKey]}</span>
                    <span className="tabular-nums font-semibold">{pct}%</span>
                  </li>
                )
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
