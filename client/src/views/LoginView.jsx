import React, { useState } from 'react';
import { Mail, Lock, LogIn, Sparkles, KeyRound, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripContext';
import { api } from '../services/api';
import Modal from '../components/Modal';

export default function LoginView({ onSwitchToRegister, onSuccess }) {
  const { login, demoLogin } = useAuth();
  const { showToast } = useTrips();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Forgot password state
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      showToast('Welcome back to GlobeTrotter!');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotMsg('');
    try {
      const res = await api.forgotPassword(forgotEmail);
      setForgotMsg(res.message);
      showToast('Password reset instructions processed.');
    } catch (err) {
      setForgotMsg(err.message || 'Error processing reset request.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleDemoClick = async (type) => {
    setLoading(true);
    try {
      await demoLogin(type);
      showToast(`Signed in as ${type === 'admin' ? 'Alex Vance (Admin)' : 'Sarah Jenkins (Traveler)'}`);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-sm" style={{ padding: '40px 1.5rem' }}>
      <div className="card glass-panel" style={{ padding: '36px', maxWidth: '480px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
            boxShadow: '0 8px 20px rgba(249, 115, 22, 0.3)'
          }}>
            <LogIn size={26} />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Welcome Back</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Access your personalized travel itineraries and trips
          </p>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            borderRadius: '10px',
            padding: '12px',
            fontSize: '0.875rem',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: '#94a3b8' }} />
              <input
                type="email"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label className="form-label" style={{ margin: 0 }}>Password</label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}
              >
                Forgot Password?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: '#94a3b8' }} />
              <input
                type="password"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '10px' }}
          >
            {loading ? 'Authenticating...' : 'Sign In to GlobeTrotter'}
          </button>
        </form>

        {/* Demo Fast Login Box */}
        <div style={{
          marginTop: '24px',
          padding: '16px',
          background: '#fffaf5',
          border: '1.5px dashed #fed7aa',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '10px' }}>
            <Sparkles size={14} /> Quick Demo Accounts (1-Click)
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleDemoClick('traveler')}
              className="btn btn-outline btn-sm"
              style={{ flex: 1, fontSize: '0.785rem', borderColor: '#fed7aa', background: 'white' }}
            >
              Sarah (Traveler)
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('admin')}
              className="btn btn-outline btn-sm"
              style={{ flex: 1, fontSize: '0.785rem', borderColor: '#fed7aa', background: 'white' }}
            >
              Alex (Admin)
            </button>
          </div>
        </div>

        {/* Switch to Signup */}
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            style={{ color: 'var(--primary)', fontWeight: 700 }}
          >
            Create an Account
          </button>
        </div>

      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Reset Your Password"
      >
        <form onSubmit={handleForgotPassword}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Enter your registered email address. We'll verify your account and provide reset instructions.
          </p>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              placeholder="e.g. traveler@globetrotter.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
            />
          </div>

          {forgotMsg && (
            <div style={{
              background: '#ecfdf5',
              border: '1px solid #10b981',
              color: '#065f46',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '0.85rem',
              marginBottom: '16px'
            }}>
              {forgotMsg}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button
              type="button"
              onClick={() => setForgotModalOpen(false)}
              className="btn btn-ghost"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={forgotLoading}
              className="btn btn-primary"
            >
              {forgotLoading ? 'Processing...' : 'Send Reset Link'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
