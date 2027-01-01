import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import AadhaarInput from '../../../components/AadhaarInput.jsx';
import OtpPanel from '../../../components/OtpPanel.jsx';
import PhotoTile from '../../../components/PhotoTile.jsx';
import Notice from '../../../components/Notice.jsx';
import VerifiedRows from '../../../components/VerifiedRows.jsx';
import StatusChip from '../../../components/StatusChip.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import { endKycTrip, getKycTrip, leaveForKyc } from '../kycTrip.js';
import * as kycService from '../../../services/kyc.js';
import { isMockMode } from '../../../config/env.js';
import { isAadhaar } from '../../../utils/validators.js';

export default function StepOwner() {
  const navigate = useNavigate();
  const { draft, setDraft, save, goNext, reloadDraft } = useOnboarding();
  const o = draft.owner || {};
  const [aadhaar, setAadhaar] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [kycSessionId, setKycSessionId] = useState(null);
  const [owner, setOwner] = useState(o.verified ? { name: o.name, last4: o.aadhaarLast4, nameMatches: o.nameMatchesPan !== false, practice: isMockMode || o.practice === true } : null);
  const [selfie, setSelfie] = useState(o.selfie || o.selfiePhotoId);
  const [face, setFace] = useState(o.faceScore);
  const [matching, setMatching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [method, setMethod] = useState(isMockMode ? 'AADHAAR_OTP' : null);
  const [panIssue, setPanIssue] = useState(null); // { text, blocks }
  // Our own screen before leaving for DigiLocker and after coming back, so the change is not sudden
  const [handover, setHandover] = useState(() => {
    const t = getKycTrip();
    return t && t.flow === 'onboarding' && !o.verified ? 'back' : '';
  }); // '' | 'leaving' | 'back'
  const checked = useRef(false);

  useEffect(() => {
    if (isMockMode) return undefined;
    let live = true;
    kycService.getKycOptions().then((res) => live && setMethod(res.ok ? res.data.ownerKyc : 'AADHAAR_OTP'));
    return () => { live = false; };
  }, []);

  /** The PAN may turn out wrong once it is compared with the owner's Aadhaar. */
  const finishOwner = (d, last4) => {
    setOwner({ name: d.name, last4, nameMatches: d.nameMatchesPan !== false, practice: isMockMode || d.practice === true });
    // The PAN is checked together with the Aadhaar, so the saved copy is read again to show it as verified
    if (!isMockMode) reloadDraft();
    if (d.panIssue) setPanIssue({ text: d.panIssue, blocks: d.panBlocks !== false });
  };

  /** Aadhaar and selfie from the start, for example when the saved details are of another person. */
  const startAgain = async () => {
    setBusy(true);
    setError('');
    const res = await kycService.resetOwner();
    setBusy(false);
    if (!res.ok) return setError(res.message);
    if (isMockMode) await save({ owner: {} });
    else setDraft(res.data);
    setOwner(null);
    setSelfie(null);
    setFace(null);
    setPanIssue(null);
    setAadhaar('');
    setOtpSent(false);
    setKycSessionId(null);
  };

  const startDigilocker = async () => {
    setHandover('leaving');
    setBusy(true);
    setError('');
    const res = await kycService.startDigilocker();
    setBusy(false);
    if (!res.ok || !/^https:\/\//.test(res.data?.consentUrl || '')) {
      setHandover('');
      return setError(res.message || 'DigiLocker could not be opened. Please try again.');
    }
    if (!leaveForKyc({ kycSessionId: res.data.kycSessionId, url: res.data.consentUrl })) {
      setHandover('');
      return setError('This phone does not let the app save its place. Turn off private browsing and try again.');
    }
    setBusy(true); // until the DigiLocker page takes over
  };

  /** After coming back our server asks for the result; what the page said is never trusted. */
  const checkDigilocker = async ({ kycSessionId: id, finished }) => {
    endKycTrip();
    setBusy(true);
    setError('');
    let res;
    for (let i = 0; i < (finished ? 5 : 1); i += 1) {
      if (i) await new Promise((done) => setTimeout(done, 2500)); // the details can take a few seconds to arrive
      res = await kycService.checkDigilocker({ kycSessionId: id });
      if (!res.ok || res.data?.status === 'DONE') break;
    }
    setBusy(false);
    setHandover('');
    if (res.ok && res.data?.status === 'DONE') return finishOwner(res.data, res.data.last4 || '');
    if (!res.ok) return setError(res.message);
    setError(finished ? 'The details have not arrived yet. Please verify with DigiLocker again.' : 'DigiLocker was not finished. Tap the button to start again.');
  };

  useEffect(() => {
    const trip = getKycTrip();
    if (trip && trip.flow === 'onboarding' && !owner && !checked.current) {
      checked.current = true;
      checkDigilocker(trip);
    }
    // The phone's Back button can show this screen again exactly as it was left
    const onShow = (event) => {
      if (!event.persisted) return;
      endKycTrip();
      setBusy(false);
      setHandover('');
      setError('DigiLocker was not finished. Tap the button to start again.');
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fixPan = async () => {
    await reloadDraft();
    navigate('/register/business');
  };

  const panLabel = draft.hasGst ? 'Name matches PAN linked to GSTIN' : 'Name matches PAN (No GST)';

  const sendOtp = async () => {
    setBusy(true);
    setError('');
    const res = await kycService.sendAadhaarOtp({ aadhaar });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setKycSessionId(res.data?.kycSessionId || null);
    setOtpSent(true);
  };

  const onSelfie = async (photo) => {
    setSelfie(photo);
    setFace(null);
    setError('');
    setMatching(true);
    const res = await kycService.matchSelfie(photo);
    setMatching(false);
    if (res.ok) setFace(res.data?.faceScore ?? res.data?.score ?? 0);
    else setError(res.message || 'Face match failed. Please retake selfie.');
  };

  const ready = owner && selfie && face && !panIssue?.blocks;

  if (handover) {
    return (
      <main className="handover" role="status" aria-live="polite">
        <span className="handover__icon"><Loader2 size={34} className="spin" /></span>
        <h2>{handover === 'leaving' ? 'Opening DigiLocker' : 'Getting your details'}</h2>
        <p>
          {handover === 'leaving'
            ? 'This screen changes to DigiLocker, the government page. Enter your Aadhaar number and OTP there. You are then brought back here automatically.'
            : 'This can take a few seconds.'}
        </p>
      </main>
    );
  }

  return (
    <StepScreen
      slug="owner"
      title="Owner KYC"
      sub={method === 'DIGILOCKER' ? 'Verify the shop owner with DigiLocker and a live selfie.' : 'Verify the shop owner with Aadhaar OTP and a live selfie.'}
      cta={{
        label: 'Continue',
        disabled: !ready,
        onClick: () => goNext('owner', { owner: { aadhaarLast4: owner.last4, name: owner.name, verified: true, nameMatchesPan: owner.nameMatches, practice: owner.practice, selfie, faceScore: face } }),
      }}
    >
      {!owner && method === 'DIGILOCKER' && (
        <div className="stack">
          <Notice tone="info">Name, date of birth and address come from your Aadhaar in DigiLocker. You do not type them. DigiLocker opens in this screen and brings you back here.</Notice>
          <button type="button" className="btn-primary" disabled={busy} onClick={startDigilocker}>
            {busy ? 'Please wait...' : 'Verify with DigiLocker'}
          </button>
        </div>
      )}
      {!owner && method === 'AADHAAR_OTP' && (
        <div className="field">
          <label className="field-label" htmlFor="ob-aadhaar">Aadhaar number</label>
          <div className="row">
            <AadhaarInput id="ob-aadhaar" value={aadhaar} disabled={otpSent} onChange={setAadhaar} />
            {!otpSent && (
              <button type="button" className="btn-inline" disabled={!isAadhaar(aadhaar) || busy} onClick={sendOtp}>
                {busy ? 'Sending...' : 'Get OTP'}
              </button>
            )}
          </div>
          <span className="form-hint">Only the last 4 digits are stored.{isMockMode ? ' Demo: any 12 digits starting 2-9.' : ''}</span>
        </div>
      )}

      {otpSent && !owner && (
        <OtpPanel
          idPrefix="ob-aadhaar-otp"
          sentTo="the mobile linked with Aadhaar"
          onVerify={(otp) => kycService.verifyAadhaarOtp({ kycSessionId, otp })}
          onResend={async () => {
            const res = await kycService.sendAadhaarOtp({ aadhaar });
            if (res.ok && res.data?.kycSessionId) setKycSessionId(res.data.kycSessionId);
            return res;
          }}
          onVerified={(d) => { finishOwner(d, aadhaar.slice(-4)); setAadhaar(''); }}
          verifyLabel="Verify Aadhaar"
        />
      )}

      {owner && (
        <>
          <VerifiedRows title={owner.practice ? 'Practice data, not a real check' : 'Aadhaar verified'} rows={[['Owner name', owner.name], ['Aadhaar', `XXXX XXXX ${owner.last4}`]]} />
          <button type="button" className="link-btn" disabled={busy} onClick={startAgain}>Not this person? Verify Aadhaar again</button>
        </>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      {panIssue && (
        <Notice tone={panIssue.blocks ? 'error' : 'warn'}>
          {panIssue.text}{' '}
          {panIssue.blocks && <button type="button" className="link-btn" onClick={fixPan}>Correct the PAN</button>}
        </Notice>
      )}

      <div className="ui-card stack">
        <h3 className="section-title" style={{ margin: 0 }}>Live selfie</h3>
        <div className="selfie-box">
          <PhotoTile id="ob-selfie" label="Selfie" hint="Tap to open live camera" facing="user" liveness value={selfie} onChange={onSelfie} />
          <div className="selfie-tips">
            <span>• Face inside the circle</span>
            <span>• Good light, no cap or dark glasses</span>
            <span>• Only the owner, no one else</span>
            <span>• Live photo only, no upload</span>
          </div>
        </div>
      </div>

      <div className="ui-card">
        <h3 className="section-title">Checks</h3>
        <div className="check-list">
          <div className="check-item">
            <span>{panLabel}</span>
            {!owner ? (
              <StatusChip label="Pending" variant="pending" />
            ) : owner.nameMatches ? (
              <StatusChip label="Matched" variant="approved" />
            ) : (
              <StatusChip label="Manual check" variant="process" />
            )}
          </div>
          <div className="check-item">
            <span>Selfie matches Aadhaar photo</span>
            {matching ? (
              <StatusChip label="Checking..." variant="process" />
            ) : face ? (
              <StatusChip label={`Matched ${face}%`} variant="approved" />
            ) : (
              <StatusChip label="Pending" variant="pending" />
            )}
          </div>
        </div>
      </div>
      {matching && <p className="form-hint"><Loader2 size={12} className="spin" /> Checking face match...</p>}
      {ready && <Notice tone="success"><CheckCircle2 size={14} style={{ verticalAlign: -2 }} /> Owner KYC complete.</Notice>}
    </StepScreen>
  );
}
