import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CheckCircle2, User } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import Card from '../../components/Card.jsx';
import LiveCamera from '../../components/LiveCamera.jsx';
import Notice from '../../components/Notice.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import StepRing from './StepRing.jsx';
import { useLoan } from './LoanContext.jsx';
import * as loanService from '../../services/loan.js';
import { resolveApiUrl } from '../../adapters/http/client.js';
import { loadFaceFinder } from '../../utils/faceCheck.js';
import { onlyDigits } from '../../utils/validators.js';

const INCOME_BANDS = ['Below 15k', '15k-25k', '25k-40k', 'Above 40k'];
const EMPLOYMENT_TYPES = ['Salaried', 'Self-employed', 'Shop owner / Business'];
const RESIDENCE_TYPES = ['Owned', 'Rented', 'Family home'];

export default function StepSelfieProfile() {
  const navigate = useNavigate();
  const { file, updateFile } = useLoan();

  const [cameraOpen, setCameraOpen] = useState(false);
  const [selfie, setSelfie] = useState(file.selfie || null);
  const [monthlyIncome, setMonthlyIncome] = useState(file.monthlyIncome || '15k-25k');
  const [existingEmi, setExistingEmi] = useState(file.existingEmi != null ? String(file.existingEmi) : '0');
  const [employment, setEmployment] = useState(file.employment || 'Salaried');
  const [residence, setResidence] = useState(file.residence || 'Owned');
  const [error, setError] = useState('');

  // Load the face finder early, so the selfie camera is ready at once
  useEffect(() => {
    loadFaceFinder().catch(() => {});
  }, []);

  const handleCapture = async (photo) => {
    setCameraOpen(false);
    setError('');
    const uploaded = await loanService.uploadPhoto(file.fileNo, 'selfie', photo);
    if (!uploaded.ok) {
      setError(uploaded.message || 'Could not upload selfie. Please try again.');
      return;
    }
    setSelfie({
      ...photo,
      photoId: uploaded.data?.photoId,
      url: resolveApiUrl(uploaded.data?.url) || photo.url,
    });
  };

  const handleNext = async () => {
    if (!selfie) {
      setError('Take a live selfie of the customer to continue.');
      return;
    }
    await updateFile({
      selfie: {
        capturedLive: true,
        capturedAt: selfie.capturedAt,
        photoId: selfie.photoId,
        url: selfie.url,
      },
      monthlyIncome,
      existingEmi: Number(existingEmi || 0),
      employment,
      residence,
      currentStep: Math.max(Number(file.currentStep || 1), 3),
      statusLabel: 'Credit check',
      nextAction: 'Run credit check',
    });
    navigate(`/loan/${file.fileNo}/credit`);
  };

  return (
    <>
      <AppBar
        title="Selfie & profile"
        showBack
        backTo={`/loan/${file.fileNo}/kyc`}
        showActions={false}
        rightSlot={<StepRing current={2} total={15} />}
      />

      <main className="screen-scroll with-sticky-cta">
        <div className="loan-body">
          <div className="loan-head">
            <h2>Live selfie & customer details</h2>
            <p>Take a live front-camera photo (no upload), then confirm basic income details.</p>
          </div>

          <Card className="selfie-box">
            <div className={`selfie-circle ${selfie ? 'is-done' : ''}`}>
              {selfie?.url ? (
                <img src={selfie.url} alt="Customer live selfie" />
              ) : (
                <User size={44} />
              )}
            </div>

            {selfie ? (
              <span className="chip-verified">
                <CheckCircle2 size={14} /> Live selfie & face check passed
              </span>
            ) : (
              <p className="form-hint">Quick liveness check: look straight, blink, slightly turn head.</p>
            )}

            <button
              type="button"
              className={selfie ? 'btn-outline' : 'btn-primary'}
              onClick={() => setCameraOpen(true)}
            >
              <Camera size={18} />
              <span>{selfie ? 'Retake live selfie' : 'Open camera for selfie'}</span>
            </button>
          </Card>

          <Card className="stack">
            <h3 className="section-title" style={{ margin: 0 }}>Customer profile</h3>

            <div className="field">
              <span className="field-label">Monthly income</span>
              <div className="chip-row">
                {INCOME_BANDS.map((band) => (
                  <button
                    key={band}
                    type="button"
                    className={`chip ${monthlyIncome === band ? 'is-on' : ''}`}
                    aria-pressed={monthlyIncome === band}
                    onClick={() => setMonthlyIncome(band)}
                  >
                    Rs {band}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="cust-emi">
                Existing monthly EMIs (Rs)
              </label>
              <input
                id="cust-emi"
                className="input"
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={existingEmi}
                onChange={(e) => setExistingEmi(onlyDigits(e.target.value, 6))}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="cust-emp">Work type</label>
              <select
                id="cust-emp"
                className="input"
                value={employment}
                onChange={(e) => setEmployment(e.target.value)}
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="cust-res">Home type</label>
              <select
                id="cust-res"
                className="input"
                value={residence}
                onChange={(e) => setResidence(e.target.value)}
              >
                {RESIDENCE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </Card>

          {error && <Notice tone="error">{error}</Notice>}
        </div>
      </main>

      <StickyCta
        label="Continue to credit check"
        onClick={handleNext}
      />

      {cameraOpen && (
        <LiveCamera
          facing="user"
          title="Customer live selfie"
          guide="circle"
          liveness
          onCapture={handleCapture}
          onClose={() => setCameraOpen(false)}
        />
      )}
    </>
  );
}
