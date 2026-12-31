import { useState } from 'react';
import { PartyPopper } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import OtpBoxes from '../../../components/OtpBoxes.jsx';
import Notice from '../../../components/Notice.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as vendorService from '../../../services/vendor.js';
import { isMockMode } from '../../../config/env.js';

export default function StepActivate() {
  const { draft, goNext } = useOnboarding();
  const [code, setCode] = useState(draft.retailerCode);
  const [mpin, setMpin] = useState('');
  const [mpin2, setMpin2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const mismatch = mpin2.length === 4 && mpin !== mpin2;

  const activate = async () => {
    setBusy(true);
    setError('');
    const res = await vendorService.activateAccount({ mpin });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setCode(res.data.retailerCode);
  };

  return (
    <StepScreen
      slug="activate"
      backTo="/register/status"
      title={code ? 'Account activated' : 'Activate your account'}
      sub={code ? 'Use this retailer code to log in.' : 'Set a 4-digit MPIN for quick login on this phone.'}
      cta={
        code
          ? { label: 'Continue to dealer agreement', onClick: () => goNext('activate', { retailerCode: code, mpinSet: true }) }
          : { label: busy ? 'Activating...' : 'Activate', disabled: mpin.length !== 4 || mpin !== mpin2 || busy, onClick: activate }
      }
    >
      {code ? (
        <>
          <div className="success-hero">
            <span className="success-hero__icon"><PartyPopper size={34} /></span>
            <h2>Welcome to Arman</h2>
            <p>Your retailer code</p>
          </div>
          <div className="code-box">{code}</div>
          <Notice tone="info">One last step: sign the dealer agreement with Aadhaar e-Sign.</Notice>
        </>
      ) : (
        <>
          <div className="field">
            <span className="field-label">New MPIN</span>
            <OtpBoxes length={4} secret value={mpin} onChange={setMpin} idPrefix="mpin1" />
          </div>
          <div className="field">
            <span className="field-label">Confirm MPIN</span>
            <OtpBoxes length={4} secret value={mpin2} onChange={setMpin2} idPrefix="mpin2" autoFocus={false} error={mismatch} />
            {mismatch && <span className="form-error">MPINs do not match.</span>}
          </div>
          <span className="form-hint">Do not use 1111 or your birth year. Never share your MPIN.</span>
          {isMockMode && <span className="demo-hint">Demo: login MPIN stays 1234</span>}
          {error && <Notice tone="error">{error}</Notice>}
        </>
      )}
    </StepScreen>
  );
}
