import { ArrowLeft, Bell, PlayCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo.jsx';

export default function AppBar({
  title,
  badge,
  showBack = false,
  backTo,
  showLogo = false,
  showActions = true,
  hasUnread = false,
  flat = false,
  rightSlot = null,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/home');
    }
  };

  return (
    <header className={`appbar ${flat ? 'appbar--flat' : ''}`}>
      <div className="appbar__inner">
        <div className="appbar__left">
          {showBack && (
            <button
              type="button"
              className="appbar__icon-btn"
              onClick={handleBack}
              aria-label="Go back"
            >
              <ArrowLeft size={22} />
            </button>
          )}
          {showLogo && <BrandLogo size={40} />}
          <div className="appbar__titles">
            <h1 className="appbar__title">{title}</h1>
            {badge && (
              <div className="appbar__subtitle-row">
                <span className="appbar__badge">{badge}</span>
              </div>
            )}
          </div>
        </div>

        <div className="appbar__right">
          {rightSlot}
          {showActions && (
            <>
              <button
                type="button"
                className="appbar__icon-btn"
                onClick={() => navigate('/notifications')}
                aria-label="Notifications"
              >
                <Bell size={22} />
                {hasUnread && <span className="appbar__dot" aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="appbar__icon-btn"
                onClick={() => navigate('/videos')}
                aria-label="Video guides"
              >
                <PlayCircle size={22} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
