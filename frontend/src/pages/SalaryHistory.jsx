import { useState, useEffect } from 'react'
import { Search, Download, Mail, CheckCircle, XCircle, Clock, FileText, Loader2 } from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { PageLoader } from '../components/LoadingSpinner'

const formatCurrency = (v) => v != null ? `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'

export default function SalaryHistory() {
  const [slips, setSlips] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [emailing, setEmailing] = useState(null)

  const fetchHistory = async (q = '') => {
    setLoading(true)
    try {
      const url = q.trim() ? `/salary-slip/history?search=${encodeURIComponent(q)}` : '/salary-slip/history'
      const res = await api.get(url)
      setSlips(res.data)
    } catch (e) {
      toast.error('Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  useEffect(() => {
    const t = setTimeout(() => fetchHistory(search), 400)
    return () => clearTimeout(t)
  }, [search])

  const handleDownload = async (slipId) => {
    try {
      const res = await api.get(`/salary-slip/download/${slipId}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `salary_slip_${slipId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      toast.error('Failed to download PDF')
    }
  }

  const handleResendEmail = async (slipId) => {
    setEmailing(slipId)
    try {
      await api.post(`/salary-slip/send-email/${slipId}`)
      toast.success('Email sent successfully')
      fetchHistory(search)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send email')
      fetchHistory(search)
    } finally {
      setEmailing(null)
    }
  }

  const getStatusBadge = (status) => {
    switch(status) {
      case 'SENT': return <span className="badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"><CheckCircle className="w-3 h-3 mr-1"/> Sent</span>
      case 'FAILED': return <span className="badge bg-red-500/20 text-red-400 border border-red-500/30"><XCircle className="w-3 h-3 mr-1"/> Failed</span>
      case 'PENDING': 
      case 'NOT_SENT': return <span className="badge bg-amber-500/20 text-amber-400 border border-amber-500/30"><Clock className="w-3 h-3 mr-1"/> Not Sent</span>
      default: return <span className="badge bg-dark-700 text-dark-300">{status}</span>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Salary Slip History</h1>
          <p className="page-subtitle">View all generated salary slips and email statuses</p>
        </div>
      </div>

      <div className="section-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            placeholder="Search by Employee ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="section-card overflow-hidden p-0">
        {loading ? (
          <div className="p-12"><PageLoader text="Loading history..." /></div>
        ) : slips.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-dark-500">
            <FileText className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-medium">No salary slips found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-800/80 border-b border-dark-700">
                <tr>
                  <th className="table-header">Employee</th>
                  <th className="table-header">Period</th>
                  <th className="table-header">Net Salary</th>
                  <th className="table-header">Generated On</th>
                  <th className="table-header">Email Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700/50">
                {slips.map(slip => (
                  <tr key={slip.id} className="table-row">
                    <td className="table-cell">
                      <p className="font-medium text-white">{slip.employeeName || 'Unknown'}</p>
                      <p className="text-xs text-primary-400 font-mono mt-0.5">{slip.employeeId}</p>
                    </td>
                    <td className="table-cell font-medium">
                      {slip.salary ? `${slip.salary.month} ${slip.salary.year}` : '-'}
                    </td>
                    <td className="table-cell font-bold text-emerald-400">
                      {slip.salary ? formatCurrency(slip.salary.netSalary) : '-'}
                    </td>
                    <td className="table-cell text-dark-300">
                      {new Date(slip.generatedDate).toLocaleDateString()}
                    </td>
                    <td className="table-cell">
                      {getStatusBadge(slip.emailStatus)}
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDownload(slip.id)}
                          className="btn-icon text-dark-400 hover:text-primary-400 hover:bg-primary-500/10"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleResendEmail(slip.id)}
                          disabled={emailing === slip.id}
                          className="btn-icon text-dark-400 hover:text-emerald-400 hover:bg-emerald-500/10"
                          title="Resend Email"
                        >
                          {emailing === slip.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
