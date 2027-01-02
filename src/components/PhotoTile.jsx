import { useEffect, useState } from 'react';
import { Camera, Check, RotateCcw } from 'lucide-react';
import LiveCamera from './LiveCamera.jsx';
import { loadFaceFinder } from '../utils/faceCheck.js';
import './forms.css';

/**
 * Photo tile. Opens the in-app LiveCamera: the photo is always taken live.
 * There is no file picker / gallery upload anywhere in the app (rule from Naveen, 2026-12-28).
 * value: a saved photo id (after a reload), or { url, capturedLive, capturedAt, lat?, lng? } kept on the device as a compressed JPEG data URL.
 */
export default function PhotoTile({ label, hint, value, onChange, facing = 'environment', id, liveness = false, withLocation = false, guide }) {
  const [open, setOpen] = useState(false);
  // Load the face finder early, so the selfie camera is ready at once
  useEffect(() => {
    if (liveness) loadFaceFinder().catch(() => {});
  }, [liveness]);
  const onCapture = (photo) => {
    setOpen(false);
    onChange(photo);
  };
  return (
    <div className={`photo-tile ${value ? 'has-photo' : ''}`} id={id}>
      {value ? (
        <>
          {value.url && <img src={value.url} alt={label} className="photo-tile__img" />}
          <span className="photo-tile__ok"><Check size={14} /> {label}</span>
          <button type="button" className="photo-tile__retake" onClick={() => setOpen(true)}><RotateCcw size={14} /> Retake</button>
        </>
      ) : (
        <button type="button" className="photo-tile__empty" onClick={() => setOpen(true)}>
          <Camera size={22} />
          <span className="photo-tile__label">{label}</span>
          {hint && <span className="photo-tile__hint">{hint}</span>}
        </button>
      )}
      {open && (
        <LiveCamera
          facing={facing}
          title={label}
          guide={guide || (facing === 'user' ? 'circle' : 'rect')}
          liveness={liveness}
          withLocation={withLocation}
          onCapture={onCapture}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
