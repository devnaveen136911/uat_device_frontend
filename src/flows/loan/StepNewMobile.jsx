import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Phone } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import OtpPanel from '../../components/OtpPanel.jsx';
import Notice from '../../components/Notice.jsx';
import StepRing from './StepRing.jsx';
import LoanErrorState from './LoanErrorState.jsx';
import * as authService from '../../services/auth.js';
import * as loanService from '../../services/loan.js';
import { isMobile, onlyDigits } from '../../utils/validators.js';
import '../../components/forms.css';
import './loan.css';

export default function StepNewMobile() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselectedProduct = params.get('product') || null;

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [consent, setConsent] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpRef, setOtpRef] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const cleanName = name.trim();
  const nameOk = cleanName.length >= 2;

  const handleSendOtp = async () => {
    setError('');
    if (!nameOk) {
      setError('Enter the customer name (at least 2 characters).');
      return;
    }
    if (!isMobile(mobile)) {
      setError('Enter a valid 10-digit mobile number starting with 6–9.');
      return;
    }
    if (!consent) {
      setError('Customer must give consent before sending OTP.');
      return;
    }
    setBusy(true);
    const res = await authService.sendOtp({ mobile, purpose: 'CUSTOMER_CONSENT' });
    setBusy(false);
    if (!res.ok) {
      setError(res);
      return;
    }
    setOtpRef(res.data?.otpRef || '');
    setOtpSent(true);
  };

  const handleVerified = async (data) => {
    setBusy(true);
    const created = await loanService.createLoanFile({
      mobile,
      customerName: cleanName,
      productId: preselectedProduct,
      verificationToken: data?.verificationToken,
    });
    setBusy(false);
    if (!created.ok) {
      setError(created);
      return;
    }
    navigate(`/loan/${created.data.fileNo}/kyc`, { replace: true });
  };

  return (
    <>
      <AppBar
        title="New Finance"
        showBack
        backTo="/home"
        showActions={false}
        rightSlot={<StepRing current={1} total={15} />}
      />

      <main className="screen-scroll">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Customer mobile & consent</h2>
            <p>Enter the customer’s Aadhaar-linked mobile number to start a new loan file.</p>
          </div>

          {preselectedProduct && (
            <Notice tone="info">Selected phone will be pre-filled once credit limit is approved.</Notice>
          )}

          <Card className="stack">
            <div className="field">
              <label className="field-label" htmlFor="cust-name">
                Customer name *
              </label>
              <input
                id="cust-name"
                className="input"
                type="text"
                placeholder="e.g. Ravi Kumar Verma"
                value={name}
                disabled={otpSent}
                required
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="cust-mobile">
                Customer mobile number *
              </label>
              <div className="input-wrap">
                <span className="input-icon-left" aria-hidden="true">
                  <Phone size={18} />
                </span>
                <input
                  id="cust-mobile"
                  className="input has-left-icon"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={mobile}
                  disabled={otpSent}
                  onChange={(e) => {
                    setMobile(onlyDigits(e.target.value, 10));
                    setError('');
                  }}
                />
              </div>
            </div>

            <label className="check-line">
              <input
                type="checkbox"
                checked={consent}
                disabled={otpSent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  setError('');
                }}
              />
              <span>
                Customer agrees to Arman Financial Services verifying mobile, KYC and checking credit eligibility for this phone loan.
              </span>
            </label>

            {error && <LoanErrorState error={error} onRetry={handleSendOtp} onClear={() => setError('')} />}

            {!otpSent && (
              <button
                type="button"
                className="btn-primary"
                disabled={busy || !nameOk || mobile.length !== 10 || !consent}
                onClick={handleSendOtp}
              >
                {busy ? 'Sending OTP...' : 'Send OTP'}
              </button>
            )}
          </Card>

          {otpSent && (
            <Card className="stack">
              <OtpPanel
                sentTo={`+91 ${mobile}`}
                idPrefix="loan-mob-otp"
                verifyLabel="Verify & create file"
                onVerify={(otp) => authService.verifyOtp({ otpRef, otp, purpose: 'CUSTOMER_CONSENT' })}
                onResend={async () => {
                  const r = await authService.sendOtp({ mobile, purpose: 'CUSTOMER_CONSENT' });
                  if (r.ok && r.data?.otpRef) setOtpRef(r.data.otpRef);
                  return r;
                }}
                onVerified={handleVerified}
              />
              <button
                type="button"
                className="link-btn"
                onClick={() => setOtpSent(false)}
              >
                Change mobile number
              </button>
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
