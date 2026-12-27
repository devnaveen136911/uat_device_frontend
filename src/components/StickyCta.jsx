export default function StickyCta({
  label,
  onClick,
  disabled = false,
  type = 'button',
  secondaryLabel,
  onSecondaryClick,
  children,
}) {
  return (
    <div className="sticky-cta">
      {children}
      <button
        type={type}
        className="btn-primary"
        onClick={onClick}
        disabled={disabled}
      >
        {label}
      </button>
      {secondaryLabel && (
        <button type="button" className="btn-outline" onClick={onSecondaryClick}>
          {secondaryLabel}
        </button>
      )}
    </div>
  );
}
