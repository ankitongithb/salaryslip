import { useState, useEffect } from 'react'
import { Search, FileText, Download, Mail, CheckCircle, Loader2, User, Building, Phone, Calendar } from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { PageLoader } from '../components/LoadingSpinner'

const formatCurrency = (v) => v != null ? `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'

export default function SalaryPreview() {
  const [employees, setEmployees] = useState([])
  const [selectedEmp, setSelectedEmp] = useState(null)
  const [salaries, setSalaries] = useState([])
  const [slips, setSlips] = useState({}) // salaryId -> slip details
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState(null) // salaryId being processed
  const [emailing, setEmailing] = useState(null) // slipId being emailed

  useEffect(() => {
    // Fetch all employees for the dropdown/search
    api.get('/employees').then(res => setEmployees(res.data)).catch(console.error)
    // Fetch history to know which salaries already have slips
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await api.get('/salary-slip/history')
      const slipMap = {}
      res.data.forEach(s => { if (s.salaryId) slipMap[s.salaryId] = s })
      setSlips(slipMap)
    } catch (e) { console.error(e) }
  }

  const handleSelectEmployee = async (e) => {
    const empId = e.target.value
    if (!empId) {
      setSelectedEmp(null)
      setSalaries([])
      return
    }
    const emp = employees.find(x => x.employeeId === empId)
    setSelectedEmp(emp)
    setLoading(true)
    try {
      const res = await api.get(`/salary/by-employee/${empId}`)
      setSalaries(res.data)
    } catch (err) {
      toast.error('Failed to load salaries')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async (salaryId) => {
    setProcessing(salaryId)
    try {
      const res = await api.post(`/salary-slip/generate/${salaryId}`)
      toast.success('Salary slip generated successfully')
      setSlips(prev => ({ ...prev, [salaryId]: res.data }))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed')
    } finally {
      setProcessing(null)
    }
  }

  const handleSendEmail = async (slipId) => {
    setEmailing(slipId)
    try {
      await api.post(`/salary-slip/send-email/${slipId}`)
      toast.success('Email sent successfully')
      fetchHistory() // Refresh to update status
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send email')
      fetchHistory()
    } finally {
      setEmailing(null)
    }
  }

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Salary Preview & Processing</h1>
        <p className="page-subtitle">Preview salary details, generate PDFs and send emails to employees</p>
      </div>

      <div className="section-card">
        <label className="label mb-2">Select Employee</label>
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <select
            onChange={handleSelectEmployee}
            className="input-field pl-10 appearance-none bg-dark-800 border-dark-600 text-white"
            defaultValue=""
          >
            <option value="" disabled>Search or select an employee...</option>
            {employees.map(emp => (
              <option key={emp.employeeId} value={emp.employeeId}>
                {emp.name} ({emp.employeeId})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <PageLoader text="Loading records..." />
      ) : selectedEmp && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Employee Details Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card p-6 border-t-4 border-t-primary-500">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center shadow-glow-sm">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedEmp.name}</h2>
                  <p className="text-primary-400 font-mono text-sm">{selectedEmp.employeeId}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-dark-200">
                  <Mail className="w-4 h-4 text-dark-400" /> 
                  <span className="text-sm">{selectedEmp.email}</span>
                </div>
                <div className="flex items-center gap-3 text-dark-200">
                  <Building className="w-4 h-4 text-dark-400" /> 
                  <span className="text-sm">{selectedEmp.designation || 'N/A'} - {selectedEmp.department || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3 text-dark-200">
                  <Phone className="w-4 h-4 text-dark-400" /> 
                  <span className="text-sm">{selectedEmp.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3 text-dark-200">
                  <Calendar className="w-4 h-4 text-dark-400" /> 
                  <span className="text-sm">Born {selectedEmp.birthYear || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Salary Records List */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-semibold text-white mb-2">Salary Records</h3>
            {salaries.length === 0 ? (
              <div className="glass-card p-8 text-center text-dark-400">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No salary records found for this employee.</p>
              </div>
            ) : (
              salaries.map(sal => {
                const slip = slips[sal.id]
                return (
                  <div key={sal.id} className="glass-card p-6 transition-all hover:border-primary-500/30">
                    <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4 pb-4 border-b border-dark-700/50">
                      <div>
                        <h4 className="text-lg font-bold text-white">{sal.month} {sal.year}</h4>
                        <p className="text-sm text-dark-400">Net Salary: <span className="text-emerald-400 font-bold">{formatCurrency(sal.netSalary)}</span></p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {!slip ? (
                          <button
                            onClick={() => handleGenerate(sal.id)}
                            disabled={processing === sal.id}
                            className="btn-primary text-sm px-4 py-2 flex items-center gap-2"
                          >
                            {processing === sal.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <FileText className="w-4 h-4"/>}
                            Generate PDF
                          </button>
                        ) : (
                          <>
                            <span className="badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 mr-2">
                              <CheckCircle className="w-3 h-3" /> PDF Generated
                            </span>
                            <button
                              onClick={() => handleDownload(slip.id)}
                              className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-2"
                            >
                              <Download className="w-4 h-4"/> Download
                            </button>
                            <button
                              onClick={() => handleSendEmail(slip.id)}
                              disabled={emailing === slip.id}
                              className="btn-primary text-sm px-3 py-1.5 flex items-center gap-2"
                            >
                              {emailing === slip.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Mail className="w-4 h-4"/>}
                              Send Email
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-dark-400 text-xs uppercase tracking-wider mb-1">Base</p>
                        <p className="text-dark-100 font-medium">{formatCurrency(sal.baseSalary)}</p>
                      </div>
                      <div>
                        <p className="text-dark-400 text-xs uppercase tracking-wider mb-1">HRA</p>
                        <p className="text-dark-100 font-medium">{formatCurrency(sal.hra)}</p>
                      </div>
                      <div>
                        <p className="text-dark-400 text-xs uppercase tracking-wider mb-1">Allowances</p>
                        <p className="text-dark-100 font-medium">{formatCurrency(sal.allowances)}</p>
                      </div>
                      <div>
                        <p className="text-dark-400 text-xs uppercase tracking-wider mb-1">Deductions</p>
                        <p className="text-red-400 font-medium">{formatCurrency(sal.deductions)}</p>
                      </div>
                    </div>
                    {slip && slip.emailStatus && (
                       <div className="mt-4 pt-3 border-t border-dark-700/50 flex items-center gap-2 text-xs">
                          <span className="text-dark-400">Email Status:</span>
                          <span className={`font-semibold ${
                            slip.emailStatus === 'SENT' ? 'text-emerald-400' :
                            slip.emailStatus === 'FAILED' ? 'text-red-400' : 'text-amber-400'
                          }`}>
                            {slip.emailStatus}
                          </span>
                       </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
