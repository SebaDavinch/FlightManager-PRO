export interface AdminAccessList {
  emails: string[];
  userIds: string[];
  usernames: string[];
}

const EMPTY_ACCESS_LIST: AdminAccessList = {
  emails: [],
  userIds: [],
  usernames: [],
};

function normalizeAccessList(data: Partial<AdminAccessList> | null | undefined): AdminAccessList {
  return {
    emails: Array.isArray(data?.emails) ? data!.emails.map((value) => String(value).toLowerCase()) : [],
    userIds: Array.isArray(data?.userIds) ? data!.userIds.map((value) => String(value)) : [],
    usernames: Array.isArray(data?.usernames) ? data!.usernames.map((value) => String(value).toLowerCase()) : [],
  };
}

export async function fetchAdminAccessList(): Promise<AdminAccessList> {
  const sources = ['/admins.json', '/admin.json'];

  for (const source of sources) {
    try {
      const response = await fetch(source, { cache: 'no-store' });
      if (!response.ok) {
        continue;
      }
      const payload = await response.json();
      return normalizeAccessList(payload as Partial<AdminAccessList>);
    } catch {
      // try next source
    }
  }

  return EMPTY_ACCESS_LIST;
}

export function hasAdminAccess(
  user: { id?: string; email?: string; nickname?: string; username?: string } | null | undefined,
  accessList: AdminAccessList
): boolean {
  if (!user) {
    return false;
  }

  const userId = String(user.id || '');
  const email = String(user.email || '').toLowerCase();
  const nickname = String(user.nickname || '').toLowerCase();
  const username = String(user.username || '').toLowerCase();

  const byId = userId.length > 0 && accessList.userIds.includes(userId);
  const byEmail = email.length > 0 && accessList.emails.includes(email);
  const byUsername = (username.length > 0 && accessList.usernames.includes(username))
    || (nickname.length > 0 && accessList.usernames.includes(nickname));

  return byId || byEmail || byUsername;
}