import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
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
import { endKycTrip, getKycTrip, leaveForKyc } from '../onboarding/kycTrip.js';
import * as loanService from '../../services/loan.js';
import { isMockMode } from '../../config/env.js';
import { isAadhaar, isPan, upper } from '../../utils/validators.js';
import '../onboarding/onboarding.css';

function getLoanTrip(fileNo) {
  const t = getKycTrip();
  return t && t.flow === 'loan' && t.fileNo === fileNo ? t : null;
}

export default function StepKyc() {
  const navigate = useNavigate();
  const { file, updateFile, reload } = useLoan();

  const [pan, setPan] = useState(file.pan || '');
  const [panData, setPanData] = useState(
    file.panVerified ? { pan: file.pan, panName: file.panName || file.customerName } : null,
  );
  const [panError, setPanError] = useState('');
  const [panBusy, setPanBusy] = useState(false);
  const [askDetails, setAskDetails] = useState(false);
  const [details, setDetails] = useState({ name: file.customerName || '', dob: '' });

  const [method, setMethod] = useState(loanService.isLoanMock ? 'AADHAAR_OTP' : 'LOADING'); // LOADING | ERROR | DIGILOCKER | AADHAAR_OTP
  const [healthError, setHealthError] = useState(null);
  const [handover, setHandover] = useState(() => (getLoanTrip(file.fileNo) && !file.aadhaarVerified ? 'back' : '')); // '' | 'leaving' | 'back'
  const checked = useRef(false);

  const [aadhaar, setAadhaar] = useState('');
  const [aadhaarSent, setAadhaarSent] = useState(false);
  const [kycSessionId, setKycSessionId] = useState('');
  const [aadhaarLast4, setAadhaarLast4] = useState(file.aadhaarLast4 || '');
  const [aadhaarData, setAadhaarData] = useState(
    file.aadhaarVerified
      ? {
          name: file.customerName,
          dob: file.dob || (isMockMode ? '14/05/1994' : 'Not available'),
          address: file.address || (isMockMode ? '12, Demo Nagar, Satellite, Ahmedabad 380015' : 'Not available'),
        }
      : null,
  );
  const [aadhaarError, setAadhaarError] = useState('');
  const [aadhaarBusy, setAadhaarBusy] = useState(false);

  const loadKycMethod = useCallback(async () => {
    if (loanService.isLoanMock) {
      setMethod('AADHAAR_OTP');
      return;
    }
    setMethod('LOADING');
    setHealthError(null);
    const res = await loanService.getHealth();
    if (!res.ok) {
      setHealthError(res);
      setMethod('ERROR');
      return;
    }
    setMethod(res.data?.kycModes?.digilocker === 'real' ? 'DIGILOCKER' : 'AADHAAR_OTP');
  }, []);

  useEffect(() => {
    loadKycMethod();
  }, [loadKycMethod]);

  useEffect(() => {
    if (file.aadhaarVerified) {
      setAadhaarLast4(file.aadhaarLast4 || '');
      setAadhaarData({
        name: file.customerName,
        dob: file.dob || (isMockMode ? '14/05/1994' : 'Not available'),
        address: file.address || (isMockMode ? '12, Demo Nagar, Satellite, Ahmedabad 380015' : 'Not available'),
      });
    }
  }, [file.aadhaarVerified, file.aadhaarLast4, file.customerName, file.dob, file.address]);

  const startDigilocker = async () => {
    if (!panData) return;
    setHandover('leaving');
    setAadhaarBusy(true);
    setAadhaarError('');
    const res = await loanService.startCustomerDigilocker({ fileNo: file.fileNo });
    setAadhaarBusy(false);
    if (!res.ok || !/^https:\/\//.test(res.data?.consentUrl || '')) {
      setHandover('');
      setAadhaarError(res.ok ? 'DigiLocker could not be opened. Please try again.' : res);
      return;
    }
    if (!leaveForKyc({ kycSessionId: res.data.kycSessionId, url: res.data.consentUrl, flow: 'loan', fileNo: file.fileNo })) {
      setHandover('');
      setAadhaarError('This phone does not let the app save its place. Turn off private browsing and try again.');
      return;
    }
    setAadhaarBusy(true); // until the DigiLocker page takes over
  };

  /** After coming back our server asks for the result; what the page said is never trusted. */
  const checkDigilocker = async ({ kycSessionId: id, finished }) => {
    endKycTrip();
    setAadhaarBusy(true);
    setAadhaarError('');
    let res;
    for (let i = 0; i < (finished ? 5 : 1); i += 1) {
      if (i) await new Promise((done) => setTimeout(done, 2500));
      res = await loanService.checkCustomerDigilocker({ fileNo: file.fileNo, kycSessionId: id });
      if (!res.ok || res.data?.status === 'DONE') break;
    }
    setAadhaarBusy(false);
    if (res.ok && res.data?.status === 'DONE') {
      await reload();
      setHandover('');
      return;
    }
    setHandover('');
    if (!res.ok) {
      setAadhaarError(res);
      return;
    }
    setAadhaarError(
      finished
        ? 'The details have not arrived yet. Please verify with DigiLocker again.'
        : 'DigiLocker was not finished. Tap the button to start again.',
    );
  };

  useEffect(() => {
    const trip = getLoanTrip(file.fileNo);
    if (trip && !aadhaarData && !checked.current) {
      checked.current = true;
      checkDigilocker(trip);
    }
    // The phone's Back button can show this screen again exactly as it was left
    const onShow = (event) => {
      if (!event.persisted) return;
      endKycTrip();
      setAadhaarBusy(false);
      setHandover('');
      setAadhaarError('DigiLocker was not finished. Tap the button to start again.');
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      aadhaarLast4: aadhaarLast4 || (isMockMode ? '7890' : undefined),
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

  if (handover) {
    return (
      <main className="handover" role="status" aria-live="polite">
        <span className="handover__icon"><Loader2 size={34} className="spin" /></span>
        <h2>{handover === 'leaving' ? 'Opening DigiLocker' : 'Getting your details'}</h2>
        <p>
          {handover === 'leaving'
            ? 'This screen changes to DigiLocker, the government page. Enter the customer’s Aadhaar number and OTP there. You are then brought back here automatically.'
            : 'This can take a few seconds.'}
        </p>
      </main>
    );
  }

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
              <h2>{method === 'DIGILOCKER' ? 'PAN & DigiLocker' : 'PAN & Aadhaar OTP'}</h2>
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
            <h3 className="section-title" style={{ margin: 0 }}>
              {method === 'DIGILOCKER' ? '2. Aadhaar via DigiLocker' : '2. Aadhaar OTP'}
            </h3>
            {!aadhaarData ? (
              <>
                {method === 'LOADING' && (
                  <p className="form-hint"><Loader2 size={14} className="spin" /> Checking verification method...</p>
                )}
                {method === 'ERROR' && (
                  <div className="stack">
                    {healthError && (
                      <LoanErrorState
                        error={healthError}
                        onRetry={loadKycMethod}
                        onClear={() => setHealthError(null)}
                      />
                    )}
                    {!['SERVICE_BUSY', 'VENDOR_UNAVAILABLE', 'SESSION_EXPIRED'].includes(healthError?.code) && (
                      <button type="button" className="btn-outline" onClick={loadKycMethod}>
                        Retry
                      </button>
                    )}
                  </div>
                )}
                {method === 'DIGILOCKER' && (
                  <div className="stack">
                    <Notice tone="info">
                      Name, date of birth and address come from the customer’s Aadhaar in DigiLocker. You do not type them. DigiLocker opens in this screen and brings you back here.
                    </Notice>
                    {!panData && (
                      <p className="form-hint">Verify the customer’s PAN first to enable DigiLocker.</p>
                    )}
                    {aadhaarError && (
                      <LoanErrorState
                        error={aadhaarError}
                        onRetry={panData ? startDigilocker : undefined}
                        onClear={() => setAadhaarError('')}
                      />
                    )}
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={aadhaarBusy || !panData}
                      onClick={startDigilocker}
                    >
                      {aadhaarBusy ? 'Please wait...' : 'Verify with DigiLocker'}
                    </button>
                  </div>
                )}
                {method === 'AADHAAR_OTP' && (!aadhaarSent ? (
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
                ))}
              </>
            ) : (
              <VerifiedRows
                rows={[
                  ['Aadhaar', `XXXX XXXX ${aadhaarLast4 || file.aadhaarLast4 || (isMockMode ? '7890' : '----')}`],
                  ['Name', aadhaarData.name || (isMockMode ? undefined : 'Not available')],
                  ['DOB', aadhaarData.dob || (isMockMode ? undefined : 'Not available')],
                  ['Address', aadhaarData.address || (isMockMode ? undefined : 'Not available')],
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
