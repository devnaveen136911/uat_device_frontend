import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import StepProgress from '../../components/StepProgress.jsx';
import { useLoan } from './LoanContext.jsx';
import { formatRs } from '../../utils/format.js';

function buildSchedule(tenureMonths, emiAmount) {
  const rows = [];
  const base = new Date();
  for (let i = 1; i <= tenureMonths; i += 1) {
    const due = new Date(base.getFullYear(), base.getMonth() + i, 21);
    const label = due.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    rows.push({ no: i, dueDate: label, amount: emiAmount });
  }
  return rows;
}

export default function StepSchedule() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [busy, setBusy] = useState(false);

  const tenure = Number(file.tenureMonths || 9);
  const emi = Number(file.emiAmount || 0);
  const totalRepayable = emi * tenure;

  const schedule = useMemo(() => buildSchedule(tenure, emi), [tenure, emi]);

  const handleConfirm = async () => {
    setBusy(true);
    await updateFile({
      planConfirmedAt: new Date().toISOString(),
      currentStep: Math.max(Number(file.currentStep || 1), 6),
      status: 'pending',
      statusLabel: 'IMEI pending',
      nextAction: 'Scan & verify IMEI',
    });
    setBusy(false);
    navigate(`/loan/${file.fileNo}/tracker`, { replace: true });
  };

  return (
    <>
      <AppBar
        title="Confirm repayment schedule"
        showBack
        backTo={`/loan/${file.fileNo}/scheme`}
        showActions={false}
        rightSlot={<span className="file-pill">{file.fileNo}</span>}
      />

      <main className="screen-scroll with-sticky-cta" style={{ paddingBottom: 108 }}>
        <div className="loan-body">
          <StepProgress current={5} total={15} label="Step 5 of 15 · Repayment schedule" />

          <div className="chip-row">
            <span className="chip">{file.productName}</span>
            <span className="chip">{tenure} months</span>
            <span className="chip">EMI {formatRs(emi)}</span>
            <span className="chip">Down {formatRs(file.downPayment)}</span>
          </div>

          <div className="sched-table-wrap">
            <table className="sched-table">
              <thead>
                <tr>
                  <th>EMI no.</th>
                  <th>Due date</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((row) => (
                  <tr key={row.no}>
                    <td><b>{row.no}</b></td>
                    <td>{row.dueDate}</td>
                    <td><b>{formatRs(row.amount)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sched-total">
            <span>Total repayable</span>
            <span>{formatRs(totalRepayable)}</span>
          </div>

          <Card style={{ padding: 12, display: 'flex', gap: 10, alignItems: 'flex-start', background: 'var(--color-surface-low)' }}>
            <Info size={18} color="var(--color-ink-secondary)" style={{ flexShrink: 0, marginTop: 1 }} />
            <p className="form-hint" style={{ fontSize: 13 }}>
              AutoPay will debit on each due date. Customer gets a reminder 3 days before.
            </p>
          </Card>
        </div>
      </main>

      <div className="sticky-cta">
        <div className="sched-btn-row">
          <button
            type="button"
            className="btn-outline"
            onClick={() => navigate(`/loan/${file.fileNo}/scheme`)}
          >
            Edit selection
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={handleConfirm}
          >
            {busy ? 'Saving...' : 'Confirm & proceed'}
          </button>
        </div>
      </div>
    </>
  );
}
