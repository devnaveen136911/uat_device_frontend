import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Phone,
  Play,
  PlusCircle,
  Smartphone,
  Ticket,
} from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import Card from '../../components/Card.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import * as filesService from '../../services/files.js';
import { formatRs } from '../../utils/format.js';
import './home.css';

const VIDEO_GUIDES = [
  { id: 'v1', title: 'How to create New Finance', cls: 'video-tile__thumb--1' },
  { id: 'v2', title: 'Device lock setup', cls: 'video-tile__thumb--2' },
  { id: 'v3', title: 'KYC & e-Sign guide', cls: 'video-tile__thumb--3' },
];

export default function Home() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [callNote, setCallNote] = useState(false);

  useEffect(() => {
    let active = true;
    filesService.getDashboardSummary().then((res) => {
      if (active && res.ok) setSummary(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  const retailer = summary?.retailer;
  const activeFiles = summary?.activeFiles || [];
  const metrics = summary?.metrics || { totalFiles: 0, disbursedTotal: 0, inProgress: 0, approved: 0 };

  return (
    <>
      <AppBar
        showLogo
        flat
        title={retailer ? `Namaste, ${retailer.shopName}` : 'Namaste'}
        badge={retailer?.code}
        hasUnread={(summary?.unreadCount || 0) > 0}
      />

      <main className="screen-scroll with-bottom-nav">
        <div className="home-main">
          {/* Quick Actions */}
          <section aria-label="Quick actions" className="home-quick-grid">
            <button
              type="button"
              className="quick-tile quick-tile--primary"
              onClick={() => navigate('/loan/new')}
            >
              <span className="quick-tile__icon" aria-hidden="true">
                <PlusCircle size={22} />
              </span>
              <span>New Finance</span>
            </button>

            <button
              type="button"
              className="quick-tile quick-tile--secondary"
              onClick={() => navigate('/products')}
            >
              <span className="quick-tile__icon" aria-hidden="true">
                <Smartphone size={22} />
              </span>
              <span>Products</span>
            </button>
          </section>

          {/* Active Files */}
          <section aria-labelledby="active-files-heading">
            <div className="home-section-head">
              <h2 className="home-section-title" id="active-files-heading">
                Active files
              </h2>
              <button
                type="button"
                className="home-section-link"
                onClick={() => navigate('/files')}
              >
                <span>View all</span>
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="files-rail no-scrollbar">
              {activeFiles.map((file) => (
                <button
                  key={file.fileNo}
                  type="button"
                  className="ui-card file-rail-card"
                  onClick={() => navigate(`/files/${file.fileNo}`)}
                >
                  <div>
                    <div className="file-rail-card__top">
                      <span className="file-rail-card__no">{file.fileNo}</span>
                      <StatusChip label={file.statusLabel} variant={file.status} />
                    </div>
                    <h3 className="file-rail-card__name">{file.customerName}</h3>
                    <p className="file-rail-card__model">{file.productName}</p>
                  </div>

                  <div className={`file-rail-card__foot ${file.status === 'process' ? 'is-process' : ''}`}>
                    <span>{file.nextAction}</span>
                    {file.status === 'process' ? <Clock size={15} /> : <ArrowRight size={15} />}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* This Month (No EMI collection) */}
          <section aria-labelledby="this-month-heading">
            <div className="home-section-head">
              <h2 className="home-section-title" id="this-month-heading">
                This month
              </h2>
            </div>

            <div className="metrics-grid">
              <button type="button" className="ui-card metric-card" onClick={() => navigate('/files')}>
                <span className="metric-card__label">Total files</span>
                <span className="metric-card__value">{metrics.totalFiles}</span>
              </button>

              <div className="ui-card metric-card">
                <span className="metric-card__label">Disbursed</span>
                <span className="metric-card__value metric-card__value--money">
                  {formatRs(metrics.disbursedTotal)}
                </span>
              </div>

              <button type="button" className="ui-card metric-card" onClick={() => navigate('/files')}>
                <span className="metric-card__label">In progress</span>
                <span className="metric-card__value metric-card__value--amber">
                  {metrics.inProgress}
                </span>
              </button>

              <button type="button" className="ui-card metric-card" onClick={() => navigate('/files')}>
                <span className="metric-card__label">Paid out</span>
                <span className="metric-card__value metric-card__value--green">
                  {metrics.approved}
                </span>
              </button>
            </div>
          </section>

          {/* Relationship Manager */}
          {retailer?.rm && (
            <section aria-label="Your relationship manager">
              <Card>
                <div className="rm-card__head">
                  <div className="rm-avatar" aria-hidden="true">
                    {retailer.rm.initials}
                  </div>
                  <div>
                    <p className="rm-meta__label">Your relationship manager</p>
                    <h3 className="rm-meta__name">{retailer.rm.name}</h3>
                  </div>
                </div>

                <div className="rm-actions">
                  <button
                    type="button"
                    className="rm-btn rm-btn--call"
                    onClick={() => setCallNote((v) => !v)}
                  >
                    <Phone size={17} />
                    <span>Call</span>
                  </button>
                  <button
                    type="button"
                    className="rm-btn rm-btn--ticket"
                    onClick={() => navigate('/support/new')}
                  >
                    <Ticket size={17} />
                    <span>Raise ticket</span>
                  </button>
                </div>

                {callNote && (
                  <div className="rm-toast" role="status">
                    Demo mode: call simulated for {retailer.rm.name} ({retailer.rm.phoneDisplay}).
                  </div>
                )}
              </Card>
            </section>
          )}

          {/* Video Guides */}
          <section aria-labelledby="video-guides-heading">
            <div className="home-section-head">
              <h2 className="home-section-title" id="video-guides-heading">
                Video guides
              </h2>
            </div>

            <div className="videos-grid">
              {VIDEO_GUIDES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="video-tile"
                  onClick={() => navigate('/videos')}
                >
                  <div className={`video-tile__thumb ${g.cls}`}>
                    <span className="video-tile__play" aria-hidden="true">
                      <Play size={16} fill="currentColor" />
                    </span>
                  </div>
                  <span className="video-tile__title">{g.title}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>

      <BottomNav />
    </>
  );
}
