import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Loader2, ShieldCheck, Wifi } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import LoanErrorState from './LoanErrorState.jsx';
import { useLoan } from './LoanContext.jsx';
import * as lockService from '../../services/lock.js';

const LOCK_STEPS = [
  'Register device IMEI',
  'Connect new phone to Wi-Fi & scan QR',
  'Enrol RocketPay DLC lock policy',
];

function DemoQrSvg() {
  return (
    <svg width="136" height="136" viewBox="0 0 21 21" aria-label="Demo enrolment QR code">
      <rect width="21" height="21" fill="#fff" />
      <path d="M1,1 h6 v6 h-6 z M2,2 v4 h4 v-4 z M3,3 h2 v2 h-2 z" fill="#1A1C1D" />
      <path d="M14,1 h6 v6 h-6 z M15,2 v4 h4 v-4 z M16,3 h2 v2 h-2 z" fill="#1A1C1D" />
      <path d="M1,14 h6 v6 h-6 z M2,15 v4 h4 v-4 z M3,16 h2 v2 h-2 z" fill="#1A1C1D" />
      <path
        d="M9,2 h2 v2 h-2 z M10,5 h2 v3 h-3 v-2 h1 z M2,9 h3 v2 h-3 z M7,9 h2 v3 h-2 z M11,9 h4 v2 h-4 z M17,9 h2 v4 h-2 z M9,13 h3 v2 h-3 z M14,14 h2 v4 h-2 z M18,15 h2 v4 h-2 z M10,17 h3 v2 h-3 z"
        fill="#1A1C1D"
      />
    </svg>
  );
}

export default function StepLock() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const [stage, setStage] = useState(file.lockEnrolled ? 3 : 0); // 0 idle, 1 registering, 2 wifi, 3 enrolled
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const runEnrolment = async () => {
    setError('');
    setBusy(true);
    setStage(1);
    const reg = await lockService.registerLock({ fileNo: file.fileNo, imei1: file.imei1 });
    if (!reg.ok) {
      setBusy(false);
      setError(reg);
      return;
    }

    setStage(2);
    await new Promise((r) => setTimeout(r, 2400));

    const res = await lockService.checkLockStatus({ fileNo: file.fileNo });
    setBusy(false);

    if (!res.ok) {
      setError(res);
      return;
    }

    setStage(3);
    await updateFile({
      lockEnrolled: true,
      lockEnrolledAt: res.data.enrolledAt,
      currentStep: Math.max(Number(file.currentStep || 1), 10),
      statusLabel: 'Docs pending',
      nextAction: 'Upload invoice & photos',
    });
  };

  useEffect(() => {
    if (file.lockEnrolled) setStage(3);
  }, [file.lockEnrolled]);

  const pct = stage === 0 ? 10 : stage === 1 ? 35 : stage === 2 ? 70 : 100;

  return (
    <>
      <AppBar
        title="Device lock setup"
        showBack
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={9} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Install EMI device lock</h2>
            <p>On the new phone welcome screen, tap 6 times, connect Wi-Fi and scan this QR code.</p>
          </div>

          <Card className="qr-card">
            <div className="qr-box">
              <DemoQrSvg />
            </div>
            <span className="file-pill">IMEI: {file.imei1 || '860000000000017'}</span>
            <p className="form-hint">RocketPay DLC enrolment QR (demo)</p>
          </Card>

          <Card className="stack">
            <div className="lock-progress">
              <div className="lock-progress__fill" style={{ width: `${pct}%` }} />
            </div>

            <div className="check-steps">
              {LOCK_STEPS.map((label, i) => {
                const idx = i + 1;
                const state =
                  stage === 3 || stage > idx ? 'is-done' : stage === idx && busy ? 'is-active' : 'is-wait';
                return (
                  <div key={label} className={`check-step ${state}`}>
                    <div className="check-step__left">
                      <span className="check-step__dot">
                        {state === 'is-done' ? (
                          <Check size={14} strokeWidth={3} />
                        ) : state === 'is-active' ? (
                          <Loader2 size={14} className="spin" />
                        ) : i === 1 ? (
                          <Wifi size={13} />
                        ) : (
                          <ShieldCheck size={13} />
                        )}
                      </span>
                      <span>{label}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {stage === 3 && (
              <Notice tone="success">
                <b>Device enrolled!</b> Lock protection is active on {file.productName}.
              </Notice>
            )}
            {error && <LoanErrorState error={error} onRetry={runEnrolment} onClear={() => setError('')} />}
          </Card>

          <button
            type="button"
            className="cancel-link-btn"
            onClick={() => navigate(`/loan/${file.fileNo}/cancel`)}
          >
            Cancel this file
          </button>
        </div>
      </main>

      <StickyCta
        label={
          stage === 3
            ? 'Continue to invoice & photos'
            : busy
              ? 'Checking lock status...'
              : error
                ? 'Retry lock check'
                : 'Start lock enrolment check'
        }
        disabled={busy}
        onClick={() => (stage === 3 ? navigate(`/loan/${file.fileNo}/docs`) : runEnrolment())}
      />
    </>
  );
}
