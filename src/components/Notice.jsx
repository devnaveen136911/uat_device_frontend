import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import './forms.css';

const ICONS = { info: Info, success: CheckCircle2, error: AlertTriangle, warn: AlertTriangle };

export default function Notice({ tone = 'info', children, action }) {
  const Icon = ICONS[tone] || Info;
  return (
    <div className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      <Icon size={18} className="notice__icon" />
      <div className="notice__body">{children}</div>
      {action}
    </div>
  );
}
