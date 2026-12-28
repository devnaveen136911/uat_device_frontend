import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronRight, FolderOpen, Search } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import * as filesService from '../../services/files.js';
import { formatRs } from '../../utils/format.js';
import { isToday, timeAgo } from '../../utils/time.js';
import { STATUS_GROUP } from './fileStages.js';
import useUnread from './useUnread.js';
import './workspace.css';

const FILTERS = [
  ['all', 'All'],
  ['today', 'Today'],
  ['in-process', 'In process'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
  ['rejected', 'Rejected'],
];

export default function FilesList() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const unread = useUnread();
  const [files, setFiles] = useState(null);
  const [q, setQ] = useState('');
  const filter = params.get('filter') || 'all';

  useEffect(() => {
    let live = true;
    filesService.listFiles().then((res) => live && res.ok && setFiles(res.data));
    return () => { live = false; };
  }, []);

  const counts = useMemo(() => {
    const list = files || [];
    return {
      today: list.filter((f) => isToday(f.createdAt)).length,
      inProcess: list.filter((f) => STATUS_GROUP[f.status] === 'in-process').length,
      completed: list.filter((f) => f.status === 'approved').length,
      rejected: list.filter((f) => f.status === 'rejected').length,
    };
  }, [files]);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return (files || []).filter((f) => {
      const okFilter =
        filter === 'all' ||
        (filter === 'today' ? isToday(f.createdAt) : STATUS_GROUP[f.status] === filter);
      const hay = `${f.customerName} ${f.fileNo} ${f.mobileMasked} ${f.productName}`.toLowerCase();
      return okFilter && (!query || hay.includes(query));
    });
  }, [files, q, filter]);

  const setFilter = (key) => setParams(key === 'all' ? {} : { filter: key }, { replace: true });

  return (
    <>
      <AppBar title="Customer files" hasUnread={unread > 0} />
      <main className="screen-scroll with-bottom-nav">
        <div className="ws-body">
          <section className="stat-row" aria-label="File summary">
            <button type="button" className="stat-tile" onClick={() => setFilter('today')}>
              <span className="stat-tile__label">Today</span>
              <b>{counts.today}</b>
              <span className="stat-tile__sub">new files</span>
            </button>
            <button type="button" className="stat-tile stat-tile--red" onClick={() => setFilter('in-process')}>
              <span className="stat-tile__label">In process</span>
              <b>{counts.inProcess}</b>
              <span className="stat-tile__sub">need action</span>
            </button>
            <button type="button" className="stat-tile stat-tile--green" onClick={() => setFilter('completed')}>
              <span className="stat-tile__label">Completed</span>
              <b>{counts.completed}</b>
              <span className="stat-tile__sub">paid out</span>
            </button>
            <button type="button" className="stat-tile" onClick={() => setFilter('rejected')}>
              <span className="stat-tile__label">Rejected</span>
              <b>{counts.rejected}</b>
              <span className="stat-tile__sub">closed</span>
            </button>
          </section>

          <div className="input-wrap">
            <span className="input-icon-left"><Search size={18} /></span>
            <input
              type="search"
              className="input has-left-icon"
              placeholder="Search name, mobile or File No."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search files"
            />
          </div>

          <div className="chip-row chip-row--scroll" role="tablist" aria-label="Filter files">
            {FILTERS.map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={filter === key} className={`chip ${filter === key ? 'is-on' : ''}`} onClick={() => setFilter(key)}>
                {label}
              </button>
            ))}
          </div>

          {!files && <div className="ws-loading">Loading files...</div>}

          {files && shown.length === 0 && (
            <div className="ws-empty">
              <FolderOpen size={34} />
              <b>No files here</b>
              <span>{q ? 'No file matches your search.' : 'Start a New Finance to create a customer file.'}</span>
              <button type="button" className="btn-primary" onClick={() => navigate('/loan/new')}>New Finance</button>
            </div>
          )}

          <section className="stack" aria-label="Customer files">
            {shown.map((f) => (
              <button key={f.fileNo} type="button" className="ui-card file-card" onClick={() => navigate(`/files/${f.fileNo}`)}>
                <div className="file-card__top">
                  <div>
                    <h2 className="file-card__name">{f.customerName}</h2>
                    <span className="file-card__no">{f.fileNo}</span>
                  </div>
                  <StatusChip label={f.statusLabel} variant={f.status} />
                </div>
                <p className="file-card__line">
                  {f.mobileMasked} · {f.productName} - <b>{formatRs(f.price)}</b>
                </p>
                <div className="file-card__foot">
                  <span>Updated {timeAgo(f.updatedAt)}</span>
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
