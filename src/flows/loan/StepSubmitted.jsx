import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import VerifiedRows from '../../components/VerifiedRows.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { formatRs } from '../../utils/format.js';

export default function StepSubmitted() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const handleGoTvr = async () => {
    await updateFile({
      currentStep: Math.max(Number(file.currentStep || 1), 14),
      status: 'process',
      statusLabel: 'TVR in progress',
      nextAction: 'Verification call active',
    });
    navigate(`/loan/${file.fileNo}/tvr`, { replace: true });
  };

  return (
    <>
      <AppBar
        title="Application submitted"
        showBack
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={13} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="success-hero" style={{ paddingTop: 18 }}>
            <span className="success-hero__icon">
              <CheckCircle2 size={38} />
            </span>
            <h2>File submitted for TVR!</h2>
            <p>Arman will call the customer shortly to verify the purchase.</p>
          </div>

          <div className="code-box">{file.fileNo}</div>

          <Card>
            <VerifiedRows
              rows={[
                ['Customer', file.customerName],
                ['Phone', file.productName],
                ['Loan amount', formatRs(file.loanAmount || 0)],
                ['IMEI status', file.imeiReviewMode ? 'Manual review' : 'Matched'],
              ]}
            />
          </Card>
        </div>
      </main>

      <StickyCta label="Proceed to TVR status" onClick={handleGoTvr} />
    </>
  );
}
