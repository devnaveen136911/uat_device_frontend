import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CheckCircle2, ScanLine } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import BarcodeScanner from '../../components/BarcodeScanner.jsx';
import Card from '../../components/Card.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import LoanErrorState from './LoanErrorState.jsx';
import { useLoan } from './LoanContext.jsx';
import * as loanService from '../../services/loan.js';
import { isValidLuhn } from '../../utils/format.js';
import { onlyDigits } from '../../utils/validators.js';

export default function StepImei() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanned, setScanned] = useState(Boolean(file.imeiScanned));
  const [scanEngine, setScanEngine] = useState(file.imeiScanEngine || '');
  const [scannedImei1, setScannedImei1] = useState(file.imei1 || '');
  const [scannedImei2, setScannedImei2] = useState(file.imei2 || '');
  const [imei1, setImei1] = useState(file.imei1 || '');
  const [imei2, setImei2] = useState(file.imei2 || '');
  const [tries, setTries] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleScanComplete = (codes, usedEngine) => {
    setScannerOpen(false);
    setError('');
    setScanEngine(usedEngine || 'camera');
    const c1 = codes[0] || '';
    const c2 = codes[1] || '';
    setScanned(true);
    setScannedImei1(c1);
    setScannedImei2(c2);
    setImei1(c1);
    setImei2(c2);
  };

  const handleVerify = async () => {
    setError('');
    if (!isValidLuhn(imei1)) {
      setError('IMEI 1 must be a valid 15-digit number (Luhn check failed).');
      return;
    }
    if (imei2 && !isValidLuhn(imei2)) {
      setError('IMEI 2 must be a valid 15-digit number (Luhn check failed).');
      return;
    }

    setBusy(true);
    const res = await loanService.verifyImei({
      fileNo: file.fileNo,
      imei1,
      imei2: imei2 || undefined,
      scanned,
    });
    setBusy(false);

    if (!res.ok) {
      if (['SERVICE_BUSY', 'SESSION_EXPIRED', 'VENDOR_UNAVAILABLE'].includes(res.code)) {
        setError(res);
        return;
      }
      const nextTries = tries + 1;
      setTries(nextTries);
      if (nextTries >= 2) {
        navigate(`/loan/${file.fileNo}/imei-manual`, { replace: true });
        return;
      }
      setError(`${res.message} ${2 - nextTries} try left before manual review.`);
      return;
    }

    const mismatch1 = scannedImei1 && scanned && imei1 !== scannedImei1;
    const mismatch2 = scannedImei2 && scanned && imei2 && imei2 !== scannedImei2;
    if (mismatch1 || mismatch2) {
      const nextTries = tries + 1;
      setTries(nextTries);
      if (nextTries >= 2) {
        navigate(`/loan/${file.fileNo}/imei-manual`, { replace: true });
        return;
      }
      setError(`Entered IMEI does not match the scanned barcode. ${2 - nextTries} try left before manual review.`);
      return;
    }

    await updateFile({
      imei1,
      imei2: imei2 || null,
      imeiScanned: scanned,
      imeiScanEngine: scanEngine || null,
      imeiVerified: true,
      imeiReviewMode: false,
      currentStep: Math.max(Number(file.currentStep || 1), 7),
      statusLabel: 'e-Sign pending',
      nextAction: 'Sign loan documents',
    });
    navigate(`/loan/${file.fileNo}/esign`);
  };

  const luhn1Ok = imei1.length === 15 && isValidLuhn(imei1);
  const luhn2Ok = imei2.length === 15 && isValidLuhn(imei2);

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
              <h2>Scan phone box IMEI</h2>
              <p>{file.productName}</p>
            </div>
            <span className="file-pill">{file.fileNo}</span>
          </div>

          <Card className={`imei-scan-box ${scanned ? 'is-scanned' : ''}`}>
            {scanned ? (
              <>
                <CheckCircle2 size={32} color="var(--color-green)" />
                <b>Barcode scanned {scanEngine ? `(${scanEngine})` : ''}</b>
                <span className="form-hint">Confirm both 15-digit IMEIs below or scan again.</span>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ maxWidth: 220 }}
                  onClick={() => setScannerOpen(true)}
                >
                  <Camera size={18} />
                  <span>Scan again</span>
                </button>
              </>
            ) : (
              <>
                <ScanLine size={34} color="var(--color-ink-secondary)" />
                <b>Scan Code 128 barcode on the phone box</b>
                <span className="form-hint">Uses your rear camera to read IMEI 1 and IMEI 2 directly.</span>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ maxWidth: 240 }}
                  onClick={() => setScannerOpen(true)}
                >
                  <Camera size={18} />
                  <span>Open camera scanner</span>
                </button>
              </>
            )}
          </Card>

          <Card className="stack">
            <div className="field">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <label className="field-label" htmlFor="imei1">IMEI 1 (15 digits) *</label>
                {luhn1Ok && <span className="chip-verified">Luhn OK</span>}
              </div>
              <input
                id="imei1"
                className={`input ${imei1.length === 15 ? (luhn1Ok ? 'is-valid' : 'is-invalid') : ''}`}
                inputMode="numeric"
                maxLength={15}
                placeholder="Scanned or enter 15-digit IMEI 1"
                value={imei1}
                onChange={(e) => {
                  setImei1(onlyDigits(e.target.value, 15));
                  setError('');
                }}
              />
            </div>

            <div className="field">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <label className="field-label" htmlFor="imei2">IMEI 2 (15 digits, optional for single SIM)</label>
                {luhn2Ok && <span className="chip-verified">Luhn OK</span>}
              </div>
              <input
                id="imei2"
                className={`input ${imei2.length === 15 ? (luhn2Ok ? 'is-valid' : 'is-invalid') : ''}`}
                inputMode="numeric"
                maxLength={15}
                placeholder="Scanned or enter 15-digit IMEI 2"
                value={imei2}
                onChange={(e) => {
                  setImei2(onlyDigits(e.target.value, 15));
                  setError('');
                }}
              />
            </div>

            {error && <LoanErrorState error={error} onRetry={handleVerify} onClear={() => setError('')} />}

            <button
              type="button"
              className="link-btn"
              onClick={() => navigate(`/loan/${file.fileNo}/imei-manual`)}
            >
              Barcode damaged / mismatch? Enter manually for review
            </button>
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
        label={busy ? 'Checking IMEIs...' : 'Verify IMEI & continue'}
        disabled={imei1.length !== 15 || (imei2.length > 0 && imei2.length !== 15) || busy}
        onClick={handleVerify}
      />

      {scannerOpen && (
        <BarcodeScanner
          title="Scan IMEI barcodes"
          targetCount={2}
          onComplete={handleScanComplete}
          onManual={() => {
            setScannerOpen(false);
            navigate(`/loan/${file.fileNo}/imei-manual`);
          }}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </>
  );
}
