import React, { useRef, useEffect } from 'react';
import { MapPin, Plane, Navigation, Compass } from 'lucide-react';

export default function InteractiveMap({ stops = [], tripTitle = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw background map grid
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Subtle grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (!stops || stops.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '14px Plus Jakarta Sans';
      ctx.textAlign = 'center';
      ctx.fillText('Add destination stops to view interactive route visualization', width / 2, height / 2);
      return;
    }

    // Map latitude and longitude to canvas coordinates
    // Approximate bounding box with padding
    const lats = stops.map(s => s.latitude || 40);
    const lngs = stops.map(s => s.longitude || 0);

    const minLat = Math.min(...lats) - 10;
    const maxLat = Math.max(...lats) + 10;
    const minLng = Math.min(...lngs) - 15;
    const maxLng = Math.max(...lngs) + 15;

    const latRange = Math.max(maxLat - minLat, 15);
    const lngRange = Math.max(maxLng - minLng, 25);

    const points = stops.map(s => {
      const lat = s.latitude || 40;
      const lng = s.longitude || 0;
      const x = ((lng - minLng) / lngRange) * (width - 160) + 80;
      // Invert Y because latitude increases northward
      const y = height - (((lat - minLat) / latRange) * (height - 120) + 60);
      return { x, y, stop: s };
    });

    // Draw connecting route curves
    if (points.length > 1) {
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = '#f97316';

      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];

        // Draw curved bezier arc
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2 - 35;

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(midX, midY, p2.x, p2.y);
        ctx.stroke();

        // Draw midpoint transport icon text
        ctx.fillStyle = '#38bdf8';
        ctx.font = '11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`✈ ${p2.stop.transport_mode || 'Travel'}`, midX, midY - 6);
      }
      ctx.setLineDash([]);
    }

    // Draw Stop Nodes
    points.forEach((p, idx) => {
      // Glowing outer circle
      const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 22);
      grad.addColorStop(0, 'rgba(249, 115, 22, 0.8)');
      grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
      ctx.fill();

      // Inner pin circle
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Stop number
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Plus Jakarta Sans';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), p.x, p.y);

      // City Label Box
      const cityName = p.stop.city_name || `Stop ${idx + 1}`;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
      ctx.roundRect ? ctx.roundRect(p.x - 50, p.y + 18, 100, 24, 6) : ctx.fillRect(p.x - 50, p.y + 18, 100, 24);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px Outfit, sans-serif';
      ctx.fillText(cityName, p.x, p.y + 30);
    });

  }, [stops]);

  return (
    <div style={{ background: '#0f172a', borderRadius: '16px', border: '1px solid #1e293b', overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', top: '14px', left: '16px', zIndex: 10, display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
        <Compass size={18} style={{ color: '#f97316' }} />
        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Interactive Multi-City Route Plan</span>
      </div>

      <div style={{ position: 'absolute', top: '14px', right: '16px', zIndex: 10, display: 'flex', gap: '6px' }}>
        <span className="badge badge-dark" style={{ border: '1px solid #334155', color: '#38bdf8' }}>
          {stops.length} Connected Stops
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={780}
        height={320}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      />
    </div>
  );
}
