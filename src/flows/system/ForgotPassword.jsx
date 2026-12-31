import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Phone } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import OtpPanel from '../../components/OtpPanel.jsx';
import Notice from '../../components/Notice.jsx';
import * as authService from '../../services/auth.js';
import { isMobile, onlyDigits } from '../../utils/validators.js';
import '../../components/forms.css';

/** Forgot password: mobile -> OTP -> new password -> done. */
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [stage, setStage] = useState('mobile');
  const [mobile, setMobile] = useState('');
  const [otpRef, setOtpRef] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    setError('');
    const res = await authService.sendOtp({ mobile, purpose: 'RESET' });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setOtpRef(res.data?.otpRef || '');
    setVerificationToken('');
    setStage('otp');
  };

  const save = async () => {
    setBusy(true);
    setError('');
    const res = await authService.resetPassword({ mobile, verificationToken, password: pw });
    setBusy(false);
    if (!res.ok) {
      if (res.code === 'TOKEN_INVALID') {
        setVerificationToken('');
        setOtpRef('');
        setPw('');
        setPw2('');
        setStage('mobile');
      }
      return setError(res.message);
    }
    setVerificationToken('');
    setOtpRef('');
    setStage('done');
  };

  const cta =
    stage === 'mobile'
      ? { label: busy ? 'Sending...' : 'Send OTP', disabled: !isMobile(mobile) || busy, onClick: send }
      : stage === 'password'
        ? { label: busy ? 'Saving...' : 'Save new password', disabled: pw.length < 8 || pw !== pw2 || busy, onClick: save }
        : stage === 'done'
          ? { label: 'Back to login', onClick: () => navigate('/login', { replace: true }) }
          : null;

  return (
    <>
      <AppBar title="Reset password" showBack backTo="/login" showActions={false} />
      <main className={`screen-scroll ${cta ? 'with-sticky-cta' : ''}`}>
        <div className="flow-body">
          {stage === 'mobile' && (
            <>
              <div className="flow-head"><h2>Forgot password?</h2><p>Enter your registered mobile number. We will send an OTP.</p></div>
              <div className="field">
                <label className="field-label" htmlFor="fp-mobile">Registered mobile number</label>
                <div className="input-wrap">
                  <span className="input-icon-left"><Phone size={18} /></span>
                  <input id="fp-mobile" className="input has-left-icon" inputMode="numeric" value={mobile} onChange={(e) => setMobile(onlyDigits(e.target.value, 10))} placeholder="10-digit mobile number" />
                </div>
              </div>
            </>
          )}
          {stage === 'otp' && (
            <OtpPanel
              idPrefix="fp-otp"
              sentTo={`+91 XXXXXX${mobile.slice(-4)}`}
              onVerify={(otp) => authService.verifyOtp({ mobile, otpRef, otp, purpose: 'RESET' })}
              onResend={async () => {
                const res = await authService.sendOtp({ mobile, purpose: 'RESET' });
                if (res.ok && res.data?.otpRef) setOtpRef(res.data.otpRef);
                return res;
              }}
              onVerified={(d) => {
                setError('');
                setVerificationToken(d?.verificationToken || '');
                setStage('password');
              }}
            />
          )}
          {stage === 'password' && (
            <>
              <div className="flow-head"><h2>Set a new password</h2><p>At least 8 characters. Do not reuse an old password.</p></div>
              <div className="field">
                <label className="field-label" htmlFor="fp-pw">New password</label>
                <input id="fp-pw" type="password" className="input" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="fp-pw2">Confirm password</label>
                <input id="fp-pw2" type="password" className={`input ${pw2 && pw !== pw2 ? 'is-invalid' : ''}`} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
                {pw2 && pw !== pw2 && <span className="form-error">Passwords do not match.</span>}
              </div>
            </>
          )}
          {stage === 'done' && (
            <div className="success-hero">
              <span className="success-hero__icon"><CheckCircle2 size={36} /></span>
              <h2>Password changed</h2>
              <p>Log in with your new password.</p>
            </div>
          )}
          {error && <Notice tone="error">{error}</Notice>}
        </div>
      </main>
      {cta && <StickyCta {...cta} />}
    </>
  );
}
