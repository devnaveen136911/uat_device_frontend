import { mockDelay } from './delay.js';
import { getStore, updateStore } from './store.js';

const LABELS = { pending: 'Open', process: 'In progress', approved: 'Resolved' };

export async function listTickets() {
  await mockDelay(200, 350);
  return { ok: true, data: getStore().tickets };
}

export async function getTicket(id) {
  await mockDelay(150, 300);
  const found = getStore().tickets.find((t) => t.id === id);
  if (!found) return { ok: false, code: 'TICKET_NOT_FOUND', message: 'Support ticket not found.' };
  return { ok: true, data: found };
}

export async function createTicket({ subject, category, fileNo, description, photo }) {
  await mockDelay(400, 700);
  const now = new Date().toISOString();
  const text = String(description || subject || '').trim();
  const ticket = {
    id: `TKT-${Math.floor(2100 + Math.random() * 800)}`,
    subject: String(subject || 'Support request').trim(),
    category: category || 'General',
    status: 'pending',
    statusLabel: LABELS.pending,
    createdAt: now,
    fileNo: fileNo || null,
    description: text,
    messages: [{ from: 'me', text, at: now, ...(photo ? { photo } : {}) }],
  };
  updateStore((s) => ({
    ...s,
    tickets: [ticket, ...s.tickets],
    notifications: [
      { id: `n-${Date.now()}`, title: `Ticket ${ticket.id} raised`, body: `${ticket.category}: ${ticket.subject}`, read: false, at: now, link: `/support/${ticket.id}` },
      ...s.notifications,
    ],
  }));
  return { ok: true, data: ticket };
}

function patchTicket(id, fn) {
  let out = null;
  updateStore((s) => ({
    ...s,
    tickets: s.tickets.map((t) => {
      if (t.id !== id) return t;
      out = fn(t);
      return out;
    }),
  }));
  return out;
}

export async function addTicketMessage({ id, text }) {
  await mockDelay(250, 450);
  const clean = String(text || '').trim();
  if (clean.length < 2) return { ok: false, code: 'EMPTY', message: 'Type a message first.' };
  const t = patchTicket(id, (x) => ({
    ...x,
    status: x.status === 'approved' ? 'pending' : x.status,
    statusLabel: x.status === 'approved' ? LABELS.pending : x.statusLabel,
    messages: [...(x.messages || []), { from: 'me', text: clean, at: new Date().toISOString() }],
  }));
  if (!t) return { ok: false, code: 'TICKET_NOT_FOUND', message: 'Support ticket not found.' };
  return { ok: true, data: t };
}

/** Demo only: the support team answers a few seconds after the retailer writes. */
export async function simulateSupportReply(id) {
  await mockDelay(2200, 3000);
  const t = patchTicket(id, (x) => ({
    ...x,
    status: 'process',
    statusLabel: LABELS.process,
    messages: [
      ...(x.messages || []),
      { from: 'support', text: 'Thanks, we have received this. Our team is checking and will update you here (demo reply).', at: new Date().toISOString() },
    ],
  }));
  return t ? { ok: true, data: t } : { ok: false, code: 'TICKET_NOT_FOUND', message: 'Support ticket not found.' };
}

export async function setTicketStatus({ id, status }) {
  await mockDelay(200, 350);
  const t = patchTicket(id, (x) => ({ ...x, status, statusLabel: LABELS[status] || x.statusLabel }));
  return t ? { ok: true, data: t } : { ok: false, code: 'TICKET_NOT_FOUND', message: 'Support ticket not found.' };
}
