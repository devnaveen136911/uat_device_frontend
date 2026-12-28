import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, Ticket } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import * as supportService from '../../services/support.js';
import { timeAgo } from '../../utils/time.js';
import './workspace.css';

const TABS = [
  ['all', 'All'],
  ['pending', 'Open'],
  ['process', 'In progress'],
  ['approved', 'Resolved'],
];

export default function SupportList() {
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    let live = true;
    supportService.listTickets().then((res) => live && res.ok && setList(res.data));
    return () => { live = false; };
  }, []);

  const count = (st) => (list || []).filter((t) => t.status === st).length;
  const shown = useMemo(() => (list || []).filter((t) => tab === 'all' || t.status === tab), [list, tab]);

  return (
    <>
      <AppBar title="Support tickets" showBack backTo="/menu" showActions={false} />
      <main className="screen-scroll with-bottom-nav">
        <div className="ws-body">
          <section className="stat-row stat-row--3">
            <div className="stat-tile stat-tile--red"><span className="stat-tile__label">Open</span><b>{count('pending')}</b></div>
            <div className="stat-tile"><span className="stat-tile__label">In progress</span><b>{count('process')}</b></div>
            <div className="stat-tile stat-tile--green"><span className="stat-tile__label">Resolved</span><b>{count('approved')}</b></div>
          </section>

          <button type="button" className="btn-primary" onClick={() => navigate('/support/new')}>
            <Plus size={18} /> Raise a new ticket
          </button>

          <div className="chip-row chip-row--scroll">
            {TABS.map(([k, l]) => (
              <button key={k} type="button" className={`chip ${tab === k ? 'is-on' : ''}`} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>

          {!list && <div className="ws-loading">Loading tickets...</div>}
          {list && shown.length === 0 && (
            <div className="ws-empty"><Ticket size={34} /><b>No tickets</b><span>Nothing in this list.</span></div>
          )}

          <section className="stack">
            {shown.map((t) => (
              <button key={t.id} type="button" className="ui-card file-card" onClick={() => navigate(`/support/${t.id}`)}>
                <div className="file-card__top">
                  <div>
                    <h2 className="file-card__name">{t.subject}</h2>
                    <span className="file-card__no">{t.id} · {t.category}{t.fileNo ? ` · ${t.fileNo}` : ''}</span>
                  </div>
                  <StatusChip label={t.statusLabel} variant={t.status} />
                </div>
                <div className="file-card__foot">
                  <span>Raised {timeAgo(t.createdAt)} · {(t.messages || []).length} message{(t.messages || []).length === 1 ? '' : 's'}</span>
                  <ChevronRight size={18} />
                </div>
              </button>
            ))}
          </section>
        </div>
      </main>
      <BottomNav />
    </>
  );
}
