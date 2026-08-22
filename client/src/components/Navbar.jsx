import React, { useState } from 'react';
import { 
  Compass, 
  MapPin, 
  PlusCircle, 
  Calendar, 
  Users, 
  BarChart3, 
  User, 
  LogOut, 
  LogIn, 
  Menu, 
  X, 
  Sparkles,
  PlaneTakeoff,
  FolderHeart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ currentView, setView, onOpenAuth }) {
  const { user, isAuthenticated, isAdmin, logout, demoLogin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Dashboard', icon: Compass },
    { id: 'my-trips', label: 'My Trips', icon: MapPin, authRequired: true },
    { id: 'create-trip', label: 'Plan New Trip', icon: PlusCircle, authRequired: true, highlight: true },
    { id: 'discover', label: 'Explore & Search', icon: Compass },
    { id: 'community', label: 'Community Hub', icon: Users },
    { id: 'calendar', label: 'Calendar', icon: Calendar, authRequired: true },
    { id: 'admin', label: 'Admin Analytics', icon: BarChart3 },
  ];

  const handleNavClick = (id, authRequired) => {
    if (authRequired && !isAuthenticated) {
      onOpenAuth('login');
      return;
    }
    setView(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="glass-nav" style={{ position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        
        {/* Brand Logo */}
        <div 
          onClick={() => setView('home')} 
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 4px 12px rgba(249, 115, 22, 0.35)'
          }}>
            <PlaneTakeoff size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Globe<span style={{ color: 'var(--primary)' }}>Trotter</span>
              </span>
              <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Odoo</span>
            </div>
            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', marginTop: '-2px' }}>
              Multi-City Travel Planner
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'none', alignItems: 'center', gap: '6px' }} className="desktop-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            if (item.highlight) {
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id, item.authRequired)}
                  className="btn btn-primary btn-sm"
                  style={{ borderRadius: 'var(--radius-full)', margin: '0 4px' }}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id, item.authRequired)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--primary)' : 'var(--text-main)',
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={16} style={{ color: isActive ? 'var(--primary)' : 'var(--text-muted)' }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Section: Demo Switcher + User Profile / Login */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          
          {/* Quick Demo Switcher Button */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.8rem', padding: '6px 10px', borderColor: '#fed7aa', background: '#fffaf5' }}
              title="Switch demo role instantly"
            >
              <Sparkles size={14} style={{ color: '#ea580c' }} />
              <span style={{ color: '#ea580c', fontWeight: 600 }}>Demo Roles</span>
            </button>

            {demoDropdownOpen && (
              <div 
                style={{
                  position: 'absolute',
                  top: '110%',
                  right: 0,
                  width: '230px',
                  background: 'white',
                  borderRadius: '12px',
                  border: '1px solid var(--border-light)',
                  boxShadow: 'var(--shadow-xl)',
                  padding: '8px',
                  zIndex: 200,
                  animation: 'fadeIn 0.15s ease'
                }}
              >
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', padding: '6px 8px', textTransform: 'uppercase' }}>
                  Switch Test Accounts
                </p>
                <button
                  onClick={async () => {
                    await demoLogin('traveler');
                    setDemoDropdownOpen(false);
                    setView('my-trips');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    background: user?.email === 'traveler@globetrotter.com' ? 'var(--primary-light)' : 'transparent',
                    color: 'var(--text-main)'
                  }}
                >
                  <span style={{ fontWeight: 600 }}>Sarah Jenkins (Traveler)</span>
                  <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Preloaded with 3 European & Asian trips</span>
                </button>

                <button
                  onClick={async () => {
                    await demoLogin('admin');
                    setDemoDropdownOpen(false);
                    setView('admin');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    marginTop: '4px',
                    background: user?.email === 'admin@globetrotter.com' ? 'var(--secondary-light)' : 'transparent',
                    color: 'var(--text-main)'
                  }}
                >
                  <span style={{ fontWeight: 600 }}>Alex Vance (Platform Admin)</span>
                  <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Access full Analytics & KPIs</span>
                </button>
              </div>
            )}
          </div>

          {/* User Auth Section */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => setView('profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 10px 4px 4px',
                  borderRadius: 'var(--radius-full)',
                  border: '1.5px solid var(--border-light)',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <img
                  src={user.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80'}
                  alt={user.first_name}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ textAlign: 'left', lineHeight: 1.1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{user.first_name}</div>
                  <span style={{ fontSize: '0.65rem', color: user.role === 'admin' ? 'var(--secondary)' : 'var(--accent)', fontWeight: 700, textTransform: 'uppercase' }}>
                    {user.role}
                  </span>
                </div>
              </button>

              <button
                onClick={() => {
                  logout();
                  setView('home');
                }}
                className="btn btn-ghost btn-sm"
                title="Sign out"
                style={{ padding: '8px' }}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => onOpenAuth('login')}
                className="btn btn-outline btn-sm"
              >
                <LogIn size={15} />
                <span>Log In</span>
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="btn btn-primary btn-sm"
              >
                <span>Sign Up</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn btn-ghost btn-sm mobile-menu-btn"
            style={{ padding: '8px' }}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div 
          style={{
            background: 'white',
            borderTop: '1px solid var(--border-light)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            boxShadow: 'var(--shadow-xl)'
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id, item.authRequired)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--primary)' : 'var(--text-main)',
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  textAlign: 'left',
                  width: '100%'
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <style>{`
        @media (min-width: 900px) {
          .desktop-nav { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </header>
  );
}
