import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import * as loanService from '../../services/loan.js';
import { isMockMode } from '../../config/env.js';
import { formatRs } from '../../utils/format.js';

export default function StepCharges() {
  const navigate = useNavigate();
  const { file, updateFile, reload } = useLoan();
  const [collected, setCollected] = useState(Boolean(file.chargesConfirmed));

  const down = Number(file.downPayment || 0);
  const feeKnown = file.processingFee != null || isMockMode;
  const fee = feeKnown ? Number(file.processingFee ?? 499) : 0;
  const gstKnown = file.processingGst != null || feeKnown;
  const gst = gstKnown ? Number(file.processingGst ?? Math.round(fee * 0.18)) : 0;
  const totalUpfront = down + fee + gst;

  const handleSubmit = async () => {
    if (!collected) return;
    if (loanService.isLoanMock) {
      await updateFile({
        chargesConfirmed: true,
        submittedAt: new Date().toISOString(),
        currentStep: Math.max(Number(file.currentStep || 1), 13),
        status: 'process',
        statusLabel: 'Submitted',
        nextAction: 'Waiting for TVR call',
      });
    } else {
      const res = await loanService.submitFile(file.fileNo, { chargesConfirmed: true });
      if (!res.ok) return;
      await reload();
    }
    navigate(`/loan/${file.fileNo}/submitted`, { replace: true });
  };

  return (
    <>
      <AppBar
        title="Upfront charges"
        showBack
        backTo={`/loan/${file.fileNo}/more`}
        showActions={false}
        rightSlot={<StepRing current={12} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Confirm upfront collection</h2>
            <p>Collect the down payment and fee from the customer before submitting the file.</p>
          </div>

          <Card className="stack">
            <div className="emi-summary-rows">
              <div className="emi-summary-row">
                <span>Down payment</span>
                <span>{formatRs(down)}</span>
              </div>
              <div className="emi-summary-row">
                <span>Processing fee</span>
                <span>{feeKnown ? formatRs(fee) : 'Not available'}</span>
              </div>
              <div className="emi-summary-row">
                <span>GST (18% on fee)</span>
                <span>{gstKnown ? formatRs(gst) : 'Not available'}</span>
              </div>
              <div className="emi-summary-total">
                <span>Total collected from customer</span>
                <span>{feeKnown && gstKnown ? formatRs(totalUpfront) : 'Not available'}</span>
              </div>
            </div>
          </Card>

          <Notice tone="info">
            Namra will disburse <b>{formatRs(file.loanAmount || 0)}</b> to your shop bank account after TVR approval.
          </Notice>

          <Card>
            <label className="check-line">
              <input
                type="checkbox"
                checked={collected}
                onChange={(e) => setCollected(e.target.checked)}
              />
              <span>
                I confirm that <b>{feeKnown && gstKnown ? formatRs(totalUpfront) : 'the upfront amount'}</b> has been collected from {file.customerName} (cash / UPI).
              </span>
            </label>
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
        label="Submit application"
        disabled={!collected}
        onClick={handleSubmit}
      />
    </>
  );
}
