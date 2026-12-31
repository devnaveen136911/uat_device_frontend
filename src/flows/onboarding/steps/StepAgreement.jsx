import { useState } from 'react';
import StepScreen from '../StepScreen.jsx';
import AgreementDoc from './AgreementDoc.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';

export default function StepAgreement() {
  const { draft, goNext } = useOnboarding();
  const [read, setRead] = useState(Boolean(draft.agreementRead));
  return (
    <StepScreen
      slug="agreement"
      backTo="/register/activate"
      title="Dealer agreement"
      sub="Read the agreement with Arman Financial Services. You will sign it with Aadhaar e-Sign next."
      cta={{ label: 'Proceed to e-Sign', disabled: !read, onClick: () => goNext('agreement', { agreementRead: true }) }}
    >
      <AgreementDoc draft={draft} />
      <label className="check-line consent-box">
        <input type="checkbox" checked={read} onChange={(e) => setRead(e.target.checked)} />
        <span>I have read and understood the dealer agreement.</span>
      </label>
    </StepScreen>
  );
}
