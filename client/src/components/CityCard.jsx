import React, { useState } from 'react';
import { Heart, Plus, Sparkles, MapPin, DollarSign } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripContext';

export default function CityCard({ city, onSelectCity, onAddToTrip, isSavedInitial = false }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useTrips();
  const [isSaved, setIsSaved] = useState(city.is_saved > 0 || isSavedInitial);
  const [saving, setSaving] = useState(false);

  const toggleSave = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      showToast('Please log in to save destinations to your wishlist.', 'info');
      return;
    }

    setSaving(true);
    try {
      if (isSaved) {
        await api.removeSavedDestination(city.id);
        setIsSaved(false);
        showToast(`Removed ${city.name} from your wishlist.`);
      } else {
        await api.saveDestination(city.id);
        setIsSaved(true);
        showToast(`Added ${city.name} to your wishlist!`);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const getCostString = (costIndex) => {
    if (costIndex <= 2) return '$ (Budget)';
    if (costIndex <= 3.5) return '$$ (Moderate)';
    if (costIndex <= 4.2) return '$$$ (Premium)';
    return '$$$$ (Luxury)';
  };

  return (
    <div 
      className="card"
      onClick={() => onSelectCity && onSelectCity(city)}
      style={{
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative'
      }}
    >
      {/* Image & Badges */}
      <div style={{ position: 'relative', height: '180px', overflow: 'hidden', backgroundColor: '#e2e8f0' }}>
        <img
          src={city.image_url}
          alt={city.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease'
          }}
          className="city-card-img"
        />

        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          display: 'flex',
          gap: '6px'
        }}>
          <span className="badge badge-dark" style={{ background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(4px)' }}>
            {city.region}
          </span>
        </div>

        {/* Wishlist Heart Button */}
        <button
          onClick={toggleSave}
          disabled={saving}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: isSaved ? '#fef2f2' : 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            transition: 'all 0.2s ease'
          }}
          title={isSaved ? "Remove from Wishlist" : "Save to Wishlist"}
        >
          <Heart
            size={18}
            style={{
              color: isSaved ? '#ef4444' : '#64748b',
              fill: isSaved ? '#ef4444' : 'none'
            }}
          />
        </button>

        {/* Popularity Badge */}
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '12px',
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(6px)',
          color: 'white',
          padding: '3px 8px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <Sparkles size={12} style={{ color: '#f59e0b' }} />
          <span>{city.popularity_score}% Popularity</span>
        </div>
      </div>

      {/* Card Body */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '6px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {city.name}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={13} style={{ color: 'var(--primary)' }} /> {city.country}
            </p>
          </div>
          <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
            ~${city.daily_budget_estimate}/day
          </span>
        </div>

        <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', margin: '8px 0 14px 0', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {city.description}
        </p>

        {/* Footer Meta & Actions */}
        <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: '0.785rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Cost:</span> {getCostString(city.cost_index)}
          </div>

          {onAddToTrip && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAddToTrip(city);
              }}
              className="btn btn-primary btn-sm"
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
            >
              <Plus size={14} /> Add to Trip
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
