import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import PhotoTile from '../../components/PhotoTile.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { isValidLuhn } from '../../utils/format.js';
import { onlyDigits } from '../../utils/validators.js';

export default function StepImeiManual() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const [imei1, setImei1] = useState(file.imei1 || '');
  const [imei2, setImei2] = useState(file.imei2 || '');
  const [boxPhoto, setBoxPhoto] = useState(file.boxImeiPhoto || null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!isValidLuhn(imei1)) {
      setError('Enter a valid 15-digit IMEI 1 (Luhn check).');
      return;
    }
    if (imei2 && !isValidLuhn(imei2)) {
      setError('IMEI 2 must be a valid 15-digit number.');
      return;
    }
    if (!boxPhoto) {
      setError('Take a live photo of the box IMEI label so back office can verify it.');
      return;
    }

    await updateFile({
      imei1,
      imei2: imei2 || null,
      imeiVerified: false,
      imeiReviewMode: true,
      imeiManualNote: note.trim(),
      boxImeiPhoto: boxPhoto,
      currentStep: Math.max(Number(file.currentStep || 1), 7),
      statusLabel: 'e-Sign pending',
      nextAction: 'Sign loan documents',
    });
    navigate(`/loan/${file.fileNo}/esign`, { replace: true });
  };

  return (
    <>
      <AppBar
        title="Manual IMEI entry"
        showBack
        backTo={`/loan/${file.fileNo}/imei`}
        showActions={false}
        rightSlot={<StepRing current={6} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <Notice tone="warn">
            <b>Sent for back-office review:</b> Because the scan did not match, take a clear live photo of the box sticker.
          </Notice>

          <Card className="stack">
            <div className="field">
              <label className="field-label" htmlFor="m-imei1">IMEI 1 (15 digits) *</label>
              <input
                id="m-imei1"
                className="input"
                inputMode="numeric"
                maxLength={15}
                value={imei1}
                onChange={(e) => {
                  setImei1(onlyDigits(e.target.value, 15));
                  setError('');
                }}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="m-imei2">IMEI 2 (optional)</label>
              <input
                id="m-imei2"
                className="input"
                inputMode="numeric"
                maxLength={15}
                value={imei2}
                onChange={(e) => {
                  setImei2(onlyDigits(e.target.value, 15));
                  setError('');
                }}
              />
            </div>

            <div className="field">
              <span className="field-label">Live photo of box IMEI label *</span>
              <div style={{ maxWidth: 220 }}>
                <PhotoTile
                  label="Box IMEI label"
                  hint="Tap to open live camera"
                  value={boxPhoto}
                  onChange={setBoxPhoto}
                  facing="environment"
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="m-note">Reason / note (optional)</label>
              <input
                id="m-note"
                className="input"
                placeholder="e.g. Barcode scratched on box"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            {error && <Notice tone="error">{error}</Notice>}
          </Card>
        </div>
      </main>

      <StickyCta label="Save & continue to e-Sign" onClick={handleSubmit} />
    </>
  );
}
