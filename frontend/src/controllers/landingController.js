export const demoCities = [
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=700&q=80' },
  { id: 'lisbon', name: 'Lisbon', country: 'Portugal', imageUrl: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=700&q=80' },
  { id: 'cape-town', name: 'Cape Town', country: 'South Africa', imageUrl: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=700&q=80' },
  { id: 'kyoto', name: 'Kyoto', country: 'Japan', imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=700&q=80' },
  { id: 'cartagena', name: 'Cartagena', country: 'Colombia', imageUrl: 'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=700&q=80' },
]

export const loadLandingData = async (api) => {
  const [cityResult, tripResult] = await Promise.allSettled([api.get('/cities'), api.get('/trips')])
  return {
    cities: cityResult.status === 'fulfilled' && cityResult.value.data.length ? cityResult.value.data : demoCities,
    trips: tripResult.status === 'fulfilled' && Array.isArray(tripResult.value.data) ? tripResult.value.data : [],
  }
}
