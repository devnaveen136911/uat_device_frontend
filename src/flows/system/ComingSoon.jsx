import { useNavigate } from 'react-router-dom';
import { Layers } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import Card from '../../components/Card.jsx';
import './system.css';

export default function ComingSoon({
  title,
  phase = 'Next phase',
  description = 'This screen is wired into navigation and will be built in its scheduled phase.',
  showBottomNav = true,
  backTo = '/home',
}) {
  const navigate = useNavigate();

  return (
    <>
      <AppBar title={title} showBack backTo={backTo} showActions={showBottomNav} />
      <main className={`screen-scroll ${showBottomNav ? 'with-bottom-nav' : ''}`}>
        <div className="soon-body">
          <Card className="soon-card">
            <span className="soon-icon" aria-hidden="true">
              <Layers size={26} />
            </span>
            <span className="soon-badge">{phase}</span>
            <h2>{title}</h2>
            <p className="soon-text">{description}</p>
            <button type="button" className="btn-outline" onClick={() => navigate(backTo)}>
              Back to {backTo === '/login' ? 'Login' : 'Home'}
            </button>
          </Card>
        </div>
      </main>
      {showBottomNav && <BottomNav />}
    </>
  );
}
