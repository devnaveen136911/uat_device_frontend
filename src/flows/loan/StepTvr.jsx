import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, PhoneCall, XCircle } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import * as loanService from '../../services/loan.js';
import { isMockMode } from '../../config/env.js';

export default function StepTvr() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const { retailer } = useAuth();
  const shopName = retailer?.shopName || (isMockMode ? 'Shree Sai Mobile Point' : 'your registered shop bank account');
  const [state, setState] = useState(file.tvrApproved ? 'approved' : 'calling'); // calling | approved | failed

  const runCheck = () => {
    setState('calling');
    const timer = setTimeout(async () => {
      if (!loanService.isLoanMock) {
        const res = await loanService.getTvrStatus(file.fileNo);
        if (res.ok && res.data?.status === 'APPROVED') {
          setState('approved');
          return;
        }
        setState('failed');
        return;
      }
      if (loanService.isTvrFailSimulated()) {
        setState('failed');
        await updateFile({
          tvrApproved: false,
          status: 'pending',
          statusLabel: 'TVR failed',
          nextAction: 'Retry TVR call',
        });
        return;
      }
      setState('approved');
      await updateFile({
        tvrApproved: true,
        tvrApprovedAt: new Date().toISOString(),
        currentStep: Math.max(Number(file.currentStep || 1), 15),
        status: 'process',
        statusLabel: 'NEFT pending',
        nextAction: 'View payout status',
      });
    }, 4200);
    return timer;
  };

  useEffect(() => {
    if (file.tvrApproved) return undefined;
    const t = runCheck();
    return () => clearTimeout(t);
    // Run TVR auto-check once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <AppBar
        title="Tele-verification (TVR)"
        showBack
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={14} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="success-hero" style={{ paddingTop: 22 }}>
            <span
              className={`success-hero__icon ${
                state === 'calling' ? 'is-pending' : state === 'failed' ? 'is-bad' : ''
              }`}
            >
              {state === 'calling' ? (
                <PhoneCall size={34} />
              ) : state === 'failed' ? (
                <XCircle size={36} />
              ) : (
                <CheckCircle2 size={36} />
              )}
            </span>
            <h2>
              {state === 'calling'
                ? 'TVR call in progress...'
                : state === 'failed'
                  ? 'TVR verification failed'
                  : 'TVR approved!'}
            </h2>
            <p>
              {state === 'calling'
                ? `Calling ${file.customerName} (${file.mobileMasked}) to confirm phone & EMI plan.`
                : state === 'failed'
                  ? 'Customer did not answer or answers did not match. Ask customer to be ready and retry.'
                  : 'Customer confirmed all details. Payout is now being processed.'}
            </p>
          </div>

          <Card>
            <Notice tone={state === 'approved' ? 'success' : state === 'failed' ? 'error' : 'info'}>
              {state === 'calling'
                ? (loanService.isLoanMock
                    ? 'Demo mode: TVR auto-approves in ~4 seconds (toggle "TVR call failed" in Demo screens to test failure).'
                    : 'Waiting for Arman tele-verification call to complete.')
                : state === 'failed'
                  ? 'You can retry TVR once the customer is available.'
                  : `Approved for NEFT disbursement to ${shopName}.`}
            </Notice>
          </Card>
        </div>
      </main>

      {state === 'approved' && (
        <StickyCta
          label="View payout / NEFT status"
          onClick={() => navigate(`/loan/${file.fileNo}/payout`, { replace: true })}
        />
      )}
      {state === 'failed' && (
        <StickyCta label="Retry TVR call" onClick={runCheck} />
      )}
    </>
  );
}
