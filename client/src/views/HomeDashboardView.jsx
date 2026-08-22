import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  MapPin, 
  Calendar, 
  DollarSign, 
  ArrowRight, 
  Sparkles, 
  Compass, 
  ChevronRight,
  TrendingUp,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripContext';
import { api } from '../services/api';
import CityCard from '../components/CityCard';

export default function HomeDashboardView({ setView, onSelectTrip, onOpenAuth }) {
  const { user, isAuthenticated } = useAuth();
  const { trips, fetchTrips } = useTrips();

  const [topCities, setTopCities] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [loadingCities, setLoadingCities] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTrips();
    }
    loadRecommendedCities();
  }, [isAuthenticated, fetchTrips]);

  const loadRecommendedCities = async () => {
    try {
      setLoadingCities(true);
      const data = await api.getCities();
      setTopCities(data.cities || []);
    } catch (err) {
      console.error('Error loading recommended cities:', err);
    } finally {
      setLoadingCities(false);
    }
  };

  const regions = ['All', 'Europe', 'Asia', 'North America', 'Africa', 'Oceania', 'Middle East'];
  const filteredCities = selectedRegion === 'All' 
    ? topCities.slice(0, 6) 
    : topCities.filter(c => c.region === selectedRegion).slice(0, 6);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ongoing': return <span className="badge badge-success">Ongoing Now</span>;
      case 'upcoming': return <span className="badge badge-primary">Upcoming</span>;
      case 'completed': return <span className="badge badge-dark">Completed</span>;
      default: return <span className="badge badge-primary">Planned</span>;
    }
  };

  return (
    <div className="container" style={{ padding: '30px 1.5rem 60px 1.5rem' }}>
      
      {/* 1. Hero Banner Image (Matching Wireframe Screen 3) */}
      <div style={{
        position: 'relative',
        borderRadius: '24px',
        overflow: 'hidden',
        minHeight: '340px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '40px 48px',
        color: 'white',
        boxShadow: 'var(--shadow-xl)',
        marginBottom: '40px',
        backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.75), rgba(30, 27, 75, 0.85)), url(https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&auto=format&fit=crop&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}>
        <div style={{ maxWidth: '640px', position: 'relative', zIndex: 2 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(249, 115, 22, 0.25)',
            border: '1px solid rgba(249, 115, 22, 0.5)',
            padding: '6px 14px',
            borderRadius: '9999px',
            fontSize: '0.825rem',
            fontWeight: 700,
            color: '#fed7aa',
            marginBottom: '16px'
          }}>
            <Sparkles size={15} style={{ color: '#fb923c' }} />
            <span>Smart Multi-City Itinerary Engine</span>
          </div>

          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.15, color: 'white', marginBottom: '14px' }}>
            {isAuthenticated 
              ? `Welcome back, ${user.first_name}! Ready for your next journey?`
              : 'Empowering Personalized Multi-City Travel Planning'
            }
          </h1>

          <p style={{ fontSize: '1.05rem', color: '#cbd5e1', marginBottom: '28px', lineHeight: 1.5 }}>
            Design bespoke multi-destination itineraries, automate day-by-day activity schedules, track real-time budgets, and share your travel dreams.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            <button
              onClick={() => {
                if (!isAuthenticated) onOpenAuth('login');
                else setView('create-trip');
              }}
              className="btn btn-primary btn-lg"
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              <Plus size={20} /> Plan New Trip
            </button>

            <button
              onClick={() => setView('discover')}
              className="btn btn-outline btn-lg"
              style={{ borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
            >
              <Compass size={20} /> Explore Destinations
            </button>
          </div>
        </div>
      </div>

      {/* 2. Quick Budget & Stats Highlights */}
      {isAuthenticated && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '40px'
        }}>
          <div className="card-static" style={{ padding: '20px', background: 'white', borderLeft: '4px solid var(--primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Active Trips
              </span>
              <Compass size={18} style={{ color: 'var(--primary)' }} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '6px' }}>
              {trips.length}
            </div>
            <p style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              {trips.filter(t => t.status === 'upcoming').length} upcoming • {trips.filter(t => t.status === 'ongoing').length} ongoing
            </p>
          </div>

          <div className="card-static" style={{ padding: '20px', background: 'white', borderLeft: '4px solid var(--accent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Total Planned Budget
              </span>
              <DollarSign size={18} style={{ color: 'var(--accent)' }} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '6px', color: 'var(--accent-hover)' }}>
              ${trips.reduce((sum, t) => sum + (parseFloat(t.total_budget) || 0), 0).toLocaleString()}
            </div>
            <p style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Across all personalized itineraries
            </p>
          </div>

          <div className="card-static" style={{ padding: '20px', background: 'white', borderLeft: '4px solid var(--secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Connected Stops
              </span>
              <MapPin size={18} style={{ color: 'var(--secondary)' }} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '6px' }}>
              {trips.reduce((sum, t) => sum + (t.stop_count || 0), 0)}
            </div>
            <p style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Global cities scheduled
            </p>
          </div>
        </div>
      )}

      {/* 3. Top Regional Suggestions (Matching Wireframe Screen 3) */}
      <section style={{ marginBottom: '50px' }}>
        <div className="flex-between" style={{ marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Top Regional Suggestions</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Explore handpicked world-class travel hubs with pre-configured activities and budgets
            </p>
          </div>

          {/* Region filter pills */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
            {regions.slice(0, 5).map(reg => (
              <button
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                className={`btn btn-sm ${selectedRegion === reg ? 'btn-primary' : 'btn-outline'}`}
                style={{ borderRadius: 'var(--radius-full)', fontSize: '0.8rem', padding: '4px 12px' }}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {loadingCities ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Loading recommended destinations...
          </div>
        ) : (
          <div className="grid-destinations">
            {filteredCities.map(city => (
              <CityCard
                key={city.id}
                city={city}
                onSelectCity={() => setView('discover')}
                onAddToTrip={() => {
                  if (!isAuthenticated) onOpenAuth('login');
                  else setView('create-trip');
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. Previous & Recent Trips Section (Matching Wireframe Screen 3) */}
      <section>
        <div className="flex-between" style={{ marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>My Recent Itineraries</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Quick access to your multi-city itineraries and day-by-day schedules
            </p>
          </div>

          {isAuthenticated && trips.length > 0 && (
            <button
              onClick={() => setView('my-trips')}
              className="btn btn-outline btn-sm"
            >
              View All ({trips.length}) <ChevronRight size={16} />
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="card-static" style={{ padding: '40px', textAlign: 'center', background: 'white' }}>
            <Compass size={40} style={{ color: 'var(--primary)', margin: '0 auto 12px auto' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Log In to View Your Trips</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', maxWidth: '440px', margin: '6px auto 20px auto' }}>
              Sign in to manage your upcoming adventures, build detailed day-wise plans, or try our 1-click demo accounts.
            </p>
            <button
              onClick={() => onOpenAuth('login')}
              className="btn btn-primary"
            >
              Sign In to GlobeTrotter
            </button>
          </div>
        ) : trips.length === 0 ? (
          <div className="card-static" style={{ padding: '40px', textAlign: 'center', background: 'white' }}>
            <Compass size={40} style={{ color: 'var(--primary)', margin: '0 auto 12px auto' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>No Trips Planned Yet</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '6px 0 20px 0' }}>
              Start your first multi-city adventure by adding destination stops and scheduled activities.
            </p>
            <button
              onClick={() => setView('create-trip')}
              className="btn btn-primary"
            >
              <Plus size={16} /> Plan Your First Trip
            </button>
          </div>
        ) : (
          <div className="grid-cards">
            {trips.slice(0, 3).map(trip => (
              <div
                key={trip.id}
                className="card"
                onClick={() => onSelectTrip(trip.id)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
              >
                {/* Trip Card Cover */}
                <div style={{ position: 'relative', height: '170px', overflow: 'hidden', background: '#cbd5e1' }}>
                  <img
                    src={trip.cover_image}
                    alt={trip.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
                    {getStatusBadge(trip.status)}
                  </div>
                  <div style={{
                    position: 'absolute',
                    bottom: '10px',
                    right: '12px',
                    background: 'rgba(0,0,0,0.7)',
                    backdropFilter: 'blur(4px)',
                    color: 'white',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}>
                    ${trip.total_budget.toLocaleString()} Budget
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px', lineHeight: 1.3 }}>
                    {trip.title}
                  </h3>

                  <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <Calendar size={14} style={{ color: 'var(--primary)' }} />
                    <span>{trip.start_date} to {trip.end_date}</span>
                  </div>

                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '14px' }}>
                    {trip.description}
                  </p>

                  <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {trip.stop_count || 0} Cities • {trip.activity_count || 0} Activities
                    </span>

                    <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      View Plan <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
