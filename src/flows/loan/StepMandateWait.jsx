import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import * as mandateService from '../../services/mandate.js';

export default function StepMandateWait() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [secs, setSecs] = useState(5);

  useEffect(() => {
    let alive = true;
    const tick = setInterval(() => {
      if (alive) setSecs((s) => Math.max(0, s - 1));
    }, 1000);

    const timer = setTimeout(async () => {
      const res = await mandateService.checkMandateStatus({
        fileNo: file.fileNo,
        mandateId: file.mandateId || 'pending',
        method: 'ENACH',
      });
      if (!alive) return;
      if (!res.ok) {
        await updateFile({ mandateStatus: 'FAILED', mandateError: res.message });
      } else {
        await updateFile({
          mandateStatus: 'ACTIVE',
          mandateUmrn: res.data.umrn,
          mandateError: '',
          currentStep: Math.max(Number(file.currentStep || 1), 9),
          statusLabel: 'Lock pending',
          nextAction: 'Install device lock',
        });
      }
      navigate(`/loan/${file.fileNo}/mandate/result`, { replace: true });
    }, 4500);

    return () => {
      alive = false;
      clearInterval(tick);
      clearTimeout(timer);
    };
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <AppBar title="Waiting for bank" showActions={false} rightSlot={<StepRing current={8} total={15} />} />
      <main className="screen-scroll">
        <div className="loan-body">
          <div className="success-hero" style={{ paddingTop: 28 }}>
            <span className="success-hero__icon is-pending">
              <Loader2 size={36} className="spin" />
            </span>
            <h2>Confirming eNACH mandate...</h2>
            <p>Bank is verifying the customer’s auto-debit approval. Checking again in {secs}s.</p>
          </div>
          <Card>
            <Notice tone="info">Do not close this screen. Demo auto-completes in ~5 seconds.</Notice>
          </Card>
        </div>
      </main>
    </>
  );
}
