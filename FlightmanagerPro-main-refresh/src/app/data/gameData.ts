export interface Aircraft {
  id: string;
  manufacturer: string;
  model: string;
  variant?: string;
  seats: number;
  range: number; // km
  fuelConsumption: number; // $/km
  purchasePrice: number;
  leaseCost?: number;
  leaseDeposit?: number;
  condition?: number; // 0-100%
  age?: number; // years
  manufacturingYear?: number; // год производства
  purchaseDate?: { day: number; month: number; year: number }; // дата покупки
  maintenanceCost?: number; // расходы на обслуживание в месяц
  efficiency?: number; // эффективность 0-100%, снижается с возрастом
  lifecycleStatus?: 'new' | 'good' | 'aging' | 'old' | 'retire'; // статус жизненного цикла
  availableFrom?: number; // год начала доступности в игре
  availableTo?: number; // год окончания доступности (null = до сих пор производится)
  firstFlight?: number; // год первого полета
  productionStatus?: 'active' | 'discontinued'; // статус производства
  imageUrl?: string;
  status?: 'available' | 'leased' | 'owned';
  category: 'narrow-body' | 'wide-body' | 'regional' | 'long-haul';
  seatConfiguration?: SeatConfiguration;
  configurationName?: string;
  // Cargo support
  aircraftType?: 'passenger' | 'cargo' | 'combi';
  cargoCapability?: {
    maxWeight: number; // kg
    maxVolume: number; // cubic meters
  };
}

export interface SeatConfiguration {
  firstClass: number;
  business: number;
  premiumEconomy: number;
  economy: number;
  total: number;
  amenities?: CabinAmenities;
  classNames?: {
    first: { name: string; color: string };
    business: { name: string; color: string };
    premiumEconomy: { name: string; color: string };
    economy: { name: string; color: string };
  };
}

export interface CabinAmenities {
  first: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
  business: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
  premiumEconomy: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
  economy: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
}

export interface SavedConfiguration {
  id: string;
  name: string;
  aircraftModel: string;
  configuration: SeatConfiguration;
  createdDate: string;
}

// In-Flight Service Types
export type MealQuality = 'none' | 'one-meal' | 'two-meals' | 'hot-meal' | '3-course' | '5-course';

export interface MealOption {
  quality: MealQuality;
  name: string;
  cost: number; // Cost per passenger
  defaultPrice: number; // Default price to charge
}

export interface BeverageConfig {
  nonAlcoholic: {
    enabled: boolean;
    quantity: number; // Items per passenger
    cost: number;
  };
  softDrinks: {
    enabled: boolean;
    quantity: number;
    cost: number;
  };
  alcoholic: {
    enabled: boolean;
    quantity: number; // Beer, wine, spirits
    cost: number;
  };
  liquors: {
    enabled: boolean;
    quantity: number;
    cost: number;
  };
}

export interface IFSClassConfig {
  meal: {
    quality: MealQuality;
    price: number; // Price to charge passenger (0 = free)
  };
  beverages: BeverageConfig;
}

export interface IFSProfile {
  id: string;
  name: string;
  firstClass: IFSClassConfig;
  business: IFSClassConfig;
  premiumEconomy: IFSClassConfig;
  economy: IFSClassConfig;
  createdDate: string;
}

// Available meal options
export const mealOptions: Record<MealQuality, MealOption> = {
  'none': { quality: 'none', name: 'None', cost: 0, defaultPrice: 0 },
  'one-meal': { quality: 'one-meal', name: 'One Meal', cost: 5, defaultPrice: 0 },
  'two-meals': { quality: 'two-meals', name: 'Two Meals', cost: 10, defaultPrice: 0 },
  'hot-meal': { quality: 'hot-meal', name: 'High-Quality Hot Meal', cost: 16, defaultPrice: 0 },
  '3-course': { quality: '3-course', name: '3-Course Meal', cost: 50, defaultPrice: 0 },
  '5-course': { quality: '5-course', name: '5-Course Meal', cost: 60, defaultPrice: 0 },
};

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  size: 'hub' | 'major' | 'regional';
  
  // Реальная инфраструктура
  terminals: number; // количество терминалов
  runways: number; // количество взлетно-посадочных полос
  annualPassengers: number; // годовой пассажиропоток (миллионы)
  
  // Система слотов
  slots: {
    total: number; // всего слотов в сутки
    occupied: number; // занято другими авиакомпаниями
    playerOwned: number; // принадлежит игроку
    available: number; // доступно для покупки/аренды
    slotCost: number; // стоимость аренды 1 слота в месяц
    purchaseCost: number; // стоимость покупки слота
  };
  
  // Удобства и услуги
  facilities: {
    lounge: boolean; // есть ли lounge игрока
    maintenance: boolean; // есть ли ангар для обслуживания
    cargo: boolean; // грузовые операции
    refueling: boolean; // заправка
  };
  
  // Экономика
  demandMultiplier: number; // множитель спроса (1.0 = средний, >1 = высокий спрос)
  competitionLevel: 'low' | 'medium' | 'high'; // уровень конкуренции
  operatingCost: number; // операционные расходы на рейс
  
  // Ограничения
  restrictions: {
    curfew: boolean; // есть ли комендантский час
    noiseRestrictions: boolean; // ограничения по шуму
    slotCoordinated: boolean; // координированный аэропорт (сложнее получить слоты)
  };
}

export interface Route {
  id: string;
  from: string;
  to: string;
  distance: number;
  ticketPrice: number;
  demand: number;
  dailyProfit: number;
  aircraftId: string;
  status: 'active' | 'inactive';
  
  // Weekly Schedule Data
  flightsPerDay?: number; // Среднее количество рейсов в день (для обратной совместимости)
  weeklySchedule?: {
    flights: Array<{
      id: string;
      day: number; // 0-6 (Mon-Sun)
      departureTime: number; // Minutes from midnight
      flightDuration: number; // Minutes
      turnaroundTime: number; // Minutes
      isRepositionFlight?: boolean; // Ferry flight flag
    }>;
    totalFlightsPerWeek: number;
    averageFlightsPerDay: number;
  };
}

// Staff Management Types
export type StaffRole = 'pilot' | 'mechanic' | 'ground-staff';
export type ExperienceLevel = 'junior' | 'standard' | 'senior' | 'expert';
export type AircraftCertification = 'narrow-body' | 'wide-body' | 'regional' | 'all';

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  experienceLevel: ExperienceLevel;
  monthlySalary: number;
  hireDate: { day: number; month: number; year: number };
  certifications?: AircraftCertification[]; // For pilots
  hoursFlown?: number; // For pilots
  efficiency?: number; // 0-100%, affects performance
}

export interface StaffRequirements {
  pilots: number;
  mechanics: number;
  groundStaff: number;
}

// Salary ranges by role and experience
export const SALARY_RANGES = {
  pilot: {
    junior: { min: 8000, max: 12000 },      // Junior Captain
    standard: { min: 12000, max: 18000 },   // Standard Captain
    senior: { min: 18000, max: 25000 },     // Senior Captain
    expert: { min: 25000, max: 35000 },     // Expert Captain
  },
  mechanic: {
    junior: { min: 4000, max: 5500 },
    standard: { min: 5500, max: 7500 },
    senior: { min: 7500, max: 10000 },
    expert: { min: 10000, max: 13000 },
  },
  'ground-staff': {
    junior: { min: 2000, max: 3000 },
    standard: { min: 3000, max: 4500 },
    senior: { min: 4500, max: 6000 },
    expert: { min: 6000, max: 8000 },
  },
} as const;

export interface GameState {
  cash: number;
  date: {
    day: number;
    month: number;
    year: number;
  };
  airline: {
    name: string;
    iata: string;
    icao: string;
    logo: string;
    hubAirport: string;
  };
  reputation: number;
  totalPassengers: number;
  totalCargo?: number; // Total cargo transported in tons
  dailyProfit: number;
  dailyExpenses: number;
  server?: string;
  rank?: number; // Current rank in server
  totalPlayers?: number; // Total players in server
  timeRemaining?: string; // Time remaining in server (e.g., "4y 8m")
  savedSeatConfigurations?: SavedConfiguration[];
  fleet?: any[]; // Array of owned aircraft
  routes?: Route[]; // Array of active routes
  staff?: StaffMember[]; // Array of hired staff
  staffSettings?: {
    pilots: number;      // Average salary for pilots
    mechanics: number;   // Average salary for mechanics
    groundStaff: number; // Average salary for ground staff
  };
  fuelPrice?: {
    currentPrice: number;
    previousPrice: number;
    basePrice: number;
    priceChange: number;
    volatilityLevel: 'low' | 'medium' | 'high';
    trend: 'rising' | 'falling' | 'stable';
  };
}

// Aircraft Delivery System
export type DeliveryStatus = 'ordered' | 'manufacturing' | 'testing' | 'in-transit' | 'delivered';
export type DeliveryType = 'new' | 'used' | 'lease';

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
  totalCost: number; // includes equipment + addons
  deliveryType: DeliveryType;
  status: DeliveryStatus;
  orderDate: { day: number; month: number; year: number };
  estimatedDelivery: { day: number; month: number; year: number };
  actualDelivery?: { day: number; month: number; year: number };
  daysRemaining: number;
  totalDeliveryDays: number;
  progress: number; // 0-100
  isStarterBonus: boolean; // first 5 aircraft instant delivery
  seatConfiguration?: SeatConfiguration;
  // Cargo
  cargoCapability?: {
    maxWeight: number;
    maxVolume: number;
  };
}

// Delivery time ranges by category and type (in game days)
export const DELIVERY_TIMES: Record<string, Record<DeliveryType, { min: number; max: number }>> = {
  'regional': { new: { min: 14, max: 21 }, used: { min: 3, max: 7 }, lease: { min: 1, max: 3 } },
  'narrow-body': { new: { min: 21, max: 45 }, used: { min: 5, max: 10 }, lease: { min: 2, max: 5 } },
  'wide-body': { new: { min: 45, max: 90 }, used: { min: 7, max: 14 }, lease: { min: 3, max: 7 } },
  'long-haul': { new: { min: 60, max: 120 }, used: { min: 10, max: 21 }, lease: { min: 5, max: 10 } },
};

export const STARTER_BONUS_LIMIT = 5; // First 5 aircraft delivered instantly

export interface Server {
  id: string;
  name: string;
  region: string;
  players: number;
  maxPlayers: number;
  ping: number;
  status: 'online' | 'full' | 'maintenance';
  startYear: number;
  speed: string;
  flag: string;
}

export interface Alliance {
  id: string;
  name: string;
  tag: string; // 2-5 uppercase chars, e.g. "SA", "OW"
  logo: string; // emoji
  logoUrl?: string; // uploaded image URL (data: or https://)
  color: string;
  description: string;
  founded: number;
  headquarters: string;
  members: AllianceMember[];
  benefits: {
    codeshareBonus: number; // %
    reputationBonus: number; // %
    fuelDiscount: number; // %
    maintenanceDiscount: number; // %
  };
  requirements: {
    minReputation: number;
    minFleetSize: number;
    minRoutes: number;
  };
  type: 'major' | 'regional' | 'custom';
  creationCost?: number; // cost to create, default $5M
}

export interface AllianceMember {
  airlineIata: string;
  airlineName: string;
  airlineLogo?: string;
  role: 'leader' | 'officer' | 'founder' | 'member';
  joinedDate: string;
  contribution: number; // points
  routes?: number;
  fleet?: number;
  hub?: string;
}

export interface CodeshareAgreement {
  id: string;
  fromAirline: string;
  toAirline: string;
  routes: string[]; // route IDs
  revenueShare: number; // %
  status: 'active' | 'pending' | 'expired';
  startDate: string;
  endDate?: string;
}

// Реальные данные производителей и моделей
export const aircraftDatabase: Aircraft[] = [
  {
    id: 'b737-800',
    manufacturer: 'Boeing',
    model: '737-800',
    seats: 189,
    range: 5765,
    fuelConsumption: 4.5,
    purchasePrice: 89000000,
    leaseCost: 235000,
    leaseDeposit: 2870000,
    category: 'narrow-body',
    status: 'available'
  },
  {
    id: 'b737-900',
    manufacturer: 'Boeing',
    model: '737-900',
    seats: 220,
    range: 5925,
    fuelConsumption: 4.8,
    purchasePrice: 94000000,
    leaseCost: 250000,
    leaseDeposit: 3200000,
    category: 'narrow-body',
    status: 'available'
  },
  {
    id: 'b787-9',
    manufacturer: 'Boeing',
    model: '787-9',
    seats: 296,
    range: 14140,
    fuelConsumption: 5.2,
    purchasePrice: 292000000,
    leaseCost: 760000,
    leaseDeposit: 8760000,
    category: 'wide-body',
    status: 'available'
  },
  {
    id: 'a320neo',
    manufacturer: 'Airbus',
    model: 'A320neo',
    seats: 189,
    range: 6300,
    fuelConsumption: 4.2,
    purchasePrice: 110000000,
    leaseCost: 280000,
    leaseDeposit: 3300000,
    category: 'narrow-body',
    status: 'available'
  },
  {
    id: 'a321neo',
    manufacturer: 'Airbus',
    model: 'A321neo',
    seats: 240,
    range: 7400,
    fuelConsumption: 4.6,
    purchasePrice: 129000000,
    leaseCost: 330000,
    leaseDeposit: 3900000,
    category: 'narrow-body',
    status: 'available'
  },
  {
    id: 'a330-900',
    manufacturer: 'Airbus',
    model: 'A330-900',
    seats: 287,
    range: 13334,
    fuelConsumption: 5.0,
    purchasePrice: 296000000,
    leaseCost: 750000,
    leaseDeposit: 8900000,
    category: 'wide-body',
    status: 'available'
  },
  {
    id: 'a350-900',
    manufacturer: 'Airbus',
    model: 'A350-900',
    seats: 325,
    range: 15000,
    fuelConsumption: 5.4,
    purchasePrice: 317000000,
    leaseCost: 850000,
    leaseDeposit: 9510000,
    category: 'wide-body',
    status: 'available'
  },
  {
    id: 'b777-300er',
    manufacturer: 'Boeing',
    model: '777-300ER',
    seats: 396,
    range: 13649,
    fuelConsumption: 6.8,
    purchasePrice: 375000000,
    leaseCost: 990000,
    leaseDeposit: 11250000,
    category: 'long-haul',
    status: 'available'
  },
  {
    id: 'b777-9',
    manufacturer: 'Boeing',
    model: '777-9',
    seats: 426,
    range: 13940,
    fuelConsumption: 6.5,
    purchasePrice: 442000000,
    leaseCost: 1150000,
    leaseDeposit: 13260000,
    category: 'long-haul',
    status: 'available'
  },
  {
    id: 'a380-800',
    manufacturer: 'Airbus',
    model: 'A380-800',
    seats: 525,
    range: 14800,
    fuelConsumption: 9.2,
    purchasePrice: 445000000,
    leaseCost: 1200000,
    leaseDeposit: 13350000,
    category: 'long-haul',
    status: 'available'
  },
  {
    id: 'crj900',
    manufacturer: 'Bombardier',
    model: 'CRJ900',
    seats: 90,
    range: 2956,
    fuelConsumption: 3.2,
    purchasePrice: 46000000,
    leaseCost: 120000,
    leaseDeposit: 1380000,
    category: 'regional',
    status: 'available'
  },
  {
    id: 'e195-e2',
    manufacturer: 'Embraer',
    model: 'E195-E2',
    seats: 146,
    range: 4815,
    fuelConsumption: 3.8,
    purchasePrice: 72000000,
    leaseCost: 185000,
    leaseDeposit: 2160000,
    category: 'regional',
    status: 'available'
  },
  // CARGO AIRCRAFT
  {
    id: 'b747-8f',
    manufacturer: 'Boeing',
    model: '747-8F',
    variant: 'FREIGHTER',
    seats: 0,
    range: 8130,
    fuelConsumption: 15.5,
    purchasePrice: 418000000,
    leaseCost: 1100000,
    leaseDeposit: 12500000,
    category: 'long-haul',
    status: 'available',
    aircraftType: 'cargo',
    cargoCapability: {
      maxWeight: 140000, // 140 tons
      maxVolume: 858, // cubic meters
    },
  },
  {
    id: 'b777f',
    manufacturer: 'Boeing',
    model: '777F',
    variant: 'FREIGHTER',
    seats: 0,
    range: 9200,
    fuelConsumption: 13.2,
    purchasePrice: 352000000,
    leaseCost: 920000,
    leaseDeposit: 10600000,
    category: 'long-haul',
    status: 'available',
    aircraftType: 'cargo',
    cargoCapability: {
      maxWeight: 102000, // 102 tons
      maxVolume: 653,
    },
  },
  {
    id: 'b767-300f',
    manufacturer: 'Boeing',
    model: '767-300F',
    variant: 'FREIGHTER',
    seats: 0,
    range: 6025,
    fuelConsumption: 9.5,
    purchasePrice: 220000000,
    leaseCost: 575000,
    leaseDeposit: 6600000,
    category: 'wide-body',
    status: 'available',
    aircraftType: 'cargo',
    cargoCapability: {
      maxWeight: 52700, // 52.7 tons
      maxVolume: 438,
    },
  },
  {
    id: 'a330-200f',
    manufacturer: 'Airbus',
    model: 'A330-200F',
    variant: 'FREIGHTER',
    seats: 0,
    range: 7400,
    fuelConsumption: 10.2,
    purchasePrice: 241000000,
    leaseCost: 630000,
    leaseDeposit: 7230000,
    category: 'wide-body',
    status: 'available',
    aircraftType: 'cargo',
    cargoCapability: {
      maxWeight: 70000, // 70 tons
      maxVolume: 475,
    },
  },
  {
    id: 'b737-800bcf',
    manufacturer: 'Boeing',
    model: '737-800BCF',
    variant: 'CONVERTED FREIGHTER',
    seats: 0,
    range: 3700,
    fuelConsumption: 5.2,
    purchasePrice: 35000000,
    leaseCost: 92000,
    leaseDeposit: 1050000,
    category: 'narrow-body',
    status: 'available',
    aircraftType: 'cargo',
    cargoCapability: {
      maxWeight: 23900, // 23.9 tons
      maxVolume: 159,
    },
  },
];

// Информация о доступности самолетов по годам (реальные даты первого полета)
export const aircraftAvailability: Record<string, { firstFlight: number; description: string }> = {
  'b737-800': { firstFlight: 1997, description: 'Available since 1997' },
  'b737-900': { firstFlight: 2001, description: 'Available since 2001' },
  'b787-9': { firstFlight: 2013, description: 'Available since 2013' },
  'a320neo': { firstFlight: 2014, description: 'Available since 2014' },
  'a321neo': { firstFlight: 2016, description: 'Available since 2016' },
  'a330-900': { firstFlight: 2017, description: 'Available since 2017' },
  'a350-900': { firstFlight: 2013, description: 'Available since 2013' },
  'b777-300er': { firstFlight: 2003, description: 'Available since 2003' },
  'b777-9': { firstFlight: 2020, description: 'Available since 2020' },
  'a380-800': { firstFlight: 2007, description: 'Available since 2007' },
  'crj900': { firstFlight: 2001, description: 'Available since 2001' },
  'e195-e2': { firstFlight: 2017, description: 'Available since 2017' },
  'b747-8f': { firstFlight: 2011, description: 'Available since 2011' },
  'b777f': { firstFlight: 2010, description: 'Available since 2010' },
  'b767-300f': { firstFlight: 2009, description: 'Available since 2009' },
  'a330-200f': { firstFlight: 2001, description: 'Available since 2001' },
  'b737-800bcf': { firstFlight: 2010, description: 'Available since 2010' },
};

// Реальные аэропорты мира
export const airports: Airport[] = [
  { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'United States', countryCode: 'US', lat: 40.6413, lng: -73.7781, size: 'hub',
    terminals: 8, runways: 4, annualPassengers: 60.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'United States', countryCode: 'US', lat: 33.9416, lng: -118.4085, size: 'hub',
    terminals: 4, runways: 4, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'LHR', name: 'London Heathrow', city: 'London', country: 'United Kingdom', countryCode: 'GB', lat: 51.4700, lng: -0.4543, size: 'hub',
    terminals: 8, runways: 4, annualPassengers: 80.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'France', countryCode: 'FR', lat: 49.0097, lng: 2.5479, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 70.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', countryCode: 'DE', lat: 50.0379, lng: 8.5622, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 60.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'AMS', name: 'Amsterdam Schiphol', city: 'Amsterdam', country: 'Netherlands', countryCode: 'NL', lat: 52.3105, lng: 4.7683, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', lat: 25.2532, lng: 55.3657, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 70.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'SVO', name: 'Sheremetyevo International', city: 'Moscow', country: 'Russia', countryCode: 'RU', lat: 55.9726, lng: 37.4146, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'DME', name: 'Domodedovo International', city: 'Moscow', country: 'Russia', countryCode: 'RU', lat: 55.4088, lng: 37.9063, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'HND', name: 'Tokyo Haneda', city: 'Tokyo', country: 'Japan', countryCode: 'JP', lat: 35.5494, lng: 139.7798, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'NRT', name: 'Narita International', city: 'Tokyo', country: 'Japan', countryCode: 'JP', lat: 35.7720, lng: 140.3929, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'HKG', name: 'Hong Kong International', city: 'Hong Kong', country: 'Hong Kong', countryCode: 'HK', lat: 22.3080, lng: 113.9185, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'SIN', name: 'Singapore Changi', city: 'Singapore', country: 'Singapore', countryCode: 'SG', lat: 1.3644, lng: 103.9915, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'ICN', name: 'Incheon International', city: 'Seoul', country: 'South Korea', countryCode: 'KR', lat: 37.4602, lng: 126.4407, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', country: 'Australia', countryCode: 'AU', lat: -33.9399, lng: 151.1753, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'ORD', name: "O'Hare International", city: 'Chicago', country: 'United States', countryCode: 'US', lat: 41.9742, lng: -87.9073, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'MIA', name: 'Miami International', city: 'Miami', country: 'United States', countryCode: 'US', lat: 25.7959, lng: -80.2870, size: 'major',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'SFO', name: 'San Francisco International', city: 'San Francisco', country: 'United States', countryCode: 'US', lat: 37.6213, lng: -122.3790, size: 'major',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'MAD', name: 'Adolfo Suárez Madrid–Barajas', city: 'Madrid', country: 'Spain', countryCode: 'ES', lat: 40.4983, lng: -3.5676, size: 'major',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'BCN', name: 'Barcelona-El Prat', city: 'Barcelona', country: 'Spain', countryCode: 'ES', lat: 41.2974, lng: 2.0833, size: 'major',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'FCO', name: 'Leonardo da Vinci–Fiumicino', city: 'Rome', country: 'Italy', countryCode: 'IT', lat: 41.8003, lng: 12.2389, size: 'major',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turkey', countryCode: 'TR', lat: 41.2753, lng: 28.7519, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', countryCode: 'TH', lat: 13.6900, lng: 100.7501, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'PEK', name: 'Beijing Capital International', city: 'Beijing', country: 'China', countryCode: 'CN', lat: 40.0799, lng: 116.6031, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
  { code: 'PVG', name: 'Shanghai Pudong International', city: 'Shanghai', country: 'China', countryCode: 'CN', lat: 31.1443, lng: 121.8083, size: 'hub',
    terminals: 3, runways: 3, annualPassengers: 50.0,
    slots: { total: 1000, occupied: 800, playerOwned: 50, available: 150, slotCost: 5000, purchaseCost: 50000 },
    facilities: { lounge: true, maintenance: true, cargo: true, refueling: true },
    demandMultiplier: 1.2, competitionLevel: 'high', operatingCost: 5000,
    restrictions: { curfew: true, noiseRestrictions: true, slotCoordinated: true }
  },
];

// Эмодзи флагов стран
export const countryFlags: Record<string, string> = {
  'US': '🇺🇸',
  'GB': '🇬🇧',
  'FR': '🇫🇷',
  'DE': '🇩🇪',
  'NL': '🇳🇱',
  'AE': '🇦🇪',
  'RU': '🇷🇺',
  'JP': '🇯🇵',
  'HK': '🇭🇰',
  'SG': '🇸🇬',
  'KR': '🇰🇷',
  'AU': '🇦🇺',
  'ES': '🇪🇸',
  'IT': '🇮🇹',
  'TR': '🇹🇷',
  'TH': '🇹🇭',
  'CN': '🇨🇳',
  'BR': '🇧🇷',
};

// Список доступных серверов
export const servers: Server[] = [
  {
    id: 'us-east-1',
    name: 'New York',
    region: 'North America',
    players: 1247,
    maxPlayers: 2000,
    ping: 45,
    status: 'online',
    startYear: 2000,
    speed: '1x',
    flag: '🇺🇸'
  },
  {
    id: 'eu-west-1',
    name: 'London',
    region: 'Europe',
    players: 1856,
    maxPlayers: 2000,
    ping: 32,
    status: 'online',
    startYear: 2005,
    speed: '1x',
    flag: '🇬🇧'
  },
  {
    id: 'eu-central-1',
    name: 'Frankfurt',
    region: 'Europe',
    players: 1634,
    maxPlayers: 2000,
    ping: 28,
    status: 'online',
    startYear: 2010,
    speed: '2x',
    flag: '🇩🇪'
  },
  {
    id: 'asia-east-1',
    name: 'Tokyo',
    region: 'Asia',
    players: 987,
    maxPlayers: 1500,
    ping: 156,
    status: 'online',
    startYear: 2015,
    speed: '1x',
    flag: '🇯🇵'
  },
  {
    id: 'asia-southeast-1',
    name: 'Singapore',
    region: 'Asia',
    players: 723,
    maxPlayers: 1500,
    ping: 189,
    status: 'online',
    startYear: 2020,
    speed: '3x',
    flag: '🇸🇬'
  },
  {
    id: 'us-west-1',
    name: 'Los Angeles',
    region: 'North America',
    players: 2000,
    maxPlayers: 2000,
    ping: 78,
    status: 'full',
    startYear: 1990,
    speed: '1x',
    flag: '🇺🇸'
  },
  {
    id: 'oceania-1',
    name: 'Sydney',
    region: 'Oceania',
    players: 456,
    maxPlayers: 1000,
    ping: 234,
    status: 'online',
    startYear: 2018,
    speed: '2x',
    flag: '🇦🇺'
  },
  {
    id: 'sa-east-1',
    name: 'São Paulo',
    region: 'South America',
    players: 0,
    maxPlayers: 1000,
    ping: 167,
    status: 'maintenance',
    startYear: 2012,
    speed: '1x',
    flag: '🇧🇷'
  },
];

// Данные об альянсах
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
      { airlineIata: 'UA', airlineName: 'United Airlines', role: 'founder', joinedDate: '1997-05-14', contribution: 15420, hub: 'ORD', fleet: 870, routes: 362 },
      { airlineIata: 'LH', airlineName: 'Lufthansa', role: 'founder', joinedDate: '1997-05-14', contribution: 14890, hub: 'FRA', fleet: 710, routes: 308 },
      { airlineIata: 'AC', airlineName: 'Air Canada', role: 'member', joinedDate: '1997-05-14', contribution: 12340, hub: 'YYZ', fleet: 400, routes: 210 },
      { airlineIata: 'NH', airlineName: 'All Nippon Airways', role: 'member', joinedDate: '1999-10-15', contribution: 11560, hub: 'NRT', fleet: 320, routes: 185 },
      { airlineIata: 'SQ', airlineName: 'Singapore Airlines', role: 'member', joinedDate: '2000-04-01', contribution: 13780, hub: 'SIN', fleet: 190, routes: 130 },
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
      { airlineIata: 'AF', airlineName: 'Air France', role: 'founder', joinedDate: '2000-06-22', contribution: 14230, hub: 'CDG', fleet: 550, routes: 280 },
      { airlineIata: 'DL', airlineName: 'Delta Air Lines', role: 'founder', joinedDate: '2000-06-22', contribution: 16780, hub: 'ATL', fleet: 880, routes: 325 },
      { airlineIata: 'KL', airlineName: 'KLM', role: 'founder', joinedDate: '2004-09-15', contribution: 12890, hub: 'AMS', fleet: 220, routes: 165 },
      { airlineIata: 'CZ', airlineName: 'China Southern', role: 'member', joinedDate: '2007-11-15', contribution: 11240, hub: 'CAN', fleet: 600, routes: 220 },
      { airlineIata: 'SU', airlineName: 'Aeroflot', role: 'member', joinedDate: '2006-04-14', contribution: 10560, hub: 'SVO', fleet: 350, routes: 150 },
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
      { airlineIata: 'AA', airlineName: 'American Airlines', role: 'founder', joinedDate: '1999-02-01', contribution: 17890, hub: 'DFW', fleet: 950, routes: 350 },
      { airlineIata: 'BA', airlineName: 'British Airways', role: 'founder', joinedDate: '1999-02-01', contribution: 15670, hub: 'LHR', fleet: 280, routes: 200 },
      { airlineIata: 'QF', airlineName: 'Qantas', role: 'founder', joinedDate: '1999-02-01', contribution: 13450, hub: 'SYD', fleet: 130, routes: 95 },
      { airlineIata: 'JL', airlineName: 'Japan Airlines', role: 'member', joinedDate: '2007-04-01', contribution: 14230, hub: 'NRT', fleet: 230, routes: 165 },
      { airlineIata: 'QR', airlineName: 'Qatar Airways', role: 'member', joinedDate: '2013-10-30', contribution: 16540, hub: 'DOH', fleet: 250, routes: 180 },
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
      { airlineIata: 'TR', airlineName: 'Scoot', role: 'founder', joinedDate: '2016-05-16', contribution: 6780, hub: 'SIN', fleet: 50, routes: 65 },
      { airlineIata: 'VZ', airlineName: 'Thai Vietjet', role: 'member', joinedDate: '2016-05-16', contribution: 5430, hub: 'BKK', fleet: 30, routes: 40 },
      { airlineIata: 'XT', airlineName: 'Indonesia AirAsia X', role: 'member', joinedDate: '2016-05-16', contribution: 4890, hub: 'CGK', fleet: 25, routes: 30 },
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