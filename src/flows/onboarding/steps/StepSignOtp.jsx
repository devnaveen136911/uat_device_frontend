import StepScreen from '../StepScreen.jsx';
import OtpPanel from '../../../components/OtpPanel.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as vendorService from '../../../services/vendor.js';

export default function StepSignOtp() {
  const { goNext } = useOnboarding();
  const { adoptSession } = useAuth();

  const onSigned = async (data) => {
    adoptSession(data.session, data.retailer);
    await goNext('sign-otp', { agreementSigned: true, signedAt: data.signedAt });
  };

  return (
    <StepScreen slug="sign-otp" backTo="/register/esign" title="Enter e-Sign OTP" sub="This signs the dealer agreement.">
      <OtpPanel
        idPrefix="ob-sign-otp"
        sentTo="the mobile linked with Aadhaar"
        onVerify={(otp) => vendorService.signAgreement({ otp })}
        onResend={() => vendorService.sendAgreementOtp()}
        onVerified={onSigned}
        verifyLabel="Sign agreement"
      />
    </StepScreen>
  );
}
