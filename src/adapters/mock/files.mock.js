import { mockDelay } from './delay.js';
import { getStore, updateStore } from './store.js';

export async function listFiles() {
  await mockDelay(200, 400);
  return { ok: true, data: getStore().files };
}

export async function getFile(fileNo) {
  await mockDelay(200, 400);
  const found = getStore().files.find((f) => f.fileNo === fileNo);
  if (!found) {
    return { ok: false, code: 'FILE_NOT_FOUND', message: 'Customer file not found.' };
  }
  return { ok: true, data: found };
}

export async function getDashboardSummary() {
  await mockDelay(200, 350);
  const { files, notifications, retailer } = getStore();
  const activeFiles = files.filter((f) => f.status === 'pending' || f.status === 'process');
  const approvedFiles = files.filter((f) => f.status === 'approved');
  const disbursedTotal = approvedFiles.reduce((sum, f) => sum + Number(f.loanAmount || 0), 0);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    ok: true,
    data: {
      retailer,
      activeFiles,
      unreadCount,
      metrics: {
        totalFiles: files.length,
        disbursedTotal,
        inProgress: activeFiles.length,
        approved: approvedFiles.length,
      },
    },
  };
}

export async function listNotifications() {
  await mockDelay(200, 350);
  return { ok: true, data: getStore().notifications };
}

export async function markAllNotificationsRead() {
  await mockDelay(150, 250);
  const next = updateStore((s) => ({
    ...s,
    notifications: s.notifications.map((n) => ({ ...n, read: true })),
  }));
  return { ok: true, data: next.notifications };
}

export async function markNotificationRead(id) {
  await mockDelay(50, 120);
  const next = updateStore((s) => ({
    ...s,
    notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
  }));
  return { ok: true, data: next.notifications };
}
