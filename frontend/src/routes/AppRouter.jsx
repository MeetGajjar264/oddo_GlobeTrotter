import { Navigate, Route, Routes } from 'react-router-dom'
import AuthPage from '../pages/AuthPage'
import LandingPage from '../pages/LandingPage'
import CreateTripPage from '../pages/CreateTripPage'
import ItineraryPage from '../pages/ItineraryPage'
import TripListingPage from '../pages/TripListingPage'
import ProfilePage from '../pages/ProfilePage'
import CatalogSearchPage from '../pages/CatalogSearchPage'
import ItineraryViewPage from '../pages/ItineraryViewPage'
import CommunityPage from '../pages/CommunityPage'
import CalendarPage from '../pages/CalendarPage'
import AdminPage from '../pages/AdminPage'

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/login" element={<AuthPage initialMode="login" />} />
      <Route path="/register" element={<AuthPage initialMode="register" />} />
      <Route path="/home" element={<LandingPage />} />
      <Route path="/trips" element={<TripListingPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/cities" element={<CatalogSearchPage type="cities" />} />
      <Route path="/activities" element={<CatalogSearchPage type="activities" />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/trips/new" element={<CreateTripPage />} />
      <Route path="/trips/:tripId/itinerary" element={<ItineraryPage />} />
      <Route path="/trips/:tripId/itinerary/view" element={<ItineraryViewPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRouter
