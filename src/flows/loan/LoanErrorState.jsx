import { useNavigate } from 'react-router-dom';
import { Clock, RefreshCw, ServerCrash, WifiOff } from 'lucide-react';
import Dialog from '../../components/Dialog.jsx';

/**
 * Shared technical-error renderer for every loan step:
 * - SESSION_EXPIRED: dialog -> Log in again (saved progress stays intact)
 * - SERVICE_BUSY / VENDOR_UNAVAILABLE: inline retry card, no vendor names
 * - Business errors: plain error text
 */
export default function LoanErrorState({ error, onRetry, onClear }) {
  const navigate = useNavigate();
  if (!error) return null;

  const code = typeof error === 'object' ? error.code : null;
  const message = typeof error === 'object' ? error.message : String(error);

  if (code === 'SESSION_EXPIRED') {
    return (
      <Dialog
        open
        icon={<Clock size={26} />}
        title="Session expired"
        primaryLabel="Log in again"
        onPrimary={() => {
          onClear?.();
          navigate('/login');
        }}
        secondaryLabel="Stay here"
        onSecondary={() => onClear?.()}
      >
        {message || 'For your safety you were logged out. Your progress is saved.'}
      </Dialog>
    );
  }

  const isTech = code === 'SERVICE_BUSY' || code === 'VENDOR_UNAVAILABLE';
  if (isTech) {
    return (
      <div className="ui-card stack" role="alert" style={{ borderColor: 'var(--color-primary)' }}>
        <div className="row" style={{ gap: 10 }}>
          <span style={{ color: 'var(--color-primary-dark)', display: 'flex' }}>
            {code === 'SERVICE_BUSY' ? <ServerCrash size={22} /> : <WifiOff size={22} />}
          </span>
          <b style={{ fontSize: 15 }}>
            {code === 'SERVICE_BUSY' ? 'Service is busy' : 'Temporarily unavailable'}
          </b>
        </div>
        <p style={{ fontSize: 13, color: 'var(--color-ink-secondary)' }}>{message}</p>
        {onRetry && (
          <button type="button" className="btn-outline" onClick={onRetry}>
            <RefreshCw size={16} />
            <span>Try again</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="notice notice--error" role="alert">
      <div className="notice__body">{message}</div>
    </div>
  );
}
