import React, { useState, useEffect } from 'react';
import { Plus, Calendar, DollarSign, Image as ImageIcon, MapPin, Sparkles, Check, ArrowRight, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useTrips } from '../context/TripContext';

export default function CreateTripView({ onTripCreated, onCancel }) {
  const { showToast, triggerConfetti } = useTrips();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
  const [totalBudget, setTotalBudget] = useState(2500);
  const [coverImage, setCoverImage] = useState('https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000&auto=format&fit=crop&q=80');

  // Cities selection & catalog
  const [availableCities, setAvailableCities] = useState([]);
  const [selectedCityIds, setSelectedCityIds] = useState(['city_paris', 'city_rome']);
  const [suggestedActivities, setSuggestedActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  // Preset covers
  const presetCovers = [
    { label: 'Paris / Europe', url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000&auto=format&fit=crop&q=80' },
    { label: 'Tokyo / Neon', url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1000&auto=format&fit=crop&q=80' },
    { label: 'Bali / Tropical', url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1000&auto=format&fit=crop&q=80' },
    { label: 'Rome / Ancient', url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1000&auto=format&fit=crop&q=80' },
    { label: 'New York / Skyline', url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1000&auto=format&fit=crop&q=80' },
    { label: 'Sydney / Harbor', url: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=1000&auto=format&fit=crop&q=80' },
  ];

  useEffect(() => {
    loadCities();
  }, []);

  useEffect(() => {
    if (selectedCityIds.length > 0) {
      loadActivitiesForSelectedCities();
    }
  }, [selectedCityIds]);

  const loadCities = async () => {
    try {
      const data = await api.getCities();
      setAvailableCities(data.cities || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadActivitiesForSelectedCities = async () => {
    try {
      const firstCity = selectedCityIds[0];
      const data = await api.getActivities({ city_id: firstCity });
      setSuggestedActivities(data.activities ? data.activities.slice(0, 6) : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleCity = (cityId) => {
    if (selectedCityIds.includes(cityId)) {
      if (selectedCityIds.length === 1) {
        showToast('Please keep at least one destination stop for your itinerary.', 'warning');
        return;
      }
      setSelectedCityIds(selectedCityIds.filter(id => id !== cityId));
    } else {
      setSelectedCityIds([...selectedCityIds, cityId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) {
      showToast('Please enter a trip name.', 'warning');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      showToast('End date cannot be earlier than start date.', 'warning');
      return;
    }

    if (selectedCityIds.length === 0) {
      showToast('Please select at least one destination city stop.', 'warning');
      return;
    }

    setLoading(true);
    try {
      // Build stops payload with distributed dates
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(endDate).getTime();
      const totalDays = Math.max(1, Math.round((endMs - startMs) / 86400000));
      const daysPerStop = Math.max(1, Math.floor(totalDays / selectedCityIds.length));

      const stops = selectedCityIds.map((cityId, idx) => {
        const stopStart = new Date(startMs + idx * daysPerStop * 86400000).toISOString().split('T')[0];
        const isLast = idx === selectedCityIds.length - 1;
        const stopEnd = isLast ? endDate : new Date(startMs + (idx + 1) * daysPerStop * 86400000).toISOString().split('T')[0];

        return {
          city_id: cityId,
          start_date: stopStart,
          end_date: stopEnd,
          allocated_budget: Math.round(totalBudget / selectedCityIds.length),
          accommodation_name: 'Boutique Hotel / Resort',
          accommodation_cost: Math.round((totalBudget / selectedCityIds.length) * 0.4),
          transport_mode: idx === 0 ? 'Flight' : 'Train / Flight',
          transport_cost: Math.round((totalBudget / selectedCityIds.length) * 0.2),
          notes: 'Pre-planned multi-city stop.'
        };
      });

      const payload = {
        title: title.trim(),
        description: description.trim() || `Exciting ${totalDays}-day journey across ${selectedCityIds.length} cities.`,
        start_date: startDate,
        end_date: endDate,
        total_budget: parseFloat(totalBudget) || 1500,
        cover_image: coverImage,
        stops
      };

      const res = await api.createTrip(payload);
      triggerConfetti();
      showToast('Trip created successfully! Now configure your day-by-day itinerary.');
      if (onTripCreated) onTripCreated(res.trip.id);
    } catch (err) {
      showToast(err.message || 'Error creating trip', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '30px 1.5rem 60px 1.5rem' }}>
      
      {/* Top Banner / Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Create a New Trip</h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
          Step 1: Set your journey details, travel dates, budget, and destination stops
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 340px', gap: '30px', alignItems: 'start' }}>
          
          {/* Left Column: Form Details (Matching Wireframe Screen 4) */}
          <div className="card-static" style={{ padding: '28px', background: 'white' }}>
            
            {/* Trip Name */}
            <div className="form-group">
              <label className="form-label">Trip Name *</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="e.g. Grand European Odyssey 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ fontSize: '1.05rem', fontWeight: 600 }}
              />
            </div>

            {/* Travel Dates */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Start Date *</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={17} style={{ position: 'absolute', left: '12px', top: '14px', color: '#94a3b8' }} />
                  <input
                    type="date"
                    required
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">End Date *</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={17} style={{ position: 'absolute', left: '12px', top: '14px', color: '#94a3b8' }} />
                  <input
                    type="date"
                    required
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Total Budget */}
            <div className="form-group">
              <label className="form-label">Total Estimated Budget (USD $) *</label>
              <div style={{ position: 'relative' }}>
                <DollarSign size={17} style={{ position: 'absolute', left: '12px', top: '14px', color: '#10b981' }} />
                <input
                  type="number"
                  required
                  min="100"
                  step="50"
                  className="form-input"
                  style={{ paddingLeft: '38px', fontWeight: 700 }}
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(e.target.value)}
                />
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Trip Description / Notes</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="Describe your travel goals, companions, wishlist landmarks, or packing notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Select Destination Stops (Multi-city) */}
            <div className="form-group" style={{ marginTop: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>
                  Select Destination Stops ({selectedCityIds.length} chosen) *
                </label>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Click to select / unselect
                </span>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                gap: '10px',
                maxHeight: '220px',
                overflowY: 'auto',
                padding: '8px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid var(--border-light)'
              }}>
                {availableCities.map(city => {
                  const isSelected = selectedCityIds.includes(city.id);
                  const orderIdx = selectedCityIds.indexOf(city.id) + 1;

                  return (
                    <div
                      key={city.id}
                      onClick={() => handleToggleCity(city.id)}
                      style={{
                        padding: '10px',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                        background: isSelected ? 'var(--primary-light)' : 'white',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      {isSelected && (
                        <div style={{
                          position: 'absolute',
                          top: '6px',
                          right: '6px',
                          background: 'var(--primary)',
                          color: 'white',
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {orderIdx}
                        </div>
                      )}
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                        {city.name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {city.country}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Suggested Activities for Selected City (Matching Wireframe Screen 4) */}
            {suggestedActivities.length > 0 && (
              <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-light)', paddingTop: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                  <Sparkles size={16} style={{ color: 'var(--primary)' }} />
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                    Suggested Activities for your route
                  </h4>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
                  {suggestedActivities.slice(0, 4).map(act => (
                    <div key={act.id} style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                        {act.title}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                        <span className="badge badge-primary" style={{ padding: '2px 6px', fontSize: '0.65rem' }}>{act.category}</span>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${act.estimated_cost}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px' }}>
              <button
                type="button"
                onClick={onCancel}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-lg"
              >
                {loading ? 'Creating Itinerary...' : 'Save & Build Itinerary'} <ArrowRight size={18} />
              </button>
            </div>

          </div>

          {/* Right Column: Cover Image Selector & Summary Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div className="card-static" style={{ padding: '20px', background: 'white' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ImageIcon size={16} style={{ color: 'var(--primary)' }} /> Trip Cover Image
              </h3>

              {/* Preview */}
              <div style={{ height: '160px', borderRadius: '12px', overflow: 'hidden', marginBottom: '14px', position: 'relative' }}>
                <img
                  src={coverImage}
                  alt="Cover Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Presets */}
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Choose from Presets:</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '14px' }}>
                {presetCovers.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    style={{
                      height: '45px',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      border: coverImage === preset.url ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                      padding: 0,
                      cursor: 'pointer'
                    }}
                  >
                    <img src={preset.url} alt={preset.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>

              {/* Custom Image URL input */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.785rem' }}>Or Custom Photo URL:</label>
                <input
                  type="url"
                  className="form-input"
                  style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                  placeholder="https://images.unsplash.com/..."
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                />
              </div>
            </div>

            {/* Quick Trip Blueprint Summary */}
            <div className="card-static" style={{ padding: '20px', background: '#fffaf5', border: '1.5px dashed #fed7aa' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ea580c', marginBottom: '10px' }}>
                Itinerary Blueprint
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.825rem', color: '#9a3412' }}>
                <li>• <strong>{selectedCityIds.length} Multi-City Stops</strong> allocated</li>
                <li>• <strong>${Math.round(totalBudget / Math.max(1, selectedCityIds.length))}</strong> avg budget per stop</li>
                <li>• Flexible day-wise activity scheduling in next step</li>
              </ul>
            </div>

          </div>

        </div>
      </form>

    </div>
  );
}
