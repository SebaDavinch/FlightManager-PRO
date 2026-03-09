import { apiGateway } from './apiGateway';

export interface AdminDiscordEnvelope {
  ok: boolean;
  stats: Record<string, unknown>;
  botInfo: Record<string, unknown>;
  commands: Array<Record<string, unknown>>;
  logs: Array<Record<string, unknown>>;
  updatedAt?: string | null;
}

export interface DiscordBotPatch {
  webhookUrl?: string;
  tokenPreview?: string;
  tokenMasked?: string;
  notifications?: {
    flights?: boolean;
    financial?: boolean;
    maintenance?: boolean;
    weather?: boolean;
  };
  status?: string;
}

export async function getAdminDiscordSettings(): Promise<AdminDiscordEnvelope> {
  return apiGateway<AdminDiscordEnvelope>('admin.discord.get', {});
}

export async function setAdminDiscordSettings(payload: {
  stats: Record<string, unknown>;
  botInfo: Record<string, unknown>;
  commands: Array<Record<string, unknown>>;
  logs: Array<Record<string, unknown>>;
}): Promise<AdminDiscordEnvelope> {
  return apiGateway<AdminDiscordEnvelope>('admin.discord.set', payload);
}

export async function updateAdminDiscordBotSettings(patch: DiscordBotPatch): Promise<AdminDiscordEnvelope> {
  const current = await getAdminDiscordSettings();
  const nextStats = { ...(current.stats || {}) };
  const nextBotInfo = { ...(current.botInfo || {}) };

  if (patch.webhookUrl !== undefined) {
    nextBotInfo.webhookUrl = String(patch.webhookUrl || '').trim();
  }
  if (patch.tokenPreview !== undefined) {
    nextBotInfo.tokenPreview = patch.tokenPreview;
  }
  if (patch.tokenMasked !== undefined) {
    nextBotInfo.tokenMasked = patch.tokenMasked;
  }
  if (patch.notifications !== undefined) {
    nextBotInfo.notifications = {
      ...(typeof nextBotInfo.notifications === 'object' && nextBotInfo.notifications != null ? nextBotInfo.notifications as Record<string, unknown> : {}),
      ...patch.notifications,
    };
  }
  if (patch.status !== undefined) {
    nextStats.status = patch.status;
  }

  return setAdminDiscordSettings({
    stats: nextStats,
    botInfo: nextBotInfo,
    commands: Array.isArray(current.commands) ? current.commands : [],
    logs: Array.isArray(current.logs) ? current.logs : [],
  });
}
