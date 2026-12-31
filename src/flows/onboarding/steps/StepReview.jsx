import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import Notice from '../../../components/Notice.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as vendorService from '../../../services/vendor.js';

export default function StepReview() {
  const navigate = useNavigate();
  const { draft, goNext } = useOnboarding();
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const business = draft.hasGst
    ? `${draft.gst?.tradeName}, GSTIN ${draft.gst?.gstin} verified, PAN linked`
    : `${draft.noGst?.shopName || 'Shop name: our team reads it from your document'}, PAN ${draft.noGst?.pan}${draft.noGst?.panVerified ? '' : ' (being checked)'} + ${draft.noGst?.proofs.map((p) => p.type).join(', ')}`;
  const photoCount = Object.values(draft.shop?.photos || {}).filter(Boolean).length;

  const rows = [
    { t: 'Mobile & email', v: `XXXXXX${draft.mobile.slice(-4)}, ${draft.email}`, edit: 'mobile' },
    { t: 'Business', v: business, edit: draft.hasGst ? 'gst' : 'business' },
    { t: 'Owner KYC', v: `${draft.owner?.name}, Aadhaar XXXX ${draft.owner?.aadhaarLast4} and selfie verified`, edit: 'owner' },
    { t: 'Bank account', v: `${draft.bank?.bankName} XXXXXX${draft.bank?.accountLast4} verified`, edit: 'bank' },
    { t: 'Shop photos', v: `${photoCount} photos, ${draft.shop?.location ? 'location captured' : 'manual address'}`, edit: 'shop' },
    { t: 'Brands', v: (draft.shop?.brands || []).join(', '), edit: 'shop' },
  ];

  const submit = async () => {
    setBusy(true);
    setError('');
    const res = await vendorService.submitApplication();
    setBusy(false);
    if (!res.ok) return setError(res.message);
    goNext('review', { application: res.data });
  };

  return (
    <StepScreen
      slug="review"
      title="Check your details"
      sub="Tap Edit to change anything before you submit."
      cta={{ label: busy ? 'Submitting...' : 'Submit for review', disabled: !agree || busy, onClick: submit }}
    >
      <div className="stack">
        {rows.map((r) => (
          <div key={r.t} className="ui-card review-row">
            <CheckCircle2 size={20} className="review-row__icon" />
            <div className="review-row__text">
              <b>{r.t}</b>
              <span>{r.v}</span>
            </div>
            <button type="button" className="link-btn" onClick={() => navigate(`/register/${r.edit}`)}>Edit</button>
          </div>
        ))}
      </div>
      <label className="check-line consent-box">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>I confirm these details are correct and agree to the Terms of registration.</span>
      </label>
      {error && <Notice tone="error">{error}</Notice>}
    </StepScreen>
  );
}
