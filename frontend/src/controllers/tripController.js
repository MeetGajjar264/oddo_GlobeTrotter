import api from '../services/api'

export const createTrip = async ({ name, description, startDate, endDate, cityId }) => {
  const { data: trip } = await api.post('/trips', {
    name,
    description,
    startDate,
    endDate,
    budget: 0,
    currency: 'USD',
  })

  const isUuid = typeof cityId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(cityId)
  if (isUuid) {
    await api.post(`/trips/${trip.id}/stops`, {
      cityId,
      position: 1,
      arrivalDate: startDate,
      departureDate: endDate,
    })
  }
  return trip
}
