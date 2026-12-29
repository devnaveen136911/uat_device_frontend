import { useState } from 'react';
import { FileSignature, ShieldCheck } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import Notice from '../../../components/Notice.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as vendorService from '../../../services/vendor.js';

export default function StepEsign() {
  const { draft, goNext } = useOnboarding();
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const start = async () => {
    setBusy(true);
    setError('');
    const res = await vendorService.sendAgreementOtp();
    setBusy(false);
    if (!res.ok) return setError(res.message);
    goNext('esign', { esignSessionId: res.data?.esignSessionId || null });
  };

  return (
    <StepScreen
      slug="esign"
      backTo="/register/agreement"
      title="Aadhaar e-Sign"
      sub="Sign the dealer agreement with an OTP sent to your Aadhaar-linked mobile."
      cta={{ label: busy ? 'Sending OTP...' : 'Send e-Sign OTP', disabled: !consent || busy, onClick: start }}
    >
      <div className="ui-card stack">
        <div className="loc-card">
          <span className="loc-card__icon"><FileSignature size={20} /></span>
          <div className="loc-card__text">
            <b>Document</b>
            <span>Dealer agreement · 1 document</span>
          </div>
        </div>
        <div className="kv">
          <span>Signer</span><span>{draft.owner?.name}</span>
          <span>Aadhaar</span><span>XXXX XXXX {draft.owner?.aadhaarLast4}</span>
          <span>e-Sign by</span><span>Digio (demo)</span>
        </div>
      </div>
      <label className="check-line consent-box">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          I agree to use my Aadhaar number and OTP only to e-Sign this document. My Aadhaar details will not be stored
          or used for anything else.
        </span>
      </label>
      <Notice tone="info"><ShieldCheck size={14} style={{ verticalAlign: -2 }} /> Your Aadhaar number is not shared with the retailer app.</Notice>
      {error && <Notice tone="error">{error}</Notice>}
    </StepScreen>
  );
}
