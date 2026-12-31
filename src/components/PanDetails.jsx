/**
 * Name and date of birth for the PAN check. Shown only when the server asks for them (PAN_DETAILS_REQUIRED),
 * because one kind of PAN check compares these details instead of returning the name.
 */
const pad = (n) => String(n).padStart(2, '0');

/** Latest date of birth of someone who is 18 today, as YYYY-MM-DD. */
export function maxAdultDob(now = new Date()) {
  return `${now.getFullYear() - 18}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const panDetailsOk = ({ name, dob }) =>
  name.trim().length >= 2 && /^\d{4}-\d{2}-\d{2}$/.test(dob) && dob >= '1900-01-01' && dob <= maxAdultDob();

export const needsPanDetails = (code) => code === 'PAN_DETAILS_REQUIRED' || code === 'PAN_DETAILS_MISMATCH';

export default function PanDetails({ idPrefix, value, onChange }) {
  const tooYoung = value.dob.length === 10 && value.dob > maxAdultDob();
  return (
    <>
      <div className="field">
        <label className="field-label" htmlFor={`${idPrefix}-name`}>Name as on PAN card</label>
        <input
          id={`${idPrefix}-name`}
          className="input"
          autoComplete="off"
          maxLength={120}
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
        />
      </div>
      <div className="field">
        <label className="field-label" htmlFor={`${idPrefix}-dob`}>Date of birth as on PAN card</label>
        <input
          id={`${idPrefix}-dob`}
          type="date"
          className={`input ${tooYoung ? 'is-invalid' : ''}`}
          min="1900-01-01"
          max={maxAdultDob()}
          value={value.dob}
          onChange={(e) => onChange({ ...value, dob: e.target.value })}
        />
        {tooYoung && <span className="form-error">Must be 18 or older.</span>}
      </div>
    </>
  );
}
