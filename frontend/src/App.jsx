import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import EmployeeManagement from './pages/EmployeeManagement'
import SalaryUpload from './pages/SalaryUpload'
import SalaryPreview from './pages/SalaryPreview'
import SalaryHistory from './pages/SalaryHistory'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
      } />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard"   element={<Dashboard />} />
        <Route path="/employees"   element={<EmployeeManagement />} />
        <Route path="/salary/upload"  element={<SalaryUpload />} />
        <Route path="/salary/preview" element={<SalaryPreview />} />
        <Route path="/salary/history" element={<SalaryHistory />} />
      </Route>
      <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
    </Routes>
  )
}
