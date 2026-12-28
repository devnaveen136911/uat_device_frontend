import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import AppBar from '../../components/AppBar.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import Notice from '../../components/Notice.jsx';
import * as supportService from '../../services/support.js';
import { formatDateTime } from '../../utils/time.js';
import './workspace.css';

export default function TicketDetail() {
  const { id } = useParams();
  const [t, setT] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);
  const live = useRef(true);

  useEffect(() => {
    live.current = true;
    supportService.getTicket(id).then((res) => {
      if (!live.current) return;
      if (res.ok) setT(res.data);
      else setError(res.message);
    });
    return () => { live.current = false; };
  }, [id]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [t?.messages?.length, typing]);

  const send = async () => {
    setBusy(true);
    const res = await supportService.addTicketMessage({ id, text });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setError('');
    setText('');
    setT(res.data);
    setTyping(true);
    const reply = await supportService.simulateSupportReply(id);
    if (!live.current) return;
    setTyping(false);
    if (reply.ok) setT(reply.data);
  };

  const setStatus = async (status) => {
    const res = await supportService.setTicketStatus({ id, status });
    if (res.ok) setT(res.data);
  };

  const bar = <AppBar title={t ? t.id : 'Ticket'} showBack backTo="/support" showActions={false} />;
  if (error && !t) return <>{bar}<main className="screen-scroll"><div className="ws-body"><Notice tone="error">{error}</Notice></div></main></>;
  if (!t) return <>{bar}<main className="screen-scroll"><div className="ws-loading">Loading ticket...</div></main></>;

  const resolved = t.status === 'approved';

  return (
    <>
      {bar}
      <main className="screen-scroll tk-main">
        <div className="ws-body">
          <section className="ui-card stack">
            <div className="file-card__top">
              <div>
                <h2 className="file-card__name">{t.subject}</h2>
                <span className="file-card__no">{t.category} · raised {formatDateTime(t.createdAt)}</span>
              </div>
              <StatusChip label={t.statusLabel} variant={t.status} />
            </div>
            {t.fileNo && <Link className="link-btn" to={`/files/${t.fileNo}`}>Open file {t.fileNo}</Link>}
          </section>

          <section className="chat" aria-label="Conversation">
            {(t.messages || []).map((m, i) => (
              <div key={i} className={`chat-msg chat-msg--${m.from}`}>
                {m.from === 'support' && <span className="chat-msg__who">Namra support</span>}
                <p>{m.text}</p>
                {m.photo && <img src={m.photo} alt="Attached" className="chat-msg__img" />}
                <small>{formatDateTime(m.at)}</small>
              </div>
            ))}
            {typing && <div className="chat-msg chat-msg--support chat-typing">Support is typing...</div>}
            <div ref={endRef} />
          </section>

          {resolved ? (
            <div className="stack">
              <Notice tone="success">This ticket is resolved. Reply below if the problem is back, it will reopen.</Notice>
            </div>
          ) : (
            <button type="button" className="link-btn" onClick={() => setStatus('approved')}>My problem is solved, close ticket</button>
          )}
          {error && <Notice tone="error">{error}</Notice>}
        </div>
      </main>
      <div className="chat-input">
        <input
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={resolved ? 'Reply to reopen...' : 'Type a message'}
          aria-label="Message"
          onKeyDown={(e) => e.key === 'Enter' && text.trim().length >= 2 && !busy && send()}
        />
        <button type="button" className="chat-send" onClick={send} disabled={text.trim().length < 2 || busy} aria-label="Send">
          <Send size={20} />
        </button>
      </div>
    </>
  );
}
