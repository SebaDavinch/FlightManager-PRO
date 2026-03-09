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

// ——— Settings persistence ———

export interface AllianceSettings {
  codeshareEnabled: boolean;       // Toggle: allow codeshare routes
}

const SETTINGS_KEY = 'fm_alliance_settings';

export function loadAllianceSettings(allianceId: string): AllianceSettings {
  try {
    const raw = localStorage.getItem(`${SETTINGS_KEY}_${allianceId}`);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { codeshareEnabled: false };
}

export function saveAllianceSettings(allianceId: string, settings: AllianceSettings) {
  localStorage.setItem(`${SETTINGS_KEY}_${allianceId}`, JSON.stringify(settings));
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
  // 1. Determine which alliance the player is in
  const userAllianceId = localStorage.getItem('fm_user_alliance');
  if (!userAllianceId) return { ...EMPTY_RESULT };

  // Load custom alliances
  let customAlliances: Alliance[] = [];
  try {
    const saved = localStorage.getItem('fm_custom_alliances');
    if (saved) customAlliances = JSON.parse(saved);
  } catch { /* ignore */ }

  const allAlliances = [...defaultAlliances, ...customAlliances];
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
