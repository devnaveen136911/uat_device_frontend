import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Ban, Check, Devices, LifeBuoy, Phone, ShieldCheck, Smartphone, Wallet } from './icons.js';
import AppBar from '../../components/AppBar.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import Notice from '../../components/Notice.jsx';
import * as filesService from '../../services/files.js';
import * as productService from '../../services/product.js';
import { formatRs } from '../../utils/format.js';
import { emiFor } from '../../utils/emi.js';
import { formatDate, timeAgo } from '../../utils/time.js';
import { STAGES, stageIndex } from './fileStages.js';
import './workspace.css';

export default function FileDetail() {
  const { fileNo } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [scheme, setScheme] = useState(null);
  const [error, setError] = useState('');
  const [callNote, setCallNote] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.all([filesService.getFile(fileNo), productService.listSchemes()]).then(([fr, sr]) => {
      if (!live) return;
      if (!fr.ok) return setError(fr.message);
      setFile(fr.data);
      if (sr.ok) setScheme(sr.data.find((s) => s.id === fr.data.schemeId) || null);
    });
    return () => { live = false; };
  }, [fileNo]);

  if (error) {
    return (
      <>
        <AppBar title="File details" showBack backTo="/files" showActions={false} />
        <main className="screen-scroll"><div className="ws-body"><Notice tone="error">{error}</Notice></div></main>
      </>
    );
  }
  if (!file) {
    return (
      <>
        <AppBar title="File details" showBack backTo="/files" showActions={false} />
        <main className="screen-scroll"><div className="ws-loading">Loading file...</div></main>
      </>
    );
  }

  const closed = file.status === 'cancelled' || file.status === 'rejected';
  const paid = file.status === 'approved';
  const current = stageIndex(file.currentStep);
  const emi = scheme && file.loanAmount ? emiFor(file.loanAmount, scheme.interestRatePa, scheme.tenureMonths) : 0;

  return (
    <>
      <AppBar
        title="File details"
        showBack
        backTo="/files"
        showActions={false}
        rightSlot={
          <button type="button" className="appbar__icon-btn" aria-label="Get help for this file" onClick={() => navigate(`/support/new?fileNo=${file.fileNo}`)}>
            <LifeBuoy size={22} />
          </button>
        }
      />
      <main className="screen-scroll">
        <div className="ws-body">
          <section className="ui-card stack">
            <div className="file-card__top">
              <div>
                <h2 className="fd-name">{file.customerName}</h2>
                <span className="file-card__no">File No. <b>{file.fileNo}</b></span>
              </div>
              <StatusChip label={file.statusLabel} variant={file.status} />
            </div>
            <div className="fd-phone">
              <span><Smartphone size={18} /> {file.mobileMasked}</span>
              <button type="button" className="btn-inline btn-inline--ghost" onClick={() => setCallNote((v) => !v)}>
                <Phone size={16} /> Call
              </button>
            </div>
            {callNote && <span className="demo-hint">Demo: call to {file.mobileMasked} is simulated.</span>}
          </section>

          {!closed && !paid && (
            <section className="fd-action">
              <div>
                <b>Action needed: {file.nextAction}</b>
                <span>Step {file.currentStep} of 15 · {STAGES[current].title}</span>
              </div>
              <button type="button" className="btn-primary" onClick={() => navigate(`/loan/${file.fileNo}`)}>
                Resume application <ArrowRight size={18} />
              </button>
            </section>
          )}

          {closed && (
            <Notice tone={file.status === 'rejected' ? 'error' : 'warn'}>
              <b>{file.statusLabel}:</b> {file.rejectReason || file.cancelReason || 'This file is closed.'}
            </Notice>
          )}

          {paid && (
            <section className="ui-card stack fd-paid">
              <div className="fd-card-head"><h3>Payout</h3><Wallet size={20} /></div>
              <div className="kv">
                <span>Amount</span><span>{formatRs(file.loanAmount)}</span>
                <span>Mode</span><span>NEFT</span>
                <span>UTR</span><span className="mono">{file.utr}</span>
                <span>Paid on</span><span>{formatDate(file.updatedAt)}</span>
              </div>
            </section>
          )}

          <section className="ui-card stack">
            <div className="fd-card-head"><h3>Device & loan details</h3><Devices size={20} /></div>
            <div className="kv">
              <span>Device</span><span>{file.productName}<br /><small>{formatRs(file.price)}</small></span>
              <span>IMEI</span><span className="mono">{file.imei1 || 'Not scanned yet'}</span>
              <span>Down payment</span><span>{file.downPayment ? formatRs(file.downPayment) : '-'}</span>
              <span>Loan amount</span><span><b>{file.loanAmount ? formatRs(file.loanAmount) : '-'}</b></span>
              <span>EMI plan</span><span className="fd-emi">{emi ? `${formatRs(emi)} × ${scheme.tenureMonths} months` : '-'}</span>
            </div>
          </section>

          <section className="ui-card stack">
            <div className="fd-card-head"><h3>Customer & KYC</h3><ShieldCheck size={20} /></div>
            <div className="check-list">
              <div className="check-item"><span>PAN<br /><b>{file.pan}</b></span><StatusChip label="Verified" variant="approved" /></div>
              <div className="check-item"><span>Aadhaar<br /><b>XXXX XXXX {file.aadhaarLast4}</b></span><StatusChip label="Verified" variant="approved" /></div>
              <div className="check-item">
                <span>Live selfie<br /><b>Face match</b></span>
                {file.currentStep > 2 ? <StatusChip label="Matched" variant="approved" /> : <StatusChip label="Pending" variant="pending" />}
              </div>
              <div className="check-item">
                <span>Credit score<br /><b>{file.creditScore || '-'}</b></span>
                <span className="fd-limit">{file.approvedLimit ? `Limit ${formatRs(file.approvedLimit)}` : file.status === 'rejected' ? 'Not eligible' : 'Pending'}</span>
              </div>
            </div>
          </section>

          <section className="ui-card stack">
            <div className="fd-card-head">
              <h3>Application progress</h3>
              <span className="fd-step">{paid ? 'Completed' : `Step ${file.currentStep} of 15`}</span>
            </div>
            <ol className="timeline">
              {STAGES.map((s, i) => {
                const done = paid || i < current;
                const now = !paid && i === current;
                const bad = now && closed;
                return (
                  <li key={s.title} className={bad ? 'is-bad' : done ? 'is-done' : now ? 'is-now' : ''}>
                    <span className="timeline__dot">{bad ? <Ban size={13} /> : done ? <Check size={14} /> : null}</span>
                    <span className="timeline__text">
                      <b>{s.title}</b>
                      <span>{done ? s.done : now ? (closed ? file.statusLabel : 'Pending action') : ''}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          <p className="fd-foot">Created {formatDate(file.createdAt)} · Updated {timeAgo(file.updatedAt)}</p>
        </div>
      </main>
    </>
  );
}
