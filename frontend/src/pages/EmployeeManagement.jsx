import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Search, X, Loader2, Users } from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { PageLoader } from '../components/LoadingSpinner'

const EMPTY = { employeeId: '', name: '', email: '', designation: '', department: '', phone: '', birthYear: '' }

function Modal({ title, onClose, onSubmit, form, setForm, loading, isEdit }) {
  const fields = [
    { key: 'employeeId', label: 'Employee ID', placeholder: 'EMP001', disabled: isEdit },
    { key: 'name', label: 'Full Name', placeholder: 'John Doe' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'john@company.com' },
    { key: 'designation', label: 'Designation', placeholder: 'Software Engineer' },
    { key: 'department', label: 'Department', placeholder: 'Engineering' },
    { key: 'phone', label: 'Phone', placeholder: '+91 9876543210' },
    { key: 'birthYear', label: 'Birth Year', type: 'number', placeholder: '1995' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-lg animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="btn-icon text-dark-400 hover:text-white hover:bg-dark-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {fields.map(f => (
              <div key={f.key} className={f.key === 'email' ? 'col-span-2' : ''}>
                <label className="label">{f.label}</label>
                <input
                  id={`field-${f.key}`}
                  type={f.type || 'text'}
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  disabled={f.disabled}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  className={`input-field ${f.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" id="modal-submit-btn" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // null | 'add' | 'edit'
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const fetchEmployees = async (q = '') => {
    setLoading(true)
    try {
      const url = q.trim() ? `/employees/search?q=${encodeURIComponent(q)}` : '/employees'
      const res = await api.get(url)
      setEmployees(res.data)
    } catch { toast.error('Failed to load employees') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchEmployees() }, [])

  useEffect(() => {
    const t = setTimeout(() => fetchEmployees(search), 400)
    return () => clearTimeout(t)
  }, [search])

  const openAdd = () => { setForm(EMPTY); setModal('add') }
  const openEdit = (emp) => {
    setSelected(emp)
    setForm({ ...emp, birthYear: emp.birthYear || '' })
    setModal('edit')
  }
  const closeModal = () => { setModal(null); setSelected(null); setForm(EMPTY) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.employeeId || !form.name || !form.email) {
      toast.error('Employee ID, Name and Email are required')
      return
    }
    setSaving(true)
    try {
      if (modal === 'add') {
        await api.post('/employees', { ...form, birthYear: form.birthYear || null })
        toast.success('Employee added successfully!')
      } else {
        await api.put(`/employees/${selected.id}`, { ...form, birthYear: form.birthYear || null })
        toast.success('Employee updated successfully!')
      }
      closeModal()
      fetchEmployees(search)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    setDeleteId(id)
    try {
      await api.delete(`/employees/${id}`)
      toast.success('Employee deleted')
      fetchEmployees(search)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    } finally { setDeleteId(null) }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Employee Management</h1>
          <p className="page-subtitle">{employees.length} employee{employees.length !== 1 ? 's' : ''} found</p>
        </div>
        <button id="add-employee-btn" onClick={openAdd} className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      {/* Search */}
      <div className="section-card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            id="search-input"
            type="text"
            placeholder="Search by name, ID, email, department..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="section-card overflow-hidden p-0">
        {loading ? (
          <div className="p-12"><PageLoader text="Loading employees..." /></div>
        ) : employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-dark-500">
            <Users className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-medium">No employees found</p>
            <p className="text-sm mt-1">{search ? 'Try a different search term' : 'Add your first employee to get started'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-800/80 border-b border-dark-700">
                <tr>
                  {['Emp ID', 'Name', 'Email', 'Designation', 'Department', 'Phone', 'Birth Year', 'Actions'].map(h => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700/50">
                {employees.map(emp => (
                  <tr key={emp.id} className="table-row">
                    <td className="table-cell">
                      <span className="badge bg-primary-600/20 text-primary-400 border border-primary-500/30 font-mono">
                        {emp.employeeId}
                      </span>
                    </td>
                    <td className="table-cell font-medium text-white">{emp.name}</td>
                    <td className="table-cell text-dark-300">{emp.email}</td>
                    <td className="table-cell">{emp.designation || '-'}</td>
                    <td className="table-cell">{emp.department || '-'}</td>
                    <td className="table-cell">{emp.phone || '-'}</td>
                    <td className="table-cell">{emp.birthYear || '-'}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <button
                          id={`edit-btn-${emp.id}`}
                          onClick={() => openEdit(emp)}
                          className="btn-icon text-dark-400 hover:text-primary-400 hover:bg-primary-500/10"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          id={`delete-btn-${emp.id}`}
                          onClick={() => handleDelete(emp.id)}
                          disabled={deleteId === emp.id}
                          className="btn-icon text-dark-400 hover:text-red-400 hover:bg-red-500/10"
                          title="Delete"
                        >
                          {deleteId === emp.id
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Trash2 className="w-4 h-4" />}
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

      {modal && (
        <Modal
          title={modal === 'add' ? 'Add New Employee' : 'Edit Employee'}
          onClose={closeModal}
          onSubmit={handleSubmit}
          form={form}
          setForm={setForm}
          loading={saving}
          isEdit={modal === 'edit'}
        />
      )}
    </div>
  )
}
