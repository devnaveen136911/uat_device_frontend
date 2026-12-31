import { useEffect, useState } from 'react';
import StepScreen from '../StepScreen.jsx';
import PhotoTile from '../../../components/PhotoTile.jsx';
import Notice from '../../../components/Notice.jsx';
import VerifiedRows from '../../../components/VerifiedRows.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as kycService from '../../../services/kyc.js';
import { isMockMode } from '../../../config/env.js';
import { isPan, upper } from '../../../utils/validators.js';

const SHOP_ACT_RE = /^(?=.*\d)[A-Z0-9][A-Z0-9 ./()-]{2,49}$/;

/** docType: the shop details can be fetched by number. Other documents are read by our team from the photo. */
export const PROOF_DOCS = [
  { type: 'Udyam / MSME registration', docType: 'UDYAM', numberLabel: 'Udyam number', placeholder: 'UDYAM-GJ-01-0012345', isNumber: (v) => /^UDYAM-[A-Z]{2}-\d{2}-\d{7}$/.test(v) },
  { type: 'Gumasta / Shop Act licence', docType: 'SHOP_ACT', numberLabel: 'Registration number', placeholder: 'As on the certificate', needsState: true, isNumber: (v) => SHOP_ACT_RE.test(v) },
  { type: 'Trade licence' },
  { type: 'Other document' },
];

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

/** The fourth letter of a PAN says what kind of owner it belongs to. */
const PAN_KIND = { P: 'Proprietor (individual)', F: 'Partnership / LLP', C: 'Company', H: 'Hindu undivided family', T: 'Trust', A: 'Association of persons', B: 'Body of individuals' };

const docOf = (type) => PROOF_DOCS.find((d) => d.type === type);
const EMPTY = { type: '', photo: null, number: '', state: '' };

/** Keeps the dashes the retailer would otherwise have to type: UDYAMGJ010012345 -> UDYAM-GJ-01-0012345 */
function formatNumber(docType, raw) {
  const v = raw.toUpperCase();
  if (docType !== 'UDYAM') return v.slice(0, 50);
  const s = v.replace(/[^A-Z0-9]/g, '').slice(0, 16);
  return [s.slice(0, 5), s.slice(5, 7), s.slice(7, 9), s.slice(9)].filter(Boolean).join('-');
}

export default function StepBusiness() {
  const { draft, goNext } = useOnboarding();
  const init = draft.noGst || {};
  const [pan, setPan] = useState(init.pan || '');
  const [panState, setPanState] = useState(() => {
    if (init.panVerified) return { status: 'VALID', name: init.panName };
    return init.pan && init.panPending ? { status: 'PENDING', name: null } : null;
  });
  const [business, setBusiness] = useState(init.business?.verified ? init.business : null);
  const [proofs, setProofs] = useState(() => {
    const saved = (init.proofs || []).filter((p) => docOf(p.type)).slice(0, 2);
    return [0, 1].map((i) => {
      const p = saved[i] || {};
      const mine = init.business?.verified && docOf(p.type)?.docType === init.business.docType;
      return { ...EMPTY, ...p, ...(mine ? { number: init.business.number } : {}) };
    });
  });
  const [showSecond, setShowSecond] = useState(Boolean(proofs[1].type));
  const [busy, setBusy] = useState(''); // 'pan', or the index of the proof being fetched
  const [error, setError] = useState('');
  const [fetchError, setFetchError] = useState({});
  const [udyamByPan, setUdyamByPan] = useState(false);
  const [choices, setChoices] = useState([]); // Udyam numbers, when one PAN has more than one

  useEffect(() => {
    let live = true;
    kycService.getKycOptions().then((res) => live && res.ok && setUdyamByPan(res.data.udyamByPan === true));
    return () => { live = false; };
  }, []);

  const verifyPan = async () => {
    setBusy('pan');
    setError('');
    const res = await kycService.verifyPan({ pan });
    setBusy('');
    if (!res.ok) return setError(res.message);
    if (res.data?.status === 'PENDING') return setPanState({ status: 'PENDING', name: null });
    if (!res.data?.name) return setError('This PAN could not be verified. Check the number and try again.');
    setPanState({ status: 'VALID', name: res.data.name });
  };

  const setProof = (i, patch) => setProofs((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const isFetched = (p) => Boolean(business && docOf(p.type)?.docType === business.docType && p.number === business.number);

  const editNumber = (i, patch) => {
    if (isFetched(proofs[i])) setBusiness(null);
    setFetchError((e) => ({ ...e, [i]: '' }));
    setProof(i, patch);
  };

  /** Where the PAN lookup is switched on, Udyam is found as soon as it is chosen. Otherwise the number is typed. */
  const chooseType = (i, type) => {
    editNumber(i, { ...EMPTY, photoId: undefined, type });
    setChoices([]);
    if (udyamByPan && (!business || isFetched(proofs[i])) && docOf(type)?.docType === 'UDYAM' && type !== proofs[1 - i].type) fetchShop(i, { docType: 'UDYAM' });
  };

  const fetchShop = async (i, ask) => {
    setBusy(String(i));
    setFetchError((e) => ({ ...e, [i]: '' }));
    const res = await kycService.verifyBusiness(ask);
    setBusy('');
    if (!res.ok) return setFetchError((e) => ({ ...e, [i]: res.message }));
    if (res.data.choose) return setChoices(res.data.choose);
    setChoices([]);
    setProof(i, { number: res.data.number });
    setBusiness(res.data);
  };

  /** With the real server the proof photo is uploaded right away; a failed upload is not kept. */
  const onProofPhoto = async (i, photo) => {
    if (isMockMode || !photo) return setProof(i, { photo, photoId: undefined });
    setError('');
    const res = await kycService.uploadPhoto('proof', photo);
    if (!res.ok || !res.data?.photoId) return setError(res.message || 'Photo was not saved. Please take it again.');
    setProof(i, { photo, photoId: res.data.photoId });
  };

  const sameType = proofs[0].type && proofs[0].type === proofs[1].type;
  // One document is a must. The second is optional, but once chosen it needs its photo.
  const done = (p) => Boolean(p.type && (p.photo || p.photoId));
  const proofsOk = done(proofs[0]) && (!showSecond || done(proofs[1])) && !sameType;
  const kind = PAN_KIND[pan[3]];
  // Another PAN is another owner: the server drops the old owner KYC and bank account, and so does this copy
  const ownerChanged = Boolean(init.pan) && init.pan !== pan;

  return (
    <StepScreen
      slug="business"
      title="PAN & business document"
      sub="Verify the PAN and add one document of your shop. We fetch the shop name and address from it."
      cta={{
        label: 'Continue',
        disabled: !panState || !proofsOk || busy !== '',
        onClick: () =>
          goNext('business', {
            ...(ownerChanged ? { owner: {}, bank: {} } : {}),
            noGst: {
              pan,
              panName: panState.name,
              panVerified: panState.status === 'VALID',
              panPending: panState.status === 'PENDING',
              business,
              shopName: business?.name || '',
              address: business?.address || '',
              proofs: proofs.filter(done).map(({ type, photo, photoId }) => ({ type, photo, ...(photoId ? { photoId } : {}) })),
            },
          }),
      }}
    >
      <div className="field">
        <label className="field-label" htmlFor="ob-pan">Owner PAN</label>
        <div className="row">
          <input
            id="ob-pan"
            className={`input grow ${panState ? 'is-valid' : ''} ${pan.length === 10 && !isPan(pan) ? 'is-invalid' : ''}`}
            placeholder="AAAAA9999A"
            value={pan}
            autoCapitalize="characters"
            disabled={busy === 'pan'}
            onChange={(e) => { setPan(upper(e.target.value, 10)); setPanState(null); setBusiness(null); setChoices([]); setError(''); }}
          />
          <button type="button" className="btn-inline" disabled={!isPan(pan) || busy !== '' || Boolean(panState)} onClick={verifyPan}>
            {busy === 'pan' ? 'Verifying...' : panState?.status === 'VALID' ? 'Verified' : panState ? 'Saved' : 'Verify'}
          </button>
        </div>
        {pan.length === 10 && !isPan(pan) && <span className="form-error">PAN format is 5 letters, 4 digits, 1 letter.</span>}
      </div>
      {panState?.status === 'VALID' && (
        <VerifiedRows title="PAN verified" rows={[['Name on PAN', panState.name], ['PAN status', 'Valid'], kind && ['Business type', kind]]} />
      )}
      {panState?.status === 'PENDING' && (
        <VerifiedRows title="PAN saved" rows={[kind && ['Business type', kind], ['PAN check', 'With Aadhaar, next step']]} />
      )}
      {error && <Notice tone="error">{error}</Notice>}

      {panState && (
        <div className="stack">
          <h3 className="section-title" style={{ margin: 0 }}>Business document</h3>
          {proofs.slice(0, showSecond ? 2 : 1).map((p, i) => {
            const doc = docOf(p.type);
            const fetched = isFetched(p);
            return (
              <div key={i} className="ui-card stack">
                <div className="field">
                  <label className="field-label" htmlFor={`ob-proof-${i}`}>{i === 0 ? 'Document' : 'Second document (optional)'}</label>
                  <select
                    id={`ob-proof-${i}`}
                    className="input"
                    value={p.type}
                    disabled={busy !== ''}
                    onChange={(e) => chooseType(i, e.target.value)}
                  >
                    <option value="">Choose document</option>
                    {PROOF_DOCS.map((d) => <option key={d.type} value={d.type}>{d.type}</option>)}
                  </select>
                </div>
                {doc?.needsState && !business && (
                  <div className="field">
                    <label className="field-label" htmlFor={`ob-proof-state-${i}`}>State</label>
                    <select id={`ob-proof-state-${i}`} className="input" value={p.state} onChange={(e) => editNumber(i, { state: e.target.value })}>
                      <option value="">Choose state</option>
                      {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                )}
                {doc?.docType && !business && (
                  <div className="field">
                    <label className="field-label" htmlFor={`ob-proof-no-${i}`}>{doc.numberLabel}</label>
                    <div className="row">
                      <input
                        id={`ob-proof-no-${i}`}
                        className="input grow"
                        placeholder={doc.placeholder}
                        value={p.number}
                        autoCapitalize="characters"
                        autoComplete="off"
                        disabled={busy !== ''}
                        onChange={(e) => editNumber(i, { number: formatNumber(doc.docType, e.target.value) })}
                      />
                      <button
                        type="button"
                        className="btn-inline"
                        disabled={busy !== '' || !doc.isNumber(p.number.trim()) || (doc.needsState && !p.state)}
                        onClick={() => fetchShop(i, { docType: doc.docType, number: p.number.trim(), state: p.state })}
                      >
                        {busy === String(i) ? 'Fetching...' : 'Fetch'}
                      </button>
                    </div>
                  </div>
                )}
                {doc?.docType === 'UDYAM' && !fetched && choices.length > 0 && (
                  <div className="field">
                    <label className="field-label" htmlFor={`ob-proof-pick-${i}`}>This PAN has more than one Udyam registration</label>
                    <select id={`ob-proof-pick-${i}`} className="input" value="" disabled={busy !== ''} onChange={(e) => e.target.value && fetchShop(i, { docType: 'UDYAM', number: e.target.value })}>
                      <option value="">Choose the one for this shop</option>
                      {choices.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                )}
                {fetchError[i] && (
                  <Notice tone="warn">{fetchError[i]} Or add only the photo; our team then reads the shop details from it.</Notice>
                )}
                {fetched && (
                  <VerifiedRows
                    title={business.practice ? 'Practice data' : 'From government record'}
                    rows={[
                      ['Shop name', business.name],
                      [doc.numberLabel, business.number],
                      business.address && ['Address', business.address],
                    ]}
                  />
                )}
                {doc && !fetched && business && <span className="form-hint">Shop details are already found, so only the photo is needed here.</span>}
                {doc && !doc.docType && !business && <span className="form-hint">Our team reads the shop details from this photo.</span>}
                <PhotoTile id={`ob-proof-photo-${i}`} label={p.type ? `${p.type} photo` : 'Document photo'} hint="Tap to take photo" value={p.photo || p.photoId} onChange={(photo) => onProofPhoto(i, photo)} />
              </div>
            );
          })}
          {showSecond ? (
            <button type="button" className="link-btn" disabled={busy !== ''} onClick={() => { editNumber(1, { ...EMPTY, photoId: undefined }); setShowSecond(false); }}>
              Remove second document
            </button>
          ) : (
            <button type="button" className="link-btn" onClick={() => setShowSecond(true)}>Add a second document (optional)</button>
          )}
          {sameType && <span className="form-error">Choose two different document types.</span>}
          {isMockMode && <span className="form-hint">Photos stay on this phone in the demo. They are not uploaded.</span>}
        </div>
      )}
    </StepScreen>
  );
}
