export interface PBAuthRecord {
  id?: string;
  email?: string;
  username?: string;
  created?: string;
  role?: 'user' | 'admin';
  isAdmin?: boolean;
}

export interface PBSession {
  token: string;
  record: PBAuthRecord;
}

const STORAGE_KEY = 'pb_session';

export function savePBSession(session: PBSession): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function loadPBSession(): PBSession | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as PBSession;
    if (!parsed?.token || !parsed?.record) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPBSession(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function toCurrentUser(record: PBAuthRecord): {
  id?: string;
  email: string;
  nickname?: string;
  registeredDate: string;
  role?: 'user' | 'admin';
  isAdmin?: boolean;
} {
  const email = String(record?.email || '').toLowerCase();
  const nickname = String(record?.username || email.split('@')[0] || 'user');
  const role = record?.role || 'user';

  return {
    id: record?.id,
    email,
    nickname,
    registeredDate: record?.created || new Date().toISOString(),
    role,
    isAdmin: Boolean(record?.isAdmin || role === 'admin'),
  };
}
