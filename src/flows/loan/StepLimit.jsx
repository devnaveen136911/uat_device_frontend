import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, CheckCircle2, ChevronDown, ChevronUp, Smartphone, XCircle } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import ScoreGauge from '../../components/ScoreGauge.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { bandForScore } from '../../services/credit.js';
import { isMockMode } from '../../config/env.js';
import { formatRs } from '../../utils/format.js';
import { formatDate } from '../../utils/time.js';

export default function StepLimit() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [open, setOpen] = useState(true);

  const decision = file.creditDecision || (file.approvedLimit === 0 ? 'REJECTED' : 'APPROVED');
  const isRejected = decision === 'REJECTED';
  const isNtc = decision === 'NO_HISTORY';
  const score = file.creditScore;
  const limit = Number(file.approvedLimit || 0);
  const minDownPct = Number(file.creditMinDownPct || (isNtc ? 25 : 20));
  const maxTenure = Number(file.creditMaxTenure || 12);
  const band = bandForScore(score);
  const maxPhonePrice = limit > 0 ? Math.floor(limit / (1 - minDownPct / 100) / 100) * 100 : 0;

  const reasons = file.creditReasons || (isMockMode
    ? [
        `Approved limit: ${formatRs(limit)} based on credit policy (demo)`,
        'Income and existing EMI capacity checked',
        'Shop risk profile: Low',
      ]
    : []);

  const handleNext = async () => {
    if (isRejected) {
      navigate('/files');
      return;
    }
    await updateFile({
      currentStep: Math.max(Number(file.currentStep || 1), 5),
      statusLabel: 'Select scheme',
      nextAction: 'Choose phone & EMI plan',
    });
    navigate(`/loan/${file.fileNo}/scheme`);
  };

  return (
    <>
      <AppBar
        title={isRejected ? 'Credit decision' : 'Approved limit'}
        showBack
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={4} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <Card style={{ padding: '20px 16px' }}>
            <ScoreGauge
              score={score}
              mode={isNtc ? 'empty' : 'settle'}
              tone={band.tone}
              label={isNtc ? 'New to credit · Starter limit' : `Credit score ${score ?? '—'} · ${band.label}`}
              meta={`Report from ${file.creditBureau || 'Credit bureau'} · ${formatDate(file.creditCheckedAt || new Date().toISOString())}${file.creditFallbackUsed ? ' (backup used)' : ''}`}
            />
          </Card>

          <section className={`limit-hero ${isNtc ? 'is-ntc' : isRejected ? 'is-rejected' : ''}`}>
            <div className="limit-hero__top">
              <div>
                <h2>
                  {isRejected
                    ? 'Not eligible right now'
                    : `Approved limit up to ${formatRs(limit)}`}
                </h2>
                <p>
                  {isRejected
                    ? 'Credit score did not meet the current Arman policy. Try again after 90 days.'
                    : isNtc
                      ? 'Starter limit offered with slightly higher down payment · valid 7 days'
                      : 'Max phone loan amount · valid 7 days'}
                </p>
              </div>
              {isRejected ? <XCircle size={28} /> : <BadgeCheck size={28} />}
            </div>

            {!isRejected && (
              <div className="limit-hero__chips">
                <span className="limit-hero__chip">Tenure up to {maxTenure} months</span>
                <span className="limit-hero__chip">Min down payment {minDownPct}%</span>
              </div>
            )}
          </section>

          <Card>
            <button
              type="button"
              className="accordion-head"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span>How this limit was decided</span>
              {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {open && (
              <div className="reason-list">
                {reasons.map((r) => (
                  <div key={r} className="reason-item">
                    <CheckCircle2
                      size={18}
                      color={isRejected ? 'var(--color-primary-dark)' : 'var(--color-green)'}
                      style={{ flexShrink: 0, marginTop: 1 }}
                    />
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {!isRejected && (
            <Card className="row" style={{ gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: 'var(--color-surface-container)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Smartphone size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>What customer can buy</h3>
                <p className="form-hint" style={{ fontSize: 13 }}>
                  Phones up to <b>{formatRs(maxPhonePrice)}</b> with {minDownPct}% down payment
                </p>
              </div>
            </Card>
          )}

          <p className="form-hint" style={{ textAlign: 'center' }}>
            Limit is decided by Arman credit policy (demo rules). Retailer cannot change it.
          </p>
        </div>
      </main>

      <StickyCta
        label={isRejected ? 'Back to files' : 'Choose phone & scheme'}
        onClick={handleNext}
      />
    </>
  );
}
