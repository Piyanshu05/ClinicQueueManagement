import React, { useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import PatientDashboard from './pages/PatientDashboard'
import ReceptionistDashboard from './pages/ReceptionistDashboard'
import DoctorDashboard from './pages/DoctorDashboard'

function App() {
  let saved = null
  try {
    const s = localStorage.getItem('user')
    if (s) {
      const p = JSON.parse(s)
      if (p && p.role) {
        saved = p
      }
    }
  } catch(e) {
    console.warn("Storage parse error, clearing:", e)
    localStorage.clear()
  }
  const [user, setUser] = useState(saved)
  const navigate = useNavigate()

  const onLogin = (u) => {
    setUser(u)
    localStorage.setItem('user', JSON.stringify(u))
    navigate(`/${u.role}`)
  }

  const onLogout = () => {
    setUser(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    navigate('/')
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={'/' + user.role} /> : <Login onLogin={onLogin} />} />
      <Route path="/admin" element={user && user.role === 'admin' ? <AdminDashboard user={user} onLogout={onLogout} /> : <Navigate to="/" />} />
      <Route path="/patient" element={user && user.role === 'patient' ? <PatientDashboard user={user} onLogout={onLogout} /> : <Navigate to="/" />} />
      <Route path="/receptionist" element={user && user.role === 'receptionist' ? <ReceptionistDashboard user={user} onLogout={onLogout} /> : <Navigate to="/" />} />
      <Route path="/doctor" element={user && user.role === 'doctor' ? <DoctorDashboard user={user} onLogout={onLogout} /> : <Navigate to="/" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
