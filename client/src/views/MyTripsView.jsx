import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Clock, 
  Share2, 
  Copy, 
  Trash2, 
  Edit3, 
  Eye, 
  CheckCircle, 
  AlertCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useTrips } from '../context/TripContext';
import { api } from '../services/api';

export default function MyTripsView({ onSelectTrip, onEditTrip, onPlanNewTrip }) {
  const { trips, fetchTrips, showToast } = useTrips();
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'ongoing', 'upcoming', 'completed'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleDeleteTrip = async (e, tripId) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this trip itinerary?')) return;
    try {
      await api.deleteTrip(tripId);
      showToast('Trip deleted successfully.');
      fetchTrips();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCloneTrip = async (e, tripId) => {
    e.stopPropagation();
    try {
      const res = await api.cloneTrip(tripId);
      showToast(res.message);
      fetchTrips();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTogglePublish = async (e, trip) => {
    e.stopPropagation();
    try {
      const newStatus = !trip.is_public;
      const res = await api.publishTrip(trip.id, newStatus);
      showToast(res.message);
      fetchTrips();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredTrips = trips.filter(trip => {
    const matchesTab = activeTab === 'all' || trip.status === activeTab;
    const matchesSearch = trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (trip.description && trip.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (trip.visited_cities && trip.visited_cities.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  const ongoingTrips = filteredTrips.filter(t => t.status === 'ongoing');
  const upcomingTrips = filteredTrips.filter(t => t.status === 'upcoming');
  const completedTrips = filteredTrips.filter(t => t.status === 'completed');

  const renderTripCard = (trip) => (
    <div
      key={trip.id}
      className="card"
      onClick={() => onSelectTrip(trip.id)}
      style={{
        cursor: 'pointer',
        display: 'grid',
        gridTemplateColumns: '260px 1fr auto',
        gap: '20px',
        alignItems: 'center',
        padding: '16px',
        marginBottom: '16px',
        background: 'white'
      }}
    >
      {/* Cover image & status */}
      <div style={{ position: 'relative', height: '140px', borderRadius: '12px', overflow: 'hidden' }}>
        <img
          src={trip.cover_image}
          alt={trip.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
          {trip.status === 'ongoing' && <span className="badge badge-success">Ongoing</span>}
          {trip.status === 'upcoming' && <span className="badge badge-primary">Upcoming</span>}
          {trip.status === 'completed' && <span className="badge badge-dark">Completed</span>}
        </div>
      </div>

      {/* Middle Details (Short Overview of the Trip) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {trip.title}
          </h3>
          {trip.is_public === 1 && (
            <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>
              Public / Shared
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={14} style={{ color: 'var(--primary)' }} />
            {trip.start_date} → {trip.end_date}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={14} style={{ color: 'var(--secondary)' }} />
            {trip.stop_count || 0} Cities {trip.visited_cities ? `(${trip.visited_cities})` : ''}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: 'var(--accent)' }}>
            <DollarSign size={14} />
            ${trip.total_budget.toLocaleString()} Budget
          </span>
        </div>

        <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {trip.description}
        </p>
      </div>

      {/* Action Buttons Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '130px' }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectTrip(trip.id);
          }}
          className="btn btn-primary btn-sm"
        >
          <Eye size={14} /> View Plan
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onEditTrip(trip.id);
          }}
          className="btn btn-outline btn-sm"
        >
          <Edit3 size={14} /> Builder
        </button>

        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
          <button
            onClick={(e) => handleTogglePublish(e, trip)}
            className="btn btn-ghost btn-sm"
            style={{ padding: '6px' }}
            title={trip.is_public ? "Make Private" : "Publish to Community"}
          >
            <Share2 size={15} style={{ color: trip.is_public ? 'var(--primary)' : 'var(--text-muted)' }} />
          </button>
          
          <button
            onClick={(e) => handleCloneTrip(e, trip.id)}
            className="btn btn-ghost btn-sm"
            style={{ padding: '6px' }}
            title="Clone Trip"
          >
            <Copy size={15} />
          </button>

          <button
            onClick={(e) => handleDeleteTrip(e, trip.id)}
            className="btn btn-ghost btn-sm"
            style={{ padding: '6px', color: 'var(--danger)' }}
            title="Delete Trip"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Top Header & Search Bar (Matching Wireframe Screen 6) */}
      <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>User Trip Listing</h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            Manage and view all your personalized ongoing, upcoming, and completed travel plans
          </p>
        </div>

        <button
          onClick={onPlanNewTrip}
          className="btn btn-primary btn-lg"
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          <Plus size={20} /> Plan New Trip
        </button>
      </div>

      {/* Filter Tabs & Search Box */}
      <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-light)', paddingBottom: '14px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { id: 'all', label: `All Trips (${trips.length})` },
            { id: 'ongoing', label: `Ongoing (${trips.filter(t => t.status === 'ongoing').length})` },
            { id: 'upcoming', label: `Upcoming (${trips.filter(t => t.status === 'upcoming').length})` },
            { id: 'completed', label: `Completed (${trips.filter(t => t.status === 'completed').length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-ghost'}`}
              style={{ borderRadius: 'var(--radius-full)', fontWeight: 600 }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '36px', paddingRight: '12px', height: '40px', fontSize: '0.875rem' }}
            placeholder="Search trips or cities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Categorized List Views (Matching Wireframe Screen 6: Ongoing, Upcoming, Completed) */}
      {filteredTrips.length === 0 ? (
        <div className="card-static" style={{ padding: '60px 20px', textAlign: 'center', background: 'white' }}>
          <MapPin size={48} style={{ color: '#cbd5e1', margin: '0 auto 16px auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>No Trips Found</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '6px auto 20px auto', maxWidth: '400px' }}>
            {searchQuery ? `No itineraries match "${searchQuery}".` : 'You have no trips in this category.'}
          </p>
          <button onClick={onPlanNewTrip} className="btn btn-primary">
            <Plus size={16} /> Plan a Trip Now
          </button>
        </div>
      ) : activeTab !== 'all' ? (
        <div>
          {filteredTrips.map(renderTripCard)}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Ongoing Section */}
          {ongoingTrips.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#16a34a' }} />
                Ongoing Trips
              </h3>
              {ongoingTrips.map(renderTripCard)}
            </div>
          )}

          {/* Upcoming Section */}
          {upcomingTrips.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }} />
                Upcoming Trips
              </h3>
              {upcomingTrips.map(renderTripCard)}
            </div>
          )}

          {/* Completed Section */}
          {completedTrips.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#64748b' }} />
                Completed Trips
              </h3>
              {completedTrips.map(renderTripCard)}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
