import api from '../services/api'

export const demoActivities = [
  { id: 'activity-1', name: 'Shibuya evening walk', category: 'SIGHTSEEING', description: 'Neon streets, local food, and the energy of Tokyo after dark.', durationMin: 90, estimatedCost: 0, currency: 'USD', imageUrl: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=900&q=80' },
  { id: 'activity-2', name: 'Sunset sailing', category: 'OUTDOORS', description: 'See the city from the water as the evening light settles in.', durationMin: 120, estimatedCost: 55, currency: 'USD', imageUrl: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=900&q=80' },
  { id: 'activity-3', name: 'Old town food tour', category: 'FOOD', description: 'A relaxed tasting route through markets and neighborhood kitchens.', durationMin: 180, estimatedCost: 40, currency: 'USD', imageUrl: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?w=900&q=80' },
]

export const loadCatalog = async (type) => {
  const endpoint = type === 'activities' ? '/activities' : '/cities'
  const fallback = type === 'activities' ? demoActivities : []
  try {
    const { data } = await api.get(endpoint)
    return Array.isArray(data) && data.length ? data : fallback
  } catch {
    return fallback
  }
}
