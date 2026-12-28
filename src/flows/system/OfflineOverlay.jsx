import { useEffect, useState } from 'react';
import SystemState from './SystemState.jsx';

/** Shows the offline screen over the app while the phone has no network. */
export default function OfflineOverlay() {
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' && navigator.onLine === false);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  if (!offline) return null;
  return (
    <div className="sys-overlay">
      <SystemState kind="offline" onPrimary={() => setOffline(navigator.onLine === false)} />
    </div>
  );
}
