import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  Filter, 
  DollarSign, 
  Clock, 
  Star, 
  Plus, 
  Compass, 
  Check, 
  Tag
} from 'lucide-react';
import { api } from '../services/api';
import { useTrips } from '../context/TripContext';
import { useAuth } from '../context/AuthContext';
import CityCard from '../components/CityCard';
import ActivityCard from '../components/ActivityCard';
import Modal from '../components/Modal';

export default function DiscoverySearchView({ setView, onOpenAuth }) {
  const { isAuthenticated } = useAuth();
  const { trips, showToast } = useTrips();

  const [activeTab, setActiveTab] = useState('cities'); // 'cities' or 'activities'

  // City Search State
  const [cities, setCities] = useState([]);
  const [cityQuery, setCityQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [maxCostIndex, setMaxCostIndex] = useState('5.0');
  const [loadingCities, setLoadingCities] = useState(true);

  // Activity Search State
  const [activities, setActivities] = useState([]);
  const [activityQuery, setActivityQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxActivityPrice, setMaxActivityPrice] = useState('100');
  const [loadingActivities, setLoadingActivities] = useState(false);

  // Add to Trip Modal State
  const [addToTripModalOpen, setAddToTripModalOpen] = useState(false);
  const [selectedItemToAdd, setSelectedItemToAdd] = useState(null); // { type: 'city'|'activity', data: {} }
  const [targetTripId, setTargetTripId] = useState('');
  const [targetStopId, setTargetStopId] = useState('');
  const [targetTripStops, setTargetTripStops] = useState([]);

  useEffect(() => {
    loadCities();
  }, [selectedRegion, maxCostIndex]);

  useEffect(() => {
    if (activeTab === 'activities') {
      loadActivities();
    }
  }, [activeTab, selectedCategory, maxActivityPrice]);

  const loadCities = async () => {
    try {
      setLoadingCities(true);
      const params = {
        query: cityQuery,
        region: selectedRegion !== 'All' ? selectedRegion : undefined,
        maxCost: maxCostIndex !== '5.0' ? maxCostIndex : undefined
      };
      const data = await api.getCities(params);
      setCities(data.cities || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCities(false);
    }
  };

  const loadActivities = async () => {
    try {
      setLoadingActivities(true);
      const params = {
        query: activityQuery,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        maxPrice: maxActivityPrice !== '100' ? maxActivityPrice : undefined
      };
      const data = await api.getActivities(params);
      setActivities(data.activities || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleCitySearchSubmit = (e) => {
    e.preventDefault();
    loadCities();
  };

  const handleActivitySearchSubmit = (e) => {
    e.preventDefault();
    loadActivities();
  };

  const openAddCityModal = (city) => {
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }
    if (trips.length === 0) {
      showToast('Please create a trip first to add this city stop.', 'info');
      setView('create-trip');
      return;
    }
    setSelectedItemToAdd({ type: 'city', data: city });
    setTargetTripId(trips[0]?.id || '');
    setAddToTripModalOpen(true);
  };

  const openAddActivityModal = async (act) => {
    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }
    if (trips.length === 0) {
      showToast('Please create a trip first to schedule this activity.', 'info');
      setView('create-trip');
      return;
    }
    setSelectedItemToAdd({ type: 'activity', data: act });
    setTargetTripId(trips[0]?.id || '');
    // Fetch stops for first trip
    try {
      const tripData = await api.getTrip(trips[0].id);
      setTargetTripStops(tripData.stops || []);
      if (tripData.stops && tripData.stops.length > 0) {
        setTargetStopId(tripData.stops[0].id);
      }
    } catch (e) {
      console.error(e);
    }
    setAddToTripModalOpen(true);
  };

  const handleTripSelectionChange = async (tripId) => {
    setTargetTripId(tripId);
    if (selectedItemToAdd?.type === 'activity') {
      try {
        const tripData = await api.getTrip(tripId);
        setTargetTripStops(tripData.stops || []);
        if (tripData.stops && tripData.stops.length > 0) {
          setTargetStopId(tripData.stops[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleConfirmAddToTrip = async (e) => {
    e.preventDefault();
    if (!targetTripId) return;

    try {
      if (selectedItemToAdd.type === 'city') {
        const city = selectedItemToAdd.data;
        await api.addStop(targetTripId, {
          city_id: city.id,
          allocated_budget: 400,
          accommodation_name: 'Boutique Hotel',
          accommodation_cost: 180,
          transport_mode: 'Flight',
          transport_cost: 70
        });
        showToast(`Added ${city.name} to your trip stops!`);
      } else if (selectedItemToAdd.type === 'activity') {
        const act = selectedItemToAdd.data;
        if (!targetStopId) {
          showToast('Please select a destination stop within your trip.', 'warning');
          return;
        }
        await api.addActivity(targetTripId, targetStopId, {
          catalog_activity_id: act.id,
          custom_title: act.title,
          category: act.category,
          cost: act.estimated_cost,
          duration_minutes: act.duration_minutes,
          location_name: act.city_name || 'City Center',
          notes: act.highlights || ''
        });
        showToast(`Scheduled "${act.title}" into your itinerary!`);
      }
      setAddToTripModalOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Top Title & Dual Mode Switcher (Matching Wireframe Screen 8) */}
      <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">Screen 8: Discovery & Search</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px' }}>
            Explore Cities & Activities
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            Search global destination hubs, discover curated experiences, and add directly to your trip flow
          </p>
        </div>

        {/* Tab Toggle: Cities vs Activities */}
        <div style={{ background: '#e2e8f0', padding: '4px', borderRadius: 'var(--radius-full)', display: 'flex' }}>
          <button
            onClick={() => setActiveTab('cities')}
            className={`btn btn-sm ${activeTab === 'cities' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: 'var(--radius-full)', padding: '6px 18px', fontWeight: 700 }}
          >
            <MapPin size={16} /> City Search
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`btn btn-sm ${activeTab === 'activities' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: 'var(--radius-full)', padding: '6px 18px', fontWeight: 700 }}
          >
            <Sparkles size={16} /> Activity Search
          </button>
        </div>
      </div>

      {/* Mode 1: City Search */}
      {activeTab === 'cities' && (
        <div>
          {/* City Search Bar & Filter Controls (Matching Wireframe Screen 8) */}
          <div className="card-static" style={{ padding: '20px', background: 'white', marginBottom: '28px' }}>
            <form onSubmit={handleCitySearchSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 2fr) 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                
                {/* Search query input */}
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Search Destination</label>
                  <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                    <input
                      type="text"
                      className="form-input"
                      style={{ paddingLeft: '36px', height: '42px' }}
                      placeholder="e.g. Paris, Tokyo, Bali, Rome, Cairo..."
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                    />
                  </div>
                </div>

                {/* Region Filter */}
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Region / Continent</label>
                  <select
                    className="form-select"
                    style={{ height: '42px' }}
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                  >
                    <option value="All">All Continents</option>
                    <option value="Europe">Europe</option>
                    <option value="Asia">Asia</option>
                    <option value="North America">North America</option>
                    <option value="Africa">Africa</option>
                    <option value="Oceania">Oceania</option>
                    <option value="Middle East">Middle East</option>
                  </select>
                </div>

                {/* Cost Index Filter */}
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Max Cost Index: {maxCostIndex <= 2 ? '$ Budget' : maxCostIndex <= 3.5 ? '$$ Moderate' : '$$$ Luxury'}</label>
                  <select
                    className="form-select"
                    style={{ height: '42px' }}
                    value={maxCostIndex}
                    onChange={(e) => setMaxCostIndex(e.target.value)}
                  >
                    <option value="5.0">Any Budget Tier</option>
                    <option value="2.5">$ Budget Friendly (≤ 2.5)</option>
                    <option value="3.8">$$ Moderate Tier (≤ 3.8)</option>
                    <option value="5.0">$$$ Luxury Allowed</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" style={{ height: '42px', padding: '0 20px' }}>
                  <Search size={16} /> Search
                </button>
              </div>
            </form>
          </div>

          {/* Results Grid */}
          {loadingCities ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              Searching world cities...
            </div>
          ) : cities.length === 0 ? (
            <div className="card-static" style={{ padding: '50px', textAlign: 'center', background: 'white' }}>
              <MapPin size={40} style={{ color: 'var(--primary)', margin: '0 auto 12px auto' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Destinations Found</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Try adjusting your search terms or continent filter.
              </p>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px', fontWeight: 600 }}>
                Showing {cities.length} Global Destinations
              </div>
              <div className="grid-destinations">
                {cities.map(city => (
                  <CityCard
                    key={city.id}
                    city={city}
                    onAddToTrip={openAddCityModal}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Activity Search */}
      {activeTab === 'activities' && (
        <div>
          {/* Activity Filters */}
          <div className="card-static" style={{ padding: '20px', background: 'white', marginBottom: '28px' }}>
            <form onSubmit={handleActivitySearchSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 2fr) 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Search Activity / Experience</label>
                  <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                    <input
                      type="text"
                      className="form-input"
                      style={{ paddingLeft: '36px', height: '42px' }}
                      placeholder="e.g. Pasta class, Eiffel Tower, Volcano hike..."
                      value={activityQuery}
                      onChange={(e) => setActivityQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Category</label>
                  <select
                    className="form-select"
                    style={{ height: '42px' }}
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    <option value="Sightseeing">Sightseeing</option>
                    <option value="Culture">Culture</option>
                    <option value="Food & Dining">Food & Dining</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Relaxation">Relaxation</option>
                  </select>
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Max Price: ${maxActivityPrice}</label>
                  <select
                    className="form-select"
                    style={{ height: '42px' }}
                    value={maxActivityPrice}
                    onChange={(e) => setMaxActivityPrice(e.target.value)}
                  >
                    <option value="100">Up to $100</option>
                    <option value="30">Under $30</option>
                    <option value="60">Under $60</option>
                    <option value="150">All Prices (Up to $150)</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" style={{ height: '42px', padding: '0 20px' }}>
                  <Search size={16} /> Search
                </button>
              </div>
            </form>
          </div>

          {/* Activity Results Grid */}
          {loadingActivities ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              Loading experiences catalog...
            </div>
          ) : activities.length === 0 ? (
            <div className="card-static" style={{ padding: '50px', textAlign: 'center', background: 'white' }}>
              <Sparkles size={40} style={{ color: 'var(--primary)', margin: '0 auto 12px auto' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Activities Found</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Try selecting a different category or adjusting budget filters.
              </p>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px', fontWeight: 600 }}>
                Showing {activities.length} Curated Experiences
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                {activities.map(act => (
                  <ActivityCard
                    key={act.id}
                    activity={act}
                    onSchedule={openAddActivityModal}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Item to Existing Trip Modal */}
      <Modal
        isOpen={addToTripModalOpen}
        onClose={() => setAddToTripModalOpen(false)}
        title={selectedItemToAdd?.type === 'city' ? `Add ${selectedItemToAdd.data.name} to Trip` : `Schedule "${selectedItemToAdd?.data.title}"`}
      >
        <form onSubmit={handleConfirmAddToTrip}>
          <div className="form-group">
            <label className="form-label">Select Target Itinerary *</label>
            <select
              className="form-select"
              required
              value={targetTripId}
              onChange={(e) => handleTripSelectionChange(e.target.value)}
            >
              {trips.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.start_date} to {t.end_date})
                </option>
              ))}
            </select>
          </div>

          {selectedItemToAdd?.type === 'activity' && (
            <div className="form-group">
              <label className="form-label">Select Destination Stop Section *</label>
              {targetTripStops.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--danger)' }}>
                  This trip has no city stops yet. Please add a city stop first.
                </p>
              ) : (
                <select
                  className="form-select"
                  required
                  value={targetStopId}
                  onChange={(e) => setTargetStopId(e.target.value)}
                >
                  {targetTripStops.map((s, idx) => (
                    <option key={s.id} value={s.id}>
                      Stop {idx + 1}: {s.city_name} ({s.start_date} → {s.end_date})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
            <button type="button" onClick={() => setAddToTripModalOpen(false)} className="btn btn-ghost">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Confirm & Add
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
