import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ScanLine } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import * as loanService from '../../services/loan.js';
import { isMockMode } from '../../config/env.js';
import { isValidLuhn } from '../../utils/format.js';
import { onlyDigits } from '../../utils/validators.js';

export default function StepImei() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  // Seed/demo hidden IMEIs (both pass Luhn!)
  const expectedImei1 = file.imei1 || '860000000000017';
  const expectedImei2 = file.imei2 || '860000000000025';

  const [scanned, setScanned] = useState(Boolean(file.imeiScanned));
  const [imei1, setImei1] = useState(file.imeiVerified ? expectedImei1 : '');
  const [imei2, setImei2] = useState(file.imeiVerified ? expectedImei2 : '');
  const [tries, setTries] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleVerify = async () => {
    setError('');
    if (!scanned) {
      setError('Scan the phone box barcode first.');
      return;
    }
    if (!isValidLuhn(imei1) || !isValidLuhn(imei2)) {
      setError('Enter valid 15-digit IMEI numbers (Luhn check failed).');
      return;
    }

    setBusy(true);
    const res = await loanService.verifyImei({ imei1, imei2 });
    setBusy(false);

    if (!res.ok) {
      const nextTries = tries + 1;
      setTries(nextTries);
      if (nextTries >= 2) {
        navigate(`/loan/${file.fileNo}/imei-manual`, { replace: true });
        return;
      }
      setError(`${res.message} ${2 - nextTries} try left before manual review.`);
      return;
    }

    if (imei1 !== expectedImei1 || imei2 !== expectedImei2) {
      const nextTries = tries + 1;
      setTries(nextTries);
      if (nextTries >= 2) {
        navigate(`/loan/${file.fileNo}/imei-manual`, { replace: true });
        return;
      }
      setError(`IMEI does not match the scanned box label. ${2 - nextTries} try left before manual review.`);
      return;
    }

    await updateFile({
      imei1,
      imei2,
      imeiScanned: true,
      imeiVerified: true,
      imeiReviewMode: false,
      currentStep: Math.max(Number(file.currentStep || 1), 7),
      statusLabel: 'e-Sign pending',
      nextAction: 'Sign loan documents',
    });
    navigate(`/loan/${file.fileNo}/esign`);
  };

  return (
    <>
      <AppBar
        title="Scan & verify IMEI"
        showBack
        backTo={`/loan/${file.fileNo}/tracker`}
        showActions={false}
        rightSlot={<StepRing current={6} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="loan-head">
              <h2>Verify phone box IMEI</h2>
              <p>{file.productName}</p>
            </div>
            <span className="file-pill">{file.fileNo}</span>
          </div>

          <Card className={`imei-scan-box ${scanned ? 'is-scanned' : ''}`}>
            {scanned ? (
              <>
                <CheckCircle2 size={32} color="var(--color-green)" />
                <b>Box label scanned</b>
                <span className="form-hint">Now type both IMEI numbers printed on the box to confirm.</span>
              </>
            ) : (
              <>
                <ScanLine size={34} color="var(--color-ink-secondary)" />
                <b>Scan barcode on the phone box</b>
                <span className="form-hint">Both IMEI 1 and IMEI 2 are checked automatically.</span>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ maxWidth: 220 }}
                  onClick={() => {
                    setScanned(true);
                    setError('');
                  }}
                >
                  <ScanLine size={18} />
                  <span>Simulate box scan</span>
                </button>
              </>
            )}
          </Card>

          {scanned && (
            <Card className="stack">
              <div className="field">
                <label className="field-label" htmlFor="imei1">IMEI 1 (15 digits) *</label>
                <input
                  id="imei1"
                  className="input"
                  inputMode="numeric"
                  maxLength={15}
                  placeholder="Enter 15-digit IMEI 1"
                  value={imei1}
                  onChange={(e) => {
                    setImei1(onlyDigits(e.target.value, 15));
                    setError('');
                  }}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="imei2">IMEI 2 (15 digits) *</label>
                <input
                  id="imei2"
                  className="input"
                  inputMode="numeric"
                  maxLength={15}
                  placeholder="Enter 15-digit IMEI 2"
                  value={imei2}
                  onChange={(e) => {
                    setImei2(onlyDigits(e.target.value, 15));
                    setError('');
                  }}
                />
              </div>

              {isMockMode && (
                <div className="stack" style={{ gap: 6 }}>
                  <span className="demo-hint">
                    Demo IMEI 1: {expectedImei1} · IMEI 2: {expectedImei2}
                  </span>
                  <button
                    type="button"
                    className="link-btn"
                    style={{ alignSelf: 'flex-start' }}
                    onClick={() => {
                      setImei1(expectedImei1);
                      setImei2(expectedImei2);
                      setError('');
                    }}
                  >
                    Fill demo IMEIs
                  </button>
                </div>
              )}

              {error && <Notice tone="error">{error}</Notice>}

              <button
                type="button"
                className="link-btn"
                onClick={() => navigate(`/loan/${file.fileNo}/imei-manual`)}
              >
                IMEI mismatch? Enter manually for review
              </button>
            </Card>
          )}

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
        label={busy ? 'Checking IMEIs...' : 'Verify IMEI & continue'}
        disabled={!scanned || imei1.length !== 15 || imei2.length !== 15 || busy}
        onClick={handleVerify}
      />
    </>
  );
}
