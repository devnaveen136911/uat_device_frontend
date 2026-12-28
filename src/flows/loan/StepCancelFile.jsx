import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import { useLoan } from './LoanContext.jsx';
import * as loanService from '../../services/loan.js';

const REASONS = [
  'Customer changed mind',
  'Phone out of stock',
  'Down payment issue',
  'KYC / document mismatch',
  'Other reason',
];

export default function StepCancelFile() {
  const navigate = useNavigate();
  const { file } = useLoan();
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCancel = async () => {
    setBusy(true);
    const fullReason = note.trim() ? `${reason} — ${note.trim()}` : reason;
    await loanService.cancelLoanFile(file.fileNo, fullReason);
    setBusy(false);
    navigate(`/files/${file.fileNo}`, { replace: true });
  };

  return (
    <>
      <AppBar
        title="Cancel file"
        showBack
        showActions={false}
        rightSlot={<span className="file-pill">{file.fileNo}</span>}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="success-hero" style={{ paddingTop: 10 }}>
            <span className="success-hero__icon is-bad">
              <AlertTriangle size={34} />
            </span>
            <h2>Cancel {file.fileNo}?</h2>
            <p>This closes the application for {file.customerName}. You can start a new file anytime.</p>
          </div>

          <Card className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>Reason for cancelling</h3>
            <div className="choice-list">
              {REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`choice-card ${reason === r ? 'is-selected' : ''}`}
                  onClick={() => setReason(r)}
                >
                  <span className="choice-card__radio" aria-hidden="true" />
                  <span className="choice-card__text">
                    <span className="choice-card__title">{r}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="cancel-note">Note (optional)</label>
              <input
                id="cancel-note"
                className="input"
                placeholder="Add short remark"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <Notice tone="warn">No payout will be made for a cancelled file.</Notice>
          </Card>
        </div>
      </main>

      <StickyCta
        label={busy ? 'Cancelling...' : 'Confirm cancel file'}
        disabled={busy}
        onClick={handleCancel}
        secondaryLabel="Keep file open"
        onSecondaryClick={() => navigate(-1)}
      />
    </>
  );
}
