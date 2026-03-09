// =============================================
// WORLD AIRCRAFT REGISTRY — Planespotters style
// =============================================

export type AircraftStatus = 'active' | 'stored' | 'for-sale' | 'scrapped' | 'wfu' | 'accident';
export type IncidentSeverity = 'minor' | 'serious' | 'accident' | 'hull_loss';
export type OwnershipType = 'owned' | 'leased' | 'wet-leased' | 'stored-by';

export interface OwnerRecord {
  id: string;
  operator: string;
  operatorIata: string;
  operatorCountry: string;
  registration: string;
  startDate: string;      // ISO date
  endDate: string | null; // null = current
  ownershipType: OwnershipType;
  notes?: string;
}

export interface IncidentRecord {
  date: string;
  severity: IncidentSeverity;
  type: string;            // 'Bird strike', 'Gear collapse', etc.
  location: string;
  description: string;
  repairDays?: number;
  flightNumber?: string;
}

export interface ModificationRecord {
  date: string;
  type: string;
  description: string;
  facility: string;
}

export interface WorldAircraft {
  msn: string;                        // Manufacturer Serial Number
  lineNumber?: string;                // Production line number
  manufacturer: string;
  model: string;                      // B737-800, A320neo, etc.
  family: string;                     // B737, A320, etc. (for filtering)
  category: 'narrow-body' | 'wide-body' | 'regional' | 'long-haul';
  engineType: string;
  seats?: number;
  maxRange: number;                   // km
  maxWeight: number;                  // MTOW tonnes
  wingspan: number;                   // metres

  firstFlight: string;                // ISO date
  deliveryDate: string;               // First delivery date

  totalHours: number;
  totalCycles: number;
  age: number;                        // years at current game date
  condition: number;                  // 0–100

  currentStatus: AircraftStatus;
  currentRegistration: string;
  currentOperator: string | null;
  currentOperatorIata: string | null;
  currentOperatorCountry: string | null;
  storageLocation?: string;           // e.g. "Mojave Air & Space Port (MHV)"
  forSalePrice?: number;              // USD, only if for-sale
  forSaleBy?: string;                 // who is selling

  ownershipHistory: OwnerRecord[];
  incidents: IncidentRecord[];
  modifications: ModificationRecord[];

  // Derived
  previousOwners: number;
  photo?: string;                     // url placeholder
}

// ========================
// MOCK WORLD AIRCRAFT DATA
// ========================

export const worldAircraftRegistry: WorldAircraft[] = [
  // ─────────────── BOEING 737-800 ───────────────
  {
    msn: '28000',
    lineNumber: '438',
    manufacturer: 'Boeing',
    model: '737-800',
    family: 'B737',
    category: 'narrow-body',
    engineType: 'CFM56-7B27',
    seats: 189,
    maxRange: 5765,
    maxWeight: 79,
    wingspan: 35.8,
    firstFlight: '2001-03-14',
    deliveryDate: '2001-05-22',
    totalHours: 58420,
    totalCycles: 32100,
    age: 24,
    condition: 55,
    currentStatus: 'active',
    currentRegistration: 'N73820',
    currentOperator: 'SunAir Express',
    currentOperatorIata: 'SX',
    currentOperatorCountry: 'US',
    previousOwners: 3,
    ownershipHistory: [
      { id: 'o1', operator: 'Continental Airlines', operatorIata: 'CO', operatorCountry: 'US', registration: 'N18221', startDate: '2001-05-22', endDate: '2008-11-30', ownershipType: 'owned' },
      { id: 'o2', operator: 'United Airlines', operatorIata: 'UA', operatorCountry: 'US', registration: 'N76522', startDate: '2008-12-01', endDate: '2017-06-15', ownershipType: 'owned', notes: 'Transferred after CO/UA merger' },
      { id: 'o3', operator: 'Avia Capital (lessor)', operatorIata: '--', operatorCountry: 'IE', registration: 'EI-DZX', startDate: '2017-06-16', endDate: '2019-03-01', ownershipType: 'stored-by', notes: 'Stored at Victorville' },
      { id: 'o4', operator: 'SunAir Express', operatorIata: 'SX', operatorCountry: 'US', registration: 'N73820', startDate: '2019-03-02', endDate: null, ownershipType: 'leased' },
    ],
    incidents: [
      { date: '2005-08-12', severity: 'minor', type: 'Bird Strike', location: 'Chicago O\'Hare (ORD)', description: 'Bird ingestion into left engine on departure. Engine inspected, no damage found.', flightNumber: 'CO1344' },
      { date: '2014-02-28', severity: 'serious', type: 'Gear Malfunction', location: 'Newark (EWR)', description: 'Nose gear indicator showed unsafe. Aircraft held in pattern for 45 min, landed safely. Minor gear door damage.', repairDays: 6, flightNumber: 'UA839' },
    ],
    modifications: [
      { date: '2010-04-10', type: 'Winglet Installation', description: 'Split Scimitar Winglets fitted at Boeing Field', facility: 'Boeing Field (BFI)' },
      { date: '2019-05-01', type: 'Interior Refurb', description: 'Full cabin refresh, new seats and IFE for SunAir livery', facility: 'ST Engineering, Singapore' },
    ],
  },
  {
    msn: '30451',
    lineNumber: '621',
    manufacturer: 'Boeing',
    model: '737-800',
    family: 'B737',
    category: 'narrow-body',
    engineType: 'CFM56-7B27',
    seats: 186,
    maxRange: 5765,
    maxWeight: 79,
    wingspan: 35.8,
    firstFlight: '2006-07-19',
    deliveryDate: '2006-09-08',
    totalHours: 44200,
    totalCycles: 26800,
    age: 19,
    condition: 68,
    currentStatus: 'for-sale',
    currentRegistration: 'VQ-BKS',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Mojave Air & Space Port (MHV), California',
    forSalePrice: 14_500_000,
    forSaleBy: 'Aergo Capital (lessor)',
    previousOwners: 2,
    ownershipHistory: [
      { id: 'o1', operator: 'Rossiya Airlines', operatorIata: 'FV', operatorCountry: 'RU', registration: 'VQ-BKS', startDate: '2006-09-08', endDate: '2022-03-01', ownershipType: 'leased' },
      { id: 'o2', operator: 'Aergo Capital', operatorIata: '--', operatorCountry: 'IE', registration: 'VQ-BKS', startDate: '2022-03-02', endDate: null, ownershipType: 'stored-by', notes: 'Repossessed following sanctions. Currently stored MHV.' },
    ],
    incidents: [],
    modifications: [
      { date: '2015-11-20', type: 'ETOPS Certification', description: 'ETOPS-180 certification for extended over-water operations', facility: 'Rossiya MRO, Pulkovo' },
    ],
  },
  {
    msn: '33701',
    lineNumber: '1045',
    manufacturer: 'Boeing',
    model: '737-800',
    family: 'B737',
    category: 'narrow-body',
    engineType: 'CFM56-7B27',
    seats: 189,
    maxRange: 5765,
    maxWeight: 79,
    wingspan: 35.8,
    firstFlight: '2013-01-10',
    deliveryDate: '2013-02-28',
    totalHours: 24600,
    totalCycles: 14900,
    age: 12,
    condition: 84,
    currentStatus: 'active',
    currentRegistration: 'TC-JHE',
    currentOperator: 'TurkAir Connect',
    currentOperatorIata: 'TC',
    currentOperatorCountry: 'TR',
    previousOwners: 1,
    ownershipHistory: [
      { id: 'o1', operator: 'TurkAir Connect', operatorIata: 'TC', operatorCountry: 'TR', registration: 'TC-JHE', startDate: '2013-02-28', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [],
    modifications: [],
  },

  // ─────────────── BOEING 737 MAX 8 ───────────────
  {
    msn: '43893',
    lineNumber: '7342',
    manufacturer: 'Boeing',
    model: '737 MAX 8',
    family: 'B737 MAX',
    category: 'narrow-body',
    engineType: 'CFM LEAP-1B27',
    seats: 178,
    maxRange: 6570,
    maxWeight: 82.2,
    wingspan: 35.9,
    firstFlight: '2019-11-04',
    deliveryDate: '2020-01-15',
    totalHours: 14200,
    totalCycles: 8400,
    age: 6,
    condition: 93,
    currentStatus: 'active',
    currentRegistration: 'N8730L',
    currentOperator: 'Pacific Horizon Airlines',
    currentOperatorIata: 'PH',
    currentOperatorCountry: 'US',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'Pacific Horizon Airlines', operatorIata: 'PH', operatorCountry: 'US', registration: 'N8730L', startDate: '2020-01-15', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [],
    modifications: [],
  },

  // ─────────────── AIRBUS A320neo ───────────────
  {
    msn: '8821',
    lineNumber: '8821',
    manufacturer: 'Airbus',
    model: 'A320neo',
    family: 'A320',
    category: 'narrow-body',
    engineType: 'CFM LEAP-1A26',
    seats: 180,
    maxRange: 6300,
    maxWeight: 79,
    wingspan: 35.8,
    firstFlight: '2018-04-22',
    deliveryDate: '2018-06-14',
    totalHours: 19800,
    totalCycles: 12100,
    age: 7,
    condition: 90,
    currentStatus: 'active',
    currentRegistration: 'OE-LXA',
    currentOperator: 'Alpine Wings',
    currentOperatorIata: 'AW',
    currentOperatorCountry: 'AT',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'Alpine Wings', operatorIata: 'AW', operatorCountry: 'AT', registration: 'OE-LXA', startDate: '2018-06-14', endDate: null, ownershipType: 'leased' },
    ],
    incidents: [],
    modifications: [],
  },
  {
    msn: '7102',
    lineNumber: '7102',
    manufacturer: 'Airbus',
    model: 'A320neo',
    family: 'A320',
    category: 'narrow-body',
    engineType: 'PW1127G',
    seats: 165,
    maxRange: 6300,
    maxWeight: 79,
    wingspan: 35.8,
    firstFlight: '2016-09-05',
    deliveryDate: '2016-11-20',
    totalHours: 31200,
    totalCycles: 19400,
    age: 9,
    condition: 81,
    currentStatus: 'for-sale',
    currentRegistration: 'F-WXFK',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Tarbes–Lourdes–Pyrénées Airport (LDE), France',
    forSalePrice: 28_000_000,
    forSaleBy: 'Atlas Air Holding',
    previousOwners: 2,
    ownershipHistory: [
      { id: 'o1', operator: 'IndiGo', operatorIata: '6E', operatorCountry: 'IN', registration: 'VT-IZK', startDate: '2016-11-20', endDate: '2021-08-01', ownershipType: 'leased' },
      { id: 'o2', operator: 'Vistara', operatorIata: 'UK', operatorCountry: 'IN', registration: 'VT-TNR', startDate: '2021-08-02', endDate: '2024-01-15', ownershipType: 'leased' },
      { id: 'o3', operator: 'Atlas Air Holding', operatorIata: '--', operatorCountry: 'IE', registration: 'F-WXFK', startDate: '2024-01-16', endDate: null, ownershipType: 'stored-by' },
    ],
    incidents: [
      { date: '2020-03-14', severity: 'minor', type: 'Hydraulic Leak', location: 'Indira Gandhi Intl (DEL)', description: 'Hydraulic fluid leak detected during pre-flight. Aircraft returned to gate, system repaired.', repairDays: 3 },
    ],
    modifications: [],
  },

  // ─────────────── AIRBUS A320ceo ───────────────
  {
    msn: '2891',
    lineNumber: '2891',
    manufacturer: 'Airbus',
    model: 'A320-200',
    family: 'A320',
    category: 'narrow-body',
    engineType: 'CFM56-5B4/P',
    seats: 180,
    maxRange: 5700,
    maxWeight: 77,
    wingspan: 34.1,
    firstFlight: '2004-02-28',
    deliveryDate: '2004-04-12',
    totalHours: 62100,
    totalCycles: 38700,
    age: 21,
    condition: 48,
    currentStatus: 'stored',
    currentRegistration: 'EC-OLD',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Castellón–Costa Azahar Airport (CDT), Spain',
    previousOwners: 4,
    ownershipHistory: [
      { id: 'o1', operator: 'Air Europa', operatorIata: 'UX', operatorCountry: 'ES', registration: 'EC-HWH', startDate: '2004-04-12', endDate: '2011-01-31', ownershipType: 'owned' },
      { id: 'o2', operator: 'Vueling Airlines', operatorIata: 'VY', operatorCountry: 'ES', registration: 'EC-KZI', startDate: '2011-02-01', endDate: '2016-09-30', ownershipType: 'owned' },
      { id: 'o3', operator: 'Volotea', operatorIata: 'V7', operatorCountry: 'ES', registration: 'EC-MXR', startDate: '2016-10-01', endDate: '2021-05-15', ownershipType: 'leased' },
      { id: 'o4', operator: 'IAG Asset Management', operatorIata: '--', operatorCountry: 'IE', registration: 'EC-OLD', startDate: '2021-05-16', endDate: null, ownershipType: 'stored-by', notes: 'WFU. Partial for parts.' },
    ],
    incidents: [
      { date: '2009-07-03', severity: 'minor', type: 'Tail Strike', location: 'Madrid Barajas (MAD)', description: 'Tail strike on landing during gusty conditions. Fuselage skin repair required.', repairDays: 18 },
      { date: '2018-04-21', severity: 'serious', type: 'Engine Fire Warning', location: 'Barcelona (BCN)', description: 'Engine 1 fire warning on takeoff. Rejected takeoff at high speed, right main gear tyre burst. No injuries.', repairDays: 45, flightNumber: 'V71402' },
    ],
    modifications: [
      { date: '2012-06-01', type: 'Sharklet Retrofit', description: 'Sharklets installed during C-check at Iberia MRO', facility: 'Iberia MRO, Madrid' },
    ],
  },

  // ─────────────── BOEING 787-9 ───────────────
  {
    msn: '36444',
    lineNumber: '412',
    manufacturer: 'Boeing',
    model: '787-9',
    family: 'B787',
    category: 'wide-body',
    engineType: 'GEnx-1B76',
    seats: 296,
    maxRange: 14140,
    maxWeight: 254,
    wingspan: 60.1,
    firstFlight: '2017-03-18',
    deliveryDate: '2017-06-02',
    totalHours: 28600,
    totalCycles: 7200,
    age: 8,
    condition: 89,
    currentStatus: 'active',
    currentRegistration: 'ZK-NZM',
    currentOperator: 'Air New Zealand',
    currentOperatorIata: 'NZ',
    currentOperatorCountry: 'NZ',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'Air New Zealand', operatorIata: 'NZ', operatorCountry: 'NZ', registration: 'ZK-NZM', startDate: '2017-06-02', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [],
    modifications: [
      { date: '2021-08-15', type: 'Business Class Upgrade', description: 'Business Premier cabin refresh, 27 new Skycouch-compatible seats', facility: 'Air New Zealand Engineering' },
    ],
  },
  {
    msn: '34489',
    lineNumber: '278',
    manufacturer: 'Boeing',
    model: '787-9',
    family: 'B787',
    category: 'wide-body',
    engineType: 'Trent 1000-ANA',
    seats: 264,
    maxRange: 14140,
    maxWeight: 252,
    wingspan: 60.1,
    firstFlight: '2014-08-21',
    deliveryDate: '2014-10-30',
    totalHours: 52300,
    totalCycles: 12800,
    age: 11,
    condition: 74,
    currentStatus: 'for-sale',
    currentRegistration: 'G-ZBKH',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Victorville Airport (VCV), California',
    forSalePrice: 95_000_000,
    forSaleBy: 'Avolon (lessor)',
    previousOwners: 2,
    ownershipHistory: [
      { id: 'o1', operator: 'British Airways', operatorIata: 'BA', operatorCountry: 'GB', registration: 'G-ZBKH', startDate: '2014-10-30', endDate: '2022-07-01', ownershipType: 'leased', notes: 'Returned early due to Trent 1000 issues' },
      { id: 'o2', operator: 'Avolon Aerospace', operatorIata: '--', operatorCountry: 'IE', registration: 'G-ZBKH', startDate: '2022-07-02', endDate: null, ownershipType: 'stored-by', notes: 'Awaiting remarketing' },
    ],
    incidents: [
      { date: '2019-11-08', severity: 'serious', type: 'Engine Blade Cracking (Trent 1000)', location: 'London Heathrow (LHR)', description: 'Intermediate pressure turbine blade crack detected during inspection. Aircraft grounded for engine replacement.', repairDays: 62 },
    ],
    modifications: [],
  },

  // ─────────────── AIRBUS A350-900 ───────────────
  {
    msn: '0142',
    lineNumber: '142',
    manufacturer: 'Airbus',
    model: 'A350-900',
    family: 'A350',
    category: 'wide-body',
    engineType: 'Trent XWB-84',
    seats: 325,
    maxRange: 15000,
    maxWeight: 280,
    wingspan: 64.75,
    firstFlight: '2016-09-12',
    deliveryDate: '2016-12-01',
    totalHours: 30400,
    totalCycles: 7100,
    age: 9,
    condition: 88,
    currentStatus: 'active',
    currentRegistration: 'F-HTYP',
    currentOperator: 'Air France',
    currentOperatorIata: 'AF',
    currentOperatorCountry: 'FR',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'Air France', operatorIata: 'AF', operatorCountry: 'FR', registration: 'F-HTYP', startDate: '2016-12-01', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [],
    modifications: [
      { date: '2022-03-10', type: 'Business Class Refit', description: 'New Business Suite seats installed, full cabin refresh', facility: 'Lufthansa Technik, Hamburg' },
    ],
  },

  // ─────────────── BOEING 777-300ER ───────────────
  {
    msn: '29725',
    lineNumber: '488',
    manufacturer: 'Boeing',
    model: '777-300ER',
    family: 'B777',
    category: 'long-haul',
    engineType: 'GE90-115BL',
    seats: 396,
    maxRange: 13650,
    maxWeight: 352,
    wingspan: 64.8,
    firstFlight: '2005-04-14',
    deliveryDate: '2005-07-01',
    totalHours: 72400,
    totalCycles: 15100,
    age: 20,
    condition: 62,
    currentStatus: 'active',
    currentRegistration: 'A6-EMS',
    currentOperator: 'Emirates',
    currentOperatorIata: 'EK',
    currentOperatorCountry: 'AE',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'Emirates', operatorIata: 'EK', operatorCountry: 'AE', registration: 'A6-EMS', startDate: '2005-07-01', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [
      { date: '2016-08-03', severity: 'accident', type: 'Engine Fire on Landing', location: 'Dubai (DXB)', description: 'Engine 1 fire following hard landing. Fuselage fire after evacuation. All 300 passengers and crew evacuated safely. Aircraft destroyed.', flightNumber: 'EK521' },
    ],
    modifications: [
      { date: '2012-10-05', type: 'ICE Wi-Fi Installation', description: 'Full cabin ICE system upgrade with wi-fi capability', facility: 'Emirates Engineering, DXB' },
    ],
  },
  {
    msn: '32785',
    lineNumber: '712',
    manufacturer: 'Boeing',
    model: '777-300ER',
    family: 'B777',
    category: 'long-haul',
    engineType: 'GE90-115BL',
    seats: 369,
    maxRange: 13650,
    maxWeight: 352,
    wingspan: 64.8,
    firstFlight: '2010-02-18',
    deliveryDate: '2010-05-12',
    totalHours: 48200,
    totalCycles: 10400,
    age: 15,
    condition: 73,
    currentStatus: 'for-sale',
    currentRegistration: 'JA780A',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Alice Springs Airport (ASP), Australia',
    forSalePrice: 78_000_000,
    forSaleBy: 'SMBC Aviation Capital',
    previousOwners: 2,
    ownershipHistory: [
      { id: 'o1', operator: 'ANA All Nippon Airways', operatorIata: 'NH', operatorCountry: 'JP', registration: 'JA780A', startDate: '2010-05-12', endDate: '2021-09-30', ownershipType: 'owned' },
      { id: 'o2', operator: 'SMBC Aviation Capital', operatorIata: '--', operatorCountry: 'IE', registration: 'JA780A', startDate: '2021-10-01', endDate: null, ownershipType: 'stored-by' },
    ],
    incidents: [],
    modifications: [
      { date: '2018-06-01', type: 'First Class Suite', description: 'The Room first class suite installation', facility: 'ANA Component Works' },
    ],
  },

  // ─────────────── AIRBUS A321neo ───────────────
  {
    msn: '9210',
    lineNumber: '9210',
    manufacturer: 'Airbus',
    model: 'A321neo',
    family: 'A320',
    category: 'narrow-body',
    engineType: 'CFM LEAP-1A32',
    seats: 220,
    maxRange: 7400,
    maxWeight: 97,
    wingspan: 35.8,
    firstFlight: '2020-07-14',
    deliveryDate: '2020-09-01',
    totalHours: 11400,
    totalCycles: 6800,
    age: 5,
    condition: 95,
    currentStatus: 'active',
    currentRegistration: 'D-AIAM',
    currentOperator: 'Lufthansa',
    currentOperatorIata: 'LH',
    currentOperatorCountry: 'DE',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'Lufthansa', operatorIata: 'LH', operatorCountry: 'DE', registration: 'D-AIAM', startDate: '2020-09-01', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [],
    modifications: [],
  },
  {
    msn: '8740',
    lineNumber: '8740',
    manufacturer: 'Airbus',
    model: 'A321neo XLR',
    family: 'A320',
    category: 'narrow-body',
    engineType: 'CFM LEAP-1A32',
    seats: 220,
    maxRange: 8700,
    maxWeight: 101,
    wingspan: 35.8,
    firstFlight: '2023-06-18',
    deliveryDate: '2024-01-10',
    totalHours: 3200,
    totalCycles: 1900,
    age: 2,
    condition: 99,
    currentStatus: 'active',
    currentRegistration: 'OY-KAN',
    currentOperator: 'SAS Scandinavian Airlines',
    currentOperatorIata: 'SK',
    currentOperatorCountry: 'SE',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'SAS Scandinavian Airlines', operatorIata: 'SK', operatorCountry: 'SE', registration: 'OY-KAN', startDate: '2024-01-10', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [],
    modifications: [],
  },

  // ─────────────── ATR 72-600 ───────────────
  {
    msn: '1248',
    lineNumber: '1248',
    manufacturer: 'ATR',
    model: 'ATR 72-600',
    family: 'ATR 72',
    category: 'regional',
    engineType: 'PW127M',
    seats: 70,
    maxRange: 1528,
    maxWeight: 23,
    wingspan: 27.05,
    firstFlight: '2015-03-20',
    deliveryDate: '2015-05-08',
    totalHours: 22800,
    totalCycles: 19400,
    age: 10,
    condition: 82,
    currentStatus: 'active',
    currentRegistration: 'YL-RAA',
    currentOperator: 'airBaltic',
    currentOperatorIata: 'BT',
    currentOperatorCountry: 'LV',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'airBaltic', operatorIata: 'BT', operatorCountry: 'LV', registration: 'YL-RAA', startDate: '2015-05-08', endDate: null, ownershipType: 'leased' },
    ],
    incidents: [],
    modifications: [],
  },
  {
    msn: '0947',
    lineNumber: '0947',
    manufacturer: 'ATR',
    model: 'ATR 72-500',
    family: 'ATR 72',
    category: 'regional',
    engineType: 'PW127F',
    seats: 72,
    maxRange: 1528,
    maxWeight: 22.8,
    wingspan: 27.05,
    firstFlight: '2008-01-14',
    deliveryDate: '2008-03-20',
    totalHours: 38100,
    totalCycles: 32200,
    age: 17,
    condition: 58,
    currentStatus: 'for-sale',
    currentRegistration: 'PK-GFX',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Soekarno-Hatta Airport (CGK), Indonesia',
    forSalePrice: 4_200_000,
    forSaleBy: 'Garuda Indonesia',
    previousOwners: 2,
    ownershipHistory: [
      { id: 'o1', operator: 'Cebu Pacific', operatorIata: '5J', operatorCountry: 'PH', registration: 'RP-C7250', startDate: '2008-03-20', endDate: '2015-12-01', ownershipType: 'leased' },
      { id: 'o2', operator: 'Garuda Indonesia', operatorIata: 'GA', operatorCountry: 'ID', registration: 'PK-GFX', startDate: '2015-12-02', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [
      { date: '2019-04-07', severity: 'minor', type: 'Hard Landing', location: 'Wamena (WMX), Papua', description: 'Hard landing on unpaved strip, propeller tip damage, minor fuselage stress.', repairDays: 21, flightNumber: 'GA7344' },
    ],
    modifications: [],
  },

  // ─────────────── BOEING 747-400 ───────────────
  {
    msn: '25879',
    lineNumber: '924',
    manufacturer: 'Boeing',
    model: '747-400',
    family: 'B747',
    category: 'long-haul',
    engineType: 'PW4056',
    seats: 524,
    maxRange: 13450,
    maxWeight: 412,
    wingspan: 68.4,
    firstFlight: '1996-05-22',
    deliveryDate: '1996-08-01',
    totalHours: 97300,
    totalCycles: 20800,
    age: 29,
    condition: 28,
    currentStatus: 'scrapped',
    currentRegistration: '9V-SMZ',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Kingsford Smith Airport (SYD), Australia — scrapping',
    previousOwners: 3,
    ownershipHistory: [
      { id: 'o1', operator: 'Singapore Airlines', operatorIata: 'SQ', operatorCountry: 'SG', registration: '9V-SMZ', startDate: '1996-08-01', endDate: '2008-06-30', ownershipType: 'owned' },
      { id: 'o2', operator: 'Qantas', operatorIata: 'QF', operatorCountry: 'AU', registration: 'VH-OJT', startDate: '2008-07-01', endDate: '2020-03-15', ownershipType: 'owned', notes: 'Last revenue flight SYD-LAX 20 Mar 2020' },
      { id: 'o3', operator: 'SYD Aviation Dismantlers', operatorIata: '--', operatorCountry: 'AU', registration: 'VH-OJT', startDate: '2020-03-16', endDate: null, ownershipType: 'stored-by', notes: 'Dismantling for parts' },
    ],
    incidents: [
      { date: '2005-08-12', severity: 'minor', type: 'Pressurisation Warning', location: 'Changi (SIN)', description: 'Cabin altitude warning triggered. Precautionary descent. No injuries.' },
    ],
    modifications: [
      { date: '2009-04-15', type: 'Winglet Conversion', description: 'Blended winglets and performance improvement package', facility: 'Qantas Engineering, SYD' },
    ],
  },

  // ─────────────── AIRBUS A380-800 ───────────────
  {
    msn: '0025',
    lineNumber: '25',
    manufacturer: 'Airbus',
    model: 'A380-800',
    family: 'A380',
    category: 'long-haul',
    engineType: 'GP7270',
    seats: 517,
    maxRange: 15200,
    maxWeight: 575,
    wingspan: 79.75,
    firstFlight: '2008-04-10',
    deliveryDate: '2008-08-01',
    totalHours: 61800,
    totalCycles: 9400,
    age: 17,
    condition: 69,
    currentStatus: 'active',
    currentRegistration: 'A6-EDN',
    currentOperator: 'Emirates',
    currentOperatorIata: 'EK',
    currentOperatorCountry: 'AE',
    previousOwners: 0,
    ownershipHistory: [
      { id: 'o1', operator: 'Emirates', operatorIata: 'EK', operatorCountry: 'AE', registration: 'A6-EDN', startDate: '2008-08-01', endDate: null, ownershipType: 'owned' },
    ],
    incidents: [
      { date: '2010-11-04', severity: 'accident', type: 'Uncontained Engine Failure', location: 'Near Batam Island, Indonesia', description: 'Engine No.2 uncontained failure shortly after takeoff from Singapore. Aircraft diverted to Changi. No fatalities, oil leak caused fire.', repairDays: 120, flightNumber: 'QF32' },
    ],
    modifications: [
      { date: '2019-07-01', type: 'Premium Economy Install', description: '56 Premium Economy seats installed on main deck', facility: 'Emirates Engineering, DXB' },
    ],
  },

  // ─────────────── EMBRAER E190 ───────────────
  {
    msn: '19000286',
    lineNumber: '286',
    manufacturer: 'Embraer',
    model: 'E190',
    family: 'E-Jet',
    category: 'regional',
    engineType: 'CF34-10E6',
    seats: 100,
    maxRange: 4537,
    maxWeight: 51.8,
    wingspan: 28.72,
    firstFlight: '2011-07-09',
    deliveryDate: '2011-09-18',
    totalHours: 29600,
    totalCycles: 22800,
    age: 14,
    condition: 76,
    currentStatus: 'active',
    currentRegistration: 'HB-JVK',
    currentOperator: 'Helvetia Air',
    currentOperatorIata: 'HV',
    currentOperatorCountry: 'CH',
    previousOwners: 1,
    ownershipHistory: [
      { id: 'o1', operator: 'Swiss International Air Lines', operatorIata: 'LX', operatorCountry: 'CH', registration: 'HB-JVK', startDate: '2011-09-18', endDate: '2020-05-01', ownershipType: 'owned' },
      { id: 'o2', operator: 'Helvetia Air', operatorIata: 'HV', operatorCountry: 'CH', registration: 'HB-JVK', startDate: '2020-05-02', endDate: null, ownershipType: 'leased' },
    ],
    incidents: [],
    modifications: [],
  },

  // ─────────────── BOEING 767-300ER ───────────────
  {
    msn: '27616',
    lineNumber: '642',
    manufacturer: 'Boeing',
    model: '767-300ER',
    family: 'B767',
    category: 'wide-body',
    engineType: 'CF6-80C2B7F',
    seats: 269,
    maxRange: 11093,
    maxWeight: 186,
    wingspan: 47.57,
    firstFlight: '2003-06-11',
    deliveryDate: '2003-08-22',
    totalHours: 51200,
    totalCycles: 11900,
    age: 22,
    condition: 52,
    currentStatus: 'for-sale',
    currentRegistration: 'N648UA',
    currentOperator: null,
    currentOperatorIata: null,
    currentOperatorCountry: null,
    storageLocation: 'Roswell International Air Center (ROW), New Mexico',
    forSalePrice: 22_000_000,
    forSaleBy: 'United Airlines',
    previousOwners: 1,
    ownershipHistory: [
      { id: 'o1', operator: 'United Airlines', operatorIata: 'UA', operatorCountry: 'US', registration: 'N648UA', startDate: '2003-08-22', endDate: '2024-10-01', ownershipType: 'owned', notes: 'Retired from transatlantic service, replaced by 787' },
      { id: 'o2', operator: 'United Airlines (stored)', operatorIata: '--', operatorCountry: 'US', registration: 'N648UA', startDate: '2024-10-02', endDate: null, ownershipType: 'stored-by' },
    ],
    incidents: [
      { date: '2007-03-12', severity: 'minor', type: 'APU Fire', location: 'San Francisco (SFO)', description: 'APU fire during pushback. Aircraft returned to gate, APU replaced.', repairDays: 5 },
    ],
    modifications: [],
  },
];

// ========================
// HELPER FUNCTIONS
// ========================

export function getStatusColor(status: AircraftStatus): string {
  switch (status) {
    case 'active': return 'text-green-400';
    case 'stored': return 'text-yellow-400';
    case 'for-sale': return 'text-cyan-400';
    case 'scrapped': return 'text-red-400';
    case 'wfu': return 'text-orange-400';
    case 'accident': return 'text-red-500';
    default: return 'text-gray-400';
  }
}

export function getStatusBg(status: AircraftStatus): string {
  switch (status) {
    case 'active': return 'bg-green-500/10 border-green-500/30 text-green-400';
    case 'stored': return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
    case 'for-sale': return 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400';
    case 'scrapped': return 'bg-red-500/10 border-red-500/30 text-red-400';
    case 'wfu': return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
    case 'accident': return 'bg-red-500/15 border-red-500/40 text-red-400';
    default: return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
  }
}

export function getStatusLabel(status: AircraftStatus): string {
  switch (status) {
    case 'active': return 'Active';
    case 'stored': return 'Stored';
    case 'for-sale': return 'For Sale';
    case 'scrapped': return 'Scrapped';
    case 'wfu': return 'WFU';
    case 'accident': return 'W/O';
    default: return status;
  }
}

export function getConditionColor(c: number): string {
  if (c >= 85) return 'text-green-400';
  if (c >= 65) return 'text-cyan-400';
  if (c >= 45) return 'text-yellow-400';
  if (c >= 25) return 'text-orange-400';
  return 'text-red-400';
}

export function getConditionBar(c: number): string {
  if (c >= 85) return 'bg-green-500';
  if (c >= 65) return 'bg-cyan-500';
  if (c >= 45) return 'bg-yellow-500';
  if (c >= 25) return 'bg-orange-500';
  return 'bg-red-500';
}

export function getSeverityColor(s: IncidentSeverity): string {
  switch (s) {
    case 'minor': return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
    case 'serious': return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
    case 'accident': return 'bg-red-500/10 border-red-500/30 text-red-400';
    case 'hull_loss': return 'bg-red-600/15 border-red-600/40 text-red-500';
    default: return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
  }
}

export function getSeverityLabel(s: IncidentSeverity): string {
  switch (s) {
    case 'minor': return 'Minor';
    case 'serious': return 'Serious';
    case 'accident': return 'Accident';
    case 'hull_loss': return 'Hull Loss';
    default: return s;
  }
}

export const AIRCRAFT_FAMILIES = ['All', 'B737', 'B737 MAX', 'B747', 'B767', 'B777', 'B787', 'A320', 'A350', 'A380', 'ATR 72', 'E-Jet'];
export const STATUS_FILTERS: { value: AircraftStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'for-sale', label: 'For Sale' },
  { value: 'stored', label: 'Stored' },
  { value: 'wfu', label: 'WFU' },
  { value: 'scrapped', label: 'Scrapped' },
  { value: 'accident', label: 'Written Off' },
];
