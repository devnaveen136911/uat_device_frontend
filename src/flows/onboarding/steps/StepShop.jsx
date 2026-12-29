import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import StepScreen from '../StepScreen.jsx';
import PhotoTile from '../../../components/PhotoTile.jsx';
import Notice from '../../../components/Notice.jsx';
import Dialog from '../../../components/Dialog.jsx';
import { useOnboarding } from '../OnboardingContext.jsx';
import * as kycService from '../../../services/kyc.js';
import { isMockMode } from '../../../config/env.js';

const PHOTOS = [
  { key: 'board', label: 'Shop board', hint: 'Name board clearly visible', required: true },
  { key: 'front', label: 'Shop front', hint: 'Full front from outside', required: true },
  { key: 'inside', label: 'Inside shop', hint: 'Counter and display', required: true },
  { key: 'stock', label: 'Phone stock', hint: 'Boxes / display shelf', required: false },
];

const BRANDS = ['Samsung', 'Vivo', 'Oppo', 'Realme', 'Redmi / Xiaomi', 'Apple', 'OnePlus', 'Motorola', 'iQOO', 'Nothing'];

/** Shop location must be accurate to 50 m or better (plan section 5 "GPS"). */
const MAX_ACCURACY_M = 50;
const WATCH_MS = 10000;
const MAX_TRIES = 3;

function accuracyTone(m) {
  if (m <= 20) return 'good';
  if (m <= MAX_ACCURACY_M) return 'ok';
  return 'bad';
}

export default function StepShop() {
  const { draft, goNext, save: saveDraft } = useOnboarding();
  const s = draft.shop;
  const [photos, setPhotos] = useState(s.photos || {});
  const [loc, setLoc] = useState(s.location);
  const [address, setAddress] = useState(s.address || '');
  const [brands, setBrands] = useState(s.brands || []);
  const [locating, setLocating] = useState(false);
  const [tryNo, setTryNo] = useState(0);
  const [best, setBest] = useState(null); // best fix seen, even when not accurate enough
  const [denied, setDenied] = useState(false);
  const [noFix, setNoFix] = useState(false); // tried 3 times, the phone gave no location at all
  const [manual, setManual] = useState(Boolean(s.manualAddress));
  const watchRef = useRef(null);
  const timerRef = useRef(null);

  /** Keep photos / location in the saved draft right away, so going back or reloading loses nothing. */
  const persist = (patch) => saveDraft({ shop: { ...(draft.shop || {}), photos, location: loc, address, brands, ...patch } });

  const stopWatch = () => {
    if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
    clearTimeout(timerRef.current);
    watchRef.current = null;
  };
  useEffect(() => stopWatch, []);

  const save = async (fix, demoOverride = false) => {
    const res = await kycService.reverseGeocode({ lat: fix.lat, lng: fix.lng });
    const location = { ...fix, at: new Date().toISOString(), ...(demoOverride ? { demoOverride: true } : {}) };
    const addr = res.ok ? res.data.address : '';
    setLoc(location);
    setAddress(addr);
    setManual(false);
    setNoFix(false);
    persist({ location, address: addr, manualAddress: false });
  };

  /** Watch the position for ~10 s, keep the best fix; stop early once it is within 50 m. Auto-retry up to 3 times. */
  const runTry = (n) => {
    setTryNo(n);
    let bestFix = null;
    let done = false;
    const finish = async () => {
      if (done) return;
      done = true;
      stopWatch();
      if (bestFix && bestFix.accuracy <= MAX_ACCURACY_M) {
        await save(bestFix);
        setLocating(false);
      } else if (n < MAX_TRIES) {
        runTry(n + 1);
      } else {
        setLocating(false);
        if (!bestFix) setNoFix(true);
      }
    };
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const fix = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) };
        if (!bestFix || fix.accuracy < bestFix.accuracy) {
          bestFix = fix;
          setBest(fix);
        }
        if (fix.accuracy <= MAX_ACCURACY_M) finish();
      },
      (err) => {
        if (err.code === 1) {
          // permission denied: stop and show the permission dialog
          done = true;
          stopWatch();
          setLocating(false);
          setDenied(true);
          return;
        }
        // 2 = position unavailable (GPS / Windows location off), 3 = timeout: count as a failed try, go on
        finish();
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: WATCH_MS },
    );
    timerRef.current = setTimeout(finish, WATCH_MS);
  };

  const capture = () => {
    if (!('geolocation' in navigator)) {
      setDenied(true);
      return;
    }
    stopWatch();
    setLoc(null);
    setBest(null);
    setNoFix(false);
    setLocating(true);
    runTry(1);
  };

  const toggleBrand = (b) => {
    const next = brands.includes(b) ? brands.filter((y) => y !== b) : [...brands, b];
    setBrands(next);
    persist({ brands: next });
  };
  const photosOk = PHOTOS.filter((p) => p.required).every((p) => photos[p.key]);
  const locOk = Boolean(loc) || (manual && address.trim().length >= 10);
  const ready = photosOk && locOk && brands.length > 0;
  const failed = !locating && !loc && best && best.accuracy > MAX_ACCURACY_M;

  return (
    <StepScreen
      slug="shop"
      title="Shop photos & location"
      sub="Take live photos standing at your shop. Location is captured once, at the shop."
      cta={{ label: 'Continue', disabled: !ready, onClick: () => goNext('shop', { shop: { photos, location: loc, address, brands, manualAddress: manual && !loc } }) }}
    >
      <div className="photo-grid">
        {PHOTOS.map((p) => (
          <PhotoTile
            key={p.key}
            id={`ob-shop-${p.key}`}
            label={p.label + (p.required ? '' : ' (optional)')}
            hint={p.hint}
            value={photos[p.key]}
            withLocation
            onChange={async (v) => {
              const next = { ...photos, [p.key]: v };
              setPhotos(next);
              if (v && !isMockMode) {
                await kycService.uploadPhoto(p.key, v);
              }
              persist({ photos: next });
            }}
          />
        ))}
      </div>

      <div className="ui-card stack">
        <div className="loc-card">
          <span className="loc-card__icon"><MapPin size={20} /></span>
          <div className="loc-card__text">
            <b>Shop location</b>
            {loc ? (
              <>
                <span>{address}</span>
                <br />
                <span className={`acc acc--${accuracyTone(loc.accuracy)}`}>Accuracy about {loc.accuracy} m</span>
                {loc.demoOverride && <><br /><span className="demo-hint">Demo: location accepted without GPS check</span></>}
              </>
            ) : locating ? (
              <span>
                Finding your exact location... (try {tryNo} of {MAX_TRIES})
                {best && <><br /><span className={`acc acc--${accuracyTone(best.accuracy)}`}>Best so far: about {best.accuracy} m</span></>}
              </span>
            ) : (
              <span>Stand inside your shop and tap the button. We need accuracy of {MAX_ACCURACY_M} m or better.</span>
            )}
          </div>
        </div>
        {failed && (
          <Notice tone="error">
            Location is not accurate enough (about {best.accuracy} m). Go outside or near a window, turn on GPS / Location
            in phone settings and tap Capture again.
          </Notice>
        )}
        <button type="button" className="btn-outline" onClick={capture} disabled={locating}>
          <Navigation size={18} /> {locating ? 'Getting location...' : loc || failed || noFix ? 'Capture again' : 'Capture location'}
        </button>
        {noFix && !locating && !loc && (
          <Notice tone="error">
            We could not get your location. Turn on Location (GPS) on the phone - on a laptop, Windows Settings &gt;
            Privacy &gt; Location - then tap Capture again.
          </Notice>
        )}
        {noFix && !locating && !loc && isMockMode && (
          <button type="button" className="link-btn" onClick={() => save({ lat: 23.0225, lng: 72.5714, accuracy: 30 }, true)}>
            Demo: use a sample shop location
          </button>
        )}
        {(failed || noFix) && !locating && !loc && !manual && (
          <button type="button" className="link-btn" onClick={() => setManual(true)}>
            Still not working? Enter shop address manually (needs a field visit)
          </button>
        )}
        {failed && isMockMode && (
          <button type="button" className="link-btn" onClick={() => save(best, true)}>
            Demo: accept anyway (laptop Wi-Fi location)
          </button>
        )}
        {manual && !loc && (
          <div className="field">
            <label className="field-label" htmlFor="ob-shop-addr">Shop address (manual)</label>
            <textarea id="ob-shop-addr" className="input" style={{ height: 76, paddingTop: 12 }} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Shop no., market, area, city, PIN" />
            <span className="form-hint">Manual address needs a field visit before approval.</span>
          </div>
        )}
      </div>

      <div>
        <h3 className="section-title">Brands you sell</h3>
        <div className="chip-row">
          {BRANDS.map((b) => (
            <button key={b} type="button" className={`chip ${brands.includes(b) ? 'is-on' : ''}`} aria-pressed={brands.includes(b)} onClick={() => toggleBrand(b)}>
              {b}
            </button>
          ))}
        </div>
      </div>

      {!photosOk && <Notice tone="info">Shop board, shop front and inside photos are needed. Photos are taken live, no upload.</Notice>}

      <Dialog
        open={denied}
        icon={<MapPin size={26} />}
        title="Allow location"
        primaryLabel="Try again"
        onPrimary={() => { setDenied(false); capture(); }}
        secondaryLabel="Enter address manually"
        onSecondary={() => { setDenied(false); setManual(true); }}
      >
        We need your shop location once to verify the shop. Turn on location for this app in your phone settings, then try again.
      </Dialog>
    </StepScreen>
  );
}
