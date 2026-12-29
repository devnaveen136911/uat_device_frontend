import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import Notice from '../../components/Notice.jsx';
import PhotoTile from '../../components/PhotoTile.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import * as loanService from '../../services/loan.js';
import { resolveApiUrl } from '../../adapters/http/client.js';

export default function StepDocs() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const saved = file.loanDocs || {};
  const [invoice, setInvoice] = useState(saved.invoice || null);
  const [phoneFront, setPhoneFront] = useState(saved.phoneFront || null);
  const [phoneBack, setPhoneBack] = useState(saved.phoneBack || null);
  const [boxPhoto, setBoxPhoto] = useState(saved.boxPhoto || null);
  const [error, setError] = useState('');

  const upload = async (kind, photo, setter) => {
    setError('');
    const res = await loanService.uploadPhoto(file.fileNo, kind, photo);
    if (!res.ok) {
      setError(res.message || 'Photo upload failed. Please try again.');
      return;
    }
    setter({ ...photo, photoId: res.data?.photoId, url: resolveApiUrl(res.data?.url) || photo.url });
  };

  const canContinue = Boolean(invoice && phoneFront && phoneBack);

  const handleNext = async () => {
    if (!canContinue) {
      setError('Take live photos of the invoice, phone front, and phone back / IMEI sticker.');
      return;
    }
    await updateFile({
      loanDocs: { invoice, phoneFront, phoneBack, boxPhoto },
      currentStep: Math.max(Number(file.currentStep || 1), 11),
      statusLabel: 'More details',
      nextAction: 'Add optional details',
    });
    navigate(`/loan/${file.fileNo}/more`);
  };

  return (
    <>
      <AppBar
        title="Invoice & phone photos"
        showBack
        backTo={`/loan/${file.fileNo}/lock`}
        showActions={false}
        rightSlot={<StepRing current={10} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Capture invoice & device photos</h2>
            <p>All photos must be taken live with the camera. No gallery uploads.</p>
          </div>

          <Card className="stack">
            <div className="photo-grid">
              <PhotoTile
                label="GST invoice *"
                hint="Clear full bill"
                value={invoice}
                onChange={(v) => upload('invoice', v, setInvoice)}
                facing="environment"
              />
              <PhotoTile
                label="Phone front *"
                hint="Lock screen on"
                value={phoneFront}
                onChange={(v) => upload('customer_with_phone', v, setPhoneFront)}
                facing="environment"
              />
              <PhotoTile
                label="Phone back / IMEI *"
                hint="Sticker visible"
                value={phoneBack}
                onChange={(v) => upload('other', v, setPhoneBack)}
                facing="environment"
              />
              <PhotoTile
                label="Phone box"
                hint="Optional"
                value={boxPhoto}
                onChange={(v) => upload('box', v, setBoxPhoto)}
                facing="environment"
              />
            </div>

            {error && <Notice tone="error">{error}</Notice>}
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
        label="Save photos & continue"
        onClick={handleNext}
      />
    </>
  );
}
