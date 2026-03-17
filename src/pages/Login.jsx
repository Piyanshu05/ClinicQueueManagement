import React, { useState } from 'react'
import { loginUser } from '../api'

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    loginUser(email, password).then(function(data) {
      localStorage.setItem('token', data.token)
      onLogin(data.user)
    }).catch(function(err) {
      setError(err.message)
    }).finally(function() {
      setLoading(false)
    })
  }

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-left-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h.01"/><path d="M9 13h.01"/><path d="M9 17h.01"/></svg>
          </div>
          <h2>Clinic Management System</h2>
          <p>Streamline your medical practice with an advanced, intuitive platform.</p>
          
          <div className="login-features">
            <div className="login-feature">
              <div className="login-feature-dot"></div>
              <span>Effortless appointment booking and queue management</span>
            </div>
            <div className="login-feature">
              <div className="login-feature-dot"></div>
              <span>Secure patient records and digital prescriptions</span>
            </div>
            <div className="login-feature">
              <div className="login-feature-dot"></div>
              <span>Role-based access for doctors, admins, and staff</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="login-right">
        <div className="login-wrapper">
          <div className="login-box">
            <div className="login-box-header">
              <h1>Welcome back</h1>
              <p className="subtitle">Sign in to your account to continue</p>
            </div>
            
            {error !== '' && <div className="error-msg">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email address</label>
                <div className="input-wrapper">
                  <div className="input-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>
                  </div>
                  <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <div className="input-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </div>
                  <input type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
              </div>
              <button type="submit" disabled={loading}>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</button>
            </form>
          </div>
          <div className="login-footer">© {new Date().getFullYear()} ClinicMS. All rights reserved.</div>
        </div>
      </div>
    </div>
  )
}

export default Login
