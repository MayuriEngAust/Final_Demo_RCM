import React from 'react'
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar, Legend, AreaChart, Area } from 'recharts'

const COLORS = ['#60a5fa','#a78bfa','#34d399','#fbbf24','#f472b6','#f87171','#22d3ee']

export const LineCard = ({ title, data, xKey, yKey }) => (
  <div className="card">
    <div className="font-semibold mb-2">{title}</div>
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey={yKey} stroke="#6366f1" strokeWidth={2} dot={false}/>
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
)

export const DonutCard = ({ title, data, nameKey, valueKey }) => (
  <div className="card">
    <div className="font-semibold mb-2">{title}</div>
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius={60} outerRadius={90} paddingAngle={2}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Legend />
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>
)

export const BarCard = ({ title, data, xKey, bars }) => (
  <div className="card">
    <div className="font-semibold mb-2">{title}</div>
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          <Legend />
          {bars.map((b, idx) => <Bar key={b.key} dataKey={b.key} fill={COLORS[idx % COLORS.length]} stackId={b.stackId || undefined}/>)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
)

export const AreaCard = ({ title, data, xKey, yKey }) => (
  <div className="card">
    <div className="font-semibold mb-2">{title}</div>
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey={yKey} stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.25}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
)
