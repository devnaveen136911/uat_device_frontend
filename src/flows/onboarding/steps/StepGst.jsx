import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StepScreen from '../StepScreen.jsx';
import VerifiedRows from '../../../components/VerifiedRows.jsx';
import Notice from '../../../components/Notice.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import { isGstVerified } from '../steps.js';
import { isMockMode } from '../../../config/env.js';
import * as kycService from '../../../services/kyc.js';
import { isGstin, upper } from '../../../utils/validators.js';

export default function StepGst() {
  const navigate = useNavigate();
  const { draft, goNext } = useOnboarding();
  const [gstin, setGstin] = useState(draft.gst?.gstin || '');
  const [data, setData] = useState(isGstVerified(draft.gst) ? draft.gst : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const formatOk = isGstin(gstin);

  const verify = async () => {
    setBusy(true);
    setError('');
    const res = await kycService.verifyGstin({ gstin });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    if (!isGstVerified(res.data)) return setError('This GSTIN could not be verified. Check the number and try again.');
    setData(res.data);
  };

  return (
    <StepScreen
      slug="gst"
      title="Verify your GST"
      sub="Enter your GSTIN. The PAN linked to it is fetched and verified automatically."
      cta={{ label: 'Continue', disabled: !data, onClick: () => goNext('gst', { ...(draft.gst?.pan && draft.gst.pan !== data.pan ? { owner: {}, bank: {} } : {}), gst: data }) }}
    >
      <div className="field">
        <label className="field-label" htmlFor="ob-gstin">GSTIN</label>
        <div className="row">
          <input
            id="ob-gstin"
            className={`input grow ${gstin.length === 15 && !formatOk ? 'is-invalid' : ''} ${data ? 'is-valid' : ''}`}
            placeholder="15-character GSTIN"
            value={gstin}
            autoCapitalize="characters"
            onChange={(e) => { setGstin(upper(e.target.value, 15)); setData(null); setError(''); }}
          />
          <button type="button" className="btn-inline" disabled={!formatOk || busy || Boolean(data)} onClick={verify}>
            {busy ? 'Verifying...' : data ? 'Verified' : 'Verify'}
          </button>
        </div>
        {gstin.length === 15 && !formatOk && <span className="form-error">This does not look like a GSTIN. Example: 24ABCDE1234F1Z5</span>}
        {isMockMode && <span className="form-hint">Demo: any valid-format GSTIN works, e.g. 24ABCDE1234F1Z5</span>}
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {data && (
        <>
          <VerifiedRows
            rows={[
              ['Business name', data.tradeName],
              ['Legal name', data.legalName],
              ['PAN (from GSTIN)', data.pan],
              ['Constitution', data.constitution],
              ['GST status', data.status],
              ['Address', data.address],
            ].filter(([, value]) => value)}
          />
          <Notice tone="info">Fetched from government records. These details cannot be edited.</Notice>
        </>
      )}

      <button type="button" className="link-btn" onClick={() => navigate('/register/details')}>
        Don't have GST? Go back and choose No GST
      </button>
    </StepScreen>
  );
}
