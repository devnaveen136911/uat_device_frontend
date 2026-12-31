import { useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import VerifiedRows from '../../components/VerifiedRows.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { isMockMode } from '../../config/env.js';
import { formatRs } from '../../utils/format.js';

export default function StepMandateResult() {
  const navigate = useNavigate();
  const { file } = useLoan();
  const ok = file.mandateStatus === 'ACTIVE';

  return (
    <>
      <AppBar
        title="Mandate status"
        showBack
        backTo={`/loan/${file.fileNo}/mandate`}
        showActions={false}
        rightSlot={<StepRing current={8} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="success-hero" style={{ paddingTop: 18 }}>
            <span className={`success-hero__icon ${ok ? '' : 'is-bad'}`}>
              {ok ? <CheckCircle2 size={38} /> : <XCircle size={38} />}
            </span>
            <h2>{ok ? 'AutoPay mandate active!' : 'Mandate failed'}</h2>
            <p>
              {ok
                ? 'Monthly EMI will be collected automatically on the 21st.'
                : file.mandateError || 'Bank could not complete the mandate. Try another method.'}
            </p>
          </div>

          {ok && (
            <Card>
              <VerifiedRows
                rows={[
                  ['Method', String(file.mandateMethod || 'UPI_AUTOPAY').replace('_', ' ')],
                  ['UMRN', file.mandateUmrn || (isMockMode ? 'UMRN-DEMO' : 'Not available')],
                  ['EMI amount', formatRs(file.emiAmount || 0)],
                ]}
              />
            </Card>
          )}
        </div>
      </main>

      <StickyCta
        label={ok ? 'Continue to device lock' : 'Retry or switch method'}
        onClick={() => navigate(ok ? `/loan/${file.fileNo}/lock` : `/loan/${file.fileNo}/mandate`)}
      />
    </>
  );
}
