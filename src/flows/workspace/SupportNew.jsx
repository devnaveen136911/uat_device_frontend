import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppBar from '../../components/AppBar.jsx';
import StickyCta from '../../components/StickyCta.jsx';
import Notice from '../../components/Notice.jsx';
import PhotoTile from '../../components/PhotoTile.jsx';
import * as supportService from '../../services/support.js';
import * as filesService from '../../services/files.js';
import '../../components/forms.css';
import './workspace.css';

export const CATEGORIES = ['Customer file', 'Device Lock', 'e-Sign', 'Mandate / NACH', 'Payout', 'Shop Profile', 'App problem', 'General'];

export default function SupportNew() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [files, setFiles] = useState([]);
  const [category, setCategory] = useState(params.get('category') || (params.get('fileNo') ? 'Customer file' : ''));
  const [fileNo, setFileNo] = useState(params.get('fileNo') || '');
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    filesService.listFiles().then((res) => res.ok && setFiles(res.data));
  }, []);

  const ok = category && subject.trim().length >= 5 && desc.trim().length >= 10;

  const submit = async () => {
    setBusy(true);
    setError('');
    const res = await supportService.createTicket({ category, fileNo: fileNo || null, subject, description: desc, photo: photo?.url });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    navigate(`/support/new/done?id=${res.data.id}`, { replace: true });
  };

  return (
    <>
      <AppBar title="Raise a ticket" showBack backTo="/support" showActions={false} />
      <main className="screen-scroll with-sticky-cta">
        <div className="flow-body">
          <div className="flow-head"><h2>How can we help?</h2><p>Our team replies within 1 working day. Urgent lock or payout issues: call your RM.</p></div>

          <div>
            <span className="field-label">Category</span>
            <div className="chip-row">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" className={`chip ${category === c ? 'is-on' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="tk-file">Customer file (optional)</label>
            <select id="tk-file" className="input" value={fileNo} onChange={(e) => setFileNo(e.target.value)}>
              <option value="">Not about a file</option>
              {files.map((f) => <option key={f.fileNo} value={f.fileNo}>{f.fileNo} · {f.customerName}</option>)}
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="tk-subject">Subject</label>
            <input id="tk-subject" className="input" maxLength={80} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Lock QR not scanning" />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="tk-desc">Describe the problem</label>
            <textarea id="tk-desc" className="input tk-textarea" maxLength={600} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What happened, what you tried, any error message" />
            <span className="form-hint">{desc.trim().length < 10 ? 'At least 10 characters' : `${desc.length}/600`}</span>
          </div>

          <div>
            <span className="field-label">Photo of the problem (optional)</span>
            <div className="photo-grid photo-grid--one">
              <PhotoTile id="tk-photo" label="Problem photo" hint="Live camera, e.g. phone screen" value={photo} onChange={setPhoto} />
            </div>
          </div>

          {error && <Notice tone="error">{error}</Notice>}
        </div>
      </main>
      <StickyCta label={busy ? 'Submitting...' : 'Submit ticket'} disabled={!ok || busy} onClick={submit} />
    </>
  );
}
