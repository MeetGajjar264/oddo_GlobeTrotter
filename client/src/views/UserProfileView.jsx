import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Calendar, 
  Heart, 
  Edit3, 
  Trash2, 
  Check, 
  LogOut, 
  Shield, 
  Sparkles,
  ArrowRight,
  Eye
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripContext';
import { api } from '../services/api';
import Modal from '../components/Modal';

export default function UserProfileView({ onSelectTrip, onPlanNewTrip, setView }) {
  const { user, stats, updateProfile, logout } = useAuth();
  const { trips, showToast } = useTrips();

  const [savedDestinations, setSavedDestinations] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  // Edit profile modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    country: user?.country || '',
    bio: user?.bio || '',
    avatar_url: user?.avatar_url || '',
    language_preference: user?.language_preference || 'en'
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    loadSaved();
  }, []);

  const loadSaved = async () => {
    try {
      setLoadingSaved(true);
      const data = await api.getSavedDestinations();
      setSavedDestinations(data.destinations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSaved(false);
    }
  };

  const handleRemoveSaved = async (cityId) => {
    try {
      await api.removeSavedDestination(cityId);
      showToast('Removed from saved wishlist.');
      loadSaved();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(editForm);
      showToast('Profile updated successfully!');
      setEditModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Error updating profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('CAUTION: Are you absolutely sure you want to delete your account? All trips and data will be permanently removed.')) return;
    try {
      await api.deleteAccount();
      logout();
      showToast('Account deleted successfully.');
      setView('home');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (!user) return null;

  const prePlannedTrips = trips.filter(t => t.status === 'upcoming' || t.status === 'ongoing');
  const previousTrips = trips.filter(t => t.status === 'completed');

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* 1. User Details Banner (Matching Wireframe Screen 7) */}
      <div 
        className="card-static"
        style={{
          padding: '32px',
          background: 'white',
          borderRadius: '20px',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '36px',
          display: 'grid',
          gridTemplateColumns: 'auto 1fr auto',
          gap: '24px',
          alignItems: 'center'
        }}
      >
        {/* Avatar */}
        <div style={{ position: 'relative' }}>
          <img
            src={user.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'}
            alt={user.first_name}
            style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '4px solid var(--primary-light)',
              boxShadow: 'var(--shadow-md)'
            }}
          />
          <span style={{
            position: 'absolute',
            bottom: '4px',
            right: '4px',
            background: user.role === 'admin' ? 'var(--secondary)' : 'var(--accent)',
            color: 'white',
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.7rem'
          }}>
            <Shield size={12} />
          </span>
        </div>

        {/* User Info */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {user.first_name} {user.last_name}
            </h2>
            <span className={`badge ${user.role === 'admin' ? 'badge-info' : 'badge-primary'}`}>
              {user.role}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', margin: '8px 0 12px 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Mail size={14} style={{ color: 'var(--primary)' }} /> {user.email}
            </span>
            {user.phone && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Phone size={14} style={{ color: 'var(--primary)' }} /> {user.phone}
              </span>
            )}
            {(user.city || user.country) && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={14} style={{ color: 'var(--primary)' }} /> {[user.city, user.country].filter(Boolean).join(', ')}
              </span>
            )}
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', maxWidth: '600px', lineHeight: 1.5 }}>
            {user.bio || 'GlobeTrotter explorer passionate about discovering authentic local culture.'}
          </p>
        </div>

        {/* Edit Profile Action Button */}
        <div>
          <button
            onClick={() => setEditModalOpen(true)}
            className="btn btn-outline"
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            <Edit3 size={16} /> Edit Profile Info
          </button>
        </div>
      </div>

      {/* 2. Pre-planned Trips Section (Matching Wireframe Screen 7) */}
      <section style={{ marginBottom: '40px' }}>
        <div className="flex-between" style={{ marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Pre-planned Trips ({prePlannedTrips.length})
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Your scheduled upcoming and active journey itineraries
            </p>
          </div>
          <button onClick={onPlanNewTrip} className="btn btn-primary btn-sm">
            + Plan Another Trip
          </button>
        </div>

        {prePlannedTrips.length === 0 ? (
          <div style={{ padding: '30px', background: 'white', borderRadius: '14px', border: '1px solid var(--border-light)', textAlign: 'center', color: 'var(--text-muted)' }}>
            No upcoming trips planned. Click "Plan Another Trip" to create one.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {prePlannedTrips.map(trip => (
              <div key={trip.id} className="card-static" style={{ background: 'white', padding: '16px', display: 'flex', flexDirection: 'column', borderTop: '4px solid var(--primary)' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>{trip.title}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <Calendar size={13} style={{ color: 'var(--primary)' }} />
                  {trip.start_date} → {trip.end_date}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '14px' }}>
                  {trip.description}
                </p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '10px' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent)' }}>
                    ${trip.total_budget.toLocaleString()}
                  </span>
                  <button onClick={() => onSelectTrip(trip.id)} className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '0.8rem' }}>
                    <Eye size={13} /> View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Previous Trips Section (Matching Wireframe Screen 7) */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Previous Trips ({previousTrips.length})
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Past completed adventures and experiences
          </p>
        </div>

        {previousTrips.length === 0 ? (
          <div style={{ padding: '30px', background: 'white', borderRadius: '14px', border: '1px solid var(--border-light)', textAlign: 'center', color: 'var(--text-muted)' }}>
            No previous completed trips logged yet.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {previousTrips.map(trip => (
              <div key={trip.id} className="card-static" style={{ background: 'white', padding: '16px', display: 'flex', flexDirection: 'column', borderTop: '4px solid #64748b' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>{trip.title}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <Calendar size={13} /> {trip.start_date} → {trip.end_date}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '14px' }}>
                  {trip.description}
                </p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '10px' }}>
                  <span className="badge badge-dark">Completed</span>
                  <button onClick={() => onSelectTrip(trip.id)} className="btn btn-outline btn-sm" style={{ padding: '4px 10px', fontSize: '0.8rem' }}>
                    <Eye size={13} /> View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Saved Wishlist Destinations */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Heart size={20} style={{ color: '#ef4444', fill: '#ef4444' }} />
            Saved Wishlist Destinations ({savedDestinations.length})
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Cities bookmarked for future travel itineraries
          </p>
        </div>

        {savedDestinations.length === 0 ? (
          <div style={{ padding: '30px', background: 'white', borderRadius: '14px', border: '1px solid var(--border-light)', textAlign: 'center', color: 'var(--text-muted)' }}>
            Your destination wishlist is currently empty. Explore world cities to bookmark dream spots!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
            {savedDestinations.map(dest => (
              <div key={dest.id} className="card-static" style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: '110px', position: 'relative' }}>
                  <img src={dest.image_url} alt={dest.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                    onClick={() => handleRemoveSaved(dest.id)}
                    style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: '50%', width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' }}
                    title="Remove from wishlist"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h5 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{dest.name}, {dest.country}</h5>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{dest.region}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Account Settings & Danger Zone */}
      <section style={{ borderTop: '1px solid var(--border-light)', paddingTop: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--danger)' }}>
              Account Management
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Permanently delete your profile and all associated itineraries
            </p>
          </div>

          <button
            onClick={handleDeleteAccount}
            className="btn btn-danger"
          >
            <Trash2 size={16} /> Delete Account Permanently
          </button>
        </div>
      </section>

      {/* Modal: Edit Profile Information */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Profile Information"
      >
        <form onSubmit={handleSaveProfile}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input
                type="text"
                required
                className="form-input"
                value={editForm.first_name}
                onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input
                type="text"
                required
                className="form-input"
                value={editForm.last_name}
                onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                value={editForm.city}
                onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Country</label>
            <input
              type="text"
              className="form-input"
              value={editForm.country}
              onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bio / Travel Philosophy</label>
            <textarea
              rows={3}
              className="form-textarea"
              value={editForm.bio}
              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Avatar Photo URL</label>
            <input
              type="url"
              className="form-input"
              value={editForm.avatar_url}
              onChange={(e) => setEditForm({ ...editForm, avatar_url: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setEditModalOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={savingProfile} className="btn btn-primary">
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
