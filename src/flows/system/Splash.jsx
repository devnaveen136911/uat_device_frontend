import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { APP_VERSION } from '../../config/env.js';
import './system.css';

export default function Splash() {
  const navigate = useNavigate();
  const { booting, isAuthenticated } = useAuth();

  useEffect(() => {
    if (booting) return;
    const timer = setTimeout(() => {
      navigate(isAuthenticated ? '/home' : '/login', { replace: true });
    }, 1500);
    return () => clearTimeout(timer);
  }, [booting, isAuthenticated, navigate]);

  const handleSkip = () => {
    if (booting) return;
    navigate(isAuthenticated ? '/home' : '/login', { replace: true });
  };

  return (
    <main className="splash-screen" onClick={handleSkip} role="presentation">
      <div aria-hidden="true" />

      <section className="splash-center">
        <BrandLogo size={96} />
        <h1 className="splash-title">Arman Device Partner</h1>
        <p className="splash-tagline">Phone EMI made easy for your shop</p>

        <div className="splash-loader">
          <div className="splash-loader__track" role="progressbar" aria-label="Loading your shop">
            <div className="splash-loader__bar" />
          </div>
          <span className="splash-loader__text">Loading your shop...</span>
        </div>
      </section>

      <footer className="splash-footer">
        <div className="splash-footer__row">
          <Lock size={14} />
          <span>Secured by Arman Financial Services</span>
        </div>
        <span className="splash-footer__ver">{APP_VERSION}</span>
      </footer>
    </main>
  );
}
