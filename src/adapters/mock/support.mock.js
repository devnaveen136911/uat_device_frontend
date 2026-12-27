import { mockDelay } from './delay.js';
import { getStore, updateStore } from './store.js';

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

export async function createTicket({ subject, category, fileNo }) {
  await mockDelay(400, 700);
  const ticket = {
    id: `TKT-${Math.floor(2100 + Math.random() * 800)}`,
    subject: String(subject || 'Support request').trim(),
    category: category || 'General',
    status: 'pending',
    statusLabel: 'Open',
    createdAt: new Date().toISOString(),
    fileNo: fileNo || null,
  };
  updateStore((s) => ({ ...s, tickets: [ticket, ...s.tickets] }));
  return { ok: true, data: ticket };
}
