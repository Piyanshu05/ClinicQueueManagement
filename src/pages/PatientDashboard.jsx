import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Layout'
import { getMyAppointments, getAppointmentById, bookAppointment, getMyPrescriptions, getMyReports } from '../api'

function PatientDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('appointments')
  const [appointments, setAppointments] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [reports, setReports] = useState([])
  const [selected, setSelected] = useState(null)
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [msg, setMsg] = useState('')

  const menuItemsList = [
    { id: 'appointments', title: 'Consultations History' },
    { id: 'book', title: 'Schedule Visit' },
    { id: 'prescriptions', title: 'Active Prescriptions' },
    { id: 'reports', title: 'Clinical Records' }
  ]

  const slots = [
    '09:00-09:15','09:15-09:30','09:30-09:45','09:45-10:00',
    '10:00-10:15','10:15-10:30','10:30-10:45','10:45-11:00',
    '11:00-11:15','11:15-11:30','11:30-11:45','11:45-12:00',
    '14:00-14:15','14:15-14:30','14:30-14:45','14:45-15:00',
    '15:00-15:15','15:15-15:30','15:30-15:45','15:45-16:00',
    '16:00-16:15','16:15-16:30','16:30-16:45','16:45-17:00'
  ]

  useEffect(() => { 
    loadData() 
  }, [])

  const loadData = async () => {
    try {
      const appointmentsData = await getMyAppointments()
      setAppointments(Array.isArray(appointmentsData) ? appointmentsData : [])
    } catch (error) {
      console.error("Failed to load appointments:", error)
    }
    
    try {
      const prescriptionsData = await getMyPrescriptions()
      setPrescriptions(Array.isArray(prescriptionsData) ? prescriptionsData : [])
    } catch (error) {
      console.error("Failed to load prescriptions:", error)
    }
    
    try {
      const reportsData = await getMyReports()
      setReports(Array.isArray(reportsData) ? reportsData : [])
    } catch (error) {
      console.error("Failed to load reports:", error)
    }
  }

  const handleBook = async (e) => {
    e.preventDefault()
    setMsg('')
    
    try {
      await bookAppointment(date, slot)
      setMsg('Your visit has been successfully secured.')
      setDate('') 
      setSlot('')
      loadData()
    } catch (error) {
      setMsg(`Error: ${error.message}`)
    }
  }

  const viewAppt = async (id) => {
    try {
      const appointmentData = await getAppointmentById(id)
      setSelected(appointmentData)
    } catch (error) {
      alert(`Failed to view appointment: ${error.message}`)
    }
  }

  const today = new Date().toISOString().split('T')[0]
  const todayString = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  
  const totalVisits = appointments.filter(a => a.status === 'done').length
  const activeAppts = appointments.filter(a => a.status !== 'done' && a.status !== 'cancelled').length

  return (
    <div className="layout">
      <Sidebar user={user} menuItems={menuItemsList} currentTab={tab} setCurrentTab={setTab} onLogout={onLogout} />
      <div className="main">
        <div className="topbar">
          <div className="topbar-left">
            <div className="topbar-greeting">Welcome back, {user.name} <span>— Accessing Patient Portal</span></div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{todayString}</span>
            <div className="clinic-badge">{user.clinicName || 'Clinic'}</div>
          </div>
        </div>

        <div className="content">

          {tab === 'appointments' && <div>
            <div className="page-header">
              <h2>Consultations Overview</h2>
              <p className="page-description">Review your clinical interactions and track future scheduled sessions</p>
            </div>
            
            <div className="stats-row">
              <div className="stat-box">
                <div className="stat-icon stat-icon-blue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <div className="stat-content">
                  <span className="stat-num">{activeAppts}</span>
                  <span className="stat-label">Upcoming Visits</span>
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-icon stat-icon-emerald">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                </div>
                <div className="stat-content">
                  <span className="stat-num">{totalVisits}</span>
                  <span className="stat-label">Completed Sessions</span>
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-icon stat-icon-violet">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
                </div>
                <div className="stat-content">
                  <span className="stat-num">{prescriptions.length + reports.length}</span>
                  <span className="stat-label">Digital Records</span>
                </div>
              </div>
            </div>

            {appointments.length === 0 ? 
              <div className="empty-state-card">
                <div className="empty-state-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                </div>
                <div className="empty-state-title">No historical data</div>
                <div className="empty-state-text">You haven't scheduled any consultations with our practitioners yet.</div>
                <button className="btn-sm" style={{marginTop:'1.25rem', padding:'0.6rem 1.25rem'}} onClick={() => setTab('book')}>Schedule Your First Visit</button>
              </div>
              :
              <>
                <div style={{marginBottom:'1rem', fontSize:'0.82rem', fontWeight:600, color:'#0f172a'}}>Recent Chronology</div>
                {appointments.slice(0).reverse().map(a => {
                  let st = a.queueEntry ? a.queueEntry.status : a.status
                  return <div key={a.id} className="list-card" onClick={() => viewAppt(a.id)}>
                    <div className="list-card-content">
                      <div className="list-card-title">Consultation Reference #{a.id}</div>
                      <p>Scheduled: <strong>{a.appointmentDate}</strong> during <strong>{a.timeSlot}</strong></p>
                      {a.queueEntry && <p>Current Queue Assignment: <strong>Token #{a.queueEntry.tokenNumber}</strong></p>}
                    </div>
                    <span className={`badge badge-${st}`}>{st}</span>
                  </div>
                })}
              </>
            }

            {selected && <div className="modal-overlay" onClick={() => setSelected(null)}>
              <div className="modal-box" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Consultation Dossier <span style={{color:'#64748b', fontWeight:400}}>#{selected.id}</span></h3>
                  <span className={`badge badge-${selected.status}`}>{selected.status}</span>
                </div>
                
                <div className="modal-body">
                  <div className="modal-section">
                    <h4>Scheduling Parameters</h4>
                    <div className="modal-detail-row">
                      <span className="modal-detail-label">Designated Date</span>
                      <span className="modal-detail-value">{selected.appointmentDate}</span>
                    </div>
                    <div className="modal-detail-row">
                      <span className="modal-detail-label">Allocated Timespan</span>
                      <span className="modal-detail-value">{selected.timeSlot}</span>
                    </div>
                  </div>

                  {selected.queueEntry && <div className="modal-section">
                    <h4>Queue Synchronization</h4>
                    <div className="modal-detail-row">
                      <span className="modal-detail-label">Priority Token</span>
                      <span className="modal-detail-value">#{selected.queueEntry.tokenNumber}</span>
                    </div>
                    <div className="modal-detail-row">
                      <span className="modal-detail-label">Current Tracker State</span>
                      <span className="modal-detail-value capitalize" style={{textTransform:'capitalize'}}>{selected.queueEntry.status.replace('_',' ')}</span>
                    </div>
                  </div>}

                  {selected.prescription && <div className="modal-section">
                    <h4>Pharmacological Directives</h4>
                    {selected.prescription.medicines && selected.prescription.medicines.map((m, i) =>
                      <div key={i} className="info-item" style={{marginBottom:'0.5rem', background:'#fff'}}>
                        <strong>{m.name}</strong>
                        <div className="info-value" style={{fontSize:'0.78rem', color:'#475569', fontWeight:500}}>
                          {m.dosage} — Cycle length: {m.duration}
                        </div>
                      </div>
                    )}
                    {selected.prescription.notes && <p style={{marginTop:'0.75rem', background:'#f8fafc', padding:'0.75rem', borderRadius:'8px', fontStyle:'italic', fontSize:'0.78rem'}}>Note: {selected.prescription.notes}</p>}
                  </div>}

                  {selected.report && <div className="modal-section" style={{borderBottom:'none'}}>
                    <h4>Clinical Findings</h4>
                    <div className="info-item" style={{background:'#fff'}}>
                      <p style={{marginBottom:'0.25rem'}}>Diagnosis: <strong>{selected.report.diagnosis}</strong></p>
                      {selected.report.testRecommended && <p style={{marginBottom:'0.25rem'}}>Further Action: <strong>{selected.report.testRecommended}</strong></p>}
                      {selected.report.remarks && <p style={{color:'#64748b', fontSize:'0.75rem', marginTop:'0.5rem', borderTop:'1px dashed #e2e8f0', paddingTop:'0.5rem'}}>{selected.report.remarks}</p>}
                    </div>
                  </div>}
                </div>
                
                <div className="modal-footer">
                  <button className="btn-close-modal" onClick={() => setSelected(null)}>Collapse Panel</button>
                </div>
              </div>
            </div>}
          </div>}

          {tab === 'book' && <div>
            <div className="page-header">
              <h2>Schedule Visit</h2>
              <p className="page-description">Request a secure time slot with our clinical professionals</p>
            </div>
            
            <form className="basic-form form-card" onSubmit={handleBook}>
              {msg !== '' && <div className={msg.startsWith('Error') ? 'msg msg-error' : 'msg msg-success'}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d={msg.startsWith('Error') ? "M18 6L6 18M6 6l12 12" : "M20 6L9 17l-5-5"}/></svg>
                {msg}
              </div>}
              
              <div className="form-section-title">Logistical Preferences</div>
              <div className="form-row">
                <div>
                  <label>Date Selection</label>
                  <input type="date" min={today} value={date} onChange={e => setDate(e.target.value)} required />
                </div>
                <div>
                  <label>Available Intervals</label>
                  <select value={slot} onChange={e => setSlot(e.target.value)} required>
                    <option value="" disabled>Choose an interval</option>
                    {slots.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              
              <button type="submit">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                Confirm Appointment Registration
              </button>
            </form>
          </div>}

          {tab === 'prescriptions' && <div>
            <div className="page-header">
              <h2>Active Prescriptions</h2>
              <p className="page-description">Digital repository of regimens prescribed by your practitioner</p>
            </div>
            
            {prescriptions.length === 0 ? 
              <div className="empty-state-card">
                <div className="empty-state-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/></svg>
                </div>
                <div className="empty-state-title">Registry is vacant</div>
                <div className="empty-state-text">No active pharmacological regimens have been filed under your record.</div>
              </div>
              :
              prescriptions.slice(0).reverse().map((rx, i) => <div key={i} className="list-card" style={{cursor:'default', borderLeftColor:'#059669', alignItems:'flex-start'}}>
                <div className="list-card-content">
                  <div className="list-card-title">Directive Registry #{rx.id}</div>
                  <div style={{marginTop:'0.75rem'}}>
                    {rx.medicines && rx.medicines.map((m, j) => <div key={j} style={{background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:'6px', padding:'0.5rem 0.75rem', marginBottom:'0.35rem'}}>
                      <strong style={{fontSize:'0.82rem'}}>{m.name}</strong>
                      <div style={{fontSize:'0.75rem', color:'#475569', marginTop:'0.1rem'}}>Protocol: {m.dosage} • Cycles: {m.duration}</div>
                    </div>)}
                  </div>
                  {rx.notes && <p style={{fontStyle:'italic', marginTop:'0.5rem'}}>Advisory: {rx.notes}</p>}
                </div>
              </div>)
            }
          </div>}

          {tab === 'reports' && <div>
            <div className="page-header">
              <h2>Clinical Records</h2>
              <p className="page-description">Verified diagnostic data and observational analysis</p>
            </div>
            
            {reports.length === 0 ? 
              <div className="empty-state-card">
                <div className="empty-state-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
                </div>
                <div className="empty-state-title">Empty diagnostic archive</div>
                <div className="empty-state-text">No analytical or clinical reports have been issued.</div>
              </div>
              :
              reports.slice(0).reverse().map((r, i) => <div key={i} className="list-card" style={{cursor:'default', borderLeftColor:'#7c3aed', alignItems:'flex-start'}}>
                <div className="list-card-content">
                  <div className="list-card-title">Document Ledger #{r.id}</div>
                  <div className="info-grid" style={{marginTop:'0.8rem', gridTemplateColumns:'1fr 1fr'}}>
                    <div className="info-item">
                      <strong>Concluded Diagnosis</strong>
                      <div className="info-value">{r.diagnosis}</div>
                    </div>
                    {r.testRecommended && <div className="info-item">
                      <strong>Recommended Pipeline</strong>
                      <div className="info-value">{r.testRecommended}</div>
                    </div>}
                  </div>
                  {r.remarks && <p style={{marginTop:'0.75rem', paddingLeft:'0.75rem', borderLeft:'2px solid #e2e8f0'}}>Physician Addendum: {r.remarks}</p>}
                </div>
              </div>)
            }
          </div>}

        </div>
      </div>
    </div>
  )
}

export default PatientDashboard
