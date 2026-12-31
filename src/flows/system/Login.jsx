import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Phone, X } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo.jsx';
import Card from '../../components/Card.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { APP_VERSION, isMockMode } from '../../config/env.js';
import './system.css';

export default function Login() {
  const navigate = useNavigate();
  const { login, loginMpin } = useAuth();

  const [identifier, setIdentifier] = useState(isMockMode ? 'NDP-R-1045' : '');
  const [password, setPassword] = useState(isMockMode ? 'demo1234' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [mpinOpen, setMpinOpen] = useState(false);
  const [mpin, setMpin] = useState('');
  const [mpinError, setMpinError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await login({ identifier, password });
    setBusy(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/home', { replace: true });
  };

  const handleMpinSubmit = async (e) => {
    e.preventDefault();
    setMpinError('');
    setBusy(true);
    const res = await loginMpin({ mpin });
    setBusy(false);
    if (!res.ok) {
      setMpinError(res.message);
      return;
    }
    setMpinOpen(false);
    navigate('/home', { replace: true });
  };

  return (
    <div className="login-screen">
      <main className="login-main">
        <div className="login-brand">
          <BrandLogo size={68} />
          <h1 className="login-brand__title">Arman Device Partner</h1>
          <p className="login-brand__sub">Phone EMI made easy for your shop</p>
        </div>

        <Card className="login-card">
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="retailer-id">
                Mobile number or Retailer code
              </label>
              <div className="input-wrap">
                <span className="input-icon-left" aria-hidden="true">
                  <Phone size={18} />
                </span>
                <input
                  id="retailer-id"
                  type="text"
                  autoComplete="username"
                  className="input has-left-icon"
                  placeholder="e.g. 9876543210 or NDP-R-1045"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="password">
                Password
              </label>
              <div className="input-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input has-right-btn"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-btn-right"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="login-meta-row">
                <span className="login-hint">
                  {isMockMode ? 'Demo: any password works' : 'Attempts left: 5'}
                </span>
                <Link to="/forgot-password" className="login-link">
                  Forgot password?
                </Link>
              </div>
            </div>

            {error && <div className="login-error" role="alert">{error}</div>}

            <div className="login-actions">
              <button type="submit" className="btn-primary" disabled={busy}>
                {busy ? 'Signing in...' : 'Login'}
              </button>
              <button
                type="button"
                className="btn-outline"
                disabled={busy}
                onClick={() => {
                  setMpinError('');
                  setMpin('');
                  setMpinOpen(true);
                }}
              >
                Login with MPIN
              </button>
            </div>
          </form>
        </Card>

        <div className="login-divider">New shop?</div>
        <button
          type="button"
          className="btn-ghost login-register-btn"
          onClick={() => navigate('/register')}
        >
          <span>Register your shop</span>
          <ArrowRight size={18} />
        </button>
      </main>

      <footer className="login-footer">
        {isMockMode && (
          <Link to="/demo/system" className="login-link">Demo: system screens</Link>
        )}
        <span>{APP_VERSION}</span>
        <span>Arman Financial Services Ltd</span>
      </footer>

      {mpinOpen && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="mpin-title">
          <div className="sheet-panel">
            <div className="sheet-header">
              <h2 className="sheet-title" id="mpin-title">Login with MPIN</h2>
              <button
                type="button"
                className="sheet-close"
                aria-label="Close"
                onClick={() => setMpinOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form className="login-form" onSubmit={handleMpinSubmit}>
              <div className="field">
                <label className="field-label" htmlFor="mpin-input">
                  Enter 4-digit MPIN
                </label>
                <input
                  id="mpin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  className="input"
                  placeholder="••••"
                  value={mpin}
                  onChange={(e) => setMpin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  autoFocus
                  required
                />
                {isMockMode && <span className="login-hint">Demo MPIN: 1234</span>}
              </div>
              {mpinError && <div className="login-error" role="alert">{mpinError}</div>}
              <button type="submit" className="btn-primary" disabled={busy || mpin.length !== 4}>
                {busy ? 'Verifying...' : 'Verify & Login'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
