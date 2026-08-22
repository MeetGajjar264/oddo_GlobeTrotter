import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TripProvider } from './context/TripContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import Modal from './components/Modal';

// Views
import HomeDashboardView from './views/HomeDashboardView';
import LoginView from './views/LoginView';
import RegisterView from './views/RegisterView';
import CreateTripView from './views/CreateTripView';
import ItineraryBuilderView from './views/ItineraryBuilderView';
import MyTripsView from './views/MyTripsView';
import UserProfileView from './views/UserProfileView';
import DiscoverySearchView from './views/DiscoverySearchView';
import ItineraryDetailView from './views/ItineraryDetailView';
import CommunityHubView from './views/CommunityHubView';
import CalendarTimelineView from './views/CalendarTimelineView';
import PublicTripView from './views/PublicTripView';
import AdminAnalyticsView from './views/AdminAnalyticsView';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();

  // Navigation state
  const [currentView, setCurrentView] = useState('home');
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [shareToken, setShareToken] = useState(null);

  // Auth modal state for quick sign in / up without full page leave
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'

  // Check URL search parameters on boot for direct shared itinerary links (?share=token)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('share');
    if (token) {
      setShareToken(token);
      setCurrentView('public-trip');
    }
  }, []);

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleSelectTrip = (tripId) => {
    setSelectedTripId(tripId);
    setCurrentView('trip-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditBuilder = (tripId) => {
    setSelectedTripId(tripId);
    setCurrentView('itinerary-builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTripCreated = (tripId) => {
    setSelectedTripId(tripId);
    setCurrentView('itinerary-builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTripCloned = (tripId) => {
    setSelectedTripId(tripId);
    setCurrentView('trip-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return (
          <HomeDashboardView
            setView={setCurrentView}
            onSelectTrip={handleSelectTrip}
            onOpenAuth={handleOpenAuth}
          />
        );

      case 'login':
        return (
          <LoginView
            onSwitchToRegister={() => setCurrentView('register')}
            onSuccess={() => setCurrentView('home')}
          />
        );

      case 'register':
        return (
          <RegisterView
            onSwitchToLogin={() => setCurrentView('login')}
            onSuccess={() => setCurrentView('home')}
          />
        );

      case 'create-trip':
        return (
          <CreateTripView
            onTripCreated={handleTripCreated}
            onCancel={() => setCurrentView('my-trips')}
          />
        );

      case 'itinerary-builder':
        return (
          <ItineraryBuilderView
            tripId={selectedTripId}
            onViewItinerary={handleSelectTrip}
            onBack={() => setCurrentView('my-trips')}
          />
        );

      case 'my-trips':
        return (
          <MyTripsView
            onSelectTrip={handleSelectTrip}
            onEditTrip={handleEditBuilder}
            onPlanNewTrip={() => setCurrentView('create-trip')}
          />
        );

      case 'profile':
        return (
          <UserProfileView
            onSelectTrip={handleSelectTrip}
            onPlanNewTrip={() => setCurrentView('create-trip')}
            setView={setCurrentView}
          />
        );

      case 'discover':
        return (
          <DiscoverySearchView
            setView={setCurrentView}
            onOpenAuth={handleOpenAuth}
          />
        );

      case 'trip-detail':
        return (
          <ItineraryDetailView
            tripId={selectedTripId}
            onEditBuilder={handleEditBuilder}
            onBack={() => setCurrentView('my-trips')}
          />
        );

      case 'community':
        return (
          <CommunityHubView
            onSelectTrip={handleSelectTrip}
            onOpenAuth={handleOpenAuth}
            onTripCloned={handleTripCloned}
          />
        );

      case 'calendar':
        return (
          <CalendarTimelineView
            onSelectTrip={handleSelectTrip}
            setView={setCurrentView}
          />
        );

      case 'public-trip':
        return (
          <PublicTripView
            shareToken={shareToken}
            onBack={() => setCurrentView('community')}
            onOpenAuth={handleOpenAuth}
            onTripCloned={handleTripCloned}
          />
        );

      case 'admin':
        return (
          <AdminAnalyticsView
            onSelectTrip={handleSelectTrip}
          />
        );

      default:
        return (
          <HomeDashboardView
            setView={setCurrentView}
            onSelectTrip={handleSelectTrip}
            onOpenAuth={handleOpenAuth}
          />
        );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar
        currentView={currentView}
        setView={setCurrentView}
        onOpenAuth={handleOpenAuth}
      />

      <main style={{ flex: 1 }}>
        {renderCurrentView()}
      </main>

      <Footer setView={setCurrentView} />

      {/* Global Toast Notifications */}
      <Toast />

      {/* Quick Authentication Modal */}
      <Modal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title={authMode === 'login' ? 'Sign In to GlobeTrotter' : 'Join GlobeTrotter'}
        maxWidth={authMode === 'login' ? '460px' : '580px'}
      >
        {authMode === 'login' ? (
          <LoginView
            onSwitchToRegister={() => setAuthMode('register')}
            onSuccess={() => setAuthModalOpen(false)}
          />
        ) : (
          <RegisterView
            onSwitchToLogin={() => setAuthMode('login')}
            onSuccess={() => setAuthModalOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TripProvider>
        <AppContent />
      </TripProvider>
    </AuthProvider>
  );
}
