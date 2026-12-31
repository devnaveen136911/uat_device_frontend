import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/auth.js';
import * as vendorService from '../services/vendor.js';
import { clearAccessToken, setAccessToken } from '../adapters/http/client.js';

const AuthContext = createContext(null);

// Could not reach the server: this says nothing about whether the retailer is logged in.
const UNREACHABLE = ['NETWORK_OFFLINE', 'TIMEOUT', 'SERVICE_BUSY'];

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [retailer, setRetailer] = useState(null);
  const [booting, setBooting] = useState(true);
  const [bootFailed, setBootFailed] = useState(false);
  const [bootTry, setBootTry] = useState(0);

  useEffect(() => {
    let active = true;
    async function boot() {
      const sessRes = await authService.getSession();
      if (!active) return;
      if (sessRes.ok && sessRes.data?.authenticated) {
        setSession(sessRes.data);
        const retRes = await vendorService.getRetailerProfile();
        if (!active) return;
        if (retRes.ok) setRetailer(retRes.data);
      }
      setBootFailed(!sessRes.ok && UNREACHABLE.includes(sessRes.code));
      setBooting(false);
    }
    boot();
    return () => {
      active = false;
    };
  }, [bootTry]);

  const retryBoot = useCallback(() => {
    setBooting(true);
    setBootTry((n) => n + 1);
  }, []);

  const login = async ({ identifier, password }) => {
    const res = await authService.loginWithPassword({ identifier, password });
    if (res.ok) {
      if (res.data.accessToken) setAccessToken(res.data.accessToken);
      setSession(res.data.session);
      setRetailer(res.data.retailer);
    }
    return res;
  };

  const loginMpin = async ({ mpin }) => {
    const res = await authService.loginWithMpin({ mpin });
    if (res.ok) {
      if (res.data.accessToken) setAccessToken(res.data.accessToken);
      setSession(res.data.session);
      setRetailer(res.data.retailer);
    }
    return res;
  };

  // Used after onboarding e-sign: the new retailer is logged in directly.
  const adoptSession = (nextSession, nextRetailer, token) => {
    if (token) setAccessToken(token);
    setSession(nextSession);
    if (nextRetailer) setRetailer(nextRetailer);
  };

  const logout = async () => {
    await authService.logout();
    clearAccessToken();
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        retailer,
        booting,
        bootFailed,
        retryBoot,
        isAuthenticated: Boolean(session?.authenticated),
        login,
        loginMpin,
        adoptSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
