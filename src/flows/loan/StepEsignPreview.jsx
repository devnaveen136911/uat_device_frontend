import { useNavigate, useParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import { useLoan } from './LoanContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { downloadDoc, LOAN_DOCS } from './loanDocs.js';
import { isMockMode } from '../../config/env.js';
import { formatRs } from '../../utils/format.js';

export default function StepEsignPreview() {
  const { docKey } = useParams();
  const navigate = useNavigate();
  const { file } = useLoan();
  const { retailer } = useAuth();

  const meta = LOAN_DOCS.find((d) => d.key === docKey) || LOAN_DOCS[0];
  const months = Number(file.tenureMonths || 9);
  const emi = Number(file.emiAmount || 0);
  const signed = Boolean(file.esignSigned);
  const aadhaarLast4 = file.aadhaarLast4 || (isMockMode ? '7890' : '----');
  const feeText = file.processingFee != null ? formatRs(file.processingFee) : (isMockMode ? formatRs(499) : 'Not available');
  const gstText = file.processingGst != null ? formatRs(file.processingGst) : (isMockMode ? formatRs(90) : 'Not available');
  const retailerLabel = retailer?.shopName
    ? `${retailer.shopName}${retailer.code ? ` (${retailer.code})` : ''}`
    : (isMockMode ? 'Shree Sai Mobile Point (NDP-R-1045)' : 'Not available');
  const refLabel = file.esignRefId || (isMockMode ? 'DIGIO-DEMO' : 'Not available');

  return (
    <>
      <AppBar
        title={meta.title}
        showBack
        backTo={signed ? `/loan/${file.fileNo}/esign/done` : `/loan/${file.fileNo}/esign`}
        showActions={false}
        rightSlot={
          <button
            type="button"
            className="appbar__icon-btn"
            aria-label="Download document"
            onClick={() => downloadDoc(meta.key, file, retailer)}
          >
            <Download size={20} />
          </button>
        }
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="doc-preview">
            <h3>ARMAN FINANCIAL SERVICES LTD.</h3>
            <p className="doc-sub">{meta.title}{isMockMode ? ' · DEMO COPY' : ''} · File {file.fileNo}</p>

            {meta.key === 'kfs' && (
              <>
                <h4>1. Loan Summary</h4>
                <p>Borrower: <b>{file.customerName}</b> ({file.mobileMasked})</p>
                <p>Device: <b>{file.productName}</b> (IMEI: {file.imei1 || 'Pending'})</p>
                <p>Phone Price: <b>{formatRs(file.price)}</b></p>
                <p>Down Payment: <b>{formatRs(file.downPayment)}</b></p>
                <p>Loan Amount: <b>{formatRs(file.loanAmount)}</b></p>
                <p>Processing Fee: <b>{feeText}</b> + GST <b>{gstText}</b></p>
                <h4>2. Repayment</h4>
                <p>EMI: <b>{formatRs(emi)} × {months} months</b></p>
                <p>Total Repayable: <b>{formatRs(emi * months)}</b></p>
              </>
            )}

            {meta.key === 'sanction' && (
              <>
                <h4>Sanction Confirmation</h4>
                <p>Dear <b>{file.customerName}</b>,</p>
                <p>
                  Arman Financial Services Ltd. has sanctioned a device finance loan of <b>{formatRs(file.loanAmount)}</b> for purchasing{' '}
                  <b>{file.productName}</b> from {retailerLabel}.
                </p>
                <ol>
                  <li>Repayment: {formatRs(emi)} payable monthly for {months} months.</li>
                  <li>Due date: 21st of every month via AutoPay / NACH.</li>
                  <li>Subject to valid device lock enrolment and invoice verification.</li>
                </ol>
              </>
            )}

            {meta.key === 'agreement' && (
              <>
                <h4>Device Finance Loan Agreement</h4>
                <p>
                  This agreement is executed between <b>Arman Financial Services Ltd.</b> (Lender) and{' '}
                  <b>{file.customerName}</b> (Borrower, Aadhaar XXXX XXXX {aadhaarLast4}).
                </p>
                <ol>
                  <li>Borrower acknowledges receipt of {file.productName} (IMEI: {file.imei1 || 'Pending'}).</li>
                  <li>Borrower agrees to pay {months} monthly instalments of {formatRs(emi)}.</li>
                  <li>Borrower consents to device lock management software until loan closure.</li>
                  <li>In case of missed EMI, reminders and policy actions apply as per KFS.</li>
                </ol>
              </>
            )}

            <div className={`doc-sign ${signed ? 'is-signed' : ''}`}>
              {signed ? (
                <>
                  <b>{isMockMode ? 'Electronically Signed (Demo)' : 'Electronically Signed'}</b>
                  <div>Ref: {refLabel}</div>
                  <div>Borrower: {file.customerName}</div>
                </>
              ) : (
                'Signature pending — complete Aadhaar e-Sign OTP to sign all 3 documents.'
              )}
            </div>
          </div>
        </div>
      </main>

      <StickyCta
        label={signed ? 'Back to signed docs' : 'Back to e-Sign list'}
        onClick={() => navigate(signed ? `/loan/${file.fileNo}/esign/done` : `/loan/${file.fileNo}/esign`)}
      />
    </>
  );
}
