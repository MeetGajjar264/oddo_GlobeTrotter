const BASE_URL = '/api';

// Helper to get stored auth token
export const getToken = () => localStorage.getItem('globetrotter_token');
export const setToken = (token) => localStorage.setItem('globetrotter_token', token);
export const removeToken = () => localStorage.removeItem('globetrotter_token');

// Generic API request function
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  // Handle file downloads
  const contentType = response.headers.get('content-type');
  if (contentType && (contentType.includes('application/json') || contentType.includes('text/json'))) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'An error occurred while processing your request.');
    }
    return data;
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Request failed.');
  }

  return response;
}

export const api = {
  // Auth
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  register: (userData) => apiRequest('/auth/register', { method: 'POST', body: userData }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (profileData) => apiRequest('/auth/profile', { method: 'PUT', body: profileData }),
  forgotPassword: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: { email } }),
  deleteAccount: () => apiRequest('/auth/account', { method: 'DELETE' }),

  // Trips
  getTrips: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/trips${query ? `?${query}` : ''}`);
  },
  getTrip: (id) => apiRequest(`/trips/${id}`),
  createTrip: (tripData) => apiRequest('/trips', { method: 'POST', body: tripData }),
  updateTrip: (id, tripData) => apiRequest(`/trips/${id}`, { method: 'PUT', body: tripData }),
  deleteTrip: (id) => apiRequest(`/trips/${id}`, { method: 'DELETE' }),
  cloneTrip: (id) => apiRequest(`/trips/${id}/clone`, { method: 'POST' }),
  publishTrip: (id, is_public) => apiRequest(`/trips/${id}/publish`, { method: 'POST', body: { is_public } }),

  // Stops
  addStop: (tripId, stopData) => apiRequest(`/trips/${tripId}/stops`, { method: 'POST', body: stopData }),
  updateStop: (tripId, stopId, stopData) => apiRequest(`/trips/${tripId}/stops/${stopId}`, { method: 'PUT', body: stopData }),
  deleteStop: (tripId, stopId) => apiRequest(`/trips/${tripId}/stops/${stopId}`, { method: 'DELETE' }),
  reorderStops: (tripId, stopIds) => apiRequest(`/trips/${tripId}/stops/reorder`, { method: 'POST', body: { stopIds } }),

  // Activities
  addActivity: (tripId, stopId, actData) => apiRequest(`/trips/${tripId}/stops/${stopId}/activities`, { method: 'POST', body: actData }),
  updateActivity: (tripId, activityId, actData) => apiRequest(`/trips/${tripId}/activities/${activityId}`, { method: 'PUT', body: actData }),
  deleteActivity: (tripId, activityId) => apiRequest(`/trips/${tripId}/activities/${activityId}`, { method: 'DELETE' }),

  // Expenses
  addExpense: (tripId, expenseData) => apiRequest(`/trips/${tripId}/expenses`, { method: 'POST', body: expenseData }),
  deleteExpense: (tripId, expenseId) => apiRequest(`/trips/${tripId}/expenses/${expenseId}`, { method: 'DELETE' }),

  // Discovery
  getCities: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/cities${query ? `?${query}` : ''}`);
  },
  getCity: (id) => apiRequest(`/cities/${id}`),
  getActivities: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/activities${query ? `?${query}` : ''}`);
  },
  getSavedDestinations: () => apiRequest('/saved-destinations'),
  saveDestination: (city_id, notes = '') => apiRequest('/saved-destinations', { method: 'POST', body: { city_id, notes } }),
  removeSavedDestination: (city_id) => apiRequest(`/saved-destinations/${city_id}`, { method: 'DELETE' }),

  // Community
  getCommunityTrips: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/community/trips${query ? `?${query}` : ''}`);
  },
  getSharedTrip: (token) => apiRequest(`/community/trips/share/${token}`),
  copyCommunityTrip: (id) => apiRequest(`/community/trips/${id}/copy`, { method: 'POST' }),

  // Analytics
  getAnalytics: () => apiRequest('/admin/analytics'),
};
