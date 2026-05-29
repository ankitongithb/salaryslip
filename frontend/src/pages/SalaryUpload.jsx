import { useState, useRef } from 'react'
import { Upload, FileText, X, CheckCircle, AlertCircle, CloudUpload, Loader2 } from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const formatCurrency = (v) => v != null ? `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'

export default function SalaryUpload() {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(null)
  const fileRef = useRef()

  const acceptedFile = (f) => {
    const valid = ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                   'application/vnd.ms-excel', 'text/plain']
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      toast.error('Only CSV and Excel files are supported')
      return false
    }
    if (f.size > 10 * 1024 * 1024) { toast.error('File size must be under 10MB'); return false }
    return true
  }

  const handleFilePick = (f) => {
    if (!f || !acceptedFile(f)) return
    setFile(f)
    setPreview(null)
  }

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false)
    handleFilePick(e.dataTransfer.files[0])
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.post('/salary/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setPreview(res.data)
      toast.success(`${res.data.recordsSaved} record(s) uploaded successfully!`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally { setUploading(false) }
  }

  const columns = ['Employee ID', 'Base Salary', 'HRA', 'Allowances', 'Bonus', 'Deductions', 'Month', 'Year', 'Net Salary']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Salary Upload</h1>
        <p className="page-subtitle">Upload CSV or Excel files containing employee salary data</p>
      </div>

      {/* Upload Zone */}
      <div className="section-card space-y-6">
        <div
          id="drop-zone"
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
            dragging
              ? 'border-primary-500 bg-primary-500/10 scale-[1.01]'
              : file
              ? 'border-emerald-500/50 bg-emerald-500/5'
              : 'border-dark-600 hover:border-primary-500/50 hover:bg-primary-500/5'
          }`}
        >
          <input
            ref={fileRef}
            id="file-input"
            type="file"
            className="hidden"
            accept=".csv,.xlsx,.xls"
            onChange={e => handleFilePick(e.target.files[0])}
          />

          {file ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <p className="text-white font-semibold">{file.name}</p>
                <p className="text-dark-400 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                id="remove-file-btn"
                type="button"
                onClick={e => { e.stopPropagation(); setFile(null); setPreview(null) }}
                className="badge bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 cursor-pointer transition-colors"
              >
                <X className="w-3 h-3 mr-1" /> Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all ${
                dragging ? 'bg-primary-500/30 scale-110' : 'bg-dark-700'
              }`}>
                <CloudUpload className={`w-10 h-10 ${dragging ? 'text-primary-400' : 'text-dark-400'}`} />
              </div>
              <div>
                <p className="text-white font-semibold text-lg">
                  {dragging ? 'Drop your file here!' : 'Drag & drop your file'}
                </p>
                <p className="text-dark-400 text-sm mt-1">or click to browse</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge bg-dark-700 text-dark-300 border border-dark-600">CSV</span>
                <span className="badge bg-dark-700 text-dark-300 border border-dark-600">XLSX</span>
                <span className="badge bg-dark-700 text-dark-300 border border-dark-600">XLS</span>
                <span className="text-dark-500 text-xs">• Max 10MB</span>
              </div>
            </div>
          )}
        </div>

        {/* Format Guide */}
        <div className="bg-dark-800/60 border border-dark-700 rounded-xl p-4">
          <p className="text-white text-sm font-semibold mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary-400" /> Required CSV/Excel Format
          </p>
          <div className="overflow-x-auto">
            <table className="text-xs w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  {['employee_id', 'base_salary', 'hra', 'allowances', 'bonus', 'deductions', 'month', 'year'].map(h => (
                    <th key={h} className="text-left text-primary-400 font-mono py-1.5 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {['EMP001', '50000', '10000', '5000', '2000', '3000', 'January', '2024'].map((v, i) => (
                    <td key={i} className="text-dark-300 font-mono py-1.5 pr-4">{v}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-dark-500 text-xs mt-2 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> First row must be headers. Employee IDs must exist in the system.
          </p>
        </div>

        <button
          id="upload-btn"
          onClick={handleUpload}
          disabled={!file || uploading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {uploading
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing file...</>
            : <><Upload className="w-4 h-4" /> Upload & Process</>}
        </button>
      </div>

      {/* Preview Table */}
      {preview && (
        <div className="section-card space-y-4 animate-slide-in">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-bold text-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              Upload Preview
            </h2>
            <span className="badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              {preview.recordsSaved} records saved
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-dark-700">
            <table className="w-full text-sm">
              <thead className="bg-dark-800 border-b border-dark-700">
                <tr>
                  {columns.map(c => <th key={c} className="table-header">{c}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700/50">
                {preview.data.map((row, i) => (
                  <tr key={i} className="table-row">
                    <td className="table-cell font-mono text-primary-400">{row.employeeId}</td>
                    <td className="table-cell">{formatCurrency(row.baseSalary)}</td>
                    <td className="table-cell">{formatCurrency(row.hra)}</td>
                    <td className="table-cell">{formatCurrency(row.allowances)}</td>
                    <td className="table-cell">{formatCurrency(row.bonus)}</td>
                    <td className="table-cell text-red-400">{formatCurrency(row.deductions)}</td>
                    <td className="table-cell">{row.month}</td>
                    <td className="table-cell">{row.year}</td>
                    <td className="table-cell font-bold text-emerald-400">{formatCurrency(row.netSalary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
