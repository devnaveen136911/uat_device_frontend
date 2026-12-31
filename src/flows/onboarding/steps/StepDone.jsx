import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, FileText } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import AgreementDoc from './AgreementDoc.jsx';
import Notice from '../../../components/Notice.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';

export default function StepDone() {
  const navigate = useNavigate();
  const { draft } = useOnboarding();
  const [showDoc, setShowDoc] = useState(false);

  return (
    <StepScreen slug="done" backTo="/register/sign-otp" cta={{ label: 'Go to Home', onClick: () => navigate('/home', { replace: true }) }}>
      <div className="success-hero">
        <span className="success-hero__icon"><CheckCircle2 size={38} /></span>
        <h2>Agreement signed</h2>
        <p>You can now sell phones on EMI with Arman.</p>
      </div>
      <div className="ui-card kv">
        <span>Retailer code</span><span>{draft.retailerCode}</span>
        <span>Signed by</span><span>{draft.owner?.name}</span>
        <span>Signed on</span><span>{draft.signedAt ? new Date(draft.signedAt).toLocaleString('en-IN') : '-'}</span>
      </div>
      <button type="button" className="btn-outline" onClick={() => setShowDoc((v) => !v)}>
        <FileText size={18} /> {showDoc ? 'Hide' : 'Preview'} signed agreement
      </button>
      {showDoc && <AgreementDoc draft={draft} signed signedAt={draft.signedAt} />}
      <Notice tone="info">A copy has been sent to {draft.email} (demo: no email is sent).</Notice>
    </StepScreen>
  );
}
