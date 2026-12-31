import { Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom';
import { LoanProvider, useLoan } from './LoanContext.jsx';
import LoanTracker from './LoanTracker.jsx';
import StepNewMobile from './StepNewMobile.jsx';
import StepKyc from './StepKyc.jsx';
import StepSelfieProfile from './StepSelfieProfile.jsx';
import StepCreditConsent from './StepCreditConsent.jsx';
import StepCreditCheck from './StepCreditCheck.jsx';
import StepLimit from './StepLimit.jsx';
import StepProductDetail from './StepProductDetail.jsx';
import StepScheme from './StepScheme.jsx';
import StepSchedule from './StepSchedule.jsx';
import StepImei from './StepImei.jsx';
import StepImeiManual from './StepImeiManual.jsx';
import StepEsignGuide from './StepEsignGuide.jsx';
import StepEsignPreview from './StepEsignPreview.jsx';
import StepEsignOtp from './StepEsignOtp.jsx';
import StepEsignDone from './StepEsignDone.jsx';
import StepMandate from './StepMandate.jsx';
import StepMandateWait from './StepMandateWait.jsx';
import StepMandateResult from './StepMandateResult.jsx';
import StepLock from './StepLock.jsx';
import StepDocs from './StepDocs.jsx';
import StepMoreDetails from './StepMoreDetails.jsx';
import StepCharges from './StepCharges.jsx';
import StepSubmitted from './StepSubmitted.jsx';
import StepTvr from './StepTvr.jsx';
import StepPayout from './StepPayout.jsx';
import StepCancelFile from './StepCancelFile.jsx';
import { blockedLoanRoute, resumeRouteForFile } from './loanSteps.js';
import { isLoanMock } from '../../services/loan.js';
import './loan.css';
import './loanPhase5.css';

function ResumeRedirect() {
  const { file } = useLoan();
  return <Navigate to={resumeRouteForFile(file)} replace />;
}

/** Stops a typed or old link from skipping loan steps or reopening a closed file. */
function StepGate() {
  const { file } = useLoan();
  const screen = (useParams()['*'] || '').replace(/\/+$/, '');
  const goTo = blockedLoanRoute(file, screen, { checkOrder: isLoanMock });
  return goTo ? <Navigate to={goTo} replace /> : <Outlet />;
}

function FileLoanRoutes() {
  return (
    <LoanProvider>
      <Routes>
        <Route index element={<ResumeRedirect />} />
        <Route element={<StepGate />}>
          <Route path="tracker" element={<LoanTracker />} />
          <Route path="kyc" element={<StepKyc />} />
          <Route path="selfie" element={<StepSelfieProfile />} />
          <Route path="credit" element={<StepCreditConsent />} />
          <Route path="credit-check" element={<StepCreditCheck />} />
          <Route path="limit" element={<StepLimit />} />
          <Route path="product/:id" element={<StepProductDetail />} />
          <Route path="scheme" element={<StepScheme />} />
          <Route path="schedule" element={<StepSchedule />} />
          <Route path="imei" element={<StepImei />} />
          <Route path="imei-manual" element={<StepImeiManual />} />
          <Route path="esign" element={<StepEsignGuide />} />
          <Route path="esign/doc/:docKey" element={<StepEsignPreview />} />
          <Route path="esign/otp" element={<StepEsignOtp />} />
          <Route path="esign/done" element={<StepEsignDone />} />
          <Route path="mandate" element={<StepMandate />} />
          <Route path="mandate/wait" element={<StepMandateWait />} />
          <Route path="mandate/result" element={<StepMandateResult />} />
          <Route path="lock" element={<StepLock />} />
          <Route path="docs" element={<StepDocs />} />
          <Route path="more" element={<StepMoreDetails />} />
          <Route path="charges" element={<StepCharges />} />
          <Route path="submitted" element={<StepSubmitted />} />
          <Route path="tvr" element={<StepTvr />} />
          <Route path="payout" element={<StepPayout />} />
          <Route path="cancel" element={<StepCancelFile />} />
        </Route>
        <Route path="*" element={<Navigate to="tracker" replace />} />
      </Routes>
    </LoanProvider>
  );
}

export default function LoanFlow() {
  return (
    <Routes>
      <Route path="new" element={<StepNewMobile />} />
      <Route path=":fileNo/*" element={<FileLoanRoutes />} />
      <Route path="*" element={<Navigate to="new" replace />} />
    </Routes>
  );
}
