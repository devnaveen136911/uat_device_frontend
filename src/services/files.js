import { isServiceMock } from '../config/env.js';
import * as mockAdapter from '../adapters/mock/files.mock.js';
import * as httpAdapter from '../adapters/http/files.http.js';

const adapter = isServiceMock('files') ? mockAdapter : httpAdapter;

export const listFiles = (...args) => adapter.listFiles(...args);
export const getFile = (...args) => adapter.getFile(...args);
export const getDashboardSummary = (...args) => adapter.getDashboardSummary(...args);
export const listNotifications = (...args) => adapter.listNotifications(...args);
export const markAllNotificationsRead = (...args) => adapter.markAllNotificationsRead(...args);
export const markNotificationRead = (...args) => adapter.markNotificationRead(...args);
