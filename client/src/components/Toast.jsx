import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useTrips } from '../context/TripContext';

export default function Toast() {
  const { toast, setToast } = useTrips();

  if (!toast) return null;

  const isError = toast.type === 'error';
  const isWarning = toast.type === 'warning';
  const isInfo = toast.type === 'info';

  let bgColor = '#ecfdf5';
  let borderColor = '#10b981';
  let textColor = '#065f46';
  let IconComponent = CheckCircle2;

  if (isError) {
    bgColor = '#fef2f2';
    borderColor = '#ef4444';
    textColor = '#991b1b';
    IconComponent = AlertCircle;
  } else if (isWarning) {
    bgColor = '#fffbeb';
    borderColor = '#f59e0b';
    textColor = '#92400e';
    IconComponent = AlertCircle;
  } else if (isInfo) {
    bgColor = '#f0f9ff';
    borderColor = '#0284c7';
    textColor = '#075985';
    IconComponent = Info;
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        background: bgColor,
        border: `1.5px solid ${borderColor}`,
        borderRadius: '14px',
        padding: '14px 20px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        maxWidth: '420px',
        animation: 'slideInRight 0.3s ease-out',
        color: textColor,
        fontWeight: 500,
        fontSize: '0.925rem'
      }}
    >
      <IconComponent size={22} style={{ flexShrink: 0, color: borderColor }} />
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        onClick={() => setToast(null)}
        style={{
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          color: textColor,
          padding: '2px',
          display: 'flex',
          alignItems: 'center',
          opacity: 0.7
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
