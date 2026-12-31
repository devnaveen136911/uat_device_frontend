import { shopNameOf } from '../steps.js';

/** Dealer agreement preview, filled from the onboarding draft. Sample text for the demo only. */
export default function AgreementDoc({ draft, signed = false, signedAt }) {
  const shop = shopNameOf(draft) || 'the shop named in the business proof';
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  return (
    <article className="doc-preview" aria-label="Dealer agreement">
      <h3>Dealer (Retailer) Agreement</h3>
      <p className="doc-sub">Arman Financial Services Ltd · Sample text for demo · {today}</p>
      <p>
        This agreement is between <b>Arman Financial Services Ltd</b> ("Arman") and <b>{shop}</b>, owned by <b>{draft.owner?.name}</b>,
        retailer code <b>{draft.retailerCode || 'to be assigned'}</b> ("Retailer").
      </p>
      <h4>1. What the Retailer does</h4>
      <ol>
        <li>Helps walk-in customers apply for phone loans through the Arman Device Partner app.</li>
        <li>Sells the phone at the price shown in the app and collects only the down payment shown.</li>
        <li>Installs the device-lock app on the financed phone before handing it over.</li>
      </ol>
      <h4>2. Payouts</h4>
      <p>
        Arman pays the loan amount to the Retailer's verified bank account {draft.bank?.bankName} XXXXXX{draft.bank?.accountLast4}{' '}
        after tele-verification of the customer.
      </p>
      <h4>3. The Retailer will not</h4>
      <ol>
        <li>Collect EMIs or any extra money from customers.</li>
        <li>Share customer OTPs, documents or data with anyone.</li>
        <li>Use another person's KYC for a loan.</li>
      </ol>
      <h4>4. Term and ending</h4>
      <p>Valid for 12 months and renews on its own. Either side can end it with 30 days written notice.</p>
      <div className={`doc-sign ${signed ? 'is-signed' : ''}`}>
        {signed
          ? `Signed with Aadhaar e-Sign by ${draft.owner?.name} (Aadhaar XXXX ${draft.owner?.aadhaarLast4}) on ${new Date(signedAt).toLocaleString('en-IN')}`
          : `Signature: ${draft.owner?.name} (Aadhaar XXXX ${draft.owner?.aadhaarLast4}) · pending`}
      </div>
    </article>
  );
}
