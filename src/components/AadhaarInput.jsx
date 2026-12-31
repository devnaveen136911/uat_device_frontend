import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { onlyDigits } from '../utils/validators.js';

/**
 * Aadhaar field. Once all 12 digits are typed only the last 4 stay visible (XXXXXXXX7859).
 * The eye button shows the number again to check it. `onChange` always gets plain digits.
 */
export default function AadhaarInput({ id, value = '', onChange, disabled = false }) {
  const [show, setShow] = useState(false);
  const complete = value.length === 12;
  const masked = complete && (!show || disabled);

  const handleChange = (e) => {
    const typed = e.target.value;
    if (masked) {
      const digits = onlyDigits(typed, 12);
      if (digits.length === 12) onChange(digits); // full number pasted or autofilled
      else if (!typed) onChange(''); // field cleared
      else if (typed.length < 12) onChange(value.slice(0, -1)); // backspace on the masked text
      return;
    }
    const next = onlyDigits(typed, 12);
    if (next.length === 12 && !complete) setShow(false);
    onChange(next);
  };

  return (
    <div className="input-wrap grow">
      <input
        id={id}
        className={`input ${complete && !disabled ? 'has-right-btn' : ''}`}
        inputMode="numeric"
        autoComplete="off"
        placeholder="12-digit Aadhaar"
        value={masked ? `XXXXXXXX${value.slice(-4)}` : value.replace(/(\d{4})(?=\d)/g, '$1 ')}
        disabled={disabled}
        onChange={handleChange}
      />
      {complete && !disabled && (
        <button
          type="button"
          className="input-btn-right"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? 'Hide Aadhaar number' : 'Show Aadhaar number'}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  );
}
