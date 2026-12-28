import { useEffect, useState } from 'react';
import OtpBoxes from './OtpBoxes.jsx';
import useCountdown from './useCountdown.js';
import { isMockMode } from '../config/env.js';

/**
 * OTP entry with resend timer and 3-try lock.
 * onVerify(otp) -> {ok, code, message}; onResend() -> {ok}
 */
export default function OtpPanel({ sentTo, onVerify, onResend, onVerified, verifyLabel = 'Verify', idPrefix = 'otp', resendSeconds = 30 }) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);
  const [left, start] = useCountdown();
  const [lockLeft, startLock] = useCountdown();

  useEffect(() => {
    start(resendSeconds);
    // start the resend timer once when the panel opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verify = async () => {
    if (otp.length !== 6 || busy || lockLeft > 0) return;
    setBusy(true);
    setError('');
    const res = await onVerify(otp);
    setBusy(false);
    if (res.ok) {
      onVerified?.(res.data);
      return;
    }
    const n = tries + 1;
    setTries(n);
    setOtp('');
    if (n >= 3) {
      startLock(60);
      setTries(0);
      setError('Too many wrong tries. Try again in 60 seconds.');
    } else {
      setError(`${res.message || 'Incorrect OTP.'} ${3 - n} ${3 - n === 1 ? 'try' : 'tries'} left.`);
    }
  };

  const resend = async () => {
    if (left > 0) return;
    setError('');
    setOtp('');
    await onResend?.();
    start(resendSeconds);
  };

  return (
    <div className="otp-panel">
      {sentTo && <p className="otp-panel__sent">Enter the 6-digit OTP sent to <b>{sentTo}</b></p>}
      <OtpBoxes value={otp} onChange={(v) => { setOtp(v); setError(''); }} error={Boolean(error)} disabled={busy || lockLeft > 0} idPrefix={idPrefix} />
      {isMockMode && <p className="demo-hint">Demo OTP: 123456</p>}
      {error && <p className="form-error" role="alert">{error}{lockLeft > 0 ? ` (${lockLeft}s)` : ''}</p>}
      <div className="otp-panel__row">
        <button type="button" className="link-btn" onClick={resend} disabled={left > 0}>
          {left > 0 ? `Resend OTP in 0:${String(left).padStart(2, '0')}` : 'Resend OTP'}
        </button>
      </div>
      <button type="button" className="btn-primary" disabled={otp.length !== 6 || busy || lockLeft > 0} onClick={verify}>
        {busy ? 'Verifying...' : verifyLabel}
      </button>
    </div>
  );
}
