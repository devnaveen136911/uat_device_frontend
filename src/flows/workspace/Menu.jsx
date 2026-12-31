import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, FileText, Globe, KeyRound, LifeBuoy, LogOut, PlayCircle, RotateCcw, Smartphone, Store, Wrench } from './icons.js';
import AppBar from '../../components/AppBar.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import Dialog from '../../components/Dialog.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { APP_VERSION, isMockMode } from '../../config/env.js';
import { resetDemoData } from '../../adapters/mock/store.js';
import useUnread from './useUnread.js';
import './workspace.css';

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'NR';

export default function Menu() {
  const navigate = useNavigate();
  const unread = useUnread();
  const { retailer, logout } = useAuth();
  const [dlg, setDlg] = useState(null);

  const groups = [
    {
      title: 'My business',
      items: [
        { icon: Store, label: 'Shop profile', sub: 'Shop, owner, bank, RM', to: '/menu/profile' },
        { icon: FileText, label: 'Customer files', to: '/files' },
        { icon: Smartphone, label: 'Products & prices', to: '/products' },
      ],
    },
    {
      title: 'Help',
      items: [
        { icon: LifeBuoy, label: 'Support tickets', to: '/support' },
        { icon: PlayCircle, label: 'Video guides', to: '/videos' },
        { icon: Bell, label: 'Notifications', to: '/notifications', badge: unread || null },
      ],
    },
    {
      title: 'Settings',
      items: [
        { icon: KeyRound, label: 'Change MPIN', onClick: () => setDlg('mpin') },
        { icon: Globe, label: 'Language', sub: 'English', onClick: () => setDlg('lang') },
      ],
    },
  ];
  if (isMockMode) {
    groups.push({
      title: 'Demo',
      items: [
        { icon: Wrench, label: 'Demo: system screens', to: '/demo/system' },
        { icon: RotateCcw, label: 'Reset all demo data', onClick: () => setDlg('reset') },
      ],
    });
  }

  const doLogout = async () => {
    setDlg(null);
    await logout();
    navigate('/login', { replace: true });
  };

  const DIALOGS = {
    logout: { title: 'Log out?', text: 'You will need your password or MPIN to log in again.', primary: 'Log out', onPrimary: doLogout },
    mpin: { title: 'Change MPIN', text: 'In the live app you confirm with OTP and set a new 4-digit MPIN. Demo: login MPIN stays 1234.', primary: 'OK', onPrimary: () => setDlg(null) },
    lang: { title: 'Language', text: 'Hindi and Gujarati are planned. The demo is in English only.', primary: 'OK', onPrimary: () => setDlg(null) },
    reset: {
      title: 'Reset demo data?',
      text: 'All demo files, tickets and registration progress go back to the start.',
      primary: 'Reset',
      onPrimary: () => { resetDemoData(); window.location.assign('/'); },
    },
  };
  const d = dlg && DIALOGS[dlg];

  return (
    <>
      <AppBar title="Menu" hasUnread={unread > 0} />
      <main className="screen-scroll with-bottom-nav">
        <div className="ws-body">
          <button type="button" className="ui-card profile-card" onClick={() => navigate('/menu/profile')}>
            <span className="profile-card__avatar">{initials(retailer?.ownerName)}</span>
            <span className="profile-card__text">
              <b>{retailer?.shopName || 'Your shop'}</b>
              <span>{retailer?.ownerName}</span>
              <span className="appbar__badge">{retailer?.code}</span>
            </span>
            <StatusChip label="Active" variant="approved" />
          </button>

          {groups.map((g) => (
            <section key={g.title}>
              <h3 className="section-title">{g.title}</h3>
              <div className="ui-card menu-list">
                {g.items.map((it) => {
                  const Icon = it.icon;
                  return (
                    <button key={it.label} type="button" className="menu-item" onClick={it.onClick || (() => navigate(it.to))}>
                      <span className="menu-item__icon"><Icon size={20} /></span>
                      <span className="menu-item__text">
                        <b>{it.label}</b>
                        {it.sub && <span>{it.sub}</span>}
                      </span>
                      {it.badge ? <span className="menu-badge">{it.badge}</span> : null}
                      <ChevronRight size={18} className="menu-item__chev" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          <button type="button" className="btn-outline menu-logout" onClick={() => setDlg('logout')}>
            <LogOut size={18} /> Log out
          </button>
          <p className="fd-foot">Arman Device Partner {APP_VERSION} · Arman Financial Services Ltd</p>
        </div>
      </main>
      <BottomNav />
      <Dialog
        open={Boolean(d)}
        title={d?.title}
        primaryLabel={d?.primary}
        onPrimary={d?.onPrimary}
        secondaryLabel={dlg === 'mpin' || dlg === 'lang' ? null : 'Cancel'}
        onSecondary={() => setDlg(null)}
      >
        {d?.text}
      </Dialog>
    </>
  );
}
