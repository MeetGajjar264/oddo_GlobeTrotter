import api from '../services/api'

const demoPosts = [
  { id: 'post-1', title: 'A slow week in Kyoto', content: 'The best part of this trip was leaving room for small discoveries between every planned stop.', author: { firstName: 'Maya', lastName: 'Patel' }, type: 'TRIP', imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1000&q=80', reactionCounts: { LIKE: 24, SAVE: 8 } },
  { id: 'post-2', title: 'The coastal route is worth it', content: 'Three days, two tiny towns, and a road that made the journey as memorable as the destination.', author: { firstName: 'Jon', lastName: 'Bell' }, type: 'TRIP', imageUrl: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1000&q=80', reactionCounts: { LIKE: 16, SAVE: 5 } },
  { id: 'post-3', title: 'Market mornings in Lisbon', content: 'Come hungry and let the local vendors decide what you try first.', author: { firstName: 'Noor', lastName: 'Khan' }, type: 'TRIP', imageUrl: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=1000&q=80', reactionCounts: { LIKE: 31, SAVE: 12 } },
]

export const loadCommunityPosts = async () => {
  try {
    const { data } = await api.get('/community/posts')
    return Array.isArray(data) && data.length ? data : demoPosts
  } catch {
    return demoPosts
  }
}
