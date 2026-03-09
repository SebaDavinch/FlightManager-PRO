import { apiGateway } from './apiGateway';

export interface ProfileNotifications {
  newsPush?: boolean;
  newsEmail?: boolean;
  eventsPush?: boolean;
  eventsEmail?: boolean;
  maintenancePush?: boolean;
  maintenanceEmail?: boolean;
  gameAlerts?: boolean;
  allianceMessages?: boolean;
  marketUpdates?: boolean;
  discordDM?: boolean;
  telegramBot?: boolean;
}

export interface ProfileConnections {
  discord?: {
    connected?: boolean;
    id?: string | null;
    username?: string | null;
    linkedAt?: string | null;
  };
  telegram?: {
    connected?: boolean;
    id?: string | null;
    username?: string | null;
    linkedAt?: string | null;
  };
  google?: {
    connected?: boolean;
  };
}

export interface ProfilePayload {
  profile?: {
    notifications?: ProfileNotifications;
    connections?: ProfileConnections;
  };
}

export async function getProfile(): Promise<ProfilePayload> {
  return apiGateway<ProfilePayload>('profile.get');
}

export async function updateProfile(params: {
  notifications?: ProfileNotifications;
  connections?: ProfileConnections;
}) {
  return apiGateway('profile.update', params as Record<string, unknown>);
}
