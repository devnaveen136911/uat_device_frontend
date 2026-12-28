import './forms.css';

/** Centered modal dialog used for permission / session / confirm prompts. */
export default function Dialog({ open, icon, title, children, primaryLabel, onPrimary, secondaryLabel, onSecondary }) {
  if (!open) return null;
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <div className="dialog-panel">
        {icon && <div className="dialog-icon">{icon}</div>}
        <h2 id="dlg-title" className="dialog-title">{title}</h2>
        <div className="dialog-text">{children}</div>
        <div className="dialog-actions">
          {primaryLabel && <button type="button" className="btn-primary" onClick={onPrimary}>{primaryLabel}</button>}
          {secondaryLabel && <button type="button" className="btn-outline" onClick={onSecondary}>{secondaryLabel}</button>}
        </div>
      </div>
    </div>
  );
}
