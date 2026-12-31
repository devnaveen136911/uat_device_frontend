import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import AadhaarInput from '../../components/AadhaarInput.jsx';
import Card from '../../components/Card.jsx';
import OtpPanel from '../../components/OtpPanel.jsx';
import Notice from '../../components/Notice.jsx';
import PanDetails, { needsPanDetails, panDetailsOk } from '../../components/PanDetails.jsx';
import VerifiedRows from '../../components/VerifiedRows.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import LoanErrorState from './LoanErrorState.jsx';
import { useLoan } from './LoanContext.jsx';
import * as loanService from '../../services/loan.js';
import { isAadhaar, isPan, upper } from '../../utils/validators.js';

export default function StepKyc() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const [pan, setPan] = useState(file.pan || '');
  const [panData, setPanData] = useState(
    file.panVerified ? { pan: file.pan, panName: file.panName || file.customerName } : null,
  );
  const [panError, setPanError] = useState('');
  const [panBusy, setPanBusy] = useState(false);
  const [askDetails, setAskDetails] = useState(false);
  const [details, setDetails] = useState({ name: file.customerName || '', dob: '' });

  const [aadhaar, setAadhaar] = useState('');
  const [aadhaarSent, setAadhaarSent] = useState(false);
  const [kycSessionId, setKycSessionId] = useState('');
  const [aadhaarLast4, setAadhaarLast4] = useState(file.aadhaarLast4 || '');
  const [aadhaarData, setAadhaarData] = useState(
    file.aadhaarVerified
      ? {
          name: file.customerName,
          dob: file.dob || '14/05/1994',
          address: file.address || '12, Demo Nagar, Satellite, Ahmedabad 380015',
        }
      : null,
  );
  const [aadhaarError, setAadhaarError] = useState('');
  const [aadhaarBusy, setAadhaarBusy] = useState(false);

  const handleVerifyPan = async () => {
    setPanError('');
    const clean = pan.trim().toUpperCase();
    if (!isPan(clean)) {
      setPanError('Enter a valid PAN (format: AAAAA9999A).');
      return;
    }
    setPanBusy(true);
    const res = await loanService.verifyCustomerPan({ fileNo: file.fileNo, pan: clean, ...(askDetails ? details : {}) });
    setPanBusy(false);
    if (!res.ok) {
      if (needsPanDetails(res.code)) setAskDetails(true);
      // Being asked for more details is the next step, not an error
      if (res.code !== 'PAN_DETAILS_REQUIRED' || askDetails) setPanError(res);
      return;
    }
    setPanData(res.data);
    await updateFile({
      pan: res.data.pan,
      panName: res.data.panName,
      panVerified: true,
    });
  };

  const handleSendAadhaarOtp = async () => {
    setAadhaarError('');
    if (!isAadhaar(aadhaar)) {
      setAadhaarError('Enter a valid 12-digit Aadhaar number.');
      return;
    }
    setAadhaarBusy(true);
    const res = await loanService.sendCustomerAadhaarOtp({ fileNo: file.fileNo, aadhaar });
    setAadhaarBusy(false);
    if (!res.ok) {
      setAadhaarError(res);
      return;
    }
    setKycSessionId(res.data.kycSessionId || '');
    setAadhaarLast4(res.data.last4);
    setAadhaarSent(true);
  };

  const handleAadhaarVerified = async (data) => {
    setAadhaarData(data);
    setAadhaar('');
    setAadhaarSent(false);
    await updateFile({
      customerName: data.name || file.customerName,
      aadhaarLast4: aadhaarLast4 || '7890',
      aadhaarVerified: true,
      dob: data.dob,
      address: data.address,
    });
  };

  const canContinue = Boolean(panData && aadhaarData);

  const handleNext = async () => {
    if (!canContinue) return;
    await updateFile({
      currentStep: Math.max(Number(file.currentStep || 1), 2),
      statusLabel: 'Selfie pending',
      nextAction: 'Take live selfie & profile',
    });
    navigate(`/loan/${file.fileNo}/selfie`);
  };

  return (
    <>
      <AppBar
        title="Customer KYC"
        showBack
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={1} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="loan-head">
              <h2>PAN & Aadhaar OTP</h2>
              <p>Verify identity. Only the last 4 digits of Aadhaar are stored.</p>
            </div>
            <span className="file-pill">{file.fileNo}</span>
          </div>

          {/* PAN Card */}
          <Card className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>1. PAN card</h3>
            {!panData ? (
              <>
                <div className="field">
                  <label className="field-label" htmlFor="cust-pan">PAN number *</label>
                  <div className="row">
                    <input
                      id="cust-pan"
                      className="input grow"
                      placeholder="ABCDE1234F"
                      maxLength={10}
                      value={pan}
                      onChange={(e) => {
                        setPan(upper(e.target.value, 10));
                        setPanError('');
                      }}
                    />
                    <button
                      type="button"
                      className="btn-inline"
                      disabled={panBusy || pan.length !== 10 || (askDetails && !panDetailsOk(details))}
                      onClick={handleVerifyPan}
                    >
                      {panBusy ? 'Checking...' : 'Verify'}
                    </button>
                  </div>
                </div>
                {askDetails && (
                  <>
                    <Notice tone="info">Enter the name and date of birth exactly as on the PAN card, then tap Verify.</Notice>
                    <PanDetails idPrefix="cust-pan" value={details} onChange={(v) => { setDetails(v); setPanError(''); }} />
                  </>
                )}
                {panError && <LoanErrorState error={panError} onRetry={handleVerifyPan} onClear={() => setPanError('')} />}
              </>
            ) : (
              <VerifiedRows
                rows={[
                  ['PAN', panData.pan],
                  ['Name on PAN', panData.panName],
                ]}
              />
            )}
          </Card>

          {/* Aadhaar Card */}
          <Card className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>2. Aadhaar OTP</h3>
            {!aadhaarData ? (
              <>
                {!aadhaarSent ? (
                  <>
                    <div className="field">
                      <label className="field-label" htmlFor="cust-aadhaar">Aadhaar number *</label>
                      <div className="row">
                        <AadhaarInput
                          id="cust-aadhaar"
                          value={aadhaar}
                          onChange={(digits) => {
                            setAadhaar(digits);
                            setAadhaarError('');
                          }}
                        />
                        <button
                          type="button"
                          className="btn-inline"
                          disabled={aadhaarBusy || aadhaar.length !== 12}
                          onClick={handleSendAadhaarOtp}
                        >
                          {aadhaarBusy ? 'Sending...' : 'Send OTP'}
                        </button>
                      </div>
                    </div>
                    {aadhaarError && <LoanErrorState error={aadhaarError} onRetry={handleSendAadhaarOtp} onClear={() => setAadhaarError('')} />}
                  </>
                ) : (
                  <div className="stack">
                    <OtpPanel
                      sentTo={`Aadhaar XXXX XXXX ${aadhaarLast4}`}
                      idPrefix="cust-aadhaar-otp"
                      verifyLabel="Verify Aadhaar"
                      onVerify={(otp) => loanService.verifyCustomerAadhaarOtp({ fileNo: file.fileNo, kycSessionId, otp })}
                      onResend={async () => {
                        const r = await loanService.sendCustomerAadhaarOtp({ fileNo: file.fileNo, aadhaar });
                        if (r.ok && r.data?.kycSessionId) setKycSessionId(r.data.kycSessionId);
                        return r;
                      }}
                      onVerified={handleAadhaarVerified}
                    />
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => setAadhaarSent(false)}
                    >
                      Change Aadhaar number
                    </button>
                  </div>
                )}
              </>
            ) : (
              <VerifiedRows
                rows={[
                  ['Aadhaar', `XXXX XXXX ${aadhaarLast4 || file.aadhaarLast4 || '7890'}`],
                  ['Name', aadhaarData.name],
                  ['DOB', aadhaarData.dob],
                  ['Address', aadhaarData.address],
                ]}
              />
            )}
          </Card>
        </div>
      </main>

      <StickyCta
        label="Continue to live selfie"
        disabled={!canContinue}
        onClick={handleNext}
      />
    </>
  );
}
