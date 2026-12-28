import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Clock, Loader2, X } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import Notice from '../../../components/Notice.jsx';
import StatusChip from '../../../components/StatusChip.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as vendorService from '../../../services/vendor.js';

export default function StepStatus() {
  const navigate = useNavigate();
  const { draft, goNext, save } = useOnboarding();
  const [app, setApp] = useState(draft.application);

  useEffect(() => {
    let live = true;
    let timer;
    const poll = async () => {
      const res = await vendorService.getApplicationStatus();
      if (!live) return;
      if (res.ok) {
        setApp(res.data);
        if (res.data.status === 'UNDER_REVIEW') timer = setTimeout(poll, 1500);
      }
    };
    poll();
    return () => { live = false; clearTimeout(timer); };
  }, []);

  if (!app) {
    return (
      <StepScreen slug="status" title="No application yet">
        <button type="button" className="btn-primary" onClick={() => navigate('/register/review')}>Go to Check & submit</button>
      </StepScreen>
    );
  }

  const s = app.status;
  const chip = { UNDER_REVIEW: ['Under review', 'process'], APPROVED: ['Approved', 'approved'], SENT_BACK: ['Sent back', 'pending'], REJECTED: ['Rejected', 'rejected'] }[s];

  const resubmit = async () => {
    await vendorService.resubmitApplication();
    const res = await vendorService.getApplicationStatus();
    if (res.ok) setApp(res.data);
    await save({ application: res.data });
  };

  return (
    <StepScreen
      slug="status"
      title="Application status"
      backTo="/register/review"
      cta={
        s === 'APPROVED'
          ? { label: 'Activate account', onClick: () => goNext('status', { application: app }) }
          : s === 'SENT_BACK'
            ? { label: 'Fix shop photos', onClick: () => navigate('/register/shop'), secondaryLabel: 'I fixed it, resubmit', onSecondaryClick: resubmit }
            : s === 'REJECTED'
              ? { label: 'Back to login', onClick: () => navigate('/login') }
              : null
      }
    >
      <div className="ui-card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="form-hint">Application ID</span>
          <StatusChip label={chip[0]} variant={chip[1]} />
        </div>
        <div className="code-box">{app.id}</div>
      </div>

      <div className="ui-card">
        <ol className="timeline">
          <li className="is-done">
            <span className="timeline__dot"><Check size={14} /></span>
            <span className="timeline__text"><b>Submitted</b><span>All details received</span></span>
          </li>
          <li className={s === 'UNDER_REVIEW' ? 'is-now' : s === 'REJECTED' ? 'is-bad' : 'is-done'}>
            <span className="timeline__dot">{s === 'UNDER_REVIEW' ? <Loader2 size={14} className="spin" /> : s === 'REJECTED' ? <X size={14} /> : <Check size={14} />}</span>
            <span className="timeline__text">
              <b>Namra team review</b>
              <span>{s === 'UNDER_REVIEW' ? `Checking KYC, bank and shop${app.reviewEtaSec ? ` · demo approves in ${app.reviewEtaSec}s` : ''}` : 'Review complete'}</span>
            </span>
          </li>
          <li className={s === 'APPROVED' ? 'is-done' : s === 'SENT_BACK' ? 'is-now' : ''}>
            <span className="timeline__dot">{s === 'APPROVED' ? <Check size={14} /> : <Clock size={14} />}</span>
            <span className="timeline__text"><b>Approved</b><span>Activate account and sign dealer agreement</span></span>
          </li>
        </ol>
      </div>

      {s === 'UNDER_REVIEW' && <Notice tone="info">Usually takes 1 working day. You can close the app; we will SMS you.</Notice>}
      {s === 'APPROVED' && <Notice tone="success">Your shop is approved. Activate your account to start selling phones on EMI.</Notice>}
      {s === 'SENT_BACK' && <Notice tone="warn"><b>Sent back:</b> {app.reason}</Notice>}
      {s === 'REJECTED' && <Notice tone="error"><b>Not approved:</b> {app.reason} Call support if you think this is wrong.</Notice>}
    </StepScreen>
  );
}
