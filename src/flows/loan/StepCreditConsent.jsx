import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import OtpPanel from '../../components/OtpPanel.jsx';
import Notice from '../../components/Notice.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import * as authService from '../../services/auth.js';
import { isMobile, onlyDigits } from '../../utils/validators.js';

export default function StepCreditConsent() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [mobile, setMobile] = useState('');
  const [consent, setConsent] = useState(Boolean(file.creditConsentAt));
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpRef, setOtpRef] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const last4 = String(file.mobileMasked || '').slice(-4);
  const mobileOk = isMobile(mobile) && (!last4 || mobile.endsWith(last4));

  const handleVerified = async (data) => {
    await updateFile({
      creditConsentAt: new Date().toISOString(),
      creditConsentToken: data?.verificationToken,
      currentStep: Math.max(Number(file.currentStep || 1), 3),
    });
    navigate(`/loan/${file.fileNo}/credit-check`, { replace: true });
  };

  return (
    <>
      <AppBar
        title="Credit check consent"
        showBack
        backTo={`/loan/${file.fileNo}/selfie`}
        showActions={false}
        rightSlot={<StepRing current={3} total={15} />}
      />

      <main className="screen-scroll">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Check credit eligibility</h2>
            <p>Ask the customer to confirm consent so Arman can pull their credit report (soft check).</p>
          </div>

          <Notice tone="info">
            <ShieldCheck size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            First checks <b>CRIF High Mark</b>. If slow, automatically falls back to <b>CIBIL</b>.
          </Notice>

          <Card className="stack">
            <dl className="verified-rows">
              <div className="verified-row">
                <dt>Customer</dt>
                <dd>{file.customerName}</dd>
              </div>
              <div className="verified-row">
                <dt>Mobile</dt>
                <dd>{file.mobileMasked}</dd>
              </div>
              <div className="verified-row">
                <dt>PAN</dt>
                <dd>{file.pan || 'Verified'}</dd>
              </div>
            </dl>

            {!otpOpen && (
              <div className="field">
                <label className="field-label" htmlFor="credit-mobile">
                  Confirm customer mobile (ends with {last4})
                </label>
                <input
                  id="credit-mobile"
                  className="input"
                  type="tel"
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                  value={mobile}
                  onChange={(e) => { setMobile(onlyDigits(e.target.value, 10)); setError(''); }}
                />
              </div>
            )}

            <label className="check-line">
              <input
                type="checkbox"
                checked={consent}
                disabled={otpOpen}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I authorise Arman Financial Services Ltd. to fetch my credit report from CRIF High Mark / CIBIL to check my phone EMI limit.
              </span>
            </label>

            {error && <Notice tone="error">{error}</Notice>}

            {!otpOpen && (
              <button
                type="button"
                className="btn-primary"
                disabled={!consent || !mobileOk || busy}
                onClick={async () => {
                  setBusy(true);
                  setError('');
                  const r = await authService.sendOtp({ mobile, purpose: 'CUSTOMER_CONSENT' });
                  setBusy(false);
                  if (!r.ok) {
                    setError(r.message || 'Could not send consent OTP.');
                    return;
                  }
                  if (r.data?.otpRef) setOtpRef(r.data.otpRef);
                  setOtpOpen(true);
                }}
              >
                {busy ? 'Sending OTP...' : 'Send consent OTP'}
              </button>
            )}
          </Card>

          {otpOpen && (
            <Card>
              <OtpPanel
                sentTo={file.mobileMasked}
                idPrefix="credit-otp"
                verifyLabel="Verify & check credit"
                onVerify={(otp) => authService.verifyOtp({ otpRef, otp, purpose: 'CUSTOMER_CONSENT' })}
                onResend={async () => {
                  const r = await authService.sendOtp({ mobile, purpose: 'CUSTOMER_CONSENT' });
                  if (r.ok && r.data?.otpRef) setOtpRef(r.data.otpRef);
                  return r;
                }}
                onVerified={handleVerified}
              />
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
