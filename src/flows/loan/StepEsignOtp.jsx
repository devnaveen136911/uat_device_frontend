import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import OtpPanel from '../../components/OtpPanel.jsx';
import StepRing from './StepRing.jsx';
import LoanErrorState from './LoanErrorState.jsx';
import { useLoan } from './LoanContext.jsx';
import * as esignService from '../../services/esign.js';
import { isMockMode } from '../../config/env.js';

export default function StepEsignOtp() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [consent, setConsent] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [esignSessionId, setEsignSessionId] = useState('');
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState(null);

  const handleStart = async () => {
    setError(null);
    setBusy(true);
    const res = await esignService.startEsign({ fileNo: file.fileNo });
    setBusy(false);
    if (!res.ok) {
      setError(res);
      return;
    }
    setEsignSessionId(res.data?.esignSessionId || res.data?.sessionId || '');
    setOtpOpen(true);
  };

  const handleVerified = async (data) => {
    await updateFile({
      esignSigned: true,
      esignSignedAt: data.signedAt,
      esignRefId: data.refId,
      currentStep: Math.max(Number(file.currentStep || 1), 8),
      statusLabel: 'Mandate pending',
      nextAction: 'Register bank mandate',
    });
    navigate(`/loan/${file.fileNo}/esign/done`, { replace: true });
  };

  const aadhaarLast4 = file.aadhaarLast4 || (isMockMode ? '7890' : '----');

  return (
    <>
      <AppBar
        title="Aadhaar e-Sign OTP"
        showBack
        backTo={`/loan/${file.fileNo}/esign`}
        showActions={false}
        rightSlot={<StepRing current={7} total={15} />}
      />

      <main className="screen-scroll">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Sign with Aadhaar OTP</h2>
            <p>One OTP signs KFS, Sanction Letter and Loan Agreement together.</p>
          </div>

          {isMockMode && (
            <Notice tone="info">
              Demo e-Sign provider screen (Digio). Real provider opens in production.
            </Notice>
          )}

          <Card className="stack">
            <p style={{ fontSize: 14 }}>
              Borrower: <b>{file.customerName}</b><br />
              Aadhaar: <b>XXXX XXXX {aadhaarLast4}</b>
            </p>

            <label className="check-line">
              <input
                type="checkbox"
                checked={consent}
                disabled={otpOpen}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I have read and agree to sign the KFS, Sanction Letter and Loan Agreement using Aadhaar e-Sign.
              </span>
            </label>

            {error && <LoanErrorState error={error} onRetry={handleStart} onClear={() => setError(null)} />}

            {!otpOpen && (
              <button
                type="button"
                className="btn-primary"
                disabled={!consent || busy}
                onClick={handleStart}
              >
                {busy ? 'Requesting OTP...' : 'Send e-Sign OTP'}
              </button>
            )}
          </Card>

          {otpOpen && (
            <Card>
              <OtpPanel
                sentTo={`Aadhaar XXXX XXXX ${aadhaarLast4}`}
                idPrefix="esign-otp"
                verifyLabel="Verify & sign all 3 docs"
                onVerify={(otp) => esignService.verifyEsignOtp({ fileNo: file.fileNo, esignSessionId, otp })}
                onResend={async () => {
                  const r = await esignService.startEsign({ fileNo: file.fileNo });
                  if (r.ok && (r.data?.esignSessionId || r.data?.sessionId)) {
                    setEsignSessionId(r.data.esignSessionId || r.data.sessionId);
                  }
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
