import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Clock, 
  DollarSign, 
  Sparkles, 
  ArrowRight,
  Eye
} from 'lucide-react';
import { useTrips } from '../context/TripContext';
import { api } from '../services/api';

export default function CalendarTimelineView({ onSelectTrip, setView }) {
  const { trips, fetchTrips } = useTrips();

  const [currentDate, setCurrentDate] = useState(new Date(2026, 8, 1)); // September 2026 for sample trip
  const [selectedDay, setSelectedDay] = useState(10);
  const [detailedEvents, setDetailedEvents] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  useEffect(() => {
    if (trips.length > 0 && !selectedTripId) {
      setSelectedTripId(trips[0].id);
    }
  }, [trips, selectedTripId]);

  useEffect(() => {
    if (selectedTripId) {
      loadTripAgenda(selectedTripId);
    }
  }, [selectedTripId]);

  const loadTripAgenda = async (tripId) => {
    try {
      const data = await api.getTrip(tripId);
      if (data && data.stops) {
        // Collect all day events
        const events = [];
        data.stops.forEach(stop => {
          events.push({
            date: stop.start_date,
            title: `Arrive in ${stop.city_name}`,
            type: 'transport',
            city: stop.city_name,
            cost: stop.transport_cost,
            details: `${stop.transport_mode} to ${stop.city_name}. Stay: ${stop.accommodation_name}`
          });

          if (stop.activities) {
            stop.activities.forEach(act => {
              events.push({
                date: act.scheduled_date || stop.start_date,
                title: act.custom_title,
                type: 'activity',
                category: act.category,
                time: act.time_slot,
                city: stop.city_name,
                cost: act.cost,
                details: act.notes || act.location_name
              });
            });
          }
        });
        setDetailedEvents(events);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Check if a day has any trip events
  const getEventsForDay = (dayNum) => {
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    return detailedEvents.filter(e => e.date === formattedDate);
  };

  const selectedDayFormatted = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
  const selectedDayEvents = getEventsForDay(selectedDay);

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Title & Trip Switcher (Matching Wireframe Screen 11) */}
      <div className="flex-between" style={{ marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">Screen 11: Trip Calendar & Timeline</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px' }}>
            Calendar & Schedule Flow
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            Visualize your daily journey flow, activities, and transport check-ins
          </p>
        </div>

        {/* Trip Selector Dropdown */}
        {trips.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Trip:</span>
            <select
              className="form-select"
              style={{ width: '280px', fontWeight: 600 }}
              value={selectedTripId}
              onChange={(e) => setSelectedTripId(e.target.value)}
            >
              {trips.map(t => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) 340px', gap: '30px', alignItems: 'start' }}>
        
        {/* Left: Monthly Calendar Component Grid (Matching Wireframe Screen 11) */}
        <div className="card-static" style={{ padding: '28px', background: 'white' }}>
          
          {/* Calendar Month Header */}
          <div className="flex-between" style={{ marginBottom: '20px' }}>
            <button onClick={prevMonth} className="btn btn-outline btn-sm" style={{ padding: '6px 12px' }}>
              <ChevronLeft size={16} /> Prev
            </button>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
              {monthNames[month]} {year}
            </h3>

            <button onClick={nextMonth} className="btn btn-outline btn-sm" style={{ padding: '6px 12px' }}>
              Next <ChevronRight size={16} />
            </button>
          </div>

          {/* Weekday Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', marginBottom: '8px' }}>
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
              <div key={d} style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', padding: '6px 0' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Days Matrix */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
            {/* Blank offset days */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`blank-${i}`} style={{ height: '70px', background: '#f8fafc', borderRadius: '8px', opacity: 0.3 }} />
            ))}

            {/* Days in Month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const isSelected = selectedDay === dayNum;
              const dayEvents = getEventsForDay(dayNum);
              const hasEvents = dayEvents.length > 0;

              return (
                <div
                  key={dayNum}
                  onClick={() => setSelectedDay(dayNum)}
                  style={{
                    minHeight: '75px',
                    padding: '8px',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid var(--primary)' : '1px solid #e2e8f0',
                    background: isSelected ? 'var(--primary-light)' : (hasEvents ? '#fffaf5' : 'white'),
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      fontWeight: isSelected ? 800 : (hasEvents ? 700 : 500),
                      fontSize: '0.85rem',
                      color: isSelected ? 'var(--primary)' : 'var(--text-main)'
                    }}>
                      {dayNum}
                    </span>
                    {hasEvents && (
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)' }} />
                    )}
                  </div>

                  {/* Day Event Preview Pills */}
                  {hasEvents && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                      {dayEvents.slice(0, 2).map((ev, idx) => (
                        <div
                          key={idx}
                          style={{
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            padding: '2px 4px',
                            borderRadius: '4px',
                            background: ev.type === 'transport' ? '#e0f2fe' : '#fed7aa',
                            color: ev.type === 'transport' ? '#0369a1' : '#c2410c',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>+{dayEvents.length - 2} more</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

        {/* Right: Expandable Day Views / Daily Agenda Inspector (Matching Wireframe Screen 11) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="card-static" style={{ padding: '24px', background: 'white' }}>
            <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '16px' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                Day Inspector
              </span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '4px' }}>
                Agenda for {monthNames[month]} {selectedDay}, {year}
              </h3>
            </div>

            {selectedDayEvents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)' }}>
                <CalendarIcon size={32} style={{ color: '#cbd5e1', margin: '0 auto 8px auto' }} />
                <p style={{ fontSize: '0.85rem' }}>No events or activities scheduled for this date.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {selectedDayEvents.map((ev, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      background: '#f8fafc',
                      borderLeft: `4px solid ${ev.type === 'transport' ? 'var(--secondary)' : 'var(--primary)'}`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className="badge" style={{ fontSize: '0.65rem', padding: '2px 6px', background: ev.type === 'transport' ? '#e0f2fe' : 'var(--primary-light)', color: ev.type === 'transport' ? 'var(--secondary)' : 'var(--primary)' }}>
                        {ev.type === 'transport' ? 'Transport / Arrival' : (ev.category || 'Activity')}
                      </span>
                      {ev.cost > 0 && (
                        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)' }}>
                          ${ev.cost}
                        </span>
                      )}
                    </div>

                    <h5 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '6px 0 2px 0' }}>
                      {ev.title}
                    </h5>

                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><MapPin size={11} /> {ev.city}</span>
                      {ev.time && <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={11} /> {ev.time}</span>}
                    </div>

                    {ev.details && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {ev.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {selectedTripId && (
              <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
                <button
                  onClick={() => onSelectTrip(selectedTripId)}
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%' }}
                >
                  <Eye size={14} /> Open Full Itinerary
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
