import { useState } from 'react';
import { Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StepScreen from '../StepScreen.jsx';
import OtpPanel from '../../../components/OtpPanel.jsx';
import Notice from '../../../components/Notice.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as authService from '../../../services/auth.js';
import { isMockMode } from '../../../config/env.js';
import { isMobile, onlyDigits } from '../../../utils/validators.js';

export default function StepMobile() {
  const navigate = useNavigate();
  const { draft, goNext, reloadDraft } = useOnboarding();
  const [mobile, setMobile] = useState(draft.mobile || '');
  const [consent, setConsent] = useState(Boolean(draft.consent));
  const [sent, setSent] = useState(false);
  const [otpRef, setOtpRef] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const verified = draft.mobileVerified && draft.mobile === mobile;
  const touchedBad = mobile.length === 10 && !isMobile(mobile);

  const send = async () => {
    setError('');
    setBusy(true);
    const res = await authService.sendOtp({ mobile, purpose: 'REGISTER' });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setOtpRef(res.data?.otpRef || null);
    setSent(true);
  };

  return (
    <StepScreen
      slug="mobile"
      backTo="/login"
      title="Let's start with your mobile number"
      sub="We will use this number for your shop account, OTPs and payout alerts."
      cta={
        verified
          ? { label: 'Continue', onClick: () => goNext('mobile', { mobile, consent }) }
          : sent
            ? null
            : { label: busy ? 'Sending OTP...' : 'Send OTP', disabled: !isMobile(mobile) || !consent || busy, onClick: send }
      }
    >
      <div className="field">
        <label className="field-label" htmlFor="ob-mobile">Mobile number</label>
        <div className="input-wrap">
          <span className="input-icon-left"><Phone size={18} /></span>
          <input
            id="ob-mobile"
            className={`input has-left-icon ${touchedBad ? 'is-invalid' : ''}`}
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="10-digit mobile number"
            value={mobile}
            disabled={sent && !verified}
            onChange={(e) => { setMobile(onlyDigits(e.target.value, 10)); setSent(false); }}
          />
        </div>
        {touchedBad && <span className="form-error">Indian mobile numbers start with 6, 7, 8 or 9.</span>}
      </div>

      <label className="check-line consent-box">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>I agree to Arman Financial Services collecting and verifying my details for shop registration, as per the Privacy Policy.</span>
      </label>

      {verified && <Notice tone="success">Mobile number verified.</Notice>}

      {sent && !verified && (
        <>
          <OtpPanel
            idPrefix="ob-otp"
            sentTo={`+91 XXXXXX${mobile.slice(-4)}`}
            onVerify={(otp) => authService.verifyOtp({ mobile, otpRef, otp, purpose: 'REGISTER' })}
            onResend={async () => {
              const res = await authService.sendOtp({ mobile, purpose: 'REGISTER' });
              if (res.ok && res.data?.otpRef) setOtpRef(res.data.otpRef);
              return res;
            }}
            onVerified={async () => {
              const saved = await reloadDraft();
              // Someone who stopped halfway decides: continue with the saved details, or start new
              if (saved && !isMockMode && (saved.email || saved.application)) return navigate('/register');
              await goNext('mobile', { mobile, consent, mobileVerified: true });
            }}
            verifyLabel="Verify & continue"
          />
          <button type="button" className="link-btn" onClick={() => setSent(false)}>Change number</button>
        </>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}
      {!sent && (
        <p className="form-hint">
          Already registered? <button type="button" className="link-btn" onClick={() => navigate('/login')}>Login</button>
        </p>
      )}
    </StepScreen>
  );
}
