import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import OtpPanel from '../../../components/OtpPanel.jsx';
import PhotoTile from '../../../components/PhotoTile.jsx';
import Notice from '../../../components/Notice.jsx';
import VerifiedRows from '../../../components/VerifiedRows.jsx';
import StatusChip from '../../../components/StatusChip.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as kycService from '../../../services/kyc.js';
import { isAadhaar, onlyDigits } from '../../../utils/validators.js';

export default function StepOwner() {
  const { draft, goNext } = useOnboarding();
  const o = draft.owner;
  const [aadhaar, setAadhaar] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [kycSessionId, setKycSessionId] = useState(null);
  const [owner, setOwner] = useState(o.verified ? { name: o.name, last4: o.aadhaarLast4 } : null);
  const [selfie, setSelfie] = useState(o.selfie);
  const [face, setFace] = useState(o.faceScore);
  const [matching, setMatching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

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

  const ready = owner && selfie && face;

  return (
    <StepScreen
      slug="owner"
      title="Owner KYC"
      sub="Verify the shop owner with Aadhaar OTP and a live selfie."
      cta={{
        label: 'Continue',
        disabled: !ready,
        onClick: () => goNext('owner', { owner: { aadhaarLast4: owner.last4, name: owner.name, verified: true, selfie, faceScore: face } }),
      }}
    >
      {!owner && (
        <div className="field">
          <label className="field-label" htmlFor="ob-aadhaar">Aadhaar number</label>
          <div className="row">
            <input
              id="ob-aadhaar"
              className="input grow"
              inputMode="numeric"
              placeholder="12-digit Aadhaar"
              value={aadhaar.replace(/(\d{4})(?=\d)/g, '$1 ')}
              disabled={otpSent}
              onChange={(e) => setAadhaar(onlyDigits(e.target.value, 12))}
            />
            {!otpSent && (
              <button type="button" className="btn-inline" disabled={!isAadhaar(aadhaar) || busy} onClick={sendOtp}>
                {busy ? 'Sending...' : 'Get OTP'}
              </button>
            )}
          </div>
          <span className="form-hint">Only the last 4 digits are stored. Demo: any 12 digits starting 2-9.</span>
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
          onVerified={(d) => { setOwner({ name: d.name, last4: aadhaar.slice(-4) }); setAadhaar(''); }}
          verifyLabel="Verify Aadhaar"
        />
      )}

      {owner && <VerifiedRows title="Aadhaar verified" rows={[['Owner name', owner.name], ['Aadhaar', `XXXX XXXX ${owner.last4}`]]} />}
      {error && <Notice tone="error">{error}</Notice>}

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
            {owner ? <StatusChip label="Matched" variant="approved" /> : <StatusChip label="Pending" variant="pending" />}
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
