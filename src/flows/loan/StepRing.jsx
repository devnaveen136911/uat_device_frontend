export default function StepRing({ current = 1, total = 15 }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, current / total));
  const offset = c * (1 - ratio);

  return (
    <div
      className="step-ring"
      aria-label={`Step ${current} of ${total}`}
      title={`Step ${current} of ${total}`}
    >
      <svg viewBox="0 0 36 36" className="step-ring__svg">
        <circle cx="18" cy="18" r={r} fill="none" stroke="#E8E8E9" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="#D7261E"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="step-ring__text">
        {current}/{total}
      </span>
    </div>
  );
}
