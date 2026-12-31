import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import { useLoan } from './LoanContext.jsx';
import { LOAN_STEPS, resumeRouteForFile } from './loanSteps.js';
import { formatRs } from '../../utils/format.js';

export default function LoanTracker() {
  const navigate = useNavigate();
  const { file } = useLoan();
  const current = Number(file.currentStep || 1);
  const canResume = file.status !== 'rejected' && file.status !== 'cancelled' && file.status !== 'approved';

  return (
    <>
      <AppBar
        title="Application tracker"
        showBack
        backTo={`/files/${file.fileNo}`}
        showActions={false}
        rightSlot={<span className="file-pill">{file.fileNo}</span>}
      />

      <main className={`screen-scroll ${canResume ? 'with-sticky-cta' : ''}`}>
        <div className="loan-body">
          <Card className="stack">
            <div className="tracker-top">
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 800 }}>{file.customerName}</h2>
                <span className="form-hint">{file.productName} · {file.mobileMasked}</span>
              </div>
              <StatusChip label={file.statusLabel} variant={file.status} />
            </div>
            {file.approvedLimit > 0 && (
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--color-ink-secondary)' }}>Approved limit</span>
                <b>{formatRs(file.approvedLimit)}</b>
              </div>
            )}
          </Card>

          <Card style={{ padding: '4px 6px' }}>
            <ul className="tracker-list">
              {LOAN_STEPS.map((s) => {
                const done = file.status === 'approved' || s.num < current;
                const isCurrent = file.status !== 'approved' && s.num === current;
                const clickable = Boolean(s.path) && file.status !== 'cancelled' && file.status !== 'rejected' && (file.status === 'approved' || s.num <= current);
                return (
                  <li key={s.num}>
                    <button
                      type="button"
                      className="tracker-item"
                      disabled={!clickable}
                      onClick={() => clickable && navigate(`/loan/${file.fileNo}/${s.path}`)}
                    >
                      <span
                        className={`tracker-dot ${done ? 'is-done' : isCurrent ? 'is-current' : ''}`}
                      >
                        {done ? <Check size={14} strokeWidth={3} /> : s.num}
                      </span>
                      <span className="tracker-meta">
                        <b>{s.title}</b>
                        <span>{s.sub}</span>
                      </span>
                      {clickable ? <ChevronRight size={18} color="var(--color-ink-muted)" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </main>

      {canResume && (
        <StickyCta
          label={`Continue step ${current} of 15`}
          onClick={() => navigate(resumeRouteForFile(file))}
          secondaryLabel="Cancel file"
          onSecondaryClick={() => navigate(`/loan/${file.fileNo}/cancel`)}
        />
      )}
    </>
  );
}
