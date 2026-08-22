import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  MoveUp, 
  MoveDown, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Clock, 
  Check, 
  Hotel, 
  Plane, 
  Train, 
  Car, 
  Sparkles,
  ArrowRight,
  Eye,
  PlusCircle,
  X
} from 'lucide-react';
import { api } from '../services/api';
import { useTrips } from '../context/TripContext';
import Modal from '../components/Modal';
import ActivityCard from '../components/ActivityCard';

export default function ItineraryBuilderView({ tripId, onViewItinerary, onBack }) {
  const { showToast, triggerConfetti } = useTrips();

  const [tripData, setTripData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [availableCities, setAvailableCities] = useState([]);

  // Add stop modal
  const [addStopModalOpen, setAddStopModalOpen] = useState(false);
  const [newStopCityId, setNewStopCityId] = useState('');
  const [newStopStartDate, setNewStopStartDate] = useState('');
  const [newStopEndDate, setNewStopEndDate] = useState('');
  const [newStopBudget, setNewStopBudget] = useState(500);

  // Add activity modal
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [targetStopId, setTargetStopId] = useState(null);
  const [catalogActivities, setCatalogActivities] = useState([]);
  const [customActivityTitle, setCustomActivityTitle] = useState('');
  const [customActivityCost, setCustomActivityCost] = useState(30);
  const [customActivityCategory, setCustomActivityCategory] = useState('Sightseeing');
  const [customActivityTime, setCustomActivityTime] = useState('10:00 AM');
  const [customActivityDuration, setCustomActivityDuration] = useState(120);

  useEffect(() => {
    loadTripDetails();
    loadCities();
  }, [tripId]);

  const loadTripDetails = async () => {
    try {
      setLoading(true);
      const data = await api.getTrip(tripId);
      setTripData(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadCities = async () => {
    try {
      const data = await api.getCities();
      setAvailableCities(data.cities || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStop = async (stopId, field, value) => {
    try {
      await api.updateStop(tripId, stopId, { [field]: value });
      // Optimistic update
      setTripData(prev => ({
        ...prev,
        stops: prev.stops.map(s => s.id === stopId ? { ...s, [field]: value } : s)
      }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteStop = async (stopId) => {
    if (!confirm('Are you sure you want to remove this city stop?')) return;
    try {
      await api.deleteStop(tripId, stopId);
      showToast('Stop removed from itinerary.');
      loadTripDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReorderStop = async (index, direction) => {
    if (!tripData?.stops) return;
    const stops = [...tripData.stops];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= stops.length) return;

    // Swap
    const temp = stops[index];
    stops[index] = stops[targetIndex];
    stops[targetIndex] = temp;

    const stopIds = stops.map(s => s.id);
    try {
      await api.reorderStops(tripId, stopIds);
      loadTripDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddStopSubmit = async (e) => {
    e.preventDefault();
    if (!newStopCityId) {
      showToast('Please select a city.', 'warning');
      return;
    }

    try {
      await api.addStop(tripId, {
        city_id: newStopCityId,
        start_date: newStopStartDate || tripData.trip.start_date,
        end_date: newStopEndDate || tripData.trip.end_date,
        allocated_budget: parseFloat(newStopBudget) || 500,
        accommodation_name: 'Boutique Hotel / Stay',
        accommodation_cost: 200,
        transport_mode: 'High Speed Train',
        transport_cost: 60
      });
      showToast('New section stop added to itinerary!');
      setAddStopModalOpen(false);
      loadTripDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openActivityModal = async (stop) => {
    setTargetStopId(stop.id);
    setActivityModalOpen(true);
    try {
      const data = await api.getActivities({ city_id: stop.city_id });
      setCatalogActivities(data.activities || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleScheduleCatalogActivity = async (activity) => {
    if (!targetStopId) return;
    try {
      await api.addActivity(tripId, targetStopId, {
        catalog_activity_id: activity.id,
        custom_title: activity.title,
        category: activity.category,
        cost: activity.estimated_cost,
        duration_minutes: activity.duration_minutes,
        location_name: activity.city_name || 'City Center',
        notes: activity.highlights || ''
      });
      showToast(`Scheduled "${activity.title}"!`);
      loadTripDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleScheduleCustomActivity = async (e) => {
    e.preventDefault();
    if (!customActivityTitle || !targetStopId) return;

    try {
      await api.addActivity(tripId, targetStopId, {
        custom_title: customActivityTitle.trim(),
        category: customActivityCategory,
        time_slot: customActivityTime,
        cost: parseFloat(customActivityCost) || 0,
        duration_minutes: parseInt(customActivityDuration) || 120,
        location_name: 'Scheduled Venue',
        notes: 'Custom planned traveler activity'
      });
      showToast(`Added custom activity "${customActivityTitle}"!`);
      setCustomActivityTitle('');
      loadTripDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteActivity = async (activityId) => {
    try {
      await api.deleteActivity(tripId, activityId);
      showToast('Activity removed.');
      loadTripDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading || !tripData) {
    return (
      <div className="container" style={{ padding: '60px 1.5rem', textAlign: 'center' }}>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Loading Itinerary Builder...</p>
      </div>
    );
  }

  const { trip, stops = [] } = tripData;

  // Calculate live planned total
  let currentPlannedSum = 0;
  stops.forEach(s => {
    currentPlannedSum += (parseFloat(s.accommodation_cost) || 0) + (parseFloat(s.transport_cost) || 0);
    if (s.activities) {
      s.activities.forEach(a => currentPlannedSum += (parseFloat(a.cost) || 0));
    }
  });

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Header Bar with Live Budget Monitor */}
      <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">Screen 5: Itinerary Builder</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{stops.length} Destination Stops</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '4px' }}>
            {trip.title}
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Live budget gauge pill */}
          <div style={{
            background: currentPlannedSum > trip.total_budget ? '#fef2f2' : '#f0fdf4',
            border: `1.5px solid ${currentPlannedSum > trip.total_budget ? '#ef4444' : '#10b981'}`,
            borderRadius: '12px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)' }}>
                Allocated vs Budget
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: currentPlannedSum > trip.total_budget ? '#dc2626' : '#16a34a' }}>
                ${currentPlannedSum.toLocaleString()} / ${trip.total_budget.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            onClick={() => onViewItinerary(trip.id)}
            className="btn btn-primary btn-lg"
          >
            <Eye size={18} /> View Final Itinerary <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Sections List (Matching Wireframe Screen 5 Layout) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {stops.map((stop, index) => (
          <div 
            key={stop.id} 
            className="card-static"
            style={{
              padding: '24px',
              background: 'white',
              borderLeft: '5px solid var(--primary)',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            
            {/* Section Header */}
            <div className="flex-between" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '14px', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: 'white',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.9rem'
                }}>
                  {index + 1}
                </span>

                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Section {index + 1}: {stop.city_name}, {stop.city_country}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    All the necessary information for this stop and scheduled activities
                  </p>
                </div>
              </div>

              {/* Reorder and Delete controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleReorderStop(index, 'up')}
                  className="btn btn-outline btn-sm"
                  title="Move Stop Up"
                  style={{ padding: '6px' }}
                >
                  <MoveUp size={16} />
                </button>
                <button
                  type="button"
                  disabled={index === stops.length - 1}
                  onClick={() => handleReorderStop(index, 'down')}
                  className="btn btn-outline btn-sm"
                  title="Move Stop Down"
                  style={{ padding: '6px' }}
                >
                  <MoveDown size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteStop(stop.id)}
                  className="btn btn-danger btn-sm"
                  title="Remove Stop"
                  style={{ padding: '6px 10px' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Section Controls Grid (Dates, Budget, Stay, Transport) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
              
              {/* Date Range */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <label className="form-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Stay Dates (From - To)
                </label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="date"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '6px' }}
                    value={stop.start_date}
                    onChange={(e) => handleUpdateStop(stop.id, 'start_date', e.target.value)}
                  />
                  <input
                    type="date"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '6px' }}
                    value={stop.end_date}
                    onChange={(e) => handleUpdateStop(stop.id, 'end_date', e.target.value)}
                  />
                </div>
              </div>

              {/* Budget Allocation */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <label className="form-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Stop Budget Allocation ($)
                </label>
                <input
                  type="number"
                  className="form-input"
                  style={{ fontSize: '0.85rem', padding: '6px 10px', fontWeight: 700 }}
                  value={stop.allocated_budget || 0}
                  onChange={(e) => handleUpdateStop(stop.id, 'allocated_budget', parseFloat(e.target.value))}
                />
              </div>

              {/* Accommodation */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <label className="form-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Hotel / Accommodation ($)
                </label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    placeholder="Hotel Name"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '6px' }}
                    value={stop.accommodation_name || ''}
                    onChange={(e) => handleUpdateStop(stop.id, 'accommodation_name', e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Cost"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '6px', width: '90px' }}
                    value={stop.accommodation_cost || 0}
                    onChange={(e) => handleUpdateStop(stop.id, 'accommodation_cost', parseFloat(e.target.value))}
                  />
                </div>
              </div>

              {/* Transport Mode */}
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <label className="form-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Transport Mode & Cost ($)
                </label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    placeholder="Flight / Train"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '6px' }}
                    value={stop.transport_mode || 'Train'}
                    onChange={(e) => handleUpdateStop(stop.id, 'transport_mode', e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Cost"
                    className="form-input"
                    style={{ fontSize: '0.8rem', padding: '6px', width: '90px' }}
                    value={stop.transport_cost || 0}
                    onChange={(e) => handleUpdateStop(stop.id, 'transport_cost', parseFloat(e.target.value))}
                  />
                </div>
              </div>

            </div>

            {/* Scheduled Activities for this Stop Section */}
            <div style={{ borderTop: '1px dashed var(--border-light)', paddingTop: '16px' }}>
              <div className="flex-between" style={{ marginBottom: '12px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={16} style={{ color: 'var(--primary)' }} />
                  Scheduled Activities in {stop.city_name} ({stop.activities ? stop.activities.length : 0})
                </h4>

                <button
                  onClick={() => openActivityModal(stop)}
                  className="btn btn-primary btn-sm"
                  style={{ borderRadius: 'var(--radius-full)' }}
                >
                  <Plus size={14} /> Add Activities to {stop.city_name}
                </button>
              </div>

              {(!stop.activities || stop.activities.length === 0) ? (
                <div style={{ padding: '20px', textAlign: 'center', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No activities assigned to this stop yet. Click "Add Activities" to browse top experiences or add custom plans.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                  {stop.activities.map(act => (
                    <div 
                      key={act.id}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                        <div>
                          <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '2px 6px', marginBottom: '4px' }}>
                            {act.category}
                          </span>
                          <h5 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '2px' }}>
                            {act.custom_title}
                          </h5>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={11} /> {act.time_slot}</span>
                            <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${act.cost}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteActivity(act.id)}
                          style={{ color: '#94a3b8', hover: { color: '#ef4444' }, border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                          title="Remove Activity"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ))}

        {/* Add Another Section Button (Matching Wireframe Screen 5) */}
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
          <button
            onClick={() => setAddStopModalOpen(true)}
            className="btn btn-outline btn-lg"
            style={{
              border: '2px dashed var(--primary)',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              width: '100%',
              padding: '16px',
              fontWeight: 700,
              fontSize: '1.05rem',
              borderRadius: '16px'
            }}
          >
            <PlusCircle size={22} /> Add another Section (+ Add Destination Stop)
          </button>
        </div>
      </div>

      {/* Modal: Add New Section Stop */}
      <Modal
        isOpen={addStopModalOpen}
        onClose={() => setAddStopModalOpen(false)}
        title="Add another Stop Section"
      >
        <form onSubmit={handleAddStopSubmit}>
          <div className="form-group">
            <label className="form-label">Select Destination City *</label>
            <select
              className="form-select"
              required
              value={newStopCityId}
              onChange={(e) => setNewStopCityId(e.target.value)}
            >
              <option value="">-- Choose a world city --</option>
              {availableCities.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}, {c.country} ({c.region})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-input"
                value={newStopStartDate}
                onChange={(e) => setNewStopStartDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-input"
                value={newStopEndDate}
                onChange={(e) => setNewStopEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Allocated Budget ($)</label>
            <input
              type="number"
              className="form-input"
              value={newStopBudget}
              onChange={(e) => setNewStopBudget(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setAddStopModalOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" className="btn btn-primary">Add Section</button>
          </div>
        </form>
      </Modal>

      {/* Modal: Activity Catalog & Custom Activity Picker */}
      <Modal
        isOpen={activityModalOpen}
        onClose={() => setActivityModalOpen(false)}
        title="Schedule Activities & Experiences"
        maxWidth="780px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Top: Curated Experiences for this City */}
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={16} style={{ color: 'var(--primary)' }} />
              Curated Highlights & Experiences
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px', maxHeight: '280px', overflowY: 'auto', padding: '4px' }}>
              {catalogActivities.map(act => (
                <ActivityCard
                  key={act.id}
                  activity={act}
                  onSchedule={handleScheduleCatalogActivity}
                />
              ))}
            </div>
          </div>

          {/* Bottom: Custom Activity Creator */}
          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px' }}>
              + Add Custom Traveler Activity
            </h4>
            <form onSubmit={handleScheduleCustomActivity} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Activity Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunset drinks at rooftop bar"
                  className="form-input"
                  value={customActivityTitle}
                  onChange={(e) => setCustomActivityTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Category</label>
                <select
                  className="form-select"
                  value={customActivityCategory}
                  onChange={(e) => setCustomActivityCategory(e.target.value)}
                >
                  <option value="Sightseeing">Sightseeing</option>
                  <option value="Food & Dining">Food & Dining</option>
                  <option value="Adventure">Adventure</option>
                  <option value="Culture">Culture</option>
                  <option value="Relaxation">Relaxation</option>
                </select>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Cost ($)</label>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={customActivityCost}
                  onChange={(e) => setCustomActivityCost(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                Add
              </button>
            </form>
          </div>

          <div style={{ textAlign: 'right', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
            <button
              onClick={() => setActivityModalOpen(false)}
              className="btn btn-primary"
            >
              Done Scheduling
            </button>
          </div>

        </div>
      </Modal>

    </div>
  );
}
