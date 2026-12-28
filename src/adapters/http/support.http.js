import { buildPhotoFormData, httpRequest } from './client.js';

export const listTickets = (query) => httpRequest('/tickets', { method: 'GET', query });
export const getTicket = (id) => httpRequest(`/tickets/${encodeURIComponent(id)}`, { method: 'GET' });

export async function createTicket({ category, fileNo, subject, description, photo } = {}) {
  if (photo?.url) {
    const formData = await buildPhotoFormData(photo, {
      category,
      subject,
      description,
      ...(fileNo ? { fileNo } : {}),
    });
    return httpRequest('/tickets', {
      method: 'POST',
      idempotent: true,
      formData,
    });
  }
  return httpRequest('/tickets', {
    method: 'POST',
    idempotent: true,
    body: { category, fileNo, subject, description },
  });
}

export const addTicketMessage = (id, text) =>
  httpRequest(`/tickets/${encodeURIComponent(id)}/messages`, {
    method: 'POST',
    body: { text },
  });

export const setTicketStatus = (id, status) =>
  httpRequest(`/tickets/${encodeURIComponent(id)}/status`, {
    method: 'POST',
    body: { status },
  });

export const simulateSupportReply = async () => ({
  ok: false,
  code: 'MOCK_ONLY',
  message: 'Support replies come from the helpdesk in live mode.',
});
