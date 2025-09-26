import React from 'react'
import Dashboard from './pages/Dashboard.jsx'
import Assets from './pages/Assets.jsx'
import Alerts from './pages/Alerts.jsx'
import Reports from './pages/Reports.jsx'
import WorkOrders from './pages/WorkOrders.jsx'
import Predictive from './pages/Predictive.jsx'
import Finance from './pages/Finance.jsx'
import { LayoutDashboard, HardDrive, Bell, FileText, ClipboardList, Moon, Sun, BrainCircuit, Wallet } from 'lucide-react'
// import { Moon, Sun, LayoutDashboard, HardDrive, Bell, FileText } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './styles.css'

const NavButton = ({ active, onClick, icon: Icon, label }) => (
  <button className={`btn-ghost ${active ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`} onClick={onClick}>
    <Icon size={18} /> <span className="hidden sm:inline">{label}</span>
  </button>
)

const App = () => {
  const [route, setRoute] = React.useState('dashboard')
  const [dark, setDark] = React.useState(() => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <div className="app-shell">
      {/* Topbar */}
      <div className="topbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500" />
            <div className="font-semibold">iEng Demo Ops</div>
          </div>
          <div className="flex items-center gap-1">
            <NavButton active={route==='dashboard'} onClick={()=>setRoute('dashboard')} icon={LayoutDashboard} label="Dashboard" />
            <NavButton active={route==='assets'} onClick={()=>setRoute('assets')} icon={HardDrive} label="Assets" />
            <NavButton active={route==='alerts'} onClick={()=>setRoute('alerts')} icon={Bell} label="Alerts" />
            <NavButton active={route==='reports'} onClick={()=>setRoute('reports')} icon={FileText} label="Reports" />
            <NavButton active={route==='wos'} onClick={()=>setRoute('wos')} icon={ClipboardList} label="WOs" />
            <NavButton active={route==='predictive'} onClick={()=>setRoute('predictive')} icon={BrainCircuit} label="Predictive" />
            <NavButton active={route==='finance'} onClick={()=>setRoute('finance')} icon={Wallet} label="Finance" />
            <button className="btn-ghost" onClick={()=>setDark(v=>!v)} aria-label="Toggle theme">
              {dark ? <Sun size={18}/> : <Moon size={18}/>}
            </button>
          </div>
        </div>
      </div>

      {/* Main */}
      <main className="main">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {route === 'dashboard' && <Dashboard />}
            {route === 'assets' && <Assets />}
            {route === 'alerts' && <Alerts />}
            {route === 'reports' && <Reports />}
            {route === 'wos' && <WorkOrders />}
            {route === 'predictive' && <Predictive />}
            {route === 'finance' && <Finance />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="text-center text-xs text-slate-500 dark:text-slate-400 py-4">
        Demo UI • Backend at <code>http://127.0.0.1:8000</code>
      </footer>
    </div>
  )
}

export default App
