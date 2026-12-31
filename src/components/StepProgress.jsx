export default function StepProgress({ current, total, label }) {
  const safeTotal = Math.max(1, total || 1);
  const safeCurrent = Math.min(safeTotal, Math.max(0, current || 0));
  const pct = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div className="step-progress" role="progressbar" aria-label={label || 'Progress'} aria-valuenow={safeCurrent} aria-valuemin={0} aria-valuemax={safeTotal}>
      <div className="step-progress__row">
        <span className="step-progress__label">{label || `Step ${safeCurrent} of ${safeTotal}`}</span>
        <span>{safeCurrent} / {safeTotal}</span>
      </div>
      <div className="step-progress__track">
        <div className="step-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
