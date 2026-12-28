import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Clock, MapPin } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Dialog from '../../components/Dialog.jsx';
import Notice from '../../components/Notice.jsx';
import { getScenarios, setScenario } from '../../adapters/mock/scenarios.js';
import { resetDemoData } from '../../adapters/mock/store.js';
import '../../components/forms.css';
import './system.css';

const SCREENS = [
  ['/maintenance', 'Maintenance'],
  ['/update', 'Update required'],
  ['/busy', 'Service busy'],
  ['/offline', 'Offline'],
];

const DIALOGS = {
  session: { icon: <Clock size={26} />, title: 'Session expired', text: 'For your safety you were logged out after 15 minutes of no use. Log in again to continue.', primary: 'Log in again' },
  camera: { icon: <Camera size={26} />, title: 'Allow camera', text: 'Camera is needed to take KYC and shop photos. Allow camera for this app in phone settings.', primary: 'Open settings' },
  location: { icon: <MapPin size={26} />, title: 'Allow location', text: 'We need your shop location once to verify the shop. Turn on location and try again.', primary: 'Try again' },
};

const SCENARIO_LABELS = [
  ['otpWrong', 'Every OTP fails'],
  ['kycNameMismatch', 'Aadhaar name does not match PAN'],
  ['crifTimeoutToCibil', 'CRIF timeout → fallback to CIBIL'],
  ['noCreditHistory', 'No credit history (NTC)'],
  ['creditRejected', 'Credit rejected (score 612)'],
  ['imeiMismatch', 'IMEI mismatch on box scan'],
  ['mandateFailed', 'Bank mandate failed'],
  ['lockPending', 'Device lock enrolment pending'],
  ['tvrFailed', 'TVR call failed'],
  ['onboardingSentBack', 'Application sent back (photo unclear)'],
  ['onboardingRejected', 'Application rejected'],
];

/** Demo-only page to show Flow 0 system screens, dialogs and force onboarding outcomes. */
export default function DemoScreens() {
  const navigate = useNavigate();
  const [dlg, setDlg] = useState(null);
  const [sc, setSc] = useState(getScenarios());
  const [msg, setMsg] = useState('');
  const d = dlg && DIALOGS[dlg];

  return (
    <>
      <AppBar title="Demo: system screens" showBack backTo="/login" showActions={false} />
      <main className="screen-scroll">
        <div className="flow-body">
          <Notice tone="info">Only in demo mode. Use this to show error and system screens.</Notice>

          <section className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>Full screens</h3>
            {SCREENS.map(([to, label]) => (
              <button key={to} type="button" className="btn-outline" onClick={() => navigate(to)}>{label}</button>
            ))}
          </section>

          <section className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>Dialogs</h3>
            {Object.entries(DIALOGS).map(([k, v]) => (
              <button key={k} type="button" className="btn-outline" onClick={() => setDlg(k)}>{v.title}</button>
            ))}
          </section>

          <section className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>Force outcomes (demo)</h3>
            {SCENARIO_LABELS.map(([k, label]) => (
              <label key={k} className="check-line consent-box">
                <input type="checkbox" checked={sc[k]} onChange={(e) => setSc(setScenario(k, e.target.checked))} />
                <span>{label}</span>
              </label>
            ))}
            <span className="form-hint">Resets when the app reloads.</span>
          </section>

          <button
            type="button"
            className="btn-outline"
            onClick={() => { resetDemoData(); setMsg('Demo data reset. Reloading...'); setTimeout(() => window.location.assign('/'), 600); }}
          >
            Reset all demo data
          </button>
          {msg && <Notice tone="success">{msg}</Notice>}
        </div>
      </main>
      <Dialog
        open={Boolean(d)}
        icon={d?.icon}
        title={d?.title}
        primaryLabel={d?.primary}
        onPrimary={() => setDlg(null)}
        secondaryLabel="Close"
        onSecondary={() => setDlg(null)}
      >
        {d?.text}
      </Dialog>
    </>
  );
}
