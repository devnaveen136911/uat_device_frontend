import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraOff, CheckCircle2, Loader2, RefreshCw, X } from 'lucide-react';
import { isValidLuhn } from '../utils/format.js';
import './camera.css';

const DESIRED_FORMATS = ['code_128', 'code_39', 'itf', 'ean_13', 'qr_code'];

function extractImeis(raw) {
  const text = String(raw || '');
  const matches = text.match(/(?<!\d)\d{15}(?!\d)/g) || [];
  return matches;
}

function scannerError(err) {
  if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
    return {
      title: 'Camera needs a secure link',
      text: 'Open the app with https:// (or on this computer with localhost) to scan barcodes.',
    };
  }
  if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') {
    return {
      title: 'Allow camera',
      text: 'Camera is blocked for this app. Allow Camera in browser or phone settings, then try again.',
    };
  }
  if (err?.name === 'NotFoundError' || err?.name === 'OverconstrainedError') {
    return {
      title: 'No rear camera found',
      text: 'This device has no usable camera. You can enter the IMEI manually for review.',
    };
  }
  if (err?.name === 'NotReadableError') {
    return {
      title: 'Camera is busy',
      text: 'Another app is using the camera. Close it and try again.',
    };
  }
  return {
    title: 'Scanner did not start',
    text: 'Try again or enter the IMEI manually.',
  };
}

/**
 * Full-screen rear-camera barcode scanner for 15-digit IMEI labels (Code 128).
 * Uses native BarcodeDetector when available and @zxing/browser as fallback.
 * Strictly live camera only — no file upload input.
 */
export default function BarcodeScanner({
  title = 'Scan IMEI barcodes',
  targetCount = 2,
  onComplete,
  onManual,
  onClose,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const zxingControlsRef = useRef(null);
  const rafRef = useRef(0);
  const activeRef = useRef(false);
  const foundRef = useRef([]);
  const finishTimerRef = useRef(null);

  const [state, setState] = useState('starting'); // starting | scanning | error
  const [engine, setEngine] = useState('');
  const [error, setError] = useState(null);
  const [found, setFound] = useState([]);
  const [hint, setHint] = useState('');

  const stop = useCallback(() => {
    activeRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    if (zxingControlsRef.current) {
      try {
        zxingControlsRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      zxingControlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const handleRawText = useCallback(
    (raw, usedEngine) => {
      if (!activeRef.current) return;
      const candidates = extractImeis(raw);
      if (!candidates.length) return;

      let added = false;
      const next = [...foundRef.current];

      for (const code of candidates) {
        if (next.length >= targetCount) break;
        if (!isValidLuhn(code)) {
          setHint('Barcode read, failed Luhn check — hold steady on IMEI.');
          continue;
        }
        if (next.includes(code)) continue;
        next.push(code);
        added = true;
      }

      if (added) {
        foundRef.current = next;
        setFound(next);
        setHint('');
        navigator.vibrate?.(60);

        if (next.length >= targetCount) {
          activeRef.current = false;
          finishTimerRef.current = setTimeout(() => {
            stop();
            onComplete(next, usedEngine);
          }, 450);
        }
      }
    },
    [onComplete, stop, targetCount],
  );

  const start = useCallback(async () => {
    stop();
    setState('starting');
    setError(null);
    setHint('');
    foundRef.current = [];
    setFound([]);
    activeRef.current = true;

    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
        throw new Error('insecure');
      }

      // 1. Try native BarcodeDetector first when code_128 is supported
      let useNative = false;
      let nativeFormats = DESIRED_FORMATS;
      if ('BarcodeDetector' in window && typeof window.BarcodeDetector.getSupportedFormats === 'function') {
        try {
          const supported = await window.BarcodeDetector.getSupportedFormats();
          nativeFormats = DESIRED_FORMATS.filter((f) => supported.includes(f));
          useNative = nativeFormats.includes('code_128');
        } catch {
          useNative = false;
        }
      }

      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      if (useNative) {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (!activeRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          await v.play().catch(() => {});
        }
        const detector = new window.BarcodeDetector({ formats: nativeFormats });
        setEngine('BarcodeDetector');
        setState('scanning');

        let lastScan = 0;
        const scanLoop = async (ts) => {
          if (!activeRef.current) return;
          if (ts - lastScan >= 160 && v && v.readyState >= 2) {
            lastScan = ts;
            try {
              const codes = await detector.detect(v);
              for (const item of codes) {
                handleRawText(item.rawValue, 'BarcodeDetector');
              }
            } catch {
              // Ignore transient frame decode errors
            }
          }
          if (activeRef.current) {
            rafRef.current = requestAnimationFrame(scanLoop);
          }
        };
        rafRef.current = requestAnimationFrame(scanLoop);
        return;
      }

      // 2. Fallback: @zxing/browser
      const { BrowserMultiFormatReader } = await import('@zxing/browser');
      if (!activeRef.current) return;
      const reader = new BrowserMultiFormatReader();
      setEngine('ZXing');
      setState('scanning');

      const controls = await reader.decodeFromConstraints(constraints, videoRef.current, (result) => {
        if (!activeRef.current || !result) return;
        handleRawText(result.getText(), 'ZXing');
      });

      if (!activeRef.current) {
        controls?.stop();
        return;
      }
      zxingControlsRef.current = controls;
    } catch (err) {
      if (!activeRef.current) return;
      setError(scannerError(err));
      setState('error');
    }
  }, [handleRawText, stop]);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const handleClose = () => {
    stop();
    onClose();
  };

  const handleUseCurrent = () => {
    const captured = [...foundRef.current];
    stop();
    onComplete(captured, engine || 'camera');
  };

  return (
    <div className="cam-sheet" role="dialog" aria-modal="true" aria-label={title}>
      <div className="cam-inner">
        <div className="cam-top">
          <button type="button" className="cam-icon-btn" onClick={handleClose} aria-label="Close scanner">
            <X size={22} />
          </button>
          <span className="cam-title">{title}</span>
          <span className="cam-icon-btn" aria-hidden="true" />
        </div>

        <div className="cam-view">
          <video ref={videoRef} className="cam-video" playsInline muted autoPlay />

          {state !== 'error' && (
            <>
              <div className="cam-guide cam-guide--barcode" aria-hidden="true" />
              {state === 'scanning' && <div className="cam-scan-line" aria-hidden="true" />}
            </>
          )}

          {state === 'starting' && (
            <div className="cam-msg">
              <Loader2 size={22} className="spin" /> Starting rear camera...
            </div>
          )}

          {hint && state === 'scanning' && (
            <div className="cam-prompt" role="status">
              {hint}
            </div>
          )}

          {state === 'error' && error && (
            <div className="cam-error">
              <span className="cam-error__icon">
                <CameraOff size={30} />
              </span>
              <h2>{error.title}</h2>
              <p>{error.text}</p>
              <button type="button" className="btn-primary" onClick={start}>
                <RefreshCw size={18} /> Try again
              </button>
              {onManual && (
                <button
                  type="button"
                  className="btn-outline cam-error__close"
                  onClick={() => {
                    stop();
                    onManual();
                  }}
                >
                  Enter manually
                </button>
              )}
              <button type="button" className="btn-outline cam-error__close" onClick={handleClose}>
                Close
              </button>
            </div>
          )}
        </div>

        <div className="cam-bottom">
          {engine && state === 'scanning' && (
            <span className="cam-engine-chip">Scanner: {engine} · Code 128</span>
          )}

          <div className="cam-found-list">
            {[0, 1].map((idx) => {
              const val = found[idx];
              return (
                <div key={idx} className={`cam-found-item ${val ? 'is-ok' : ''}`}>
                  <span>
                    {val ? <CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} /> : null}
                    IMEI {idx + 1}
                  </span>
                  <span className="cam-found-item__val">
                    {val || (idx === 0 ? 'Aim at 1st barcode' : 'Aim at 2nd barcode')}
                  </span>
                </div>
              );
            })}
          </div>

          <span className="cam-note">
            Hold the phone box label flat inside the frame. Only Luhn-valid 15-digit IMEIs are accepted.
          </span>

          <div className="cam-bottom-actions">
            <button
              type="button"
              className="btn-outline cam-error__close"
              onClick={() => {
                stop();
                onManual?.();
              }}
            >
              Enter manually
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={found.length === 0}
              onClick={handleUseCurrent}
            >
              Use {found.length > 0 ? `${found.length} scanned` : 'scanned'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
