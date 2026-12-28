import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from './icons.js';
import AppBar from '../../components/AppBar.jsx';
import * as filesService from '../../services/files.js';
import { timeAgo } from '../../utils/time.js';
import './workspace.css';

export default function Notifications() {
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    let live = true;
    filesService.listNotifications().then((res) => live && res.ok && setList(res.data));
    return () => { live = false; };
  }, []);

  const unread = (list || []).filter((n) => !n.read).length;
  const shown = (list || []).filter((n) => tab === 'all' || !n.read);

  const open = async (n) => {
    if (!n.read) {
      const res = await filesService.markNotificationRead(n.id);
      if (res.ok) setList(res.data);
    }
    if (n.link) navigate(n.link);
  };

  const readAll = async () => {
    const res = await filesService.markAllNotificationsRead();
    if (res.ok) setList(res.data);
  };

  return (
    <>
      <AppBar
        title="Notifications"
        showBack
        backTo="/home"
        showActions={false}
        rightSlot={
          unread > 0 && (
            <button type="button" className="link-btn" onClick={readAll}><CheckCheck size={16} /> Mark all read</button>
          )
        }
      />
      <main className="screen-scroll">
        <div className="ws-body">
          <div className="chip-row">
            <button type="button" className={`chip ${tab === 'all' ? 'is-on' : ''}`} onClick={() => setTab('all')}>All</button>
            <button type="button" className={`chip ${tab === 'unread' ? 'is-on' : ''}`} onClick={() => setTab('unread')}>Unread ({unread})</button>
          </div>
          {!list && <div className="ws-loading">Loading...</div>}
          {list && shown.length === 0 && (
            <div className="ws-empty"><Bell size={34} /><b>You are all caught up</b><span>No unread notifications.</span></div>
          )}
          <ul className="notif-list">
            {shown.map((n) => (
              <li key={n.id}>
                <button type="button" className={`notif ${n.read ? '' : 'is-unread'}`} onClick={() => open(n)}>
                  <span className="notif__dot" aria-hidden="true" />
                  <span className="notif__text">
                    <b>{n.title}</b>
                    <span>{n.body}</span>
                    <small>{timeAgo(n.at)}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
