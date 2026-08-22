import React from 'react';
import { PlaneTakeoff, Heart, Globe, ShieldCheck, Sparkles } from 'lucide-react';

export default function Footer({ setView }) {
  return (
    <footer style={{ background: '#0f172a', color: '#94a3b8', borderTop: '1px solid #1e293b', marginTop: '80px', padding: '60px 0 30px 0' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '40px', marginBottom: '50px' }}>
          
          {/* Col 1: Brand & Mission */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', color: 'white' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <PlaneTakeoff size={20} />
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 800 }}>
                Globe<span style={{ color: '#f97316' }}>Trotter</span>
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.6', color: '#94a3b8' }}>
              Empowering personalized travel planning with interactive multi-city itineraries, smart budget calculations, and community collaboration.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 style={{ color: 'white', fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Platform
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
              <li>
                <button onClick={() => setView('home')} style={{ color: '#cbd5e1', hover: { color: 'white' } }}>
                  Dashboard Hub
                </button>
              </li>
              <li>
                <button onClick={() => setView('create-trip')} style={{ color: '#cbd5e1' }}>
                  Plan New Trip
                </button>
              </li>
              <li>
                <button onClick={() => setView('discover')} style={{ color: '#cbd5e1' }}>
                  Discover Cities & Activities
                </button>
              </li>
              <li>
                <button onClick={() => setView('community')} style={{ color: '#cbd5e1' }}>
                  Community Itineraries
                </button>
              </li>
              <li>
                <button onClick={() => setView('calendar')} style={{ color: '#cbd5e1' }}>
                  Timeline & Calendar
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Tech & Features */}
          <div>
            <h4 style={{ color: 'white', fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Architecture
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem', color: '#cbd5e1' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={16} style={{ color: '#10b981' }} /> Relational SQLite DB
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} style={{ color: '#f59e0b' }} /> Dynamic Data & REST APIs
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Globe size={16} style={{ color: '#0284c7' }} /> Multi-City Route Routing
              </li>
            </ul>
          </div>

          {/* Col 4: Hackathon Badge */}
          <div>
            <h4 style={{ color: 'white', fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Odoo Hackathon 2026
            </h4>
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: '#f97316', fontWeight: 700, fontSize: '0.9rem' }}>
                <span>GlobeTrotter Challenge</span>
              </div>
              <p style={{ fontSize: '0.785rem', color: '#94a3b8', lineHeight: 1.5 }}>
                Built with precision according to all 13 wireframe screens, relational data models, and dynamic budget tracking.
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div style={{ borderTop: '1px solid #1e293b', paddingTop: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', fontSize: '0.825rem' }}>
          <div>
            © {new Date().getFullYear()} GlobeTrotter Inc. All rights reserved.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            Crafted for <span style={{ color: 'white', fontWeight: 600 }}>Odoo Hackathon</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
