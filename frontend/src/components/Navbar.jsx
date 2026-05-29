import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, User, Bell } from 'lucide-react'

const pageTitles = {
  '/dashboard':       { title: 'Dashboard',       subtitle: 'Overview of your system' },
  '/employees':       { title: 'Employee Management', subtitle: 'Manage your employee records' },
  '/salary/upload':   { title: 'Salary Upload',   subtitle: 'Upload CSV or Excel salary files' },
  '/salary/preview':  { title: 'Salary Preview',  subtitle: 'Preview and process salary records' },
  '/salary/history':  { title: 'Salary History',  subtitle: 'View all generated salary slips' },
}

export default function Navbar() {
  const { username, logout } = useAuth()
  const { pathname } = useLocation()
  const page = pageTitles[pathname] || { title: 'SalarySlip Pro', subtitle: '' }

  return (
    <header className="h-16 bg-dark-900/80 backdrop-blur-md border-b border-dark-700/50 flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-white font-bold text-lg leading-tight">{page.title}</h1>
        <p className="text-dark-400 text-xs">{page.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          id="notifications-btn"
          className="btn-icon text-dark-400 hover:text-white hover:bg-dark-700 relative"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full"></span>
        </button>

        <div className="flex items-center gap-2.5 bg-dark-800 rounded-xl px-3 py-2 border border-dark-700">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-white text-sm font-semibold">{username}</p>
            <p className="text-dark-400 text-xs">Administrator</p>
          </div>
        </div>

        <button
          id="logout-btn"
          onClick={logout}
          className="btn-icon text-dark-400 hover:text-red-400 hover:bg-red-500/10"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  )
}
