import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/support.mock.js';
import * as httpAdapter from '../adapters/http/support.http.js';

const mock = isServiceMock('support');
const adapter = mock ? mockAdapter : httpAdapter;

export const listTickets = (...args) => adapter.listTickets(...args);
export const getTicket = (...args) => adapter.getTicket(...args);
export const createTicket = (...args) => adapter.createTicket(...args);
export const addTicketMessage = (...args) => adapter.addTicketMessage(...args);
export const setTicketStatus = (...args) => adapter.setTicketStatus(...args);
export const simulateSupportReply = (...args) =>
  mock ? mockAdapter.simulateSupportReply(...args) : Promise.resolve({ ok: false, code: 'MOCK_ONLY' });
