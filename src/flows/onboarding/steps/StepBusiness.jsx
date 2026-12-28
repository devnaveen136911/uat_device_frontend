import { useState } from 'react';
import StepScreen from '../StepScreen.jsx';
import PhotoTile from '../../../components/PhotoTile.jsx';
import Notice from '../../../components/Notice.jsx';
import VerifiedRows from '../../../components/VerifiedRows.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as kycService from '../../../services/kyc.js';
import { isPan, upper } from '../../../utils/validators.js';

export const PROOF_TYPES = [
  'Shop & Establishment certificate',
  'Udyam registration',
  'Trade licence',
  'Current account statement',
  'Electricity bill in shop name',
];

export default function StepBusiness() {
  const { draft, goNext } = useOnboarding();
  const init = draft.noGst;
  const [pan, setPan] = useState(init.pan || '');
  const [panName, setPanName] = useState(init.panVerified ? init.panName : '');
  const [shopName, setShopName] = useState(init.shopName || '');
  const [address, setAddress] = useState(init.address || '');
  const [proofs, setProofs] = useState(init.proofs?.length ? init.proofs : [{ type: '', photo: null }, { type: '', photo: null }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const verifyPan = async () => {
    setBusy(true);
    setError('');
    const res = await kycService.verifyPan({ pan });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setPanName(res.data.name);
  };

  const setProof = (i, patch) => setProofs((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const sameType = proofs[0].type && proofs[0].type === proofs[1].type;
  const proofsOk = proofs.every((p) => p.type && p.photo) && !sameType;
  const ready = Boolean(panName) && shopName.trim().length >= 3 && address.trim().length >= 10 && proofsOk;

  return (
    <StepScreen
      slug="business"
      title="PAN & 2 business proofs"
      sub="No GST? No problem. Verify the owner's PAN and add two different proofs that your shop exists."
      cta={{
        label: 'Continue',
        disabled: !ready,
        onClick: () => goNext('business', { noGst: { pan, panName, panVerified: true, shopName: shopName.trim(), address: address.trim(), proofs } }),
      }}
    >
      <div className="field">
        <label className="field-label" htmlFor="ob-pan">Owner PAN</label>
        <div className="row">
          <input
            id="ob-pan"
            className={`input grow ${panName ? 'is-valid' : ''} ${pan.length === 10 && !isPan(pan) ? 'is-invalid' : ''}`}
            placeholder="AAAAA9999A"
            value={pan}
            autoCapitalize="characters"
            onChange={(e) => { setPan(upper(e.target.value, 10)); setPanName(''); }}
          />
          <button type="button" className="btn-inline" disabled={!isPan(pan) || busy || Boolean(panName)} onClick={verifyPan}>
            {busy ? 'Verifying...' : panName ? 'Verified' : 'Verify'}
          </button>
        </div>
        {pan.length === 10 && !isPan(pan) && <span className="form-error">PAN format is 5 letters, 4 digits, 1 letter.</span>}
      </div>
      {panName && <VerifiedRows rows={[['Name on PAN', panName], ['PAN status', 'Valid']]} />}
      {error && <Notice tone="error">{error}</Notice>}

      <div className="field">
        <label className="field-label" htmlFor="ob-shopname">Shop name (as on the board)</label>
        <input id="ob-shopname" className="input" value={shopName} placeholder="e.g. Shree Sai Mobile Point" onChange={(e) => setShopName(e.target.value)} />
      </div>
      <div className="field">
        <label className="field-label" htmlFor="ob-addr">Shop address</label>
        <textarea id="ob-addr" className="input" style={{ height: 76, paddingTop: 12 }} value={address} placeholder="Shop no., market, area, city, PIN" onChange={(e) => setAddress(e.target.value)} />
      </div>

      <div className="stack">
        <h3 className="section-title" style={{ margin: 0 }}>Business proofs (2 different types)</h3>
        {proofs.map((p, i) => (
          <div key={i} className="proof-row">
            <div className="field">
              <label className="field-label" htmlFor={`ob-proof-${i}`}>Proof {i + 1}</label>
              <select id={`ob-proof-${i}`} className="input" value={p.type} onChange={(e) => setProof(i, { type: e.target.value })}>
                <option value="">Choose document</option>
                {PROOF_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <PhotoTile id={`ob-proof-photo-${i}`} label={p.type ? `${p.type} photo` : 'Proof photo'} hint="Tap to take photo" value={p.photo} onChange={(photo) => setProof(i, { photo })} />
          </div>
        ))}
        {sameType && <span className="form-error">Choose two different document types.</span>}
        <span className="form-hint">Photos stay on this phone in the demo. They are not uploaded.</span>
      </div>
    </StepScreen>
  );
}
