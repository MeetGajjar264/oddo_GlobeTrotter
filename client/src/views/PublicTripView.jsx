import React, { useState, useEffect } from 'react';
import { 
  Copy, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Clock, 
  Share2, 
  Globe, 
  CheckCircle2, 
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripContext';

export default function PublicTripView({ shareToken, onBack, onOpenAuth, onTripCloned }) {
  const { isAuthenticated } = useAuth();
  const { showToast, triggerConfetti } = useTrips();

  const [tripData, setTripData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSharedTrip();
  }, [shareToken]);

  const loadSharedTrip = async () => {
    try {
      setLoading(true);
      const data = await api.getSharedTrip(shareToken);
      setTripData(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTrip = async () => {
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }

    try {
      const res = await api.copyCommunityTrip(tripData.trip.id);
      triggerConfetti();
      showToast(res.message);
      if (onTripCloned) onTripCloned(res.trip.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading Shared Itinerary...</p>
      </div>
    );
  }

  if (!tripData || !tripData.trip) {
    return (
      <div className="container" style={{ padding: '60px 1.5rem', textAlign: 'center' }}>
        <h2>Shared Itinerary Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '8px 0 20px 0' }}>
          The link may have expired or the author made this itinerary private.
        </p>
        <button onClick={onBack} className="btn btn-primary">
          Back to GlobeTrotter
        </button>
      </div>
    );
  }

  const { trip, creator, stops = [] } = tripData;

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Top action bar */}
      <div className="flex-between" style={{ marginBottom: '20px' }}>
        <button onClick={onBack} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Explore GlobeTrotter
        </button>

        <button
          onClick={handleCopyTrip}
          className="btn btn-primary"
        >
          <Copy size={16} /> Copy Trip to My Account
        </button>
      </div>

      {/* Hero Banner */}
      <div style={{
        borderRadius: '20px',
        overflow: 'hidden',
        minHeight: '260px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: '36px',
        color: 'white',
        boxShadow: 'var(--shadow-lg)',
        marginBottom: '32px',
        backgroundImage: `linear-gradient(to top, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.4) 60%, rgba(0,0,0,0.1) 100%), url(${trip.cover_image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}>
        <div style={{ maxWidth: '750px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <span className="badge badge-info" style={{ background: 'rgba(2, 132, 199, 0.85)', color: 'white' }}>
              Public Shared Blueprint
            </span>
            {creator && (
              <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                Curated by {creator.first_name} {creator.last_name}
              </span>
            )}
          </div>

          <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '8px' }}>
            {trip.title}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '0.925rem', color: '#e2e8f0', marginBottom: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={16} style={{ color: '#fb923c' }} />
              {trip.start_date} → {trip.end_date}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={16} style={{ color: '#38bdf8' }} />
              {stops.length} Destination Stops
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#4ade80' }}>
              <DollarSign size={16} />
              ${trip.total_budget.toLocaleString()} Estimated Budget
            </span>
          </div>

          <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.5 }}>
            {trip.description}
          </p>
        </div>
      </div>

      {/* Stops & Day Breakdown (Read Only) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {stops.map((stop, sIdx) => (
          <div 
            key={stop.id}
            className="card-static"
            style={{
              background: 'white',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-light)'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '18px 24px',
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: 'white',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.85rem'
                }}>
                  {sIdx + 1}
                </span>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'white' }}>
                    Stop {sIdx + 1}: {stop.city_name}, {stop.city_country}
                  </h3>
                  <p style={{ fontSize: '0.785rem', color: '#94a3b8' }}>
                    {stop.start_date} → {stop.end_date} • Stay: {stop.accommodation_name || 'Boutique Stay'}
                  </p>
                </div>
              </div>

              <span className="badge badge-primary" style={{ background: 'rgba(249, 115, 22, 0.2)', color: '#fb923c' }}>
                ~${stop.allocated_budget || 500} Allocated
              </span>
            </div>

            {/* Scheduled Activities */}
            <div style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '14px' }}>
                Scheduled Experiences ({stop.activities ? stop.activities.length : 0})
              </h4>

              {(!stop.activities || stop.activities.length === 0) ? (
                <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No activities recorded for this stop.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                  {stop.activities.map(act => (
                    <div
                      key={act.id}
                      style={{
                        padding: '14px',
                        borderRadius: '12px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                          {act.category}
                        </span>
                        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--primary)' }}>
                          ${act.cost}
                        </span>
                      </div>

                      <h5 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '6px 0 2px 0' }}>
                        {act.custom_title}
                      </h5>

                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={11} /> {act.time_slot || '10:00 AM'}</span>
                        {act.location_name && <span>• {act.location_name}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* Bottom CTA to copy */}
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <button
          onClick={handleCopyTrip}
          className="btn btn-primary btn-lg"
          style={{ padding: '14px 32px', fontSize: '1.1rem' }}
        >
          <Copy size={20} /> Copy this Itinerary to Your Account
        </button>
      </div>

    </div>
  );
}
