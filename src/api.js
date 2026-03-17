const BASE_URL = 'https://cmsback.sampaarsh.cloud'

const getHeaders = () => {
  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json'
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

export const loginUser = async (email, password) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  })
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'Login failed')
  }
  
  return data
}

export const getClinicInfo = async () => {
  const response = await fetch(`${BASE_URL}/admin/clinic`, { 
    headers: getHeaders() 
  })
  return response.json()
}

export const getUsers = async () => {
  const response = await fetch(`${BASE_URL}/admin/users`, { 
    headers: getHeaders() 
  })
  return response.json()
}

export const createUser = async (userData) => {
  const response = await fetch(`${BASE_URL}/admin/users`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(userData)
  })
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to create user')
  }
  
  return data
}

export const bookAppointment = async (date, slot) => {
  const response = await fetch(`${BASE_URL}/appointments`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ 
      appointmentDate: date, 
      timeSlot: slot 
    })
  })
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'Booking failed')
  }
  
  return data
}

export const getMyAppointments = async () => {
  const response = await fetch(`${BASE_URL}/appointments/my`, { 
    headers: getHeaders() 
  })
  return response.json()
}

export const getAppointmentById = async (id) => {
  const response = await fetch(`${BASE_URL}/appointments/${id}`, { 
    headers: getHeaders() 
  })
  return response.json()
}

export const getQueue = async (date) => {
  const response = await fetch(`${BASE_URL}/queue?date=${date}`, { 
    headers: getHeaders() 
  })
  return response.json()
}

export const updateQueueStatus = async (id, status) => {
  const response = await fetch(`${BASE_URL}/queue/${id}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status })
  })
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to update status')
  }
  
  return data
}

export const getDoctorQueue = async () => {
  const response = await fetch(`${BASE_URL}/doctor/queue`, { 
    headers: getHeaders() 
  })
  return response.json()
}

export const addPrescription = async (appointmentId, medicines, notes) => {
  const requestBody = { medicines }
  
  if (notes) {
    requestBody.notes = notes
  }
  
  const response = await fetch(`${BASE_URL}/prescriptions/${appointmentId}`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(requestBody)
  })
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to add prescription')
  }
  
  return data
}

export const addReport = async (appointmentId, diagnosis, recommendedTest, remarks) => {
  const requestBody = { diagnosis }
  
  if (recommendedTest) {
    requestBody.testRecommended = recommendedTest
  }
  
  if (remarks) {
    requestBody.remarks = remarks
  }
  
  const response = await fetch(`${BASE_URL}/reports/${appointmentId}`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(requestBody)
  })
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'Failed to add report')
  }
  
  return data
}

export const getMyPrescriptions = async () => {
  const response = await fetch(`${BASE_URL}/prescriptions/my`, { 
    headers: getHeaders() 
  })
  return response.json()
}

export const getMyReports = async () => {
  const response = await fetch(`${BASE_URL}/reports/my`, { 
    headers: getHeaders() 
  })
  return response.json()
}
