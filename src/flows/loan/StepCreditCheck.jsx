import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Info, Loader2 } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import ScoreGauge from '../../components/ScoreGauge.jsx';
import StepRing from './StepRing.jsx';
import LoanErrorState from './LoanErrorState.jsx';
import { useLoan } from './LoanContext.jsx';
import * as creditService from '../../services/credit.js';

const CHECKLIST = [
  'Consent verified',
  'Fetching credit report',
  'Reading credit history',
  'Checking device & shop risk',
  'Calculating approved limit',
];

export default function StepCreditCheck() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [activeIdx, setActiveIdx] = useState(1);
  const [takingLonger, setTakingLonger] = useState(false);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const runPull = useCallback(() => {
    setError(null);
    setTakingLonger(false);
    setActiveIdx(1);
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let alive = true;
    const isSlow = creditService.isSlowSimulated();

    const t1 = setTimeout(() => alive && setActiveIdx(2), 550);
    const t2 = setTimeout(() => {
      if (!alive) return;
      if (isSlow) setTakingLonger(true);
      setActiveIdx(3);
    }, 1150);
    const t3 = setTimeout(() => alive && setActiveIdx(4), 1700);

    creditService
      .pullCreditScore({
        fileNo: file.fileNo,
        monthlyIncome: file.monthlyIncome,
        existingEmi: file.existingEmi,
        consentOtpToken: file.creditConsentToken,
      })
      .then(async (res) => {
        if (!alive) return;
        if (!res.ok) {
          setError(res);
          return;
        }
        const d = res.data;
        setActiveIdx(5);

        const isRejected = d.decision === 'REJECTED';
        await updateFile({
          creditBureau: d.bureauName,
          creditFallbackUsed: d.fallbackUsed,
          creditScore: d.score,
          creditDecision: d.decision,
          creditReasons: d.reasons,
          creditCheckedAt: d.checkedAt,
          creditMinDownPct: d.minDownPct || 20,
          creditMaxTenure: d.maxTenure || 12,
          approvedLimit: d.approvedLimit,
          currentStep: 4,
          status: isRejected ? 'rejected' : 'pending',
          statusLabel: isRejected
            ? 'Credit rejected'
            : d.decision === 'NO_HISTORY'
              ? 'Starter limit'
              : 'Select scheme',
          nextAction: isRejected ? 'Not eligible now' : 'Choose phone & scheme',
          rejectReason: isRejected ? 'Credit score below Arman policy (demo).' : undefined,
        });

        setTimeout(() => {
          if (alive) navigate(`/loan/${file.fileNo}/limit`, { replace: true });
        }, 420);
      });

    return () => {
      alive = false;
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
    // Run on mount and manual retry
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const pct = Math.min(100, Math.round((activeIdx / CHECKLIST.length) * 100));
  const firstName = String(file.customerName || 'customer').split(' ')[0];

  return (
    <>
      <AppBar
        title="Checking credit"
        showBack={Boolean(error)}
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={3} total={15} />}
      />

      <main className="screen-scroll">
        <div className="loan-body">
          {error ? (
            <LoanErrorState
              error={error}
              onRetry={runPull}
              onClear={() => setError(null)}
            />
          ) : (
            <>
              <Card className="stack" style={{ alignItems: 'center', textAlign: 'center', paddingTop: 18, paddingBottom: 18 }}>
                <ScoreGauge mode="rev" meta={`Finding the best limit for ${firstName}...`} />
              </Card>

              <Card className="check-steps">
                {CHECKLIST.map((item, i) => {
                  const state = i < activeIdx ? 'is-done' : i === activeIdx ? 'is-active' : 'is-wait';
                  return (
                    <div key={item} className={`check-step ${state}`}>
                      <div className="check-step__left">
                        <span className="check-step__dot">
                          {state === 'is-done' ? (
                            <Check size={14} strokeWidth={3} />
                          ) : state === 'is-active' ? (
                            <Loader2 size={14} className="spin" />
                          ) : (
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
                          )}
                        </span>
                        <span>{item}</span>
                      </div>
                    </div>
                  );
                })}
              </Card>

              <div className="credit-progress">
                <div className="credit-progress__track">
                  <div className="credit-progress__fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="credit-progress__meta">
                  <span>Usually takes 2–5 seconds (demo)</span>
                  <span>{pct}%</span>
                </div>
              </div>

              {takingLonger && (
                <div className="notice notice--warn" role="status">
                  <Info size={18} className="notice__icon" />
                  <div className="notice__body">
                    Taking longer than usual, trying again...
                  </div>
                </div>
              )}

              <p className="form-hint" style={{ textAlign: 'center', padding: '0 12px' }}>
                Please don’t close the app. If the network drops, we’ll resume from here.
              </p>
            </>
          )}
        </div>
      </main>
    </>
  );
}
