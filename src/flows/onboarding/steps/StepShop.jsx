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

/** A location up to 200 m is accepted; the search stops early once it is within 50 m. */
const MAX_ACCURACY_M = 200;
const GOOD_ACCURACY_M = 50;
const WATCH_MS = 10000;
const MAX_TRIES = 3;

function accuracyTone(m) {
  if (m <= GOOD_ACCURACY_M) return 'good';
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
  const [askFirst, setAskFirst] = useState(false); // our own explanation, before the phone asks
  const [denied, setDenied] = useState(false);
  const [blocked, setBlocked] = useState(false); // this phone or address cannot give a location at all
  const [noFix, setNoFix] = useState(false); // tried 3 times, the phone gave no location at all
  const [manual, setManual] = useState(s.manualAddress === true);
  const [photoError, setPhotoError] = useState('');
  const watchRef = useRef(null);
  const timerRef = useRef(null);

  /** Keep photos / location in the saved draft right away, so going back or reloading loses nothing. */
  // `latest` always has the newest values, so a slow GPS fix cannot overwrite a brand or photo added meanwhile.
  // Saves run one after another for the same reason.
  const latest = useRef({ ...s, photos, location: loc, address, brands });
  const saving = useRef(Promise.resolve());
  const persist = (patch) => {
    latest.current = { ...latest.current, ...patch };
    saving.current = saving.current.then(() => saveDraft({ shop: latest.current })).catch(() => {});
    return saving.current;
  };

  const stopWatch = () => {
    if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
    clearTimeout(timerRef.current);
    watchRef.current = null;
  };
  const located = useRef(false);
  located.current = Boolean(loc) || manual;

  // When the screen opens: permission already given -> fetch by itself; not asked yet -> explain, then the phone asks;
  // refused -> show how to turn it on, and fetch by itself as soon as it is turned on.
  useEffect(() => {
    if (located.current) return stopWatch;
    let live = true;
    let status = null;
    const onChange = () => {
      if (!live || located.current) return;
      if (status.state === 'granted') {
        setAskFirst(false);
        setDenied(false);
        if (watchRef.current == null) capture();
      }
    };
    (async () => {
      if (!window.isSecureContext || !('geolocation' in navigator)) return setBlocked(true);
      try {
        status = await navigator.permissions.query({ name: 'geolocation' });
      } catch {
        status = null; // older phones cannot tell; explain and ask
      }
      if (!live) return undefined;
      if (status?.state === 'granted') capture();
      else if (status?.state === 'denied') setDenied(true);
      else setAskFirst(true);
      status?.addEventListener?.('change', onChange);
      return undefined;
    })();
    return () => {
      live = false;
      status?.removeEventListener?.('change', onChange);
      stopWatch();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  /** Watch the position for ~10 s, keep the best fix (up to 200 m is fine); stop early once it is within 50 m. Auto-retry up to 3 times. */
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
        if (fix.accuracy <= GOOD_ACCURACY_M) finish();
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
    if (!window.isSecureContext || !('geolocation' in navigator)) {
      setBlocked(true);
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
    const cur = latest.current.brands;
    const next = cur.includes(b) ? cur.filter((y) => y !== b) : [...cur, b];
    setBrands(next);
    persist({ brands: next });
  };
  const photosOk = PHOTOS.filter((p) => p.required).every((p) => photos[p.key]);
  const locOk = Boolean(loc) || (manual && address.trim().length >= 10);
  const ready = photosOk && locOk && brands.length > 0;
  const todo = [
    ...PHOTOS.filter((p) => p.required && !photos[p.key]).map((p) => `${p.label} photo`),
    ...(locOk ? [] : [manual ? 'full shop address (at least 10 letters)' : 'shop location, or enter the address manually']),
    ...(brands.length ? [] : ['at least one brand']),
  ];
  const failed = !locating && !loc && best && best.accuracy > MAX_ACCURACY_M;

  return (
    <StepScreen
      slug="shop"
      title="Shop photos & location"
      sub="Take live photos standing at your shop. Location is fetched by itself."
      cta={{ label: 'Continue', disabled: !ready, onClick: async () => {
        await saving.current;
        goNext('shop', { shop: { photos, location: loc, address, brands, manualAddress: manual && !loc } });
      } }}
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
              const before = latest.current.photos[p.key];
              const setPhoto = (value) => {
                const next = { ...latest.current.photos, [p.key]: value };
                latest.current = { ...latest.current, photos: next };
                setPhotos(next);
              };
              setPhotoError('');
              setPhoto(v);
              if (v && !isMockMode) {
                const res = await kycService.uploadPhoto(p.key, v);
                if (!res.ok) {
                  setPhoto(before);
                  setPhotoError(`${p.label} photo was not saved. ${res.message || 'Please take it again.'}`);
                  return;
                }
              }
              persist({ photos: latest.current.photos });
            }}
          />
        ))}
      </div>

      {photoError && <Notice tone="error">{photoError}</Notice>}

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
            in phone settings and tap Capture again. A laptop has no GPS: use a phone, or enter the address manually below.
          </Notice>
        )}
        <button type="button" className="btn-outline" onClick={capture} disabled={locating}>
          <Navigation size={18} /> {locating ? 'Getting location...' : loc || failed || noFix ? 'Capture again' : 'Capture location'}
        </button>
        {blocked && !loc && !manual && (
          <Notice tone="error">
            Location does not work on this phone or web address. Open the app from its secure (https) link, or enter the address manually.
          </Notice>
        )}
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
        {(failed || noFix || blocked) && !locating && !loc && !manual && (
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

      {todo.length > 0 && !locating && <Notice tone="info">To continue, add: {todo.join(', ')}.</Notice>}

      <Dialog
        open={askFirst}
        icon={<MapPin size={26} />}
        title="Allow location"
        primaryLabel="Allow location"
        onPrimary={() => { setAskFirst(false); capture(); }}
        secondaryLabel="Enter address manually"
        onSecondary={() => { setAskFirst(false); setManual(true); }}
      >
        We save your shop's location once to verify the shop. Be at the shop, tap Allow location, then choose Allow when the phone asks.
      </Dialog>
      <Dialog
        open={denied}
        icon={<MapPin size={26} />}
        title="Location is turned off for this app"
        primaryLabel="Try again"
        onPrimary={() => { setDenied(false); capture(); }}
        secondaryLabel="Enter address manually"
        onSecondary={() => { setDenied(false); setManual(true); }}
      >
        To turn it on: tap the icon beside the web address, open Permissions, and set Location to Allow. For the installed app: phone
        Settings, Apps, Permissions, Location. The location is then fetched by itself.
      </Dialog>
    </StepScreen>
  );
}
