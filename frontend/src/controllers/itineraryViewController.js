import api from '../services/api'

export const loadItineraryView = async (tripId) => {
  const [{ data: itinerary }, { data: budget }] = await Promise.all([
    api.get(`/trips/${tripId}/itinerary`),
    api.get(`/trips/${tripId}/budget`),
  ])
  return { itinerary, budget }
}

export const normalizeDays = (payload) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.days)) return payload.days
  if (Array.isArray(payload?.stops)) return payload.stops
  return []
}
