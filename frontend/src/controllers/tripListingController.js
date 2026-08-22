import api from '../services/api'

export const loadTrips = async () => {
  const { data } = await api.get('/trips')
  return Array.isArray(data) ? data : []
}

export const groupTripsByStatus = (trips) => ({
  ongoing: trips.filter((trip) => trip.status === 'ONGOING'),
  upcoming: trips.filter((trip) => trip.status === 'UPCOMING' || trip.status === 'DRAFT'),
  completed: trips.filter((trip) => trip.status === 'COMPLETED'),
})
