import { useNavigate } from 'react-router-dom';
import { CloudOff, Download, ServerCrash, Wrench } from 'lucide-react';
import NamraLogo from '../../components/NamraLogo.jsx';
import { APP_VERSION } from '../../config/env.js';
import './system.css';

const KINDS = {
  maintenance: {
    icon: Wrench,
    title: 'We are improving the app',
    text: 'Scheduled maintenance till 6:00 AM. Your saved files are safe. Please try again after that.',
    primary: 'Try again',
  },
  update: {
    icon: Download,
    title: 'Update required',
    text: 'A new version of Namra Device Partner is ready with important security fixes. Update to continue.',
    primary: 'Update now',
  },
  busy: {
    icon: ServerCrash,
    title: 'Service is busy',
    text: 'Too many requests right now. Your progress is saved. Please try again in a minute.',
    primary: 'Try again',
  },
  offline: {
    icon: CloudOff,
    title: 'You are offline',
    text: 'Check mobile data or Wi-Fi. Your progress is saved and will continue when you are back online.',
    primary: 'Retry',
  },
};

/** Full-screen system states (Flow 0): maintenance, update required, service busy, offline. */
export default function SystemState({ kind = 'maintenance', onPrimary }) {
  const navigate = useNavigate();
  const k = KINDS[kind] || KINDS.maintenance;
  const Icon = k.icon;
  const primary = onPrimary || (() => (kind === 'update' ? window.location.reload() : navigate(-1)));
  return (
    <main className="sys-state">
      <NamraLogo size={48} />
      <div className="sys-state__center">
        <span className="sys-state__icon"><Icon size={34} /></span>
        <h1>{k.title}</h1>
        <p>{k.text}</p>
      </div>
      <div className="sys-state__actions">
        <button type="button" className="btn-primary" onClick={primary}>{k.primary}</button>
        {kind !== 'update' && (
          <button type="button" className="btn-outline" onClick={() => navigate('/support')}>Contact support</button>
        )}
        <span className="sys-state__ver">{APP_VERSION}</span>
      </div>
    </main>
  );
}
