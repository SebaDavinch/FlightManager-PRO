// ==========================================
// GAME DATA - Types, Interfaces & Constants
// ==========================================

// ===== Staff =====
export type StaffRole = 'pilot' | 'mechanic' | 'ground-staff';

export const SALARY_RANGES: Record<StaffRole, { junior: { min: number; max: number }; standard: { min: number; max: number }; senior: { min: number; max: number }; expert: { min: number; max: number } }> = {
  'pilot': {
    junior: { min: 3000, max: 5000 },
    standard: { min: 5000, max: 8000 },
    senior: { min: 8000, max: 12000 },
    expert: { min: 12000, max: 18000 },
  },
  'mechanic': {
    junior: { min: 2000, max: 3500 },
    standard: { min: 3500, max: 5500 },
    senior: { min: 5500, max: 8000 },
    expert: { min: 8000, max: 12000 },
  },
  'ground-staff': {
    junior: { min: 1500, max: 2500 },
    standard: { min: 2500, max: 4000 },
    senior: { min: 4000, max: 6000 },
    expert: { min: 6000, max: 9000 },
  },
};

// ===== Aircraft =====
export interface Aircraft {
  id: string;
  manufacturer: string;
  model: string;
  variant?: string;
  seats: number;
  range: number;
  fuelConsumption: number;
  purchasePrice: number;
  leaseCost: number;
  leaseDeposit: number;
  category: 'narrow-body' | 'wide-body' | 'regional' | 'long-haul';
  aircraftType?: 'passenger' | 'cargo' | 'combi';
  firstFlight?: number;
  availableFrom?: number;
  availableTo?: number;
  productionStatus?: 'in-production' | 'discontinued';
  status: 'available' | 'owned' | 'leased';
  condition?: number;
  purchaseDate?: { day: number; month: number; year: number };
  registrationNumber?: string;
  seatConfiguration?: SeatConfiguration;
  cargoCapability?: { maxWeight: number; maxVolume: number };
  maintenanceCost?: number;
}

// ===== Seat Configuration =====
export interface SeatConfiguration {
  economy: number;
  premiumEconomy: number;
  business: number;
  firstClass: number;
  total: number;
}

export interface SavedConfiguration {
  id: string;
  name: string;
  aircraftModel: string;
  configuration: SeatConfiguration;
  createdAt: string;
}

// ===== In-Flight Service =====
export type MealQuality = 'none' | 'snack' | 'basic' | 'standard' | 'premium' | 'gourmet';

export interface BeverageConfig {
  nonAlcoholic: { enabled: boolean; quantity: number; cost: number };
  softDrinks: { enabled: boolean; quantity: number; cost: number };
  alcoholic: { enabled: boolean; quantity: number; cost: number };
  liquors: { enabled: boolean; quantity: number; cost: number };
}

export interface IFSClassConfig {
  meal: { quality: MealQuality; price: number };
  beverages: BeverageConfig;
}

export interface IFSProfile {
  id: string;
  name: string;
  economy: IFSClassConfig;
  premiumEconomy: IFSClassConfig;
  business: IFSClassConfig;
  firstClass: IFSClassConfig;
  createdAt: string;
}

export const mealOptions: Record<MealQuality, { name: string; cost: number; quality: MealQuality; description: string }> = {
  'none': { name: 'No Meal', cost: 0, quality: 'none', description: 'No meal service' },
  'snack': { name: 'Snack Box', cost: 3, quality: 'snack', description: 'Light snack with drink' },
  'basic': { name: 'Basic Meal', cost: 8, quality: 'basic', description: 'Simple hot or cold meal' },
  'standard': { name: 'Standard Meal', cost: 15, quality: 'standard', description: 'Full meal with sides' },
  'premium': { name: 'Premium Meal', cost: 30, quality: 'premium', description: 'Chef-prepared multi-course' },
  'gourmet': { name: 'Gourmet Dining', cost: 60, quality: 'gourmet', description: 'Fine dining experience' },
};

// ===== Delivery =====
export type DeliveryType = 'new' | 'used' | 'lease';
export type DeliveryStatus = 'ordered' | 'manufacturing' | 'testing' | 'in-transit' | 'delivered';

export interface DeliveryOrder {
  id: string;
  aircraftId: string;
  manufacturer: string;
  model: string;
  variant?: string;
  category: 'narrow-body' | 'wide-body' | 'regional' | 'long-haul';
  aircraftType?: 'passenger' | 'cargo' | 'combi';
  seats: number;
  range: number;
  fuelConsumption: number;
  purchasePrice: number;
  totalCost: number;
  deliveryType: DeliveryType;
  status: DeliveryStatus;
  orderDate: { day: number; month: number; year: number };
  estimatedDelivery: { day: number; month: number; year: number };
  actualDelivery?: { day: number; month: number; year: number };
  daysRemaining: number;
  totalDeliveryDays: number;
  progress: number;
  isStarterBonus?: boolean;
  seatConfiguration?: SeatConfiguration;
  cargoCapability?: { maxWeight: number; maxVolume: number };
}

export const STARTER_BONUS_LIMIT = 3;

export const DELIVERY_TIMES: Record<string, Record<DeliveryType, { min: number; max: number }>> = {
  'regional': {
    'new': { min: 60, max: 120 },
    'used': { min: 14, max: 30 },
    'lease': { min: 7, max: 21 },
  },
  'narrow-body': {
    'new': { min: 90, max: 180 },
    'used': { min: 21, max: 45 },
    'lease': { min: 10, max: 30 },
  },
  'wide-body': {
    'new': { min: 180, max: 365 },
    'used': { min: 30, max: 60 },
    'lease': { min: 14, max: 45 },
  },
  'long-haul': {
    'new': { min: 240, max: 480 },
    'used': { min: 45, max: 90 },
    'lease': { min: 21, max: 60 },
  },
};

// ===== Route =====
export interface Route {
  id: string;
  from: string;
  to: string;
  distance: number;
  aircraftModel: string;
  routeType?: 'passenger' | 'cargo';
  pricing: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
  };
  demand: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
  };
  loadFactor?: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
    overall: number;
  };
  cargo?: {
    capacity: number;
    demand: number;
    pricePerKg: number;
    loadFactor: number;
  };
  dailyProfit: number;
  status: 'active' | 'inactive';
  isNewRoute?: boolean;
}

// ===== Hub System =====
export type HubFacilityType = 'vip-lounge' | 'mro-hangar' | 'crew-station' | 'cargo-terminal' | 'fuel-depot';

export interface HubFacility {
  type: HubFacilityType;
  level: number;
  builtDate?: { day: number; month: number; year: number };
}

export interface PlayerHub {
  id: string;
  airportCode: string;
  airportName: string;
  city: string;
  country: string;
  isMainHub: boolean;
  openedDate: { day: number; month: number; year: number };
  facilities: HubFacility[];
  totalInvested: number;
  monthlyBaseCost: number;
}

export const HUB_FACILITY_CONFIGS: Record<HubFacilityType, {
  name: string;
  icon: string;
  description: string;
  maxLevel: number;
  levels: { cost: number; monthlyCost: number; bonus: string }[];
}> = {
  'vip-lounge': {
    name: 'VIP Lounge',
    icon: '🛋️',
    description: 'Premium passenger lounge increasing load factor',
    maxLevel: 3,
    levels: [
      { cost: 500000, monthlyCost: 15000, bonus: '+3% load factor' },
      { cost: 1200000, monthlyCost: 30000, bonus: '+5% load factor' },
      { cost: 2500000, monthlyCost: 50000, bonus: '+8% load factor' },
    ],
  },
  'mro-hangar': {
    name: 'MRO Hangar',
    icon: '🔧',
    description: 'Maintenance facility reducing costs',
    maxLevel: 3,
    levels: [
      { cost: 800000, monthlyCost: 20000, bonus: '-5% maintenance cost' },
      { cost: 1800000, monthlyCost: 40000, bonus: '-10% maintenance cost' },
      { cost: 3500000, monthlyCost: 65000, bonus: '-15% maintenance cost' },
    ],
  },
  'crew-station': {
    name: 'Crew Station',
    icon: '👨‍✈️',
    description: 'Crew management center reducing costs',
    maxLevel: 3,
    levels: [
      { cost: 400000, monthlyCost: 12000, bonus: '-3% crew cost' },
      { cost: 1000000, monthlyCost: 25000, bonus: '-6% crew cost' },
      { cost: 2000000, monthlyCost: 45000, bonus: '-10% crew cost' },
    ],
  },
  'cargo-terminal': {
    name: 'Cargo Terminal',
    icon: '📦',
    description: 'Cargo handling facility increasing capacity',
    maxLevel: 3,
    levels: [
      { cost: 600000, monthlyCost: 18000, bonus: '+5% cargo capacity' },
      { cost: 1500000, monthlyCost: 35000, bonus: '+10% cargo capacity' },
      { cost: 3000000, monthlyCost: 55000, bonus: '+15% cargo capacity' },
    ],
  },
  'fuel-depot': {
    name: 'Fuel Depot',
    icon: '⛽',
    description: 'Fuel storage facility for discounted fuel purchases',
    maxLevel: 3,
    levels: [
      { cost: 700000, monthlyCost: 16000, bonus: '+50,000 gal capacity' },
      { cost: 1600000, monthlyCost: 32000, bonus: '+150,000 gal capacity' },
      { cost: 3200000, monthlyCost: 52000, bonus: '+300,000 gal capacity' },
    ],
  },
};

export function getHubBonuses(hub?: PlayerHub): {
  loadFactorBonus: number;
  maintenanceDiscount: number;
  crewCostDiscount: number;
  cargoCapacityBonus: number;
} {
  if (!hub) return { loadFactorBonus: 0, maintenanceDiscount: 0, crewCostDiscount: 0, cargoCapacityBonus: 0 };

  let loadFactorBonus = 0;
  let maintenanceDiscount = 0;
  let crewCostDiscount = 0;
  let cargoCapacityBonus = 0;

  hub.facilities.forEach(f => {
    const config = HUB_FACILITY_CONFIGS[f.type];
    if (!config) return;
    switch (f.type) {
      case 'vip-lounge':
        loadFactorBonus += [3, 5, 8][f.level - 1] || 0;
        break;
      case 'mro-hangar':
        maintenanceDiscount += [5, 10, 15][f.level - 1] || 0;
        break;
      case 'crew-station':
        crewCostDiscount += [3, 6, 10][f.level - 1] || 0;
        break;
      case 'cargo-terminal':
        cargoCapacityBonus += [5, 10, 15][f.level - 1] || 0;
        break;
      case 'fuel-depot':
        // Fuel depot bonuses handled separately via getFuelDepotCapacity
        break;
    }
  });

  return { loadFactorBonus, maintenanceDiscount, crewCostDiscount, cargoCapacityBonus };
}

export function getFuelDepotCapacity(hubs: PlayerHub[]): number {
  let total = 0;
  hubs.forEach(hub => {
    hub.facilities.forEach(f => {
      if (f.type === 'fuel-depot') {
        total += [50000, 150000, 300000][f.level - 1] || 0;
      }
    });
  });
  return total;
}

export const HUB_OPENING_COSTS: Record<string, number> = {
  'large': 500000,
  'medium': 300000,
  'small': 150000,
};

export const HUB_MONTHLY_BASE_COST: Record<string, number> = {
  'large': 25000,
  'medium': 15000,
  'small': 8000,
};

// ===== Airport (rich version for overlays) =====
export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  continent: string;
  lat: number;
  lng: number;
  size: 'large' | 'medium' | 'small';
  runways: number;
  terminals: number;
  annualPassengers: number;
  demandMultiplier: number;
  operatingCost: number;
  competitionLevel: 'high' | 'medium' | 'low';
  facilities: {
    lounge: boolean;
    maintenance: boolean;
    cargo: boolean;
    refueling: boolean;
  };
  slots: {
    total: number;
    occupied: number;
    available: number;
    playerOwned: number;
    slotCost: number;
    purchaseCost: number;
  };
  restrictions: {
    curfew: boolean;
    noiseRestrictions: boolean;
    slotCoordinated: boolean;
  };
}

// ===== Country Flags =====
export const countryFlags: Record<string, string> = {
  'US': '🇺🇸', 'CA': '🇨🇦', 'MX': '🇲🇽', 'GB': '🇬🇧', 'FR': '🇫🇷',
  'DE': '🇩🇪', 'NL': '🇳🇱', 'ES': '🇪🇸', 'IT': '🇮🇹', 'CH': '🇨🇭',
  'AT': '🇦🇹', 'SE': '🇸🇪', 'NO': '🇳🇴', 'DK': '🇩🇰', 'FI': '🇫🇮',
  'IE': '🇮🇪', 'PT': '🇵🇹', 'GR': '🇬🇷', 'PL': '🇵🇱', 'CZ': '🇨🇿',
  'TR': '🇹🇷', 'RU': '🇷🇺', 'AE': '🇦🇪', 'SA': '🇸🇦', 'QA': '🇶🇦',
  'IL': '🇮🇱', 'EG': '🇪🇬', 'ZA': '🇿🇦', 'NG': '🇳🇬', 'KE': '🇰🇪',
  'ET': '🇪🇹', 'MA': '🇲🇦', 'TN': '🇹🇳',
  'CN': '🇨🇳', 'JP': '🇯🇵', 'KR': '🇰🇷', 'IN': '🇮🇳', 'SG': '🇸🇬',
  'TH': '🇹🇭', 'MY': '🇲🇾', 'ID': '🇮🇩', 'PH': '🇵🇭', 'VN': '🇻🇳',
  'HK': '🇭🇰', 'TW': '🇹🇼', 'PK': '🇵🇰', 'BD': '🇧🇩', 'LK': '🇱🇰',
  'AU': '🇦🇺', 'NZ': '🇳🇿', 'FJ': '🇫🇯',
  'BR': '🇧🇷', 'AR': '🇦🇷', 'CL': '🇨🇱', 'CO': '🇨🇴', 'PE': '🇵🇪',
  'PA': '🇵🇦', 'JM': '🇯🇲', 'CU': '🇨🇺', 'DO': '🇩🇴',
  'BE': '🇧🇪', 'LU': '🇱🇺', 'IS': '🇮🇸', 'RO': '🇷🇴', 'HU': '🇭🇺',
  'BG': '🇧🇬', 'HR': '🇭🇷', 'RS': '🇷🇸', 'UA': '🇺🇦', 'BY': '🇧🇾',
  'KZ': '🇰🇿', 'UZ': '🇺🇿', 'GE': '🇬🇪', 'AM': '🇦🇲', 'AZ': '🇦🇿',
  'JO': '🇯🇴', 'LB': '🇱🇧', 'KW': '🇰🇼', 'BH': '🇧🇭', 'OM': '🇴🇲',
  'MM': '🇲🇲', 'KH': '🇰🇭', 'LA': '🇱🇦', 'NP': '🇳🇵', 'MN': '🇲🇳',
  'MV': '🇲🇻',
};

// ===== Rich Airports Database =====
export const airports: Airport[] = [
  // North America
  {
    code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'United States', countryCode: 'US', continent: 'North America',
    lat: 40.6413, lng: -73.7781, size: 'large', runways: 4, terminals: 6, annualPassengers: 62,
    demandMultiplier: 1.5, operatingCost: 45000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 120, occupied: 85, available: 30, playerOwned: 5, slotCost: 25000, purchaseCost: 750000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'United States', countryCode: 'US', continent: 'North America',
    lat: 33.9416, lng: -118.4085, size: 'large', runways: 4, terminals: 9, annualPassengers: 88,
    demandMultiplier: 1.4, operatingCost: 42000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 140, occupied: 95, available: 40, playerOwned: 5, slotCost: 22000, purchaseCost: 700000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'ORD', name: "O'Hare International", city: 'Chicago', country: 'United States', countryCode: 'US', continent: 'North America',
    lat: 41.9742, lng: -87.9073, size: 'large', runways: 4, terminals: 4, annualPassengers: 83,
    demandMultiplier: 1.3, operatingCost: 40000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 130, occupied: 90, available: 35, playerOwned: 5, slotCost: 20000, purchaseCost: 650000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas', country: 'United States', countryCode: 'US', continent: 'North America',
    lat: 32.8998, lng: -97.0403, size: 'large', runways: 4, terminals: 5, annualPassengers: 73,
    demandMultiplier: 1.2, operatingCost: 35000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 120, occupied: 80, available: 35, playerOwned: 5, slotCost: 18000, purchaseCost: 600000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'ATL', name: 'Hartsfield-Jackson Atlanta International', city: 'Atlanta', country: 'United States', countryCode: 'US', continent: 'North America',
    lat: 33.6407, lng: -84.4277, size: 'large', runways: 5, terminals: 7, annualPassengers: 93,
    demandMultiplier: 1.3, operatingCost: 38000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 150, occupied: 110, available: 35, playerOwned: 5, slotCost: 20000, purchaseCost: 650000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'MIA', name: 'Miami International', city: 'Miami', country: 'United States', countryCode: 'US', continent: 'North America',
    lat: 25.7959, lng: -80.2870, size: 'large', runways: 4, terminals: 3, annualPassengers: 51,
    demandMultiplier: 1.3, operatingCost: 36000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 65, available: 30, playerOwned: 5, slotCost: 18000, purchaseCost: 550000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'SFO', name: 'San Francisco International', city: 'San Francisco', country: 'United States', countryCode: 'US', continent: 'North America',
    lat: 37.6213, lng: -122.3790, size: 'large', runways: 4, terminals: 4, annualPassengers: 57,
    demandMultiplier: 1.3, operatingCost: 40000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 110, occupied: 75, available: 30, playerOwned: 5, slotCost: 22000, purchaseCost: 680000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'YYZ', name: 'Toronto Pearson International', city: 'Toronto', country: 'Canada', countryCode: 'CA', continent: 'North America',
    lat: 43.6777, lng: -79.6248, size: 'large', runways: 3, terminals: 2, annualPassengers: 50,
    demandMultiplier: 1.2, operatingCost: 32000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 90, occupied: 60, available: 25, playerOwned: 5, slotCost: 16000, purchaseCost: 500000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'YVR', name: 'Vancouver International', city: 'Vancouver', country: 'Canada', countryCode: 'CA', continent: 'North America',
    lat: 49.1939, lng: -123.1844, size: 'medium', runways: 3, terminals: 2, annualPassengers: 26,
    demandMultiplier: 1.1, operatingCost: 28000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 70, occupied: 45, available: 20, playerOwned: 5, slotCost: 14000, purchaseCost: 400000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  {
    code: 'MEX', name: 'Mexico City International', city: 'Mexico City', country: 'Mexico', countryCode: 'MX', continent: 'North America',
    lat: 19.4363, lng: -99.0721, size: 'large', runways: 2, terminals: 2, annualPassengers: 50,
    demandMultiplier: 1.2, operatingCost: 25000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 80, occupied: 55, available: 20, playerOwned: 5, slotCost: 12000, purchaseCost: 380000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  // Europe
  {
    code: 'LHR', name: 'London Heathrow', city: 'London', country: 'United Kingdom', countryCode: 'GB', continent: 'Europe',
    lat: 51.4700, lng: -0.4543, size: 'large', runways: 2, terminals: 5, annualPassengers: 80,
    demandMultiplier: 1.5, operatingCost: 50000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 85, available: 10, playerOwned: 5, slotCost: 35000, purchaseCost: 1200000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'CDG', name: 'Paris Charles de Gaulle', city: 'Paris', country: 'France', countryCode: 'FR', continent: 'Europe',
    lat: 49.0097, lng: 2.5479, size: 'large', runways: 4, terminals: 3, annualPassengers: 76,
    demandMultiplier: 1.4, operatingCost: 42000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 120, occupied: 85, available: 30, playerOwned: 5, slotCost: 28000, purchaseCost: 900000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', countryCode: 'DE', continent: 'Europe',
    lat: 50.0379, lng: 8.5622, size: 'large', runways: 4, terminals: 2, annualPassengers: 70,
    demandMultiplier: 1.4, operatingCost: 40000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 110, occupied: 80, available: 25, playerOwned: 5, slotCost: 25000, purchaseCost: 850000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'AMS', name: 'Amsterdam Schiphol', city: 'Amsterdam', country: 'Netherlands', countryCode: 'NL', continent: 'Europe',
    lat: 52.3105, lng: 4.7683, size: 'large', runways: 5, terminals: 1, annualPassengers: 72,
    demandMultiplier: 1.3, operatingCost: 38000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 75, available: 20, playerOwned: 5, slotCost: 24000, purchaseCost: 800000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'MAD', name: 'Adolfo Suarez Madrid-Barajas', city: 'Madrid', country: 'Spain', countryCode: 'ES', continent: 'Europe',
    lat: 40.4983, lng: -3.5676, size: 'large', runways: 4, terminals: 4, annualPassengers: 62,
    demandMultiplier: 1.2, operatingCost: 32000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 65, available: 30, playerOwned: 5, slotCost: 18000, purchaseCost: 600000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'BCN', name: 'Barcelona El Prat', city: 'Barcelona', country: 'Spain', countryCode: 'ES', continent: 'Europe',
    lat: 41.2974, lng: 2.0833, size: 'medium', runways: 3, terminals: 2, annualPassengers: 52,
    demandMultiplier: 1.2, operatingCost: 28000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 80, occupied: 55, available: 20, playerOwned: 5, slotCost: 16000, purchaseCost: 500000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'FCO', name: 'Leonardo da Vinci-Fiumicino', city: 'Rome', country: 'Italy', countryCode: 'IT', continent: 'Europe',
    lat: 41.8003, lng: 12.2389, size: 'large', runways: 3, terminals: 4, annualPassengers: 49,
    demandMultiplier: 1.2, operatingCost: 30000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 90, occupied: 60, available: 25, playerOwned: 5, slotCost: 18000, purchaseCost: 550000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turkey', countryCode: 'TR', continent: 'Europe',
    lat: 41.2608, lng: 28.7418, size: 'large', runways: 5, terminals: 1, annualPassengers: 90,
    demandMultiplier: 1.4, operatingCost: 28000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 140, occupied: 90, available: 45, playerOwned: 5, slotCost: 15000, purchaseCost: 480000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'SVO', name: 'Sheremetyevo International', city: 'Moscow', country: 'Russia', countryCode: 'RU', continent: 'Europe',
    lat: 55.9726, lng: 37.4146, size: 'large', runways: 3, terminals: 4, annualPassengers: 50,
    demandMultiplier: 1.2, operatingCost: 25000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 90, occupied: 60, available: 25, playerOwned: 5, slotCost: 12000, purchaseCost: 400000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  // Asia
  {
    code: 'NRT', name: 'Narita International', city: 'Tokyo', country: 'Japan', countryCode: 'JP', continent: 'Asia',
    lat: 35.7647, lng: 140.3864, size: 'large', runways: 2, terminals: 3, annualPassengers: 45,
    demandMultiplier: 1.4, operatingCost: 45000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 80, occupied: 60, available: 15, playerOwned: 5, slotCost: 30000, purchaseCost: 1000000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'HND', name: 'Tokyo Haneda', city: 'Tokyo', country: 'Japan', countryCode: 'JP', continent: 'Asia',
    lat: 35.5494, lng: 139.7798, size: 'large', runways: 4, terminals: 3, annualPassengers: 87,
    demandMultiplier: 1.5, operatingCost: 48000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 85, available: 10, playerOwned: 5, slotCost: 35000, purchaseCost: 1200000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'ICN', name: 'Incheon International', city: 'Seoul', country: 'South Korea', countryCode: 'KR', continent: 'Asia',
    lat: 37.4602, lng: 126.4407, size: 'large', runways: 4, terminals: 2, annualPassengers: 71,
    demandMultiplier: 1.3, operatingCost: 35000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 70, available: 25, playerOwned: 5, slotCost: 20000, purchaseCost: 650000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'PEK', name: 'Beijing Capital International', city: 'Beijing', country: 'China', countryCode: 'CN', continent: 'Asia',
    lat: 40.0799, lng: 116.6031, size: 'large', runways: 3, terminals: 3, annualPassengers: 100,
    demandMultiplier: 1.4, operatingCost: 30000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 130, occupied: 100, available: 25, playerOwned: 5, slotCost: 18000, purchaseCost: 600000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'PVG', name: 'Shanghai Pudong International', city: 'Shanghai', country: 'China', countryCode: 'CN', continent: 'Asia',
    lat: 31.1443, lng: 121.8083, size: 'large', runways: 4, terminals: 2, annualPassengers: 76,
    demandMultiplier: 1.3, operatingCost: 28000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 120, occupied: 85, available: 30, playerOwned: 5, slotCost: 16000, purchaseCost: 520000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'HKG', name: 'Hong Kong International', city: 'Hong Kong', country: 'Hong Kong', countryCode: 'HK', continent: 'Asia',
    lat: 22.3080, lng: 113.9185, size: 'large', runways: 2, terminals: 2, annualPassengers: 72,
    demandMultiplier: 1.5, operatingCost: 42000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 80, occupied: 65, available: 10, playerOwned: 5, slotCost: 30000, purchaseCost: 1000000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'SIN', name: 'Singapore Changi', city: 'Singapore', country: 'Singapore', countryCode: 'SG', continent: 'Asia',
    lat: 1.3644, lng: 103.9915, size: 'large', runways: 3, terminals: 4, annualPassengers: 68,
    demandMultiplier: 1.5, operatingCost: 40000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 70, available: 25, playerOwned: 5, slotCost: 25000, purchaseCost: 800000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', countryCode: 'TH', continent: 'Asia',
    lat: 13.6900, lng: 100.7501, size: 'large', runways: 2, terminals: 1, annualPassengers: 63,
    demandMultiplier: 1.3, operatingCost: 25000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 90, occupied: 65, available: 20, playerOwned: 5, slotCost: 14000, purchaseCost: 450000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'DEL', name: 'Indira Gandhi International', city: 'Delhi', country: 'India', countryCode: 'IN', continent: 'Asia',
    lat: 28.5562, lng: 77.1000, size: 'large', runways: 3, terminals: 3, annualPassengers: 72,
    demandMultiplier: 1.3, operatingCost: 22000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 100, occupied: 70, available: 25, playerOwned: 5, slotCost: 12000, purchaseCost: 380000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai', country: 'India', countryCode: 'IN', continent: 'Asia',
    lat: 19.0896, lng: 72.8656, size: 'large', runways: 2, terminals: 2, annualPassengers: 50,
    demandMultiplier: 1.2, operatingCost: 20000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 80, occupied: 60, available: 15, playerOwned: 5, slotCost: 10000, purchaseCost: 350000 },
    restrictions: { curfew: false, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'CGK', name: 'Soekarno-Hatta International', city: 'Jakarta', country: 'Indonesia', countryCode: 'ID', continent: 'Asia',
    lat: -6.1256, lng: 106.6559, size: 'large', runways: 3, terminals: 3, annualPassengers: 66,
    demandMultiplier: 1.2, operatingCost: 20000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 90, occupied: 60, available: 25, playerOwned: 5, slotCost: 10000, purchaseCost: 320000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  {
    code: 'KUL', name: 'Kuala Lumpur International', city: 'Kuala Lumpur', country: 'Malaysia', countryCode: 'MY', continent: 'Asia',
    lat: 2.7456, lng: 101.7099, size: 'large', runways: 3, terminals: 2, annualPassengers: 63,
    demandMultiplier: 1.2, operatingCost: 22000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 90, occupied: 55, available: 30, playerOwned: 5, slotCost: 12000, purchaseCost: 380000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  // Middle East
  {
    code: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', continent: 'Middle East',
    lat: 25.2532, lng: 55.3657, size: 'large', runways: 2, terminals: 3, annualPassengers: 89,
    demandMultiplier: 1.6, operatingCost: 35000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 110, occupied: 85, available: 20, playerOwned: 5, slotCost: 28000, purchaseCost: 900000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'DOH', name: 'Hamad International', city: 'Doha', country: 'Qatar', countryCode: 'QA', continent: 'Middle East',
    lat: 25.2731, lng: 51.6081, size: 'large', runways: 2, terminals: 1, annualPassengers: 46,
    demandMultiplier: 1.5, operatingCost: 32000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 80, occupied: 50, available: 25, playerOwned: 5, slotCost: 22000, purchaseCost: 700000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  {
    code: 'AUH', name: 'Abu Dhabi International', city: 'Abu Dhabi', country: 'United Arab Emirates', countryCode: 'AE', continent: 'Middle East',
    lat: 24.4330, lng: 54.6511, size: 'large', runways: 2, terminals: 3, annualPassengers: 24,
    demandMultiplier: 1.3, operatingCost: 28000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 70, occupied: 40, available: 25, playerOwned: 5, slotCost: 18000, purchaseCost: 580000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  // Oceania
  {
    code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', country: 'Australia', countryCode: 'AU', continent: 'Oceania',
    lat: -33.9461, lng: 151.1772, size: 'large', runways: 3, terminals: 3, annualPassengers: 44,
    demandMultiplier: 1.3, operatingCost: 38000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 85, occupied: 60, available: 20, playerOwned: 5, slotCost: 22000, purchaseCost: 700000 },
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true },
  },
  {
    code: 'MEL', name: 'Melbourne Airport', city: 'Melbourne', country: 'Australia', countryCode: 'AU', continent: 'Oceania',
    lat: -37.6733, lng: 144.8430, size: 'medium', runways: 2, terminals: 4, annualPassengers: 37,
    demandMultiplier: 1.1, operatingCost: 30000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 70, occupied: 45, available: 20, playerOwned: 5, slotCost: 16000, purchaseCost: 500000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  // South America
  {
    code: 'GRU', name: 'Sao Paulo Guarulhos', city: 'Sao Paulo', country: 'Brazil', countryCode: 'BR', continent: 'South America',
    lat: -23.4356, lng: -46.4731, size: 'large', runways: 2, terminals: 3, annualPassengers: 42,
    demandMultiplier: 1.2, operatingCost: 28000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 80, occupied: 55, available: 20, playerOwned: 5, slotCost: 14000, purchaseCost: 420000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
  {
    code: 'EZE', name: 'Ministro Pistarini', city: 'Buenos Aires', country: 'Argentina', countryCode: 'AR', continent: 'South America',
    lat: -34.8222, lng: -58.5358, size: 'medium', runways: 2, terminals: 2, annualPassengers: 14,
    demandMultiplier: 1.1, operatingCost: 22000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 60, occupied: 35, available: 20, playerOwned: 5, slotCost: 10000, purchaseCost: 300000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  {
    code: 'SCL', name: 'Comodoro Arturo Merino Benitez', city: 'Santiago', country: 'Chile', countryCode: 'CL', continent: 'South America',
    lat: -33.3930, lng: -70.7858, size: 'medium', runways: 2, terminals: 2, annualPassengers: 24,
    demandMultiplier: 1.1, operatingCost: 24000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 60, occupied: 38, available: 17, playerOwned: 5, slotCost: 11000, purchaseCost: 350000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  // Africa
  {
    code: 'JNB', name: 'O.R. Tambo International', city: 'Johannesburg', country: 'South Africa', countryCode: 'ZA', continent: 'Africa',
    lat: -26.1392, lng: 28.2460, size: 'large', runways: 2, terminals: 2, annualPassengers: 21,
    demandMultiplier: 1.1, operatingCost: 22000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 70, occupied: 40, available: 25, playerOwned: 5, slotCost: 10000, purchaseCost: 320000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  {
    code: 'CAI', name: 'Cairo International', city: 'Cairo', country: 'Egypt', countryCode: 'EG', continent: 'Africa',
    lat: 30.1219, lng: 31.4056, size: 'medium', runways: 3, terminals: 3, annualPassengers: 16,
    demandMultiplier: 1.1, operatingCost: 18000, competitionLevel: 'medium',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 60, occupied: 35, available: 20, playerOwned: 5, slotCost: 8000, purchaseCost: 250000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  {
    code: 'ADD', name: 'Addis Ababa Bole International', city: 'Addis Ababa', country: 'Ethiopia', countryCode: 'ET', continent: 'Africa',
    lat: 8.9779, lng: 38.7993, size: 'medium', runways: 2, terminals: 2, annualPassengers: 12,
    demandMultiplier: 1.0, operatingCost: 15000, competitionLevel: 'low',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 50, occupied: 25, available: 20, playerOwned: 5, slotCost: 6000, purchaseCost: 200000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: false },
  },
  {
    code: 'CAN', name: 'Guangzhou Baiyun International', city: 'Guangzhou', country: 'China', countryCode: 'CN', continent: 'Asia',
    lat: 23.3925, lng: 113.2988, size: 'large', runways: 3, terminals: 2, annualPassengers: 73,
    demandMultiplier: 1.3, operatingCost: 25000, competitionLevel: 'high',
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    slots: { total: 110, occupied: 75, available: 30, playerOwned: 5, slotCost: 14000, purchaseCost: 450000 },
    restrictions: { curfew: false, noiseRestrictions: false, slotCoordinated: true },
  },
];

// ===== Aircraft Database (for Markets) =====
export const aircraftDatabase: Aircraft[] = [
  {
    id: 'b737-800', manufacturer: 'Boeing', model: '737-800', seats: 189, range: 5765,
    fuelConsumption: 4.8, purchasePrice: 48500000, leaseCost: 130000, leaseDeposit: 1455000,
    category: 'narrow-body', status: 'available', firstFlight: 1997, productionStatus: 'in-production',
  },
  {
    id: 'b737-max8', manufacturer: 'Boeing', model: '737 MAX 8', seats: 210, range: 6570,
    fuelConsumption: 4.2, purchasePrice: 55000000, leaseCost: 148000, leaseDeposit: 1650000,
    category: 'narrow-body', status: 'available', firstFlight: 2016, productionStatus: 'in-production',
  },
  {
    id: 'a320neo', manufacturer: 'Airbus', model: 'A320neo', seats: 195, range: 6500,
    fuelConsumption: 4.0, purchasePrice: 52000000, leaseCost: 140000, leaseDeposit: 1560000,
    category: 'narrow-body', status: 'available', firstFlight: 2014, productionStatus: 'in-production',
  },
  {
    id: 'a321neo', manufacturer: 'Airbus', model: 'A321neo', seats: 244, range: 7400,
    fuelConsumption: 4.5, purchasePrice: 60000000, leaseCost: 162000, leaseDeposit: 1800000,
    category: 'narrow-body', status: 'available', firstFlight: 2016, productionStatus: 'in-production',
  },
  {
    id: 'b787-9', manufacturer: 'Boeing', model: '787-9 Dreamliner', seats: 296, range: 14140,
    fuelConsumption: 5.5, purchasePrice: 135000000, leaseCost: 365000, leaseDeposit: 4050000,
    category: 'wide-body', status: 'available', firstFlight: 2013, productionStatus: 'in-production',
  },
  {
    id: 'a350-900', manufacturer: 'Airbus', model: 'A350-900', seats: 325, range: 15000,
    fuelConsumption: 5.3, purchasePrice: 145000000, leaseCost: 392000, leaseDeposit: 4350000,
    category: 'wide-body', status: 'available', firstFlight: 2013, productionStatus: 'in-production',
  },
  {
    id: 'b777-300er', manufacturer: 'Boeing', model: '777-300ER', seats: 396, range: 13650,
    fuelConsumption: 6.8, purchasePrice: 165000000, leaseCost: 446000, leaseDeposit: 4950000,
    category: 'wide-body', status: 'available', firstFlight: 2003, productionStatus: 'in-production',
  },
  {
    id: 'a380-800', manufacturer: 'Airbus', model: 'A380-800', seats: 555, range: 15200,
    fuelConsumption: 10.0, purchasePrice: 245000000, leaseCost: 662000, leaseDeposit: 7350000,
    category: 'long-haul', status: 'available', firstFlight: 2005, productionStatus: 'discontinued',
  },
  {
    id: 'b747-8', manufacturer: 'Boeing', model: '747-8', seats: 467, range: 14815,
    fuelConsumption: 9.0, purchasePrice: 210000000, leaseCost: 567000, leaseDeposit: 6300000,
    category: 'long-haul', status: 'available', firstFlight: 2010, productionStatus: 'discontinued',
  },
  {
    id: 'erj-175', manufacturer: 'Embraer', model: 'E175', seats: 88, range: 3704,
    fuelConsumption: 3.2, purchasePrice: 25000000, leaseCost: 68000, leaseDeposit: 750000,
    category: 'regional', status: 'available', firstFlight: 2003, productionStatus: 'in-production',
  },
  {
    id: 'erj-190-e2', manufacturer: 'Embraer', model: 'E190-E2', seats: 114, range: 5278,
    fuelConsumption: 3.5, purchasePrice: 35000000, leaseCost: 95000, leaseDeposit: 1050000,
    category: 'regional', status: 'available', firstFlight: 2018, productionStatus: 'in-production',
  },
  {
    id: 'a330-900', manufacturer: 'Airbus', model: 'A330-900neo', seats: 310, range: 13334,
    fuelConsumption: 5.8, purchasePrice: 125000000, leaseCost: 338000, leaseDeposit: 3750000,
    category: 'wide-body', status: 'available', firstFlight: 2017, productionStatus: 'in-production',
  },
  {
    id: 'b787-10', manufacturer: 'Boeing', model: '787-10 Dreamliner', seats: 336, range: 11910,
    fuelConsumption: 6.0, purchasePrice: 150000000, leaseCost: 405000, leaseDeposit: 4500000,
    category: 'wide-body', status: 'available', firstFlight: 2017, productionStatus: 'in-production',
  },
  {
    id: 'a220-300', manufacturer: 'Airbus', model: 'A220-300', seats: 145, range: 6300,
    fuelConsumption: 3.6, purchasePrice: 40000000, leaseCost: 108000, leaseDeposit: 1200000,
    category: 'narrow-body', status: 'available', firstFlight: 2015, productionStatus: 'in-production',
  },
  {
    id: 'b777x-9', manufacturer: 'Boeing', model: '777X-9', seats: 426, range: 13500,
    fuelConsumption: 6.2, purchasePrice: 185000000, leaseCost: 500000, leaseDeposit: 5550000,
    category: 'wide-body', status: 'available', firstFlight: 2020, productionStatus: 'in-production',
  },
];

// ===== Game State =====
export interface GameState {
  server: string;
  cash: number;
  date: { day: number; month: number; year: number };
  airline: {
    name: string;
    iata: string;
    icao: string;
    logo: string;
    hubAirport: string;
  };
  reputation: number;
  totalPassengers: number;
  dailyProfit: number;
  dailyExpenses: number;
  savedSeatConfigurations: SeatConfiguration[];
  fleet: Aircraft[];
  routes: Route[];
  hubs?: PlayerHub[];
  fuelPrice?: {
    currentPrice: number;
    previousPrice: number;
    basePrice: number;
    priceChange: number;
    volatilityLevel: string;
    trend: string;
  };
  fuelReserves?: {
    currentGallons: number;
    totalCapacity: number;
    avgPurchasePrice: number;
    /** Daily fuel gallons consumed on last advanceDay */
    dailyFuelGallons?: number;
    /** Fuel cost charged to cash on last advanceDay (market-bought portion) */
    dailyFuelCostMarket?: number;
    /** Fuel cost from reserves on last advanceDay (no cash impact, already pre-paid) */
    dailyFuelCostReserves?: number;
    /** Savings vs paying full market price for everything */
    dailyFuelSavings?: number;
  };
  /** History of daily fuel consumption for Dashboard charts */
  fuelConsumptionHistory?: {
    day: string;
    gallons: number;
    costMarket: number;
    costReserves: number;
    savings: number;
    reserveLevel: number;
    marketPrice: number;
  }[];
}

// ===== Alliance =====
export interface AllianceMember {
  airlineIata: string;
  airlineName: string;
  airlineLogo?: string;
  ownerName?: string;
  role: 'leader' | 'officer' | 'founder' | 'member';
  joinedDate: string;
  contribution: number;
  routes?: number;
  fleet?: number;
  hub?: string;
}

export interface Alliance {
  id: string;
  name: string;
  tag: string;
  logo: string;
  color: string;
  description: string;
  founded: number;
  headquarters: string;
  members: AllianceMember[];
  benefits: {
    codeshareBonus: number;
    reputationBonus: number;
    fuelDiscount: number;
    maintenanceDiscount: number;
  };
  requirements: {
    minReputation: number;
    minFleetSize: number;
    minRoutes: number;
  };
  type: 'major' | 'regional' | 'custom';
  creationCost: number;
  codeshareEnabled?: boolean;
}

export const alliances: Alliance[] = [
  {
    id: 'star-alliance',
    name: 'Star Alliance',
    tag: 'SA',
    logo: '⭐',
    color: '#FFD700',
    description: 'The world\'s largest global airline alliance, connecting people and cultures through an extensive network.',
    founded: 1997,
    headquarters: 'Frankfurt, Germany',
    members: [
      { airlineIata: 'UA', airlineName: 'United Airlines', ownerName: 'SkyKing_US', role: 'founder', joinedDate: '1997-05-14', contribution: 15420, hub: 'ORD', fleet: 870, routes: 362 },
      { airlineIata: 'LH', airlineName: 'Lufthansa', ownerName: 'HansFlyer', role: 'founder', joinedDate: '1997-05-14', contribution: 14890, hub: 'FRA', fleet: 710, routes: 308 },
      { airlineIata: 'AC', airlineName: 'Air Canada', ownerName: 'MapleJet', role: 'member', joinedDate: '1997-05-14', contribution: 12340, hub: 'YYZ', fleet: 400, routes: 210 },
      { airlineIata: 'NH', airlineName: 'All Nippon Airways', ownerName: 'TokyoWings', role: 'member', joinedDate: '1999-10-15', contribution: 11560, hub: 'NRT', fleet: 320, routes: 185 },
      { airlineIata: 'SQ', airlineName: 'Singapore Airlines', ownerName: 'LionCityAir', role: 'member', joinedDate: '2000-04-01', contribution: 13780, hub: 'SIN', fleet: 190, routes: 130 },
    ],
    benefits: {
      codeshareBonus: 15,
      reputationBonus: 10,
      fuelDiscount: 8,
      maintenanceDiscount: 12,
    },
    requirements: {
      minReputation: 70,
      minFleetSize: 15,
      minRoutes: 25,
    },
    type: 'major',
    creationCost: 5000000,
  },
  {
    id: 'skyteam',
    name: 'SkyTeam',
    tag: 'ST',
    logo: '🌐',
    color: '#0099CC',
    description: 'Caring more about you. SkyTeam connects travelers to a worldwide network with smooth transfers.',
    founded: 2000,
    headquarters: 'Amsterdam, Netherlands',
    members: [
      { airlineIata: 'AF', airlineName: 'Air France', ownerName: 'ParisAvion', role: 'founder', joinedDate: '2000-06-22', contribution: 14230, hub: 'CDG', fleet: 550, routes: 280 },
      { airlineIata: 'DL', airlineName: 'Delta Air Lines', ownerName: 'DeltaForce99', role: 'founder', joinedDate: '2000-06-22', contribution: 16780, hub: 'ATL', fleet: 880, routes: 325 },
      { airlineIata: 'KL', airlineName: 'KLM', ownerName: 'DutchPilot', role: 'founder', joinedDate: '2004-09-15', contribution: 12890, hub: 'AMS', fleet: 220, routes: 165 },
      { airlineIata: 'CZ', airlineName: 'China Southern', ownerName: 'DragonRoute', role: 'member', joinedDate: '2007-11-15', contribution: 11240, hub: 'CAN', fleet: 600, routes: 220 },
      { airlineIata: 'SU', airlineName: 'Aeroflot', ownerName: 'BearAviation', role: 'member', joinedDate: '2006-04-14', contribution: 10560, hub: 'SVO', fleet: 350, routes: 150 },
    ],
    benefits: {
      codeshareBonus: 14,
      reputationBonus: 9,
      fuelDiscount: 7,
      maintenanceDiscount: 11,
    },
    requirements: {
      minReputation: 65,
      minFleetSize: 12,
      minRoutes: 20,
    },
    type: 'major',
    creationCost: 5000000,
  },
  {
    id: 'oneworld',
    name: 'Oneworld',
    tag: 'OW',
    logo: '🔷',
    color: '#E31C79',
    description: 'An alliance built around people. Oneworld connects you with the world\'s leading airlines.',
    founded: 1999,
    headquarters: 'New York, USA',
    members: [
      { airlineIata: 'AA', airlineName: 'American Airlines', ownerName: 'EagleFlyer', role: 'founder', joinedDate: '1999-02-01', contribution: 17890, hub: 'DFW', fleet: 950, routes: 350 },
      { airlineIata: 'BA', airlineName: 'British Airways', ownerName: 'LondonJet', role: 'founder', joinedDate: '1999-02-01', contribution: 15670, hub: 'LHR', fleet: 280, routes: 200 },
      { airlineIata: 'QF', airlineName: 'Qantas', ownerName: 'OzAviation', role: 'founder', joinedDate: '1999-02-01', contribution: 13450, hub: 'SYD', fleet: 130, routes: 95 },
      { airlineIata: 'JL', airlineName: 'Japan Airlines', ownerName: 'SakuraWings', role: 'member', joinedDate: '2007-04-01', contribution: 14230, hub: 'NRT', fleet: 230, routes: 165 },
      { airlineIata: 'QR', airlineName: 'Qatar Airways', ownerName: 'DesertHawk', role: 'member', joinedDate: '2013-10-30', contribution: 16540, hub: 'DOH', fleet: 250, routes: 180 },
    ],
    benefits: {
      codeshareBonus: 16,
      reputationBonus: 11,
      fuelDiscount: 9,
      maintenanceDiscount: 13,
    },
    requirements: {
      minReputation: 75,
      minFleetSize: 18,
      minRoutes: 30,
    },
    type: 'major',
    creationCost: 5000000,
  },
  {
    id: 'value-alliance',
    name: 'Value Alliance',
    tag: 'VA',
    logo: '💎',
    color: '#10B981',
    description: 'Asia-Pacific\'s first LCC alliance, offering affordable connectivity across the region.',
    founded: 2016,
    headquarters: 'Singapore',
    members: [
      { airlineIata: 'TR', airlineName: 'Scoot', ownerName: 'ScootMaster', role: 'founder', joinedDate: '2016-05-16', contribution: 6780, hub: 'SIN', fleet: 50, routes: 65 },
      { airlineIata: 'VZ', airlineName: 'Thai Vietjet', ownerName: 'BangkokBoss', role: 'member', joinedDate: '2016-05-16', contribution: 5430, hub: 'BKK', fleet: 30, routes: 40 },
      { airlineIata: 'XT', airlineName: 'Indonesia AirAsia X', ownerName: 'IslandHop', role: 'member', joinedDate: '2016-05-16', contribution: 4890, hub: 'CGK', fleet: 25, routes: 30 },
    ],
    benefits: {
      codeshareBonus: 10,
      reputationBonus: 5,
      fuelDiscount: 5,
      maintenanceDiscount: 7,
    },
    requirements: {
      minReputation: 40,
      minFleetSize: 5,
      minRoutes: 10,
    },
    type: 'regional',
    creationCost: 5000000,
  },
];
