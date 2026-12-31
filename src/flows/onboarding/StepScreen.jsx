import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import StepProgress from '../../components/StepProgress.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import { useOnboarding } from './OnboardingContext.jsx';
import { TOTAL_STEPS, stepMeta, stepNav } from './steps.js';
import '../../components/forms.css';
import './onboarding.css';

/** Common frame for every onboarding step: app bar, progress, scrolling body, sticky button. */
export default function StepScreen({ slug, title, sub, children, cta, backTo, hideProgress = false, appTitle = 'Register your shop' }) {
  const navigate = useNavigate();
  const { draft } = useOnboarding();
  const meta = stepMeta(slug);
  const { back, next, jump } = stepNav(slug, draft);
  const open = (s) => navigate(`/register/${s.slug}`);
  return (
    <>
      <AppBar title={appTitle} showBack backTo={backTo || (back ? `/register/${back.slug}` : undefined)} showActions={false} rightSlot={null} />
      <main className={`screen-scroll ${cta ? 'with-sticky-cta' : ''}`}>
        <div className="flow-body">
          {!hideProgress && meta && (
            <StepProgress current={meta.n} total={TOTAL_STEPS} label={`Step ${meta.n} of ${TOTAL_STEPS} · ${meta.label}`} />
          )}
          {(back || next) && (
            <nav className="step-nav" aria-label="Steps">
              {back ? (
                <button type="button" className="link-btn" onClick={() => open(back)}><ChevronLeft size={16} /> Back</button>
              ) : <span />}
              {jump && <button type="button" className="link-btn" onClick={() => open(jump)}>Go to step {jump.n}: {jump.label}</button>}
              {next && <button type="button" className="link-btn" onClick={() => open(next)}>Next <ChevronRight size={16} /></button>}
            </nav>
          )}
          {(title || sub) && (
            <div className="flow-head">
              {title && <h2>{title}</h2>}
              {sub && <p>{sub}</p>}
            </div>
          )}
          {children}
        </div>
      </main>
      {cta && <StickyCta {...cta} />}
    </>
  );
}
