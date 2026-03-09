/**
 * Alliance Bonus System
 *
 * Two bonuses:
 * 1. Codeshare Agreement — toggleable per alliance. When enabled, routes that
 *    connect your hub to another member's hub get a revenue bonus (passenger
 *    feed from the partner airline operating connecting flights).
 * 2. Member Hub Bonus — any route that flies *to* or *from* an alliance
 *    member's hub gets a demand/revenue bonus (the partner airline feeds
 *    connecting traffic into your flight). This is always active while the
 *    player belongs to an alliance.
 *
 * Both bonuses stack with existing hub infrastructure bonuses.
 */

import { alliances as defaultAlliances, Alliance, AllianceMember } from '../data/gameData';
import {
  getAllianceSettings,
  getSessionAllianceId,
  listAlliancesFromCollection,
  setAllianceSettings,
} from './alliancesApi';

// ——— Settings persistence ———

export interface AllianceSettings {
  codeshareEnabled: boolean;       // Toggle: allow codeshare routes
}

const SETTINGS_KEY = 'fm_alliance_settings';
const BONUS_CONTEXT_TTL_MS = 60_000;

let cachedAllianceId: string | null = null;
let cachedAlliances: Alliance[] = [...defaultAlliances];
let lastContextLoadedAt = 0;

const mapCollectionAllianceToView = (record: {
  id: string;
  alliance_name?: string;
  tag?: string;
  members_details?: Array<{
    airline_iata?: string;
    airline_name?: string;
    airline_logo?: string | null;
    username?: string;
    email?: string;
    hub?: string | null;
    role?: 'leader' | 'officer' | 'member';
    joined_date?: string;
  }>;
}): Alliance => {
  const members = (record.members_details || []).map((member) => ({
    airlineIata: (member.airline_iata || (member.airline_name || member.username || 'AL')).slice(0, 3).toUpperCase(),
    airlineName: member.airline_name || member.username || member.email || 'Airline',
    airlineLogo: member.airline_logo || '✈️',
    ownerName: member.username || member.email?.split('@')[0] || 'Player',
    role: (member.role || 'member') as AllianceMember['role'],
    joinedDate: member.joined_date || `${new Date().getFullYear()}-01-01`,
    contribution: 0,
    hub: member.hub || undefined,
    routes: 0,
    fleet: 0,
  }));

  return {
    id: record.id,
    name: record.alliance_name || 'Alliance',
    tag: (record.tag || 'AL').toUpperCase(),
    logo: '🤝',
    color: '#06b6d4',
    description: 'Alliance',
    founded: new Date().getFullYear(),
    headquarters: members.find((m) => m.hub)?.hub || 'N/A',
    members,
    benefits: {
      codeshareBonus: 5,
      reputationBonus: 3,
      fuelDiscount: 2,
      maintenanceDiscount: 3,
    },
    requirements: {
      minReputation: 30,
      minFleetSize: 3,
      minRoutes: 5,
    },
    type: 'custom',
    creationCost: 5_000_000,
  };
};

export async function preloadAllianceBonusesContext(worldId?: string, force = false): Promise<void> {
  const now = Date.now();
  if (!force && now - lastContextLoadedAt < BONUS_CONTEXT_TTL_MS) {
    return;
  }

  cachedAllianceId = getSessionAllianceId();

  try {
    const records = await listAlliancesFromCollection(worldId);
    const mapped = (records || []).map(mapCollectionAllianceToView);
    cachedAlliances = [...defaultAlliances, ...mapped].reduce<Alliance[]>((acc, alliance) => {
      if (!acc.some((existing) => existing.id === alliance.id)) acc.push(alliance);
      return acc;
    }, []);
  } catch {
    cachedAlliances = [...defaultAlliances];
  }

  if (cachedAllianceId) {
    try {
      const remote = await getAllianceSettings(cachedAllianceId);
      if (remote?.notification_prefs) {
        const remoteSettings: AllianceSettings = {
          codeshareEnabled: Boolean(remote.notification_prefs.codeshareEnabled),
        };
        localStorage.setItem(`${SETTINGS_KEY}_${cachedAllianceId}`, JSON.stringify(remoteSettings));
      }
    } catch {
      // local fallback remains
    }
  }

  lastContextLoadedAt = now;
}

export function loadAllianceSettings(allianceId: string): AllianceSettings {
  try {
    const raw = localStorage.getItem(`${SETTINGS_KEY}_${allianceId}`);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { codeshareEnabled: false };
}

export function saveAllianceSettings(allianceId: string, settings: AllianceSettings) {
  localStorage.setItem(`${SETTINGS_KEY}_${allianceId}`, JSON.stringify(settings));
  void (async () => {
    try {
      const remote = await getAllianceSettings(allianceId);
      const current = remote?.notification_prefs;
      if (!current) return;

      await setAllianceSettings(allianceId, {
        notification_prefs: {
          ...current,
          codeshareEnabled: settings.codeshareEnabled,
        },
      });
    } catch {
      // local fallback remains
    }
  })();
}

// ——— Bonus calculation ———

/** Bonus breakdown for a single route */
export interface AllianceBonusResult {
  /** Does the player belong to any alliance? */
  inAlliance: boolean;
  /** Alliance name (for display) */
  allianceName: string;
  /** Total revenue bonus % from alliance */
  totalBonusPct: number;

  /** Member-hub bonus: route touches a partner hub */
  memberHubBonusPct: number;
  /** Which partner hub the route touches (code, e.g. "LHR") */
  memberHubCode: string | null;
  /** Name of the airline at that hub */
  memberHubAirline: string | null;

  /** Codeshare bonus: both endpoints are alliance hubs */
  codeshareBonusPct: number;
  /** Is codeshare enabled in settings? */
  codeshareEnabled: boolean;
}

const EMPTY_RESULT: AllianceBonusResult = {
  inAlliance: false,
  allianceName: '',
  totalBonusPct: 0,
  memberHubBonusPct: 0,
  memberHubCode: null,
  memberHubAirline: null,
  codeshareBonusPct: 0,
  codeshareEnabled: false,
};

/**
 * Calculate alliance bonuses for a route.
 *
 * @param fromCode  Origin airport IATA code
 * @param toCode    Destination airport IATA code
 * @param playerIata  The player's airline IATA code (to exclude self)
 */
export function getAllianceBonuses(
  fromCode: string,
  toCode: string,
  playerIata: string,
): AllianceBonusResult {
  if (Date.now() - lastContextLoadedAt > BONUS_CONTEXT_TTL_MS) {
    void preloadAllianceBonusesContext(undefined);
  }

  // 1. Determine which alliance the player is in
  const userAllianceId = getSessionAllianceId() || cachedAllianceId;
  if (!userAllianceId) return { ...EMPTY_RESULT };

  const allAlliances = cachedAlliances.length ? cachedAlliances : [...defaultAlliances];
  const alliance = allAlliances.find(a => a.id === userAllianceId);
  if (!alliance) return { ...EMPTY_RESULT };

  // 2. Collect partner hubs (excluding player)
  const partnerMembers = alliance.members.filter(
    m => m.airlineIata !== playerIata && m.hub
  );
  const partnerHubMap = new Map<string, AllianceMember>();
  partnerMembers.forEach(m => {
    if (m.hub) partnerHubMap.set(m.hub, m);
  });

  // 3. Load settings
  const settings = loadAllianceSettings(alliance.id);

  // 4. Member Hub Bonus — route touches a partner hub (either direction)
  //    +8% base revenue bonus per partner hub touched
  const MEMBER_HUB_BONUS = 8; // %

  let memberHubBonusPct = 0;
  let memberHubCode: string | null = null;
  let memberHubAirline: string | null = null;

  // Check "from" first, then "to" (pick the one that matches)
  if (partnerHubMap.has(toCode)) {
    memberHubBonusPct = MEMBER_HUB_BONUS;
    memberHubCode = toCode;
    memberHubAirline = partnerHubMap.get(toCode)!.airlineName;
  } else if (partnerHubMap.has(fromCode)) {
    memberHubBonusPct = MEMBER_HUB_BONUS;
    memberHubCode = fromCode;
    memberHubAirline = partnerHubMap.get(fromCode)!.airlineName;
  }

  // If both endpoints are partner hubs → extra 4%
  if (partnerHubMap.has(fromCode) && partnerHubMap.has(toCode)) {
    memberHubBonusPct = MEMBER_HUB_BONUS + 4; // 12%
    // Pick destination hub for display
    memberHubCode = toCode;
    memberHubAirline = partnerHubMap.get(toCode)!.airlineName;
  }

  // 5. Codeshare Bonus — requires codeshare enabled AND route connects
  //    player's hub network to a partner hub
  //    +5% revenue bonus
  const CODESHARE_BONUS = 5; // %

  let codeshareBonusPct = 0;
  if (settings.codeshareEnabled && memberHubBonusPct > 0) {
    codeshareBonusPct = CODESHARE_BONUS;
  }

  const totalBonusPct = memberHubBonusPct + codeshareBonusPct;

  return {
    inAlliance: true,
    allianceName: alliance.name,
    totalBonusPct,
    memberHubBonusPct,
    memberHubCode,
    memberHubAirline,
    codeshareBonusPct,
    codeshareEnabled: settings.codeshareEnabled,
  };
}
