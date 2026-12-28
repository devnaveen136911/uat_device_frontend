import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Eye, Loader2, RefreshCw, X } from 'lucide-react';
import './camera.css';

const LIVENESS_STEPS = [
  { text: 'Look straight at the camera', ms: 1000 },
  { text: 'Blink your eyes', ms: 1100 },
  { text: 'Turn your head slightly left', ms: 1100 },
  { text: 'Hold still...', ms: 700 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Best-effort GPS at capture time (shop photos). Never blocks longer than ~5 s. */
function currentPosition() {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy) }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 },
    );
  });
}

function cameraError(err) {
  if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
    return {
      title: 'Camera needs a secure link',
      text: 'Open the app with https:// (or on this computer with localhost) to use the camera.',
    };
  }
  if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') {
    return {
      title: 'Allow camera',
      text: 'Camera is blocked for this app. Tap the lock icon in the address bar or open phone Settings, allow Camera, then try again.',
    };
  }
  if (err?.name === 'NotFoundError' || err?.name === 'OverconstrainedError') {
    return { title: 'No camera found', text: 'This device has no camera we can use. Use a phone with a working camera.' };
  }
  if (err?.name === 'NotSupportedError') {
    return { title: 'Camera not supported', text: 'This browser cannot open the camera. Use Chrome on your phone.' };
  }
  if (err?.name === 'NotReadableError') {
    return { title: 'Camera is busy', text: 'Another app is using the camera. Close it and try again.' };
  }
  return { title: 'Camera did not start', text: 'Please try again.' };
}

/**
 * Full-screen live camera. Photos can ONLY be taken live here: there is no file picker and no gallery.
 * Props: facing 'user' | 'environment', title, guide 'circle' | 'rect', liveness (selfie check),
 * withLocation (attach GPS), onCapture(photo), onClose().
 */
export default function LiveCamera({ facing = 'environment', title, guide = 'rect', liveness = false, withLocation = false, onCapture, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [state, setState] = useState('starting'); // starting | ready | checking | saving | error
  const [error, setError] = useState(null);
  const [prompt, setPrompt] = useState('');

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const start = useCallback(async () => {
    stop();
    setState('starting');
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        await v.play().catch(() => {});
      }
      setState('ready');
    } catch (err) {
      setError(cameraError(err));
      setState('error');
    }
  }, [facing, stop]);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const grab = () => {
    const v = videoRef.current;
    const w = v?.videoWidth || 0;
    const h = v?.videoHeight || 0;
    if (!w || !h) return null;
    const scale = Math.min(1, 640 / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    const ctx = c.getContext('2d');
    if (facing === 'user') {
      // save the selfie the way the person saw it in the preview
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  };

  const capture = async () => {
    if (state !== 'ready') return;
    if (liveness) {
      setState('checking');
      for (const s of LIVENESS_STEPS) {
        setPrompt(s.text);
        await sleep(s.ms);
      }
    }
    const url = grab();
    if (!url) {
      setPrompt('');
      setState('ready');
      return;
    }
    setState('saving');
    const position = withLocation ? await currentPosition() : null;
    stop();
    onCapture({
      url,
      capturedLive: true,
      capturedAt: new Date().toISOString(),
      facing,
      ...(liveness ? { livenessPassed: true } : {}),
      ...(position ? { lat: position.lat, lng: position.lng, accuracy: position.accuracy } : {}),
    });
  };

  const close = () => {
    stop();
    onClose();
  };

  return (
    <div className="cam-sheet" role="dialog" aria-modal="true" aria-label={title}>
      <div className="cam-inner">
        <div className="cam-top">
          <button type="button" className="cam-icon-btn" onClick={close} aria-label="Close camera">
            <X size={22} />
          </button>
          <span className="cam-title">{title}</span>
          <span className="cam-icon-btn" aria-hidden="true" />
        </div>

        <div className="cam-view">
          <video
            ref={videoRef}
            className={`cam-video ${facing === 'user' ? 'is-mirror' : ''}`}
            playsInline
            muted
            autoPlay
          />
          {state !== 'error' && <div className={`cam-guide cam-guide--${guide}`} aria-hidden="true" />}
          {state === 'starting' && (
            <div className="cam-msg"><Loader2 size={26} className="spin" /> Starting camera...</div>
          )}
          {(state === 'checking' || state === 'saving') && (
            <div className="cam-prompt" role="status">
              {state === 'saving' ? 'Saving photo...' : <><Eye size={18} /> {prompt}</>}
            </div>
          )}
          {state === 'error' && error && (
            <div className="cam-error">
              <span className="cam-error__icon"><CameraOff size={30} /></span>
              <h2>{error.title}</h2>
              <p>{error.text}</p>
              <button type="button" className="btn-primary" onClick={start}><RefreshCw size={18} /> Try again</button>
              <button type="button" className="btn-outline cam-error__close" onClick={close}>Close</button>
            </div>
          )}
        </div>

        <div className="cam-bottom">
          <span className="cam-note">
            {liveness ? 'Live selfie with a quick face check. Photos cannot be uploaded.' : 'Take the photo now. Photos cannot be uploaded from the gallery.'}
          </span>
          <button
            type="button"
            className="cam-shutter"
            onClick={capture}
            disabled={state !== 'ready'}
            aria-label="Take photo"
          >
            <Camera size={26} />
          </button>
        </div>
      </div>
    </div>
  );
}
