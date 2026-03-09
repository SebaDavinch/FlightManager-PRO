import { apiGateway } from './apiGateway';

export interface AllianceMemberDetails {
  user_id: string;
  email?: string;
  username?: string;
  airline_iata?: string;
  airline_name?: string;
  airline_logo?: string | null;
  hub?: string | null;
  joined_date?: string;
  role?: 'leader' | 'officer' | 'member';
}

export interface AllianceRecord {
  id: string;
  user: string;
  world?: string;
  alliance_name: string;
  tag?: string;
  alliance_desc?: string;
  logo_url?: string | null;
  members: string[];
  staff: string[];
  founded_at?: string;
  created?: string;
  updated?: string;
  members_details?: AllianceMemberDetails[];
}

export function getSessionUserId(): string | null {
  try {
    const raw = localStorage.getItem('pb_session');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { record?: { id?: string } };
    const id = String(parsed?.record?.id || '').trim();
    return id || null;
  } catch {
    return null;
  }
}

export function getSessionAllianceId(): string | null {
  try {
    const raw = localStorage.getItem('pb_session');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { record?: { alliance?: string | string[] } };
    const relation = parsed?.record?.alliance;
    if (Array.isArray(relation)) {
      const first = String(relation[0] || '').trim();
      return first || null;
    }
    const id = String(relation || '').trim();
    return id || null;
  } catch {
    return null;
  }
}

export async function listAlliancesFromCollection(worldId?: string): Promise<AllianceRecord[]> {
  return apiGateway<AllianceRecord[]>('alliances.list', {
    ...(worldId ? { world_id: worldId } : {}),
  });
}

export async function getCurrentUserAllianceFromCollection(worldId?: string): Promise<AllianceRecord | null> {
  const currentUserId = getSessionUserId();
  if (!currentUserId) return null;
  const relationAllianceId = getSessionAllianceId();

  const records = await listAlliancesFromCollection(worldId);
  if (relationAllianceId) {
    const byRelation = (records || []).find((record) => String(record.id || '').trim() === relationAllianceId);
    if (byRelation) return byRelation;
  }

  const found = (records || []).find((record) => {
    if (String(record.user || '').trim() === currentUserId) return true;
    if ((record.members || []).includes(currentUserId)) return true;
    return (record.members_details || []).some((member) => String(member.user_id || '').trim() === currentUserId);
  });

  return found || null;
}

export async function createAllianceInCollection(params: {
  allianceName: string;
  tag?: string;
  allianceDesc?: string;
  worldId?: string;
  foundedAt?: string;
}): Promise<AllianceRecord> {
  return apiGateway<AllianceRecord>('alliances.create', {
    alliance_name: params.allianceName,
    ...(params.tag != null ? { tag: params.tag } : {}),
    alliance_desc: params.allianceDesc || '',
    ...(params.worldId ? { world_id: params.worldId } : {}),
    ...(params.foundedAt ? { founded_at: params.foundedAt } : {}),
  });
}

export async function updateAllianceInCollection(
  allianceId: string,
  patch: {
    allianceName?: string;
    tag?: string;
    allianceDesc?: string;
    members?: string[];
    staff?: string[];
  }
): Promise<AllianceRecord> {
  return apiGateway<AllianceRecord>('alliances.update', {
    alliance_id: allianceId,
    ...(patch.allianceName != null ? { alliance_name: patch.allianceName } : {}),
    ...(patch.tag != null ? { tag: patch.tag } : {}),
    ...(patch.allianceDesc != null ? { alliance_desc: patch.allianceDesc } : {}),
    ...(patch.members ? { members: patch.members } : {}),
    ...(patch.staff ? { staff: patch.staff } : {}),
  });
}

export async function disbandAllianceInCollection(allianceId: string): Promise<{ ok: boolean }> {
  return apiGateway<{ ok: boolean }>('alliances.delete', {
    alliance_id: allianceId,
  });
}

export async function inviteUserToAlliance(
  allianceId: string,
  target: { userId?: string; email?: string }
): Promise<{ ok: boolean; invited_user: { id: string; email?: string; username?: string } }> {
  return apiGateway('alliances.invite', {
    alliance_id: allianceId,
    ...(target.userId ? { invited_user_id: target.userId } : {}),
    ...(target.email ? { invited_email: target.email } : {}),
  });
}

export async function addMemberToAlliance(
  allianceId: string,
  target: { userId?: string; email?: string }
): Promise<AllianceRecord> {
  return apiGateway<AllianceRecord>('alliances.add_member', {
    alliance_id: allianceId,
    ...(target.userId ? { member_user_id: target.userId } : {}),
    ...(target.email ? { member_email: target.email } : {}),
  });
}

export async function setAllianceStaff(
  allianceId: string,
  staffUserIds: string[]
): Promise<AllianceRecord> {
  return apiGateway<AllianceRecord>('alliances.set_staff', {
    alliance_id: allianceId,
    staff: staffUserIds,
  });
}

export async function joinAllianceInCollection(allianceId: string): Promise<AllianceRecord> {
  return apiGateway<AllianceRecord>('alliances.join', {
    alliance_id: allianceId,
  });
}

export async function leaveAllianceInCollection(
  allianceId: string
): Promise<{ ok: boolean; alliance_id: string; left_user_id: string; members: string[]; staff: string[] }> {
  return apiGateway('alliances.leave', {
    alliance_id: allianceId,
  });
}

export async function transferAllianceLeadershipInCollection(
  allianceId: string,
  targetUserId: string
): Promise<AllianceRecord> {
  return apiGateway<AllianceRecord>('alliances.transfer', {
    alliance_id: allianceId,
    target_user_id: targetUserId,
  });
}

export interface AllianceDiscordConfig {
  connected: boolean;
  serverId: string;
  serverName: string;
  botInviteUrl: string;
  channels: {
    leaderboard: string | null;
    roster: string | null;
    announcements: string | null;
    logs: string | null;
  };
  roles: {
    leader: string | null;
    officer: string | null;
    member: string | null;
  };
  autoCreate: boolean;
}

export interface AllianceNotificationPrefs {
  codeshareEnabled: boolean;
  memberJoined: boolean;
  memberLeft: boolean;
  leadershipTransfer: boolean;
  facilityBuilt: boolean;
  fuelLow: boolean;
  allianceAnnouncement: boolean;
}

export interface AllianceSettingsPayload {
  ok: boolean;
  alliance_id: string;
  discord_config: AllianceDiscordConfig;
  notification_prefs: AllianceNotificationPrefs;
  logo_url?: string | null;
  updated_at?: string;
}

export async function getAllianceSettings(allianceId: string): Promise<AllianceSettingsPayload> {
  return apiGateway<AllianceSettingsPayload>('alliances.settings.get', {
    alliance_id: allianceId,
  });
}

export async function setAllianceSettings(
  allianceId: string,
  patch: {
    discord_config?: AllianceDiscordConfig;
    notification_prefs?: AllianceNotificationPrefs;
    logo_url?: string | null;
  }
): Promise<AllianceSettingsPayload> {
  return apiGateway<AllianceSettingsPayload>('alliances.settings.set', {
    alliance_id: allianceId,
    ...patch,
  });
}

export async function uploadAllianceLogo(
  allianceId: string,
  file: File
): Promise<{ ok: boolean; alliance_id: string; path: string; filename: string }> {
  let authToken = '';
  try {
    const raw = localStorage.getItem('pb_session');
    if (raw) {
      const parsed = JSON.parse(raw) as { token?: string };
      authToken = String(parsed?.token || '');
    }
  } catch {
    authToken = '';
  }

  const formData = new FormData();
  formData.append('alliance_id', allianceId);
  formData.append('file', file);

  const response = await fetch('/api/upload/alliance_logo', {
    method: 'POST',
    headers: {
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Alliance logo upload failed: ${response.status}`);
  }

  return response.json();
}

export interface DiscordGuild {
  id: string;
  name: string;
}

export interface DiscordChannel {
  id: string;
  name: string;
  type: string;
}

export interface DiscordRole {
  id: string;
  name: string;
  color: string;
}

export interface AllianceDiscordResources {
  ok: boolean;
  alliance_id: string;
  bot_connected: boolean;
  invite_url: string;
  guilds: DiscordGuild[];
  selected_server_id?: string | null;
  channels: DiscordChannel[];
  roles: DiscordRole[];
}

export async function getAllianceDiscordResources(
  allianceId: string,
  serverId?: string | null
): Promise<AllianceDiscordResources> {
  return apiGateway<AllianceDiscordResources>('alliances.discord.resources', {
    alliance_id: allianceId,
    ...(serverId ? { server_id: serverId } : {}),
  });
}

export interface AllianceLogEntry {
  id: string;
  ts: string;
  alliance_id: string;
  event: string;
  actor_user_id?: string | null;
  world?: string | null;
  payload: Record<string, unknown>;
}

export interface AllianceLogsListResponse {
  ok: boolean;
  alliance_id: string;
  logs: AllianceLogEntry[];
  next_before?: string | null;
}

export async function listAllianceLogs(
  allianceId: string,
  params?: { limit?: number; before?: string; event?: string }
): Promise<AllianceLogsListResponse> {
  return apiGateway<AllianceLogsListResponse>('alliances.logs.list', {
    alliance_id: allianceId,
    ...(params?.limit != null ? { limit: params.limit } : {}),
    ...(params?.before ? { before: params.before } : {}),
    ...(params?.event ? { event: params.event } : {}),
  });
}

export async function appendAllianceLog(
  allianceId: string,
  event: string,
  payload?: Record<string, unknown>
): Promise<{ ok: boolean; alliance_id: string; log: AllianceLogEntry }> {
  return apiGateway<{ ok: boolean; alliance_id: string; log: AllianceLogEntry }>('alliances.logs.append', {
    alliance_id: allianceId,
    event,
    ...(payload ? { payload } : {}),
  });
}
