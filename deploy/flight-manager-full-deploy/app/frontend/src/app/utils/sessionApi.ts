import { apiGateway } from './apiGateway';

export interface SessionAirline {
  id: string;
  user?: string;
  world?: string;
  name?: string;
  iata_code?: string;
  icao_code?: string;
  logo_url?: string | null;
  headquarters?: {
    iata_code?: string;
    id?: string;
  } | null;
}

export async function resolveCurrentAirline(userId: string, worldId?: string): Promise<SessionAirline | null> {
  if (!userId) {
    return null;
  }

  const airlines = await apiGateway<SessionAirline[]>('airlines.list', { user_id: userId });
  if (!Array.isArray(airlines) || airlines.length === 0) {
    return null;
  }

  if (worldId) {
    const inWorld = airlines.find((airline) => String(airline.world || '') === String(worldId));
    if (inWorld) {
      return inWorld;
    }
  }

  return airlines[0] || null;
}
