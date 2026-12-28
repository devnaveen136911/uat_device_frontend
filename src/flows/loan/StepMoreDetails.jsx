import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import { onlyDigits } from '../../utils/validators.js';

export default function StepMoreDetails() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const saved = file.moreDetails || {};
  const [altMobile, setAltMobile] = useState(saved.altMobile || '');
  const [refName, setRefName] = useState(saved.refName || '');
  const [refMobile, setRefMobile] = useState(saved.refMobile || '');
  const [landmark, setLandmark] = useState(saved.landmark || '');

  const advance = async (skipped) => {
    await updateFile({
      moreDetails: skipped
        ? { skipped: true }
        : {
            altMobile: altMobile.trim(),
            refName: refName.trim(),
            refMobile: refMobile.trim(),
            landmark: landmark.trim(),
          },
      currentStep: Math.max(Number(file.currentStep || 1), 12),
      statusLabel: 'Charges pending',
      nextAction: 'Confirm upfront charges',
    });
    navigate(`/loan/${file.fileNo}/charges`);
  };

  return (
    <>
      <AppBar
        title="More details"
        showBack
        backTo={`/loan/${file.fileNo}/docs`}
        showActions={false}
        rightSlot={<StepRing current={11} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta" style={{ paddingBottom: 140 }}>
        <div className="loan-body">
          <div className="loan-head">
            <h2>Extra contact details (optional)</h2>
            <p>Helps TVR reach the customer quickly. You can also skip this step.</p>
          </div>

          <Card className="stack">
            <div className="field">
              <label className="field-label" htmlFor="md-alt">Alternate mobile</label>
              <input
                id="md-alt"
                className="input"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit number"
                value={altMobile}
                onChange={(e) => setAltMobile(onlyDigits(e.target.value, 10))}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="md-ref-name">Family reference name</label>
              <input
                id="md-ref-name"
                className="input"
                placeholder="e.g. Suresh Verma"
                value={refName}
                onChange={(e) => setRefName(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="md-ref-mob">Reference mobile</label>
              <input
                id="md-ref-mob"
                className="input"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit number"
                value={refMobile}
                onChange={(e) => setRefMobile(onlyDigits(e.target.value, 10))}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="md-land">Nearest landmark</label>
              <input
                id="md-land"
                className="input"
                placeholder="e.g. Near Shiv Mandir"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>
          </Card>
        </div>
      </main>

      <StickyCta
        label="Save & continue"
        onClick={() => advance(false)}
        secondaryLabel="Skip this step"
        onSecondaryClick={() => advance(true)}
      />
    </>
  );
}
