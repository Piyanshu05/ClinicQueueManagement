import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Layout'
import { getQueue, updateQueueStatus } from '../api'

function ReceptionistDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('queue')
  const [queue, setQueue] = useState([])
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)


  const menuList = [{ id: 'queue', title: 'Daily Logistics' }]

  useEffect(() => { 
    fetchQueue() 
  }, [])
  useEffect(() => {

    fetchQueue()

  }, [date])

  const fetchQueue = async () => {
    setLoading(true)
    try {
      const data = await getQueue(date)
      setQueue(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error(error)
      setQueue([])
    } finally {
      setLoading(false)
    }
  }

  const changeStatus = async (id, status) => {
    try {
      await updateQueueStatus(id, status)
      await fetchQueue()
    } catch (error) {
      console.error(error)
    }
  }

  const todayString = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  const activeInQueue = queue.filter(q => q.status === 'waiting').length
  const ongoingAppts = queue.filter(q => q.status === 'in_progress').length

  return (
    <div className="layout">
      <Sidebar user={user} menuItems={menuList} currentTab={tab} setCurrentTab={setTab} onLogout={onLogout} />
      <div className="main">
        <div className="topbar">
          <div className="topbar-left">
            <div className="topbar-greeting">Welcome back, {user.name} <span>— Accessing Operations Desk</span></div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{todayString}</span>
            <div className="clinic-badge">{user.clinicName || 'Clinic'}</div>
          </div>
        </div>

        <div className="content">
          <div className="page-header">
            <h2>Daily Logistics & Queue</h2>
            <p className="page-description">Oversee patient flow, check-ins, and routing</p>
          </div>
          
          <div className="stats-row" style={{gridTemplateColumns: 'repeat(3, minmax(180px, 1fr))'}}>
            <div className="stat-box">
              <div className="stat-icon stat-icon-amber">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
              </div>
              <div className="stat-content">
                <span className="stat-num">{activeInQueue}</span>
                <span className="stat-label">Currently Waiting</span>
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-icon stat-icon-blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div className="stat-content">
                <span className="stat-num">{ongoingAppts}</span>
                <span className="stat-label">In Session</span>
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-icon stat-icon-violet">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <div className="stat-content">
                <span className="stat-num">{queue.length}</span>
                <span className="stat-label">Total Docket</span>
              </div>
            </div>
          </div>
          
          <div className="table-wrap">
            <div className="table-header">
              <div className="row-group" style={{marginBottom:0, gap:'1rem'}}>
                <h3 style={{margin:0}}>Operations Control</h3>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{padding:'0.4rem 0.6rem', width:'150px'}} />
                <button onClick={fetchQueue} disabled={loading} style={{padding:'0.4rem 0.6rem'}}>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                  {loading ? 'Resyncing...' : 'Sync'}
                </button>
              </div>
            </div>
            
            <table className="basic-table">
              <thead><tr><th>Routing Token</th><th>Patient File</th><th>Communications</th><th>Current Stage</th><th>Operational Controls</th></tr></thead>
              <tbody>
                  {queue.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-state">
                        <div className="empty-state-card" style={{ border: 'none' }}>
                          <div className="empty-state-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                          </div>
                          <div className="empty-state-title">No scheduled operations</div>
                          <div className="empty-state-text">The docket for the selected date is completely vacant.</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    queue.map((queueItem) => {
                      let patientName = '—'
                      let patientPhone = '—'
                      
                      if (queueItem.appointment && queueItem.appointment.patient) {
                        patientName = queueItem.appointment.patient.name || '—'
                        patientPhone = queueItem.appointment.patient.phone || '—'
                      }
                      
                      return (
                        <tr key={queueItem.id}>
                          <td><strong>Token #{queueItem.tokenNumber}</strong></td>
                          <td>{patientName}</td>
                          <td>{patientPhone}</td>
                          <td><span className={`badge badge-${queueItem.status}`}>{queueItem.status}</span></td>
                          <td>
                            {queueItem.status === 'waiting' && (
                              <div style={{ display: 'flex' }}>
                                <button className="btn-sm btn-green" onClick={() => changeStatus(queueItem.id, 'in-progress')}>Initiate Review</button>
                                <button className="btn-sm btn-red" onClick={() => changeStatus(queueItem.id, 'skipped')}>Bypass</button>
                              </div>
                            )}
                            {queueItem.status === 'in_progress' && (
                              <button className="btn-sm btn-green" onClick={() => changeStatus(queueItem.id, 'done')}>Mark Finalized</button>
                            )}
                            {queueItem.status === 'done' && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>No pending actions</span>}
                            {queueItem.status === 'skipped' && <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 500 }}>Review bypassed</span>}
                          </td>
                        </tr>
                      )
                    })
                  )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReceptionistDashboard
