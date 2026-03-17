import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Layout'
import { getClinicInfo, getUsers, createUser } from '../api'

function AdminDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('overview')
  const [clinic, setClinic] = useState(null)
  const [users, setUsers] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('')
  const [phone, setPhone] = useState('')
  const [msg, setMsg] = useState('')

  const menu = [
    { id: 'overview', title: 'Overview' },
    { id: 'users', title: 'Users Directory' },
    { id: 'create', title: 'Add New User' }
  ]
  
  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const clinicData = await getClinicInfo()
      setClinic(clinicData)
    } catch (error) {
      console.error("Failed to fetch clinic info:", error)
    }
    
    try {
      const usersData = await getUsers()
      setUsers(Array.isArray(usersData) ? usersData : usersData.users || [])
    } catch (error) {
      console.error("Failed to fetch users:", error)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setMsg('')
    
    const data = { name, email, password, role }
    
    if (phone.trim() !== '') {
      data.phone = phone.trim()
    }
    
    try {
      await createUser(data)
      setMsg('User successfully provisioned and added to system')
      setName('')
      setEmail('')
      setPassword('')
      setRole('')
      setPhone('')
      fetchData()
    } catch (error) {
      setMsg(`Error: ${error.message}`)
    }
  }

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

  return (
    <div className="layout">
      <Sidebar user={user} menuItems={menu} currentTab={tab} setCurrentTab={setTab} onLogout={onLogout} />
      <div className="main">
        <div className="topbar">
          <div className="topbar-left">
            <div className="topbar-greeting">Welcome back, {user.name} <span></span></div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{today}</span>
            <div className="clinic-badge">{user.clinicName || 'Clinic'}</div>
          </div>
        </div>
        
        <div className="content">
          {tab === 'overview' && <div>
            <div className="page-header">
              <h2>Dashboard Overview</h2>
              <p className="page-description">High-level metrics and configurations for your clinic</p>
            </div>
            {clinic ? <>
              <div className="stats-row">
                <div className="stat-box">
                  <div className="stat-icon stat-icon-blue">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  </div>
                  <div className="stat-content">
                    <span className="stat-num">{clinic.userCount || 0}</span>
                    <span className="stat-label">Registered Users</span>
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-icon stat-icon-emerald">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  </div>
                  <div className="stat-content">
                    <span className="stat-num">{clinic.appointmentCount || 0}</span>
                    <span className="stat-label">Total Appointments</span>
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-icon stat-icon-amber">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  </div>
                  <div className="stat-content">
                    <span className="stat-num">{clinic.queueCount || 0}</span>
                    <span className="stat-label">Currently Queued</span>
                  </div>
                </div>
              </div>
              
              <div className="section-card">
                <h3>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                  Facility Details
                </h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Facility Name</strong>
                    <div className="info-value">{clinic.name || clinic.clinicName}</div>
                  </div>
                  <div className="info-item">
                    <strong>Registration Code</strong>
                    <div className="info-value"><span className="table-count">{clinic.code || clinic.clinicCode}</span></div>
                  </div>
                  <div className="info-item">
                    <strong>System Status</strong>
                    <div className="info-value"><span className="badge badge-done">Operational</span></div>
                  </div>
                </div>
              </div>
            </> : <p style={{color: '#64748b'}}>Retrieving system telemetry...</p>}
          </div>}

          {tab === 'users' && <div>
            <div className="page-header">
              <h2>Users Directory</h2>
              <p className="page-description">Search and manage all internal profiles and patient accounts</p>
            </div>
            
            <div className="table-wrap">
              <div className="table-header">
                <h3>System Users</h3>
                <span className="table-count">{users.length} total entries</span>
              </div>
              <table className="basic-table">
                <thead><tr><th>Sys ID</th><th>Full Name</th><th>Email Address</th><th>Access Role</th><th>Contact Number</th></tr></thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-state">No user records detected in database</td>
                    </tr>
                  ) : (
                    users.map((userItem) => (
                      <tr key={userItem.id}>
                        <td><strong>#{userItem.id}</strong></td>
                        <td>{userItem.name}</td>
                        <td>{userItem.email}</td>
                        <td><span className={`badge badge-${userItem.role}`}>{userItem.role}</span></td>
                        <td>{userItem.phone || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>}

          {tab === 'create' && <div>
            <div className="page-header">
              <h2>Provision New User</h2>
              <p className="page-description">Create securely authenticated accounts with specific roles</p>
            </div>
            
            <form className="basic-form form-card" onSubmit={handleCreate}>
              {msg !== '' && <div className={msg.startsWith('Error') ? 'msg msg-error' : 'msg msg-success'}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d={msg.startsWith('Error') ? "M18 6L6 18M6 6l12 12" : "M20 6L9 17l-5-5"}/></svg>
                {msg}
              </div>}
              
              <div className="form-section-title">Personal Details</div>
              <label>Legal Name</label>
              <input placeholder="Enter complete full name" value={name} onChange={e => setName(e.target.value)} required />
              
              <div className="form-row">
                <div>
                  <label>Primary Email</label>
                  <input type="email" placeholder="Enter email address" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div>
                  <label>Contact Number <span className="label-hint">(opt)</span></label>
                  <input placeholder="Enter contact number" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
              </div>
              
              <div className="form-section-title">System Access</div>
              <div className="form-row">
                <div>
                  <label>User Role</label>
                  <select value={role} onChange={e => setRole(e.target.value)} required>
                    <option value="" disabled>Select access level</option>
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                    <option value="receptionist">Receptionist</option>
                  </select>
                </div>
                <div>
                  <label> Password</label>
                  <input type="password" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
              </div>
              
              <button type="submit">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                Finalize Provisioning
              </button>
            </form>
          </div>}

        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
