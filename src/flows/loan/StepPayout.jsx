import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import VerifiedRows from '../../components/VerifiedRows.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import * as loanService from '../../services/loan.js';
import { isMockMode } from '../../config/env.js';
import { formatRs } from '../../utils/format.js';

export default function StepPayout() {
  const navigate = useNavigate();
  const { file, reload } = useLoan();
  const { retailer } = useAuth();
  const shopName = retailer?.shopName || (isMockMode ? 'Shree Sai Mobile Point' : 'your registered shop bank account');
  const [paid, setPaid] = useState(file.status === 'approved' && Boolean(file.utr));
  const [utr, setUtr] = useState(file.utr || '');

  useEffect(() => {
    if (file.status === 'approved' && file.utr) {
      setPaid(true);
      setUtr(file.utr);
      return undefined;
    }

    let alive = true;
    const timer = setTimeout(async () => {
      if (!loanService.isLoanMock) {
        await reload();
        return;
      }
      const res = await loanService.completePayout(file.fileNo);
      if (!alive || !res.ok) return;
      setUtr(res.data.utr);
      setPaid(true);
      await reload();
    }, 2400);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // Run payout simulation once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <AppBar
        title="Payout / NEFT"
        showBack
        backTo="/files"
        showActions={false}
        rightSlot={<StepRing current={15} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="success-hero" style={{ paddingTop: 22 }}>
            <span className={`success-hero__icon ${paid ? '' : 'is-pending'}`}>
              {paid ? <CheckCircle2 size={38} /> : <Loader2 size={36} className="spin" />}
            </span>
            <h2>{paid ? 'Payout credited!' : 'NEFT payout pending...'}</h2>
            <p>
              {paid
                ? `${formatRs(file.loanAmount || 0)} transferred to ${shopName}.`
                : 'Initiating NEFT transfer to your registered shop bank account.'}
            </p>
          </div>

          {paid && (
            <>
              <div className="payout-utr">UTR: {utr}</div>
              <Card>
                <VerifiedRows
                  rows={[
                    ['File No.', file.fileNo],
                    ['Customer', file.customerName],
                    ['Phone', file.productName],
                    ['Amount paid', formatRs(file.loanAmount || 0)],
                    ['Mode', isMockMode ? 'NEFT (Demo)' : 'NEFT'],
                  ]}
                />
              </Card>
            </>
          )}
        </div>
      </main>

      <StickyCta
        label={paid ? 'Back to Home' : 'Processing NEFT...'}
        disabled={!paid}
        onClick={() => navigate('/home')}
        secondaryLabel={paid ? 'View file details' : undefined}
        onSecondaryClick={() => navigate(`/files/${file.fileNo}`)}
      />
    </>
  );
}
