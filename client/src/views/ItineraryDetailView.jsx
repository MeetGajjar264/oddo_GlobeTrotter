import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  MapPin, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  Circle, 
  Share2, 
  Download, 
  Plus, 
  Edit3, 
  Hotel, 
  Plane, 
  Sparkles, 
  ArrowLeft,
  FileText,
  TrendingUp,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { api } from '../services/api';
import { useTrips } from '../context/TripContext';
import BudgetChart from '../components/BudgetChart';
import InteractiveMap from '../components/InteractiveMap';
import Modal from '../components/Modal';

export default function ItineraryDetailView({ tripId, onEditBuilder, onBack }) {
  const { showToast, triggerConfetti } = useTrips();

  const [tripData, setTripData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeViewMode, setActiveViewMode] = useState('timeline'); // 'timeline', 'budget', 'map'

  // Log expense modal
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expenseCategory, setExpenseCategory] = useState('Meals');
  const [expenseDescription, setExpenseDescription] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadDetails();
  }, [tripId]);

  const loadDetails = async () => {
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

  const toggleActivityComplete = async (activity) => {
    try {
      const updatedStatus = activity.is_completed ? 0 : 1;
      await api.updateActivity(tripId, activity.id, { is_completed: updatedStatus });
      if (updatedStatus === 1) {
        triggerConfetti();
        showToast(`Completed "${activity.custom_title}"! 🎉`);
      }
      loadDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expenseDescription || !expenseAmount) return;

    try {
      await api.addExpense(tripId, {
        category: expenseCategory,
        description: expenseDescription.trim(),
        amount: parseFloat(expenseAmount),
        expense_date: expenseDate
      });
      showToast('Expense logged successfully!');
      setExpenseModalOpen(false);
      setExpenseDescription('');
      setExpenseAmount('');
      loadDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await api.deleteExpense(tripId, expenseId);
      showToast('Expense deleted.');
      loadDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExportJSON = () => {
    window.open(`/api/export/trips/${tripId}/json`, '_blank');
  };

  const handleExportICal = () => {
    window.open(`/api/export/trips/${tripId}/ical`, '_blank');
  };

  if (loading || !tripData) {
    return (
      <div className="container" style={{ padding: '60px 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading Itinerary Details...</p>
      </div>
    );
  }

  const { trip, stops = [], expenses = [], financials } = tripData;

  // Calculate days difference
  const startD = new Date(trip.start_date);
  const endD = new Date(trip.end_date);
  const totalDays = Math.max(1, Math.round((endD - startD) / 86400000) + 1);

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Back button & top bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <button
          onClick={onBack}
          className="btn btn-ghost btn-sm"
          style={{ padding: '6px 12px' }}
        >
          <ArrowLeft size={16} /> Back to Trips
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => onEditBuilder(trip.id)}
            className="btn btn-outline btn-sm"
          >
            <Edit3 size={15} /> Open Itinerary Builder
          </button>
          
          <button
            onClick={handleExportICal}
            className="btn btn-outline btn-sm"
            title="Add to Google/Apple Calendar (.ics)"
          >
            <Calendar size={15} /> Export iCal
          </button>

          <button
            onClick={handleExportJSON}
            className="btn btn-outline btn-sm"
            title="Download JSON format"
          >
            <Download size={15} /> JSON
          </button>
        </div>
      </div>

      {/* Hero Trip Banner */}
      <div 
        style={{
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
        }}
      >
        <div style={{ position: 'absolute', top: '20px', right: '20px', display: 'flex', gap: '8px' }}>
          {trip.is_public === 1 && (
            <span className="badge badge-info" style={{ background: 'rgba(2, 132, 199, 0.85)', backdropFilter: 'blur(4px)', color: 'white' }}>
              Public Community Plan
            </span>
          )}
          <span className="badge badge-dark" style={{ background: 'rgba(0,0,0,0.7)' }}>
            {trip.status.toUpperCase()}
          </span>
        </div>

        <div style={{ maxWidth: '750px' }}>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '8px' }}>
            {trip.title}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '0.925rem', color: '#e2e8f0', marginBottom: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={16} style={{ color: '#fb923c' }} />
              {trip.start_date} → {trip.end_date} ({totalDays} Days)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={16} style={{ color: '#38bdf8' }} />
              {stops.length} Destination Stops
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#4ade80' }}>
              <DollarSign size={16} />
              ${trip.total_budget.toLocaleString()} Total Budget
            </span>
          </div>

          <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.5 }}>
            {trip.description}
          </p>
        </div>
      </div>

      {/* View Mode Switcher Pills (Matching Wireframe Screen 9: Day-wise physical activity, Budget section, Interactive Route Map) */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px', marginBottom: '28px' }}>
        <button
          onClick={() => setActiveViewMode('timeline')}
          className={`btn btn-sm ${activeViewMode === 'timeline' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ borderRadius: 'var(--radius-full)', padding: '8px 20px', fontWeight: 700 }}
        >
          <Calendar size={16} /> Itinerary Day-Wise Timeline
        </button>

        <button
          onClick={() => setActiveViewMode('budget')}
          className={`btn btn-sm ${activeViewMode === 'budget' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ borderRadius: 'var(--radius-full)', padding: '8px 20px', fontWeight: 700 }}
        >
          <DollarSign size={16} /> Trip Budget & Cost Breakdown
        </button>

        <button
          onClick={() => setActiveViewMode('map')}
          className={`btn btn-sm ${activeViewMode === 'map' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ borderRadius: 'var(--radius-full)', padding: '8px 20px', fontWeight: 700 }}
        >
          <MapPin size={16} /> Route Map
        </button>
      </div>

      {/* Mode 1: Itinerary Day-Wise Timeline (Matching Wireframe Screen 9) */}
      {activeViewMode === 'timeline' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 320px', gap: '30px', alignItems: 'start' }}>
          
          {/* Left: Stops & Day-by-Day Activity Schedule */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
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
                {/* City Stop Header Banner */}
                <div style={{
                  padding: '20px',
                  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                  color: 'white',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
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
                      {sIdx + 1}
                    </span>
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>
                        {stop.city_name}, {stop.city_country}
                      </h3>
                      <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        {stop.start_date} → {stop.end_date} • Stay: {stop.accommodation_name || 'Boutique Hotel'}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span className="badge badge-primary" style={{ background: 'rgba(249, 115, 22, 0.2)', color: '#fb923c' }}>
                      ${stop.allocated_budget || 500} Allocated
                    </span>
                  </div>
                </div>

                {/* Stay & Transport summary pill */}
                <div style={{ padding: '12px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Hotel size={15} style={{ color: 'var(--primary)' }} />
                    <strong>Accommodation:</strong> {stop.accommodation_name || 'TBD'} (${stop.accommodation_cost || 0})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Plane size={15} style={{ color: 'var(--secondary)' }} />
                    <strong>Transport:</strong> {stop.transport_mode || 'Train'} (${stop.transport_cost || 0})
                  </span>
                </div>

                {/* Scheduled Physical Activity Blocks */}
                <div style={{ padding: '20px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '14px', color: 'var(--text-main)' }}>
                    Physical Activities & Sightseeing
                  </h4>

                  {(!stop.activities || stop.activities.length === 0) ? (
                    <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      No activities scheduled for this stop yet. Click "Open Itinerary Builder" to schedule experiences.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {stop.activities.map((act, aIdx) => (
                        <div
                          key={act.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            background: act.is_completed ? '#f0fdf4' : '#ffffff',
                            border: `1.5px solid ${act.is_completed ? '#bbf7d0' : '#e2e8f0'}`,
                            transition: 'all 0.2s ease'
                          }}
                        >
                          {/* Checkbox */}
                          <button
                            onClick={() => toggleActivityComplete(act)}
                            style={{
                              border: 'none',
                              background: 'none',
                              cursor: 'pointer',
                              color: act.is_completed ? '#16a34a' : '#94a3b8',
                              padding: 0
                            }}
                            title={act.is_completed ? "Mark as Incomplete" : "Mark as Completed"}
                          >
                            {act.is_completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                          </button>

                          {/* Details */}
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                                {act.category}
                              </span>
                              <h5 style={{
                                fontSize: '0.95rem',
                                fontWeight: 700,
                                color: act.is_completed ? '#16a34a' : 'var(--text-main)',
                                textDecoration: act.is_completed ? 'line-through' : 'none'
                              }}>
                                {act.custom_title}
                              </h5>
                            </div>

                            <div style={{ display: 'flex', gap: '14px', fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Clock size={12} /> {act.time_slot || '10:00 AM'} ({Math.round(act.duration_minutes / 60)}h)
                              </span>
                              {act.location_name && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <MapPin size={12} /> {act.location_name}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Cost */}
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--primary)' }}>
                              ${act.cost}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>

          {/* Right: Quick Budget Sidebar & Real-Time Expense Tracker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Budget snapshot widget */}
            <div className="card-static" style={{ padding: '20px', background: 'white' }}>
              <div className="flex-between" style={{ marginBottom: '12px' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <DollarSign size={16} style={{ color: 'var(--accent)' }} /> Budget Snapshot
                </h4>
                <button
                  onClick={() => setExpenseModalOpen(true)}
                  className="btn btn-primary btn-sm"
                  style={{ padding: '4px 10px', fontSize: '0.785rem' }}
                >
                  <Plus size={13} /> Log Expense
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)' }}>Total Allocated:</span>
                  <span style={{ fontWeight: 700 }}>${financials?.totalBudget?.toLocaleString()}</span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)' }}>Planned / Logged:</span>
                  <span style={{ fontWeight: 700, color: financials?.isOverBudget ? 'var(--danger)' : 'var(--accent)' }}>
                    ${(financials?.totalSpent > 0 ? financials.totalSpent : financials?.plannedTotal)?.toLocaleString()}
                  </span>
                </div>
                <div className="flex-between" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Remaining:</span>
                  <span style={{ fontWeight: 800, color: financials?.remainingBudget < 0 ? 'var(--danger)' : 'var(--text-main)' }}>
                    ${(financials?.totalBudget - (financials?.totalSpent > 0 ? financials.totalSpent : financials?.plannedTotal))?.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Logged Expenses List */}
            <div className="card-static" style={{ padding: '20px', background: 'white' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px' }}>
                Recent Expenses Logged ({expenses.length})
              </h4>

              {expenses.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
                  No extra expenses logged yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                  {expenses.map(exp => (
                    <div key={exp.id} className="flex-between" style={{ padding: '8px 10px', background: '#f8fafc', borderRadius: '8px', fontSize: '0.8rem' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{exp.description}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{exp.category} • {exp.expense_date}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>${exp.amount}</span>
                        <button
                          onClick={() => handleDeleteExpense(exp.id)}
                          style={{ border: 'none', background: 'none', color: '#94a3b8', cursor: 'pointer', padding: '2px' }}
                          title="Delete expense"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* Mode 2: Budget & Cost Breakdown Screen (Matching Wireframe Screen 9) */}
      {activeViewMode === 'budget' && (
        <div className="card-static" style={{ padding: '28px', background: 'white' }}>
          <div className="flex-between" style={{ marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Financial Cost Breakdown</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Detailed estimation by Transport, Stay, Activities, and Meals
              </p>
            </div>
            <button
              onClick={() => setExpenseModalOpen(true)}
              className="btn btn-primary"
            >
              <Plus size={16} /> Log New Expense
            </button>
          </div>

          <BudgetChart financials={financials} daysCount={totalDays} />
        </div>
      )}

      {/* Mode 3: Interactive Map */}
      {activeViewMode === 'map' && (
        <div>
          <InteractiveMap stops={stops} tripTitle={trip.title} />
        </div>
      )}

      {/* Modal: Log Expense */}
      <Modal
        isOpen={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title="Record Trip Expense"
      >
        <form onSubmit={handleAddExpense}>
          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              className="form-select"
              value={expenseCategory}
              onChange={(e) => setExpenseCategory(e.target.value)}
            >
              <option value="Meals">Meals & Dining</option>
              <option value="Transport">Transport / Tickets</option>
              <option value="Stay">Hotel / Stay</option>
              <option value="Activities">Activities & Tours</option>
              <option value="Shopping">Shopping & Souvenirs</option>
              <option value="Other">Other Expenses</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Expense Description *</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g. Michelin Bistro Chez Janou dinner"
              value={expenseDescription}
              onChange={(e) => setExpenseDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Amount (USD $) *</label>
              <input
                type="number"
                required
                min="0.1"
                step="0.1"
                className="form-input"
                placeholder="e.g. 75"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date *</label>
              <input
                type="date"
                required
                className="form-input"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setExpenseModalOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" className="btn btn-primary">Save Expense</button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
