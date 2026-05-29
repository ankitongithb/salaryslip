import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, Upload, Eye, History,
  FileText, ChevronRight
} from 'lucide-react'

const navItems = [
  { to: '/dashboard',       label: 'Dashboard',       icon: LayoutDashboard },
  { to: '/employees',       label: 'Employees',        icon: Users },
  { to: '/salary/upload',   label: 'Salary Upload',    icon: Upload },
  { to: '/salary/preview',  label: 'Salary Preview',   icon: Eye },
  { to: '/salary/history',  label: 'Slip History',     icon: History },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-dark-900 border-r border-dark-700/50 flex flex-col shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-dark-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-glow-sm">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">SalarySlip</p>
            <p className="text-primary-400 text-xs leading-tight">Pro Admin</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-dark-500 text-xs font-semibold uppercase tracking-widest px-3 mb-3">
          Main Menu
        </p>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary-600/20 text-primary-400 border border-primary-500/30 shadow-glow-sm'
                  : 'text-dark-400 hover:text-dark-100 hover:bg-dark-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? 'text-primary-400' : 'text-dark-500 group-hover:text-dark-300'}`} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight className="w-4 h-4 text-primary-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-dark-700/50">
        <div className="glass rounded-xl p-3">
          <p className="text-xs text-dark-400 text-center">Employee Salary</p>
          <p className="text-xs text-primary-400 font-medium text-center">Automation System</p>
        </div>
      </div>
    </aside>
  )
}
