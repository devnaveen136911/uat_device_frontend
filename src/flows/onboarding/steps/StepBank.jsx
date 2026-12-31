import { useEffect, useState } from 'react';
import { Landmark } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import Notice from '../../../components/Notice.jsx';
import VerifiedRows from '../../../components/VerifiedRows.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as kycService from '../../../services/kyc.js';
import { shopNameOf } from '../steps.js';
import { isMockMode } from '../../../config/env.js';
import { isAccountNo, isIfsc, onlyDigits, upper } from '../../../utils/validators.js';

export default function StepBank() {
  const { draft, goNext } = useOnboarding();
  const b = draft.bank;
  const businessName = shopNameOf(draft);
  const [holder, setHolder] = useState(b.holder || businessName || '');
  const [acc, setAcc] = useState('');
  const [acc2, setAcc2] = useState('');
  const [ifsc, setIfsc] = useState(b.ifsc || '');
  const [bankInfo, setBankInfo] = useState(b.bankName ? { bankName: b.bankName, branch: b.branch } : null);
  const [result, setResult] = useState(b.verified ? { nameAtBank: b.nameAtBank, accountLast4: b.accountLast4, nameMatchScore: b.nameMatchScore } : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isIfsc(ifsc)) {
      setBankInfo(null);
      return undefined;
    }
    let live = true;
    kycService.lookupIfsc({ ifsc }).then((res) => live && res.ok && setBankInfo(res.data));
    return () => { live = false; };
  }, [ifsc]);

  const mismatch = acc2.length > 0 && acc !== acc2;
  const canVerify = holder.trim().length >= 3 && isAccountNo(acc) && acc === acc2 && isIfsc(ifsc) && !result;

  const verify = async () => {
    setBusy(true);
    setError('');
    const res = await kycService.verifyBankAccount({ accountNo: acc, ifsc, holder });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setResult(res.data);
    setAcc('');
    setAcc2('');
  };

  return (
    <StepScreen
      slug="bank"
      title="Bank account for payouts"
      sub="Loan payouts for phones you sell will come to this account. Use your shop's current account if you have one."
      cta={
        result
          ? {
              label: 'Continue',
              onClick: () =>
                goNext('bank', {
                  bank: { holder, ifsc, bankName: bankInfo?.bankName || '', branch: bankInfo?.branch || '', accountLast4: result.accountLast4, verified: true, nameAtBank: result.nameAtBank, nameMatchScore: result.nameMatchScore },
                }),
            }
          : { label: busy ? 'Sending Rs 1 to verify...' : 'Verify account', disabled: !canVerify || busy, onClick: verify }
      }
    >
      {!result && (
        <>
          <div className="field">
            <label className="field-label" htmlFor="ob-holder">Account holder name</label>
            <input id="ob-holder" className="input" value={holder} onChange={(e) => setHolder(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="ob-acc">Account number</label>
            <input id="ob-acc" className="input" inputMode="numeric" type="password" autoComplete="off" value={acc} onChange={(e) => setAcc(onlyDigits(e.target.value, 18))} placeholder="9 to 18 digits" />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="ob-acc2">Confirm account number</label>
            <input id="ob-acc2" className={`input ${mismatch ? 'is-invalid' : ''}`} inputMode="numeric" autoComplete="off" value={acc2} onChange={(e) => setAcc2(onlyDigits(e.target.value, 18))} placeholder="Type again" />
            {mismatch && <span className="form-error">Account numbers do not match.</span>}
          </div>
          <div className="field">
            <label className="field-label" htmlFor="ob-ifsc">IFSC</label>
            <input id="ob-ifsc" className={`input ${ifsc.length === 11 && !isIfsc(ifsc) ? 'is-invalid' : ''}`} value={ifsc} autoCapitalize="characters" onChange={(e) => setIfsc(upper(e.target.value, 11))} placeholder="e.g. SBIN0001234" />
            {ifsc.length === 11 && !isIfsc(ifsc) && <span className="form-error">IFSC is 4 letters, 0, then 6 letters or digits.</span>}
            {bankInfo && <span className="form-hint"><Landmark size={12} style={{ verticalAlign: -2 }} /> {bankInfo.bankName}, {bankInfo.branch}</span>}
          </div>
          <Notice tone="info">We send Rs 1 to this account to check that it is real and the name matches.{isMockMode ? ' Demo: account numbers ending 0000 fail.' : ''}</Notice>
        </>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      {result && (
        <>
          <VerifiedRows
            title="Account verified"
            rows={[
              ['Bank', bankInfo?.bankName || b.bankName],
              ['Account', `XXXXXX${result.accountLast4}`],
              ['IFSC', ifsc],
              ['Name at bank', result.nameAtBank],
              ['Name match', `${result.nameMatchScore}%`],
            ]}
          />
          {result.nameMatchScore < 80 && <Notice tone="warn">The name at the bank is different from the holder name. Arman will check this before approval.</Notice>}
          <Notice tone="warn">Payouts go only to this account. Changing it later needs approval.</Notice>
          <button type="button" className="link-btn" onClick={() => setResult(null)}>Use a different account</button>
        </>
      )}
    </StepScreen>
  );
}
