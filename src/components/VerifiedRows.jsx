import { Lock } from 'lucide-react';
import './forms.css';

/** Read-only verified data card: rows of [label, value]. */
export default function VerifiedRows({ title = 'Verified', rows }) {
  return (
    <div className="ui-card verified-card">
      <span className="chip-verified"><Lock size={12} /> {title}</span>
      <dl className="verified-rows">
        {rows.filter(Boolean).map(([k, v]) => (
          <div key={k} className="verified-row">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
