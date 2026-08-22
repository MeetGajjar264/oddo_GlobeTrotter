import api from '../services/api'

export const loadAdminOverview = async () => {
  const [cities, activities, posts, trips] = await Promise.allSettled([
    api.get('/cities'),
    api.get('/activities'),
    api.get('/community/posts'),
    api.get('/trips'),
  ])
  return {
    cities: cities.status === 'fulfilled' && Array.isArray(cities.value.data) ? cities.value.data : [],
    activities: activities.status === 'fulfilled' && Array.isArray(activities.value.data) ? activities.value.data : [],
    posts: posts.status === 'fulfilled' && Array.isArray(posts.value.data) ? posts.value.data : [],
    trips: trips.status === 'fulfilled' && Array.isArray(trips.value.data) ? trips.value.data : [],
  }
}
