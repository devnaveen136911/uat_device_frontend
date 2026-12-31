import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import SystemState from '../flows/system/SystemState.jsx';
import { useAuth } from './AuthContext.jsx';

/** Layout route for every screen that needs a logged-in retailer. Without a session it goes to /login. */
export default function RequireAuth() {
  const { booting, bootFailed, isAuthenticated, retryBoot } = useAuth();

  // The session could not be checked (offline / server busy): do not log the retailer out, try again when online.
  useEffect(() => {
    if (!bootFailed) return undefined;
    window.addEventListener('online', retryBoot);
    return () => window.removeEventListener('online', retryBoot);
  }, [bootFailed, retryBoot]);

  if (booting) return <main className="screen-scroll" aria-busy="true" />;
  if (isAuthenticated) return <Outlet />;
  if (bootFailed) return <SystemState kind="busy" onPrimary={retryBoot} />;
  return <Navigate to="/login" replace />;
}
