import api from '../services/api'

export const loadProfile = async () => {
  const [{ data: profile }, { data: trips }] = await Promise.all([api.get('/users/me'), api.get('/trips')])
  return { profile, trips: Array.isArray(trips) ? trips : [] }
}

export const updateProfile = async (profile) => {
  const { data } = await api.put('/users/me', profile)
  localStorage.setItem('globetrotter_user', JSON.stringify(data))
  return data
}
