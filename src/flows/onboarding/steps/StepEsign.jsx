import { useEffect, useRef, useState } from 'react';
import { FileSignature, Loader2, ShieldCheck } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import Notice from '../../../components/Notice.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import { endKycTrip, getKycTrip, leaveForKyc } from '../kycTrip.js';
import * as vendorService from '../../../services/vendor.js';
import { isMockMode } from '../../../config/env.js';

const NOT_FINISHED = 'The agreement was not signed. Tap the button to start again.';

export default function StepEsign() {
  const { draft, goNext } = useOnboarding();
  const { adoptSession } = useAuth();
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [handover, setHandover] = useState(() => (getKycTrip()?.flow === 'agreement' ? 'back' : '')); // '' | 'leaving' | 'back'
  const [openId, setOpenId] = useState(null); // signed at Digio, but the answer has not reached us yet
  const checked = useRef(false);

  const start = async () => {
    setBusy(true);
    setError('');
    const res = await vendorService.sendAgreementOtp();
    if (!res.ok) {
      setBusy(false);
      return setError(res.message);
    }
    const url = res.data?.signUrl;
    if (!url) {
      setBusy(false);
      return goNext('esign', { esignSessionId: res.data?.esignSessionId || null }); // practice mode: OTP screen
    }
    setHandover('leaving');
    if (!/^https:\/\//.test(url) || !leaveForKyc({ flow: 'agreement', kycSessionId: res.data.esignSessionId, url })) {
      setHandover('');
      setBusy(false);
      setError('This phone does not let the app save its place. Turn off private browsing and try again.');
    }
  };

  /** After coming back our server asks Digio whether the agreement is signed. */
  const check = async ({ id, finished }) => {
    setBusy(true);
    setError('');
    setHandover('back');
    let res;
    for (let i = 0; i < (finished ? 5 : 1); i += 1) {
      if (i) await new Promise((done) => setTimeout(done, 2500)); // the signature can take a few seconds to arrive
      res = await vendorService.checkAgreement({ esignSessionId: id });
      if (!res.ok || res.data?.status !== 'PENDING') break;
    }
    if (res.ok && res.data?.status === 'SIGNED') {
      adoptSession(res.data.session, res.data.retailer, res.data.accessToken);
      await goNext('sign-otp', { agreementSigned: true, signedAt: res.data.signedAt });
      return;
    }
    setBusy(false);
    setHandover('');
    const waiting = !res.ok || (finished && res.data?.status === 'PENDING');
    setOpenId(waiting ? id : null);
    if (!res.ok) setError(res.message);
    else setError(waiting ? 'The signature has not arrived yet. Wait a minute and tap Check again.' : res.data?.message || NOT_FINISHED);
  };

  useEffect(() => {
    const trip = getKycTrip();
    if (trip?.flow === 'agreement' && !checked.current) {
      checked.current = true;
      endKycTrip();
      check({ id: trip.kycSessionId, finished: trip.finished });
    }
    // The phone's Back button can show this screen again exactly as it was left
    const onShow = (event) => {
      if (!event.persisted) return;
      endKycTrip();
      setBusy(false);
      setHandover('');
      setError(NOT_FINISHED);
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (handover) {
    return (
      <main className="handover" role="status" aria-live="polite">
        <span className="handover__icon"><Loader2 size={34} className="spin" /></span>
        <h2>{handover === 'leaving' ? 'Opening Aadhaar e-Sign' : 'Checking your signature'}</h2>
        <p>
          {handover === 'leaving'
            ? 'This screen changes to Digio, our e-Sign partner. Read the agreement and sign there with your Aadhaar OTP. You are then brought back here automatically.'
            : 'This can take a few seconds.'}
        </p>
      </main>
    );
  }

  const startLabel = isMockMode ? 'Send e-Sign OTP' : 'Continue to e-Sign';
  const cta = openId
    ? { label: busy ? 'Checking...' : 'Check again', disabled: busy, onClick: () => check({ id: openId, finished: true }) }
    : { label: busy ? 'Please wait...' : startLabel, disabled: !consent || busy, onClick: start };

  return (
    <StepScreen
      slug="esign"
      backTo="/register/agreement"
      title="Aadhaar e-Sign"
      sub="Sign the dealer agreement with an OTP sent to your Aadhaar-linked mobile."
      cta={cta}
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
          <span>e-Sign by</span><span>{isMockMode ? 'Digio (demo)' : 'Digio'}</span>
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
