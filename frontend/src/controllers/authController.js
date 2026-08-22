import api from '../services/api'

export const saveSession = (data) => {
  localStorage.setItem('globetrotter_token', data.token)
  localStorage.setItem('globetrotter_user', JSON.stringify(data.user))
}

export const loginUser = async (credentials) => {
  const { data } = await api.post('/auth/login', credentials)
  saveSession(data)
  return data
}

export const registerUser = async ({ firstName, lastName, email, password, phone, city, country, bio, photoUrl }) => {
  const { data } = await api.post('/auth/signup', { firstName, lastName, email, password })
  saveSession(data)
  const profile = { phone, city, country, bio, photoUrl }
  if (profile.phone || profile.city || profile.country || profile.bio || profile.photoUrl) {
    await api.put('/users/me', profile)
  }
  return data
}

export const clearSession = () => {
  localStorage.removeItem('globetrotter_token')
  localStorage.removeItem('globetrotter_user')
}

export const getRequestError = (error, fallback) => error.response?.data?.error || fallback
