import { Navigate, Route, Routes } from 'react-router-dom';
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
import { resumeRouteForFile } from './loanSteps.js';
import './loan.css';

function ResumeRedirect() {
  const { file } = useLoan();
  return <Navigate to={resumeRouteForFile(file)} replace />;
}

function FileLoanRoutes() {
  return (
    <LoanProvider>
      <Routes>
        <Route index element={<ResumeRedirect />} />
        <Route path="tracker" element={<LoanTracker />} />
        <Route path="kyc" element={<StepKyc />} />
        <Route path="selfie" element={<StepSelfieProfile />} />
        <Route path="credit" element={<StepCreditConsent />} />
        <Route path="credit-check" element={<StepCreditCheck />} />
        <Route path="limit" element={<StepLimit />} />
        <Route path="product/:id" element={<StepProductDetail />} />
        <Route path="scheme" element={<StepScheme />} />
        <Route path="schedule" element={<StepSchedule />} />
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
