import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilePlus2, PlayCircle } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Dialog from '../../components/Dialog.jsx';
import { useOnboarding } from './OnboardingContext.jsx';
import { isMockMode } from '../../config/env.js';
import { stepMeta, TOTAL_STEPS } from './steps.js';
import '../../components/forms.css';

/**
 * Shown at /register when an unfinished registration is saved on this phone:
 * continue where they stopped, or delete it and start a fresh application.
 */
export default function ResumeChoice() {
  const navigate = useNavigate();
  const { draft, reset, save } = useOnboarding();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const meta = stepMeta(draft.step) || { n: 1, label: 'Mobile number' };
  const shop = draft.hasGst ? draft.gst?.tradeName : draft.noGst?.shopName;
  const submitted = Boolean(draft.application);

  const startNew = async () => {
    setBusy(true);
    await reset();
    setBusy(false);
    setConfirm(false);
    // The mobile number was just verified by OTP on the real server, so it is not asked again
    if (!isMockMode && draft.mobileVerified) {
      await save({ consent: true, step: 'details' });
      return navigate('/register/details', { replace: true });
    }
    navigate('/register/mobile', { replace: true });
  };

  return (
    <>
      <AppBar title="Register your shop" showBack backTo="/login" showActions={false} />
      <main className="screen-scroll">
        <div className="flow-body">
          <div className="flow-head">
            <h2>You have a saved registration</h2>
            <p>Continue where you stopped, or start a new application.</p>
          </div>

          <div className="ui-card kv">
            <span>Mobile</span><span>{draft.mobile ? `XXXXXX${String(draft.mobile).slice(-4)}` : '-'}</span>
            {shop && (<><span>Shop</span><span>{shop}</span></>)}
            <span>Last step</span><span>Step {meta.n} of {TOTAL_STEPS} · {meta.label}</span>
            {submitted && (<><span>Application</span><span>{draft.application.id} (submitted)</span></>)}
          </div>

          <button type="button" className="btn-primary" onClick={() => navigate(`/register/${draft.step}`, { replace: true })}>
            <PlayCircle size={18} /> {submitted ? 'See application status' : 'Continue application'}
          </button>
          <button type="button" className="btn-outline" onClick={() => setConfirm(true)}>
            <FilePlus2 size={18} /> Start a new application
          </button>
          <span className="form-hint">Starting new deletes the saved details on this phone.</span>
        </div>
      </main>
      <Dialog
        open={confirm}
        title="Start a new application?"
        primaryLabel={busy ? 'Deleting...' : 'Yes, start new'}
        onPrimary={startNew}
        secondaryLabel="Cancel"
        onSecondary={() => setConfirm(false)}
      >
        Your saved mobile, KYC, bank and shop details will be deleted. {submitted ? 'The submitted application stays with Namra.' : ''}
      </Dialog>
    </>
  );
}
