import api from '../services/api'

export const loadItinerary = async (tripId) => {
  const { data } = await api.get(`/trips/${tripId}/itinerary`)
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.sections)) return data.sections
  if (Array.isArray(data?.stops)) return data.stops
  return []
}
