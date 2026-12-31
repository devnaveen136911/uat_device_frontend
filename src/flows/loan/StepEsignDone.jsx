import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Download, FileCheck2 } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { downloadDoc, LOAN_DOCS } from './loanDocs.js';
import { isMockMode } from '../../config/env.js';

export default function StepEsignDone() {
  const navigate = useNavigate();
  const { file } = useLoan();
  const { retailer } = useAuth();

  return (
    <>
      <AppBar
        title="Documents signed"
        showBack
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={7} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="success-hero">
            <span className="success-hero__icon">
              <CheckCircle2 size={36} />
            </span>
            <h2>All 3 documents signed!</h2>
            <p>Ref: {file.esignRefId || (isMockMode ? 'DIGIO-DEMO' : 'Not available')}</p>
          </div>

          <div className="stack">
            {LOAN_DOCS.map((doc) => (
              <div key={doc.key} className="doc-item">
                <span className="doc-item__icon is-signed">
                  <FileCheck2 size={20} />
                </span>
                <button
                  type="button"
                  className="doc-item__meta"
                  style={{ textAlign: 'left' }}
                  onClick={() => navigate(`/loan/${file.fileNo}/esign/doc/${doc.key}`)}
                >
                  <b>{doc.title}</b>
                  <span>Signed · Tap to preview</span>
                </button>
                <button
                  type="button"
                  className="appbar__icon-btn"
                  aria-label={`Download ${doc.title}`}
                  onClick={() => downloadDoc(doc.key, file, retailer)}
                >
                  <Download size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>

      <StickyCta
        label="Continue to bank mandate"
        onClick={() => navigate(`/loan/${file.fileNo}/mandate`)}
      />
    </>
  );
}
