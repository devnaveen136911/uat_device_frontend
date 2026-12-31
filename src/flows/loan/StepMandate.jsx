import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, FileSignature, Smartphone } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import LoanErrorState from './LoanErrorState.jsx';
import { useLoan } from './LoanContext.jsx';
import * as mandateService from '../../services/mandate.js';
import { formatRs } from '../../utils/format.js';

const METHODS = [
  { id: 'UPI_AUTOPAY', title: 'UPI AutoPay', sub: 'Fastest · approved in customer UPI app', icon: Smartphone },
  { id: 'ENACH', title: 'eNACH (Debit card / Aadhaar)', sub: 'Wait ~5 seconds for bank confirmation', icon: Building2 },
  { id: 'PHYSICAL_NACH', title: 'Physical NACH form', sub: 'Upload signed paper mandate later', icon: FileSignature },
];

export default function StepMandate() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();
  const [method, setMethod] = useState(file.mandateMethod || 'UPI_AUTOPAY');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleProceed = async () => {
    setError('');
    setBusy(true);
    const res = await mandateService.initiateMandate({ fileNo: file.fileNo, method });
    setBusy(false);

    if (!res.ok) {
      if (['SERVICE_BUSY', 'SESSION_EXPIRED', 'VENDOR_UNAVAILABLE'].includes(res.code)) {
        setError(res);
        return;
      }
      await updateFile({
        mandateMethod: method,
        mandateStatus: 'FAILED',
        mandateError: res.message,
      });
      navigate(`/loan/${file.fileNo}/mandate/result`);
      return;
    }

    if (method === 'ENACH') {
      await updateFile({
        mandateId: res.data.mandateId || '',
        mandateMethod: method,
        mandateStatus: 'PENDING',
        mandateError: '',
      });
      navigate(`/loan/${file.fileNo}/mandate/wait`);
      return;
    }

    await updateFile({
      mandateId: res.data.mandateId || '',
      mandateMethod: method,
      mandateStatus: 'ACTIVE',
      mandateUmrn: res.data.umrn,
      mandateError: '',
      currentStep: Math.max(Number(file.currentStep || 1), 9),
      statusLabel: 'Lock pending',
      nextAction: 'Install device lock',
    });
    navigate(`/loan/${file.fileNo}/mandate/result`);
  };

  return (
    <>
      <AppBar
        title="Bank mandate"
        showBack
        backTo={`/loan/${file.fileNo}/esign/done`}
        showActions={false}
        rightSlot={<StepRing current={8} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Set up AutoPay for EMI</h2>
            <p>Choose how {formatRs(file.emiAmount || 0)}/month will be debited automatically on the 21st.</p>
          </div>

          <div className="choice-list">
            {METHODS.map((m) => {
              const Icon = m.icon;
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`choice-card ${active ? 'is-selected' : ''}`}
                  onClick={() => setMethod(m.id)}
                >
                  <span className="choice-card__icon"><Icon size={20} /></span>
                  <span className="choice-card__text">
                    <span className="choice-card__title">{m.title}</span>
                    <span className="choice-card__sub">{m.sub}</span>
                  </span>
                  <span className="choice-card__radio" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <Card style={{ background: 'var(--color-surface-low)' }}>
            <p className="form-hint" style={{ fontSize: 13 }}>
              Maximum mandate amount: <b>{formatRs(Math.ceil((file.emiAmount || 2000) * 1.1 / 100) * 100)}</b> (valid until loan closure).
            </p>
          </Card>

          {error && <LoanErrorState error={error} onRetry={handleProceed} onClear={() => setError('')} />}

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
        label={busy ? 'Starting mandate...' : 'Continue'}
        disabled={busy}
        onClick={handleProceed}
      />
    </>
  );
}
