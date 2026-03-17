import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Layout'
import { getDoctorQueue, addPrescription, addReport } from '../api'

function DoctorDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('appointments')
  const [queue, setQueue] = useState([])
  const [msg, setMsg] = useState('')
  const [rxId, setRxId] = useState('')
  const [meds, setMeds] = useState([{ name: '', dosage: '', duration: '' }])
  const [notes, setNotes] = useState('')
  const [rptId, setRptId] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [test, setTest] = useState('')
  const [remarks, setRemarks] = useState('')

  const menu = [
    { id: 'appointments', title: 'Daily Consultations' },
    { id: 'prescribe', title: 'Issue Prescriptions' },
    { id: 'report', title: 'Clinical Reports' }
  ]

  useEffect(() => { loadQueue() }, [])

  const loadQueue = async () => {
    try {
      const data = await getDoctorQueue()
      if (Array.isArray(data)) {
        setQueue(data)
      } else {
        setQueue([])
      }
    } catch (error) {
      console.error("Failed to load queue:", error)
    }
  }

  const addMed = () => {
    setMeds([...meds, { name: '', dosage: '', duration: '' }])
  }
  
  const removeMed = (index) => {
    if (meds.length <= 1) return
    setMeds(meds.filter((_, idx) => idx !== index))
  }
  
  const updateMed = (index, field, val) => {
    const list = [...meds]
    list[index][field] = val
    setMeds(list)
  }

  const submitRx = async (e) => {
    e.preventDefault()
    setMsg('')
    
    try {
      await addPrescription(rxId, meds, notes)
      setMsg('Prescription authorized and dispatched successfully')
      setRxId('')
      setMeds([{ name: '', dosage: '', duration: '' }])
      setNotes('')
    } catch (error) {
      setMsg(`Error: ${error.message}`)
    }
  }

  const submitReport = async (e) => {
    e.preventDefault()
    setMsg('')
    
    try {
      await addReport(rptId, diagnosis, test, remarks)
      setMsg('Clinical diagnostics report submitted to patient file')
      setRptId('')
      setDiagnosis('')
      setTest('')
      setRemarks('')
    } catch (error) {
      setMsg(`Error: ${error.message}`)
    }
  }

  const goRx = (id) => { 
    setRxId(String(id))
    setMsg('')
    setTab('prescribe') 
  }
  
  const goRpt = (id) => { 
    setRptId(String(id))
    setMsg('')
    setTab('report') 
  }

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  const activeAppts = queue.filter(q => q.status !== 'done' && q.status !== 'skipped' && q.status !== 'cancelled').length

  return (
    <div className="layout">
      <Sidebar user={user} menuItems={menu} currentTab={tab} setCurrentTab={setTab} onLogout={onLogout} />
      <div className="main">
        <div className="topbar">
          <div className="topbar-left">
            <div className="topbar-greeting">Welcome back, Dr. {user.name} <span>— Accessing Clinical Portal</span></div>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{today}</span>
            <div className="clinic-badge">{user.clinicName || 'Clinic'}</div>
          </div>
        </div>

        <div className="content">

          {tab === 'appointments' && <div>
            <div className="page-header">
              <div className="row-group">
                <h2>Today's Consultations</h2>
                <button onClick={loadQueue}>
                  <svg viewBox="0 0 24 24" fill="none" width="14" height="14" stroke="currentColor" strokeWidth="2"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                  Sync Schedule
                </button>
              </div>
              <p className="page-description">Overview of queued patients waiting for medical consultation</p>
            </div>
            
            <div className="stats-row" style={{gridTemplateColumns: 'repeat(2, minmax(200px, 1fr))'}}>
               <div className="stat-box">
                  <div className="stat-icon stat-icon-blue">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  </div>
                  <div className="stat-content">
                    <span className="stat-num">{activeAppts}</span>
                    <span className="stat-label">Pending Reviews</span>
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-icon stat-icon-emerald">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  </div>
                  <div className="stat-content">
                    <span className="stat-num">{queue.length - activeAppts}</span>
                    <span className="stat-label">Completed Today</span>
                  </div>
                </div>
            </div>

            <div className="table-wrap">
              <div className="table-header">
                <h3>Consultation Queue</h3>
                <span className="table-count">{queue.length} scheduled</span>
              </div>
              <table className="basic-table">
                <thead><tr><th>Token</th><th>Patient Name</th><th>Internal ID</th><th>Appt Ref</th><th>Current Status</th><th>Clinical Actions</th></tr></thead>
                <tbody>
                  {queue.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        <div className="empty-state-card">
                          <div className="empty-state-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                          </div>
                          <div className="empty-state-title">No appointments detected</div>
                          <div className="empty-state-text">Your scheduled queue for today is currently vacant.</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    queue.map((queueItem) => (
                      <tr key={queueItem.id}>
                        <td><strong>#{queueItem.tokenNumber}</strong></td>
                        <td>{queueItem.patientName || '—'}</td>
                        <td>{queueItem.patientId || '—'}</td>
                        <td>#{queueItem.appointmentId}</td>
                        <td><span className={`badge badge-${queueItem.status}`}>{queueItem.status}</span></td>
                        <td>
                          {queueItem.status === 'in_progress' || queueItem.status === 'done' ? (
                            <div style={{ display: 'flex' }}>
                              <button className="btn-sm" onClick={() => goRx(queueItem.appointmentId)}>Prescribe</button>
                              <button className="btn-sm" onClick={() => goRpt(queueItem.appointmentId)}>Record Data</button>
                            </div>
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>Awaiting vital signs</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>}

          {tab === 'prescribe' && <div>
            <div className="page-header">
              <h2>Issue Prescriptions</h2>
              <p className="page-description">Authorize medical treatments and dosage regimens</p>
            </div>
            
            <form className="basic-form form-card" onSubmit={submitRx}>
              {msg !== '' && <div className={msg.startsWith('Error') ? 'msg msg-error' : 'msg msg-success'}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d={msg.startsWith('Error') ? "M18 6L6 18M6 6l12 12" : "M20 6L9 17l-5-5"}/></svg>
                {msg}
              </div>}
              
              <div className="form-section-title">Patient Reference</div>
              <label>Appointment Reference ID</label>
              <input type="number" placeholder="Enter assigned appointment ID" value={rxId} onChange={e => setRxId(e.target.value)} required />
              
              <div className="form-section-title">Medication Regimen</div>
              <label>Prescribed Drugs</label>
              {meds.map((medicineItem, i) => (
                <div key={i} className="med-row">
                  <input placeholder="Drug name" value={medicineItem.name} onChange={e => updateMed(i, 'name', e.target.value)} required />
                  <input placeholder="Dosage (e.g. 500mg)" value={medicineItem.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} required />
                  <input placeholder="Frequency & Duration" value={medicineItem.duration} onChange={e => updateMed(i, 'duration', e.target.value)} required />
                  {meds.length > 1 && (
                    <button type="button" onClick={() => removeMed(i)}>
                      <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                    </button>
                  )}
                </div>
              ))}
              
              <button type="button" className="btn-outline" onClick={addMed}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Include additional medication
              </button>
              
              <div className="form-section-title">Clinical Narrative</div>
              <label>Special Instructions <span className="label-hint">(optional)</span></label>
              <textarea placeholder="Dietary restrictions, contraindications, or specific timings" value={notes} onChange={e => setNotes(e.target.value)} rows={3} />
              
              <button type="submit">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Authorize Prescription Document
              </button>
            </form>
          </div>}

          {tab === 'report' && <div>
            <div className="page-header">
              <h2>Clinical Reports</h2>
              <p className="page-description">Record official medical diagnostics and recommendations</p>
            </div>
            
            <form className="basic-form form-card" onSubmit={submitReport}>
              {msg !== '' && <div className={msg.startsWith('Error') ? 'msg msg-error' : 'msg msg-success'}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d={msg.startsWith('Error') ? "M18 6L6 18M6 6l12 12" : "M20 6L9 17l-5-5"}/></svg>
                {msg}
              </div>}
              
              <div className="form-section-title">Patient Reference</div>
              <label>Appointment Reference ID</label>
              <input type="number" placeholder="Enter assigned appointment ID" value={rptId} onChange={e => setRptId(e.target.value)} required />
              
              <div className="form-section-title">Medical Findings</div>
              <label>Primary Diagnosis</label>
              <input placeholder="E.g., Acute Pharyngitis" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} required />
              
              <label>Diagnostics Requested <span className="label-hint">(optional)</span></label>
              <input placeholder="Pathology lab tests, X-rays, MRI..." value={test} onChange={e => setTest(e.target.value)} />
              
              <label>Overall Remarks <span className="label-hint">(optional)</span></label>
              <textarea placeholder="Prognosis, follow-up instructions, or general observations" value={remarks} onChange={e => setRemarks(e.target.value)} rows={3} />
              
              <button type="submit">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                Submit Clinical Data to Record
              </button>
            </form>
          </div>}

        </div>
      </div>
    </div>
  )
}

export default DoctorDashboard
