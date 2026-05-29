import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, FileText, Mail, Clock, TrendingUp, ArrowRight, Upload, History } from 'lucide-react'
import api from '../api/axios'
import { PageLoader } from '../components/LoadingSpinner'

const StatCard = ({ title, value, icon: Icon, color, gradient, change }) => (
  <div className={`stat-card animate-slide-in`}>
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${gradient}`}>
      <Icon className="w-7 h-7 text-white" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-dark-400 text-sm font-medium">{title}</p>
      <p className={`text-3xl font-bold mt-0.5 ${color}`}>{value}</p>
      {change !== undefined && (
        <p className="text-xs text-emerald-400 flex items-center gap-1 mt-1">
          <TrendingUp className="w-3 h-3" /> {change}
        </p>
      )}
    </div>
  </div>
)

const QuickAction = ({ to, icon: Icon, label, desc, color }) => (
  <Link
    to={to}
    className="glass-card p-5 flex items-center gap-4 hover:border-primary-500/40 hover:shadow-glow-sm transition-all duration-300 group"
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} shrink-0 group-hover:scale-110 transition-transform`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div className="flex-1">
      <p className="text-white font-semibold text-sm">{label}</p>
      <p className="text-dark-400 text-xs mt-0.5">{desc}</p>
    </div>
    <ArrowRight className="w-5 h-5 text-dark-500 group-hover:text-primary-400 group-hover:translate-x-1 transition-all" />
  </Link>
)

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(r => setStats(r.data))
      .catch(() => setStats({ totalEmployees: 0, totalSalarySlips: 0, emailsSent: 0, pendingEmails: 0 }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader text="Loading dashboard..." />

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden glass-card p-6 bg-gradient-to-r from-primary-900/40 to-dark-800/60 border-primary-700/30">
        <div className="absolute right-0 top-0 w-64 h-full opacity-10 pointer-events-none">
          <div className="w-full h-full bg-gradient-to-l from-primary-400 to-transparent" />
        </div>
        <div className="relative">
          <h2 className="text-xl font-bold text-white">Welcome to SalarySlip Pro 👋</h2>
          <p className="text-dark-300 text-sm mt-1">
            Manage employee salary slips, generate PDFs and automate email delivery from one place.
          </p>
          <div className="flex gap-3 mt-4">
            <Link to="/salary/upload" className="btn-primary text-sm px-4 py-2 inline-flex items-center gap-2">
              <Upload className="w-4 h-4" /> Upload Salary
            </Link>
            <Link to="/salary/history" className="btn-secondary text-sm px-4 py-2 inline-flex items-center gap-2">
              <History className="w-4 h-4" /> View History
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div>
        <h3 className="text-dark-400 text-xs font-semibold uppercase tracking-widest mb-4">Overview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Employees"
            value={stats.totalEmployees}
            icon={Users}
            color="text-blue-400"
            gradient="bg-gradient-to-br from-blue-600 to-blue-800"
            change="Active records"
          />
          <StatCard
            title="Salary Slips Generated"
            value={stats.totalSalarySlips}
            icon={FileText}
            color="text-violet-400"
            gradient="bg-gradient-to-br from-violet-600 to-violet-800"
            change="Total generated"
          />
          <StatCard
            title="Emails Sent"
            value={stats.emailsSent}
            icon={Mail}
            color="text-emerald-400"
            gradient="bg-gradient-to-br from-emerald-600 to-emerald-800"
            change="Successfully delivered"
          />
          <StatCard
            title="Pending Emails"
            value={stats.pendingEmails}
            icon={Clock}
            color="text-amber-400"
            gradient="bg-gradient-to-br from-amber-600 to-amber-800"
            change="Awaiting delivery"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-dark-400 text-xs font-semibold uppercase tracking-widest mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <QuickAction
            to="/employees"
            icon={Users}
            label="Manage Employees"
            desc="Add, edit, search and delete employee records"
            color="bg-gradient-to-br from-blue-600 to-blue-800"
          />
          <QuickAction
            to="/salary/upload"
            icon={Upload}
            label="Upload Salary File"
            desc="Import salary data from CSV or Excel files"
            color="bg-gradient-to-br from-violet-600 to-violet-800"
          />
          <QuickAction
            to="/salary/preview"
            icon={FileText}
            label="Preview & Generate PDFs"
            desc="View salary details and generate salary slip PDFs"
            color="bg-gradient-to-br from-emerald-600 to-emerald-800"
          />
          <QuickAction
            to="/salary/history"
            icon={History}
            label="Salary Slip History"
            desc="View, download and track email status of all slips"
            color="bg-gradient-to-br from-amber-600 to-amber-800"
          />
        </div>
      </div>
    </div>
  )
}
