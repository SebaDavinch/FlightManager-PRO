import { apiGateway } from './apiGateway';

export type AllianceClientStatePayload = {
  ok: boolean;
  user_id: string;
  notifications: any[];
  member_overrides: Record<string, any[]>;
  updated_at?: string;
};

export async function getAllianceClientState(): Promise<AllianceClientStatePayload> {
  return apiGateway<AllianceClientStatePayload>('alliances.client_state.get', {});
}

export async function setAllianceClientState(patch: {
  notifications?: any[];
  member_overrides?: Record<string, any[]>;
}): Promise<AllianceClientStatePayload> {
  return apiGateway<AllianceClientStatePayload>('alliances.client_state.set', patch);
}
