import { useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(name, email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (demoEmail, demoPass) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
      <div className="auth-modal" role="dialog" aria-modal="true" aria-label={mode === 'login' ? 'Login' : 'Create Account'} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setAuthModalOpen(false)} aria-label="Close">
          <X size={18} />
        </button>

        <div className="auth-brand-pane">
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 10 }}>
              {mode === 'login' ? 'Welcome back' : 'Join Lynxes'}
            </h2>
            <p style={{ fontSize: 14, opacity: 0.9 }}>
              {mode === 'login'
                ? 'Access your Orders, Wishlist, saved addresses, and LynxCoins rewards.'
                : 'Sign up today and unlock 250 bonus LynxCoins on your first order.'}
            </p>
            <div className="auth-logo-card">
              <img src="/assets/lynxes-logo-full.png" alt="Lynxes — Quite Good" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, opacity: 0.9 }}>
            <ShieldCheck size={16} color="#fde68a" />
            <span>100% Secure JWT Authentication</span>
          </div>
        </div>

        <div className="auth-form-pane">
          <div style={{ display: 'flex', gap: 18, marginBottom: 20, borderBottom: '1px solid var(--border)' }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              style={{
                background: 'none',
                border: 'none',
                paddingBottom: 10,
                fontWeight: 700,
                fontSize: 15,
                color: mode === 'login' ? 'var(--brand)' : 'var(--text-muted)',
                borderBottom: mode === 'login' ? '2px solid var(--brand)' : '2px solid transparent',
              }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              style={{
                background: 'none',
                border: 'none',
                paddingBottom: 10,
                fontWeight: 700,
                fontSize: 15,
                color: mode === 'register' ? 'var(--brand)' : 'var(--text-muted)',
                borderBottom: mode === 'register' ? '2px solid var(--brand)' : '2px solid transparent',
              }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-field">
                <label>Full Name</label>
                <input
                  className="form-input"
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="form-field">
              <label>Email Address</label>
              <input
                className="form-input"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Password</label>
              <input
                className="form-input"
                type="password"
                required
                minLength={6}
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <div style={{ color: '#b91c1c', background: '#fef2f2', padding: '8px 12px', borderRadius: 6, fontSize: 13, marginBottom: 12 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-buy"
              style={{ width: '100%', padding: '12px', fontSize: 15 }}
              disabled={submitting}
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Login to Lynxes' : 'Sign Up & Get 250 Coins'}
            </button>
          </form>

          <div style={{ marginTop: 18, padding: 12, background: 'var(--bg)', borderRadius: 8, fontSize: 12 }}>
            <strong style={{ display: 'block', marginBottom: 6 }}>Quick Demo Credentials:</strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => quickFill('demo@lynxes.in', 'lynxes123')}
              >
                Fill Shopper
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => quickFill('admin@lynxes.in', 'admin123')}
              >
                Fill Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
