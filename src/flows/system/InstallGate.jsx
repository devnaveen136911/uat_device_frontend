import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Lock, MoreVertical, Share } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo.jsx';
import { APP_VERSION } from '../../config/env.js';
import './install-gate.css';

function isInstalledStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isBrowserAllowed() {
  if (import.meta.env.DEV) return true;
  if (import.meta.env.VITE_ALLOW_BROWSER === 'true') return true;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return true;
  }
  return false;
}

/**
 * Install-only gate (Phase 7):
 * When opened in a normal browser tab in production, renders ONLY this install screen.
 * Bypassed only in dev (`npm run dev`), on localhost/127.0.0.1, or with VITE_ALLOW_BROWSER=true.
 */
export default function InstallGate({ children }) {
  const [standalone, setStandalone] = useState(isInstalledStandalone);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  const bypass = isBrowserAllowed();

  useEffect(() => {
    if (bypass || standalone) return undefined;

    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onChange = () => setStandalone(isInstalledStandalone());
    mq?.addEventListener?.('change', onChange);

    const onPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      mq?.removeEventListener?.('change', onChange);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [bypass, standalone]);

  if (bypass || standalone) {
    return children;
  }

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      setDeferredPrompt(null);
      setInstalled(true);
    }
  };

  return (
    <div className="desktop-stage">
      <div className="phone-frame">
        <main className="install-gate">
          <div className="install-gate__hero">
            <BrandLogo size={88} />
            <h1 className="install-gate__title">Arman Device Partner</h1>
            <p className="install-gate__sub">Install the app to access your shop portal.</p>
          </div>

          <section className="install-gate__card" aria-label="Install instructions">
            {installed ? (
              <div className="install-gate__done" role="status">
                <span className="install-gate__done-icon">
                  <CheckCircle2 size={34} />
                </span>
                <h2>Installed</h2>
                <p className="install-gate__sub">
                  Installed - open Arman Partner from your home screen.
                </p>
              </div>
            ) : deferredPrompt ? (
              <>
                <button type="button" className="btn-primary" onClick={handleInstall}>
                  <Download size={20} />
                  <span>Install app</span>
                </button>
                <p className="install-gate__note">
                  Already installed? Open it from your home screen.
                </p>
              </>
            ) : (
              <>
                <div className="install-gate__steps">
                  <div className="install-gate__step-row">
                    <MoreVertical size={18} className="install-gate__step-icon" />
                    <div>
                      <b>Android Chrome:</b> tap menu (⋮) &gt; <b>Install app</b> / <b>Add to Home screen</b>
                    </div>
                  </div>
                  <div className="install-gate__step-row">
                    <Share size={18} className="install-gate__step-icon" />
                    <div>
                      <b>iPhone Safari:</b> tap <b>Share</b> &gt; <b>Add to Home Screen</b>
                    </div>
                  </div>
                </div>
                <p className="install-gate__note">
                  Already installed? Open it from your home screen.
                </p>
              </>
            )}
          </section>

          <footer className="install-gate__footer">
            <Lock size={13} />
            <span>Secured by Arman Financial Services · {APP_VERSION}</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
