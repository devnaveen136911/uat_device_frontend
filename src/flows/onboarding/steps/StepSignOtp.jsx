import StepScreen from '../StepScreen.jsx';
import OtpPanel from '../../../components/OtpPanel.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as vendorService from '../../../services/vendor.js';

export default function StepSignOtp() {
  const { draft, goNext, save } = useOnboarding();
  const { adoptSession } = useAuth();

  const onSigned = async (data) => {
    adoptSession(data.session, data.retailer, data.accessToken);
    await goNext('sign-otp', { agreementSigned: true, signedAt: data.signedAt });
  };

  return (
    <StepScreen slug="sign-otp" backTo="/register/esign" title="Enter e-Sign OTP" sub="This signs the dealer agreement.">
      <OtpPanel
        idPrefix="ob-sign-otp"
        sentTo="the mobile linked with Aadhaar"
        onVerify={(otp) => vendorService.signAgreement({ esignSessionId: draft.esignSessionId, otp })}
        onResend={async () => {
          const res = await vendorService.sendAgreementOtp();
          if (res.ok && res.data?.esignSessionId) {
            await save({ esignSessionId: res.data.esignSessionId });
          }
          return res;
        }}
        onVerified={onSigned}
        verifyLabel="Sign agreement"
      />
    </StepScreen>
  );
}
