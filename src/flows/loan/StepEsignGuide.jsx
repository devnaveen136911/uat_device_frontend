import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, FileText } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { LOAN_DOCS } from './loanDocs.js';
import { isMockMode } from '../../config/env.js';

export default function StepEsignGuide() {
  const navigate = useNavigate();
  const { file } = useLoan();

  return (
    <>
      <AppBar
        title="e-Sign documents"
        showBack
        backTo={`/loan/${file.fileNo}/imei`}
        showActions={false}
        rightSlot={<StepRing current={7} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Review & sign loan papers</h2>
            <p>Ask the customer to preview the 3 documents, then verify one Aadhaar e-Sign OTP.</p>
          </div>

          <Notice tone="info">
            1. Preview documents → 2. Accept consent → 3. Enter Aadhaar OTP (signs all 3 together).
          </Notice>

          <div className="stack">
            {LOAN_DOCS.map((doc) => (
              <button
                key={doc.key}
                type="button"
                className="doc-item"
                onClick={() => navigate(`/loan/${file.fileNo}/esign/doc/${doc.key}`)}
              >
                <span className={`doc-item__icon ${file.esignSigned ? 'is-signed' : ''}`}>
                  {file.esignSigned ? <CheckCircle2 size={20} /> : <FileText size={20} />}
                </span>
                <span className="doc-item__meta">
                  <b>{doc.title}</b>
                  <span>{doc.sub}</span>
                </span>
                <ChevronRight size={18} color="var(--color-ink-muted)" />
              </button>
            ))}
          </div>

          <Card style={{ background: 'var(--color-surface-low)' }}>
            <p className="form-hint" style={{ fontSize: 13 }}>
              Borrower: <b>{file.customerName}</b> · Aadhaar <b>XXXX XXXX {file.aadhaarLast4 || (isMockMode ? '7890' : '----')}</b>
            </p>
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
        label={file.esignSigned ? 'View signed documents' : 'Proceed to Aadhaar e-Sign'}
        onClick={() =>
          navigate(file.esignSigned ? `/loan/${file.fileNo}/esign/done` : `/loan/${file.fileNo}/esign/otp`)
        }
      />
    </>
  );
}
