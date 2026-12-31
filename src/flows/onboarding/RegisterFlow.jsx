import { useEffect } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { OnboardingProvider, useOnboarding } from './OnboardingContext.jsx';
import { firstIncompleteBefore, indexOf, stepsFor } from './steps.js';
import StepMobile from './steps/StepMobile.jsx';
import StepDetails from './steps/StepDetails.jsx';
import StepGst from './steps/StepGst.jsx';
import StepBusiness from './steps/StepBusiness.jsx';
import StepOwner from './steps/StepOwner.jsx';
import StepBank from './steps/StepBank.jsx';
import StepShop from './steps/StepShop.jsx';
import StepReview from './steps/StepReview.jsx';
import StepStatus from './steps/StepStatus.jsx';
import StepActivate from './steps/StepActivate.jsx';
import StepAgreement from './steps/StepAgreement.jsx';
import StepEsign from './steps/StepEsign.jsx';
import StepSignOtp from './steps/StepSignOtp.jsx';
import StepDone from './steps/StepDone.jsx';
import ResumeChoice from './ResumeChoice.jsx';
import './onboarding.css';

const SCREENS = {
  mobile: StepMobile,
  details: StepDetails,
  gst: StepGst,
  business: StepBusiness,
  owner: StepOwner,
  bank: StepBank,
  shop: StepShop,
  review: StepReview,
  status: StepStatus,
  activate: StepActivate,
  agreement: StepAgreement,
  esign: StepEsign,
  'sign-otp': StepSignOtp,
  done: StepDone,
};

/** Blocks jumping ahead of the furthest step reached or past an unfinished step; wrong-branch slugs go to the right step 3. */
function StepRoute() {
  const { step } = useParams();
  const { draft } = useOnboarding();
  if (!draft) return <div className="ob-loading">Loading...</div>;

  const Screen = SCREENS[step];
  if (!Screen) return <Navigate to={`/register/${draft.step || 'mobile'}`} replace />;

  const list = stepsFor(draft.hasGst);
  if (!list.some((s) => s.slug === step)) {
    // e.g. /register/gst while "No GST" is chosen
    return <Navigate to={`/register/${draft.hasGst ? 'gst' : 'business'}`} replace />;
  }
  const furthest = Math.max(0, indexOf(draft.step || 'mobile', draft.hasGst));
  if (indexOf(step, draft.hasGst) > furthest) return <Navigate to={`/register/${draft.step || 'mobile'}`} replace />;

  const unfinished = firstIncompleteBefore(step, draft);
  if (unfinished) return <Navigate to={`/register/${unfinished}`} replace />;

  return <Screen key={step} />;
}

/**
 * /register: nothing saved -> start at mobile; finished earlier -> start fresh;
 * unfinished registration saved -> ask "Continue" or "Start new" (ResumeChoice).
 */
function StartOrResume() {
  const { draft, reset } = useOnboarding();
  const finished = Boolean(draft?.agreementSigned);
  useEffect(() => {
    if (finished) reset();
  }, [finished, reset]);
  if (!draft || finished) return <div className="ob-loading">Loading...</div>;
  if (!draft.step || draft.step === 'mobile') return <Navigate to="/register/mobile" replace />;
  return <ResumeChoice />;
}

export default function RegisterFlow() {
  return (
    <OnboardingProvider>
      <Routes>
        <Route index element={<StartOrResume />} />
        <Route path=":step" element={<StepRoute />} />
      </Routes>
    </OnboardingProvider>
  );
}
