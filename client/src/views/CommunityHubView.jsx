import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Copy, 
  Share2, 
  Eye, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Sparkles, 
  Heart, 
  Check, 
  TrendingUp,
  Link,
  MessageCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripContext';
import Modal from '../components/Modal';

export default function CommunityHubView({ onSelectTrip, onOpenAuth, onTripCloned }) {
  const { isAuthenticated } = useAuth();
  const { showToast, triggerConfetti } = useTrips();

  const [communityTrips, setCommunityTrips] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('popular'); // 'popular', 'copies', 'recent', 'budget_asc'
  const [loading, setLoading] = useState(true);

  // Share popover modal
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedTripToShare, setSelectedTripToShare] = useState(null);

  useEffect(() => {
    loadCommunityTrips();
  }, [sortOption]);

  const loadCommunityTrips = async () => {
    try {
      setLoading(true);
      const data = await api.getCommunityTrips({ search: searchQuery, sort: sortOption });
      setCommunityTrips(data.trips || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadCommunityTrips();
  };

  const handleCopyTrip = async (e, trip) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }

    try {
      const res = await api.copyCommunityTrip(trip.id);
      triggerConfetti();
      showToast(res.message);
      if (onTripCloned) onTripCloned(res.trip.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openShareModal = (e, trip) => {
    e.stopPropagation();
    setSelectedTripToShare(trip);
    setShareModalOpen(true);
  };

  const copyShareLink = () => {
    if (!selectedTripToShare) return;
    const url = `${window.location.origin}/?share=${selectedTripToShare.share_token}`;
    navigator.clipboard.writeText(url);
    showToast('Public link copied to clipboard!');
  };

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Header Banner (Matching Wireframe Screen 10) */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)',
        borderRadius: '20px',
        padding: '36px',
        color: 'white',
        boxShadow: 'var(--shadow-lg)',
        marginBottom: '32px'
      }}>
        <div style={{ maxWidth: '650px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.15)', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, marginBottom: '12px' }}>
            <Users size={14} style={{ color: '#38bdf8' }} /> Community Shared Itineraries
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', marginBottom: '8px' }}>
            Discover Inspiring Travel Plans
          </h1>
          <p style={{ fontSize: '0.95rem', color: '#cbd5e1', lineHeight: 1.5 }}>
            Browse itineraries created by fellow global travelers, copy complete route blueprints to your personal account with 1 click, or share your own adventures.
          </p>
        </div>
      </div>

      {/* Search & Sort Filter Bar (Matching Wireframe Screen 10) */}
      <div className="card-static" style={{ padding: '18px 24px', background: 'white', marginBottom: '28px' }}>
        <form onSubmit={handleSearchSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px auto', gap: '14px', alignItems: 'center' }}>
            
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '36px', height: '42px' }}
                placeholder="Search community itineraries by title, city, or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div>
              <select
                className="form-select"
                style={{ height: '42px' }}
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
              >
                <option value="popular">🔥 Most Viewed & Popular</option>
                <option value="copies">📋 Most Copied</option>
                <option value="recent">✨ Recently Shared</option>
                <option value="budget_asc">💵 Budget: Low to High</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '42px', padding: '0 20px' }}>
              Filter Trips
            </button>
          </div>
        </form>
      </div>

      {/* Community Trips List (Matching Wireframe Screen 10) */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading community shared itineraries...
        </div>
      ) : communityTrips.length === 0 ? (
        <div className="card-static" style={{ padding: '50px', textAlign: 'center', background: 'white' }}>
          <Users size={40} style={{ color: 'var(--primary)', margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Community Itineraries Found</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Be the first to publish your personalized trip to the Community Hub!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {communityTrips.map(trip => (
            <div
              key={trip.id}
              className="card"
              onClick={() => onSelectTrip(trip.id)}
              style={{
                cursor: 'pointer',
                display: 'grid',
                gridTemplateColumns: '260px 1fr auto',
                gap: '24px',
                padding: '20px',
                background: 'white',
                alignItems: 'center'
              }}
            >
              {/* Cover Photo */}
              <div style={{ position: 'relative', height: '160px', borderRadius: '14px', overflow: 'hidden' }}>
                <img
                  src={trip.cover_image}
                  alt={trip.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute',
                  bottom: '8px',
                  left: '8px',
                  background: 'rgba(0,0,0,0.7)',
                  backdropFilter: 'blur(4px)',
                  color: 'white',
                  borderRadius: '6px',
                  padding: '2px 6px',
                  fontSize: '0.725rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Eye size={12} /> {trip.views_count} views • <Copy size={12} /> {trip.copies_count} copies
                </div>
              </div>

              {/* Middle Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                
                {/* Author Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    src={trip.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80'}
                    alt={trip.first_name}
                    style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Curated by {trip.first_name} {trip.last_name} {[trip.user_city, trip.user_country].filter(Boolean).join(', ') ? `(${[trip.user_city, trip.user_country].filter(Boolean).join(', ')})` : ''}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  {trip.title}
                </h3>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} style={{ color: 'var(--primary)' }} />
                    {trip.start_date} → {trip.end_date}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} style={{ color: 'var(--secondary)' }} />
                    {trip.stop_count} Stops ({trip.visited_cities || 'Multi-city'})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: 'var(--accent)' }}>
                    <DollarSign size={14} />
                    ${trip.total_budget.toLocaleString()} Budget
                  </span>
                </div>

                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {trip.description}
                </p>

                {/* Stops tags */}
                {trip.stops && trip.stops.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                    {trip.stops.map((s, idx) => (
                      <span key={s.id} className="badge badge-dark" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                        {idx + 1}. {s.city_name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons: 1-Click Copy Trip & Share */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '150px' }}>
                <button
                  onClick={(e) => handleCopyTrip(e, trip)}
                  className="btn btn-primary btn-sm"
                  style={{ fontWeight: 700 }}
                  title="Clone this entire itinerary into your account"
                >
                  <Copy size={14} /> Copy Trip
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTrip(trip.id);
                  }}
                  className="btn btn-outline btn-sm"
                >
                  <Eye size={14} /> View Details
                </button>

                <button
                  onClick={(e) => openShareModal(e, trip)}
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.785rem' }}
                >
                  <Share2 size={14} /> Share Link
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Share Popover Modal */}
      <Modal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title="Share Itinerary"
      >
        {selectedTripToShare && (
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              Share <strong>{selectedTripToShare.title}</strong> with friends or social networks:
            </p>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              <input
                type="text"
                readOnly
                className="form-input"
                style={{ fontSize: '0.8rem' }}
                value={`${window.location.origin}/?share=${selectedTripToShare.share_token}`}
              />
              <button
                type="button"
                onClick={copyShareLink}
                className="btn btn-primary"
              >
                <Link size={16} /> Copy
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this travel plan on GlobeTrotter: ${window.location.origin}/?share=${selectedTripToShare.share_token}`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm"
                style={{ borderColor: '#25d366', color: '#25d366' }}
              >
                <MessageCircle size={16} /> WhatsApp
              </a>

              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Planning my trip: ${selectedTripToShare.title} on GlobeTrotter! ${window.location.origin}/?share=${selectedTripToShare.share_token}`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm"
                style={{ borderColor: '#1da1f2', color: '#1da1f2' }}
              >
                Twitter / X
              </a>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}
