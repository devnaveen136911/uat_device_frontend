import { useState } from 'react';
import { BadgeCheck, Mail, Receipt } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import Notice from '../../../components/Notice.jsx';
import OtpPanel from '../../../components/OtpPanel.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as kycService from '../../../services/kyc.js';
import { isEmail } from '../../../utils/validators.js';

const TYPES = [
  { key: true, icon: Receipt, title: 'I have GST', sub: 'GSTIN + PAN (PAN is fetched from GST). Fastest, details auto-filled.' },
  { key: false, icon: BadgeCheck, title: 'No GST', sub: 'PAN + 1 business document: Udyam, Gumasta / Shop Act, Trade licence or other.' },
];

export default function StepDetails() {
  const { draft, goNext } = useOnboarding();
  const [email, setEmail] = useState(draft.email || '');
  const [emailVerified, setEmailVerified] = useState(Boolean(draft.emailVerified));
  const [codeSent, setCodeSent] = useState(false);
  const [hasGst, setHasGst] = useState(draft.hasGst);
  const [error, setError] = useState('');

  const emailOk = isEmail(email);

  const sendCode = async () => {
    setError('');
    const res = await kycService.sendEmailCode({ email });
    if (!res.ok) return setError(res.message);
    setCodeSent(true);
  };

  return (
    <StepScreen
      slug="details"
      title="Email & business type"
      sub="Email is used for your agreement copy and monthly statements."
      cta={{
        label: 'Continue',
        disabled: !emailVerified || hasGst === null || hasGst === undefined,
        onClick: () => goNext('details', { email, emailVerified, hasGst }),
      }}
    >
      <div className="field">
        <label className="field-label" htmlFor="ob-email">Email</label>
        <div className="row">
          <div className="input-wrap grow">
            <span className="input-icon-left"><Mail size={18} /></span>
            <input
              id="ob-email"
              type="email"
              className={`input has-left-icon ${emailVerified ? 'is-valid' : ''}`}
              placeholder="name@example.com"
              value={email}
              autoComplete="email"
              onChange={(e) => { setEmail(e.target.value.trim()); setEmailVerified(false); setCodeSent(false); }}
            />
          </div>
          {!emailVerified && !codeSent && (
            <button type="button" className="btn-inline btn-inline--ghost" disabled={!emailOk} onClick={sendCode}>Verify</button>
          )}
        </div>
        {email && !emailOk && <span className="form-error">Enter a valid email address.</span>}
      </div>

      {codeSent && !emailVerified && (
        <OtpPanel
          idPrefix="ob-email-otp"
          sentTo={email}
          onVerify={(otp) => kycService.verifyEmailCode({ email, otp })}
          onResend={() => kycService.sendEmailCode({ email })}
          onVerified={() => setEmailVerified(true)}
          verifyLabel="Verify email"
        />
      )}
      {emailVerified && <Notice tone="success">Email verified.</Notice>}

      <div>
        <h3 className="section-title">Does your shop have GST?</h3>
        <div className="choice-list" role="radiogroup" aria-label="Business type">
          {TYPES.map((t) => {
            const Icon = t.icon;
            const on = hasGst === t.key;
            return (
              <button key={String(t.key)} type="button" role="radio" aria-checked={on} className={`choice-card ${on ? 'is-selected' : ''}`} onClick={() => setHasGst(t.key)}>
                <span className="choice-card__icon"><Icon size={20} /></span>
                <span className="choice-card__text">
                  <span className="choice-card__title">{t.title}</span>
                  <span className="choice-card__sub">{t.sub}</span>
                </span>
                <span className="choice-card__radio" aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <p className="form-hint" style={{ marginTop: 8 }}>After this step the rest of registration is the same for both.</p>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </StepScreen>
  );
}
