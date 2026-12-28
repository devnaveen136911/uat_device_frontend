import AppBar from '../../components/AppBar.jsx';
import StepProgress from '../../components/StepProgress.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import { TOTAL_STEPS, stepMeta } from './steps.js';
import '../../components/forms.css';
import './onboarding.css';

/** Common frame for every onboarding step: app bar, progress, scrolling body, sticky button. */
export default function StepScreen({ slug, title, sub, children, cta, backTo, hideProgress = false, appTitle = 'Register your shop' }) {
  const meta = stepMeta(slug);
  return (
    <>
      <AppBar title={appTitle} showBack backTo={backTo} showActions={false} rightSlot={null} />
      <main className={`screen-scroll ${cta ? 'with-sticky-cta' : ''}`}>
        <div className="flow-body">
          {!hideProgress && meta && (
            <StepProgress current={meta.n} total={TOTAL_STEPS} label={`Step ${meta.n} of ${TOTAL_STEPS} · ${meta.label}`} />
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
