import React from 'react';
import { Clock, Star, Plus, DollarSign, Tag, CheckCircle2 } from 'lucide-react';

export default function ActivityCard({ activity, onSchedule, isAlreadyScheduled = false }) {
  const formatDuration = (mins) => {
    const hours = Math.floor(mins / 60);
    const m = mins % 60;
    if (hours > 0 && m > 0) return `${hours}h ${m}m`;
    if (hours > 0) return `${hours} hrs`;
    return `${mins} mins`;
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'Sightseeing': return 'badge-primary';
      case 'Culture': return 'badge-info';
      case 'Food & Dining': return 'badge-warning';
      case 'Adventure': return 'badge-success';
      case 'Relaxation': return 'badge-dark';
      default: return 'badge-primary';
    }
  };

  return (
    <div className="card-static" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
      {/* Activity Image */}
      <div style={{ position: 'relative', height: '150px', overflow: 'hidden', background: '#cbd5e1' }}>
        <img
          src={activity.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&auto=format&fit=crop&q=80'}
          alt={activity.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
          <span className={`badge ${getCategoryColor(activity.category)}`}>
            {activity.category}
          </span>
        </div>
        <div style={{
          position: 'absolute',
          bottom: '8px',
          right: '10px',
          background: 'rgba(0, 0, 0, 0.75)',
          color: '#fbbf24',
          borderRadius: '6px',
          padding: '2px 6px',
          fontSize: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontWeight: 700
        }}>
          <Star size={12} fill="#fbbf24" />
          <span>{activity.rating || 4.8}</span>
        </div>
      </div>

      {/* Card Content */}
      <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px', lineHeight: 1.3 }}>
          {activity.title}
        </h4>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '10px', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {activity.description}
        </p>

        {activity.highlights && (
          <div style={{ background: 'var(--bg-main)', padding: '6px 8px', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Highlights:</span> {activity.highlights}
          </div>
        )}

        {/* Footer info & action */}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-light)', paddingTop: '10px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--primary)' }}>
              ${activity.estimated_cost}
            </span>
            <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={11} /> {formatDuration(activity.duration_minutes)}
            </span>
          </div>

          {onSchedule && (
            <button
              onClick={() => onSchedule(activity)}
              disabled={isAlreadyScheduled}
              className={`btn btn-sm ${isAlreadyScheduled ? 'btn-outline' : 'btn-primary'}`}
              style={{ padding: '5px 10px', fontSize: '0.785rem' }}
            >
              {isAlreadyScheduled ? (
                <>
                  <CheckCircle2 size={13} style={{ color: 'var(--accent)' }} /> Added
                </>
              ) : (
                <>
                  <Plus size={13} /> Schedule
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
