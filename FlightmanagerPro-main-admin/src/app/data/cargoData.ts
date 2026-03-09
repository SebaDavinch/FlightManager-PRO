// Cargo System Data Types for Flight Manager: PRO
// SIMPLIFIED VERSION - No micromanagement, basic operations only

export type AircraftCargoType = 'passenger' | 'cargo' | 'combi';

export interface CargoCapability {
  maxWeight: number; // kg (cargo capacity)
  maxVolume: number; // cubic meters
}

// Simplified cargo demand - just like passenger demand but for cargo
export interface CargoDemand {
  origin: string; // Airport IATA
  destination: string; // Airport IATA
  weeklyDemand: number; // kg per week
  pricePerKg: number; // Average price per kg
}

// Cargo Terminal - required infrastructure for cargo operations
export interface CargoTerminal {
  airportCode: string;
  level: 1 | 2 | 3 | 4 | 5;
  capacity: number; // kg per week
  constructionCost: number;
  operatingCostPerWeek: number;
  constructionTimeWeeks: number;
  isUnderConstruction: boolean;
  completionDate?: { day: number; month: number; year: number };
}

// Famous cargo aircraft with real specifications
export const cargoAircraft = [
  // Wide-body Freighters (Long-haul)
  {
    id: 'cargo-b747-8f',
    manufacturer: 'Boeing',
    model: '747-8F',
    variant: 'Freighter',
    seats: 0,
    range: 8130,
    fuelConsumption: 15.5,
    purchasePrice: 419000000,
    leaseCost: 1500000,
    leaseDeposit: 4500000,
    maintenanceCost: 180000,
    category: 'long-haul' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 140000, // 140 tons
      maxVolume: 858,
    },
    imageUrl: 'https://images.unsplash.com/photo-1583792931785-5ad89e2f7954?w=400',
    firstFlight: 2011,
    productionStatus: 'active' as const,
  },
  {
    id: 'cargo-b777f',
    manufacturer: 'Boeing',
    model: '777F',
    variant: 'Freighter',
    seats: 0,
    range: 9200,
    fuelConsumption: 13.2,
    purchasePrice: 352000000,
    leaseCost: 1300000,
    leaseDeposit: 3900000,
    maintenanceCost: 150000,
    category: 'long-haul' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 102000, // 102 tons
      maxVolume: 653,
    },
    imageUrl: 'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?w=400',
    firstFlight: 2008,
    productionStatus: 'active' as const,
  },
  {
    id: 'cargo-b767-300f',
    manufacturer: 'Boeing',
    model: '767-300F',
    variant: 'Freighter',
    seats: 0,
    range: 6025,
    fuelConsumption: 9.5,
    purchasePrice: 220000000,
    leaseCost: 850000,
    leaseDeposit: 2550000,
    maintenanceCost: 95000,
    category: 'wide-body' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 52700, // 52.7 tons
      maxVolume: 438,
    },
    imageUrl: 'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?w=400',
    firstFlight: 1995,
    productionStatus: 'active' as const,
  },
  {
    id: 'cargo-a330-200f',
    manufacturer: 'Airbus',
    model: 'A330-200F',
    variant: 'Freighter',
    seats: 0,
    range: 7400,
    fuelConsumption: 10.2,
    purchasePrice: 241000000,
    leaseCost: 900000,
    leaseDeposit: 2700000,
    maintenanceCost: 105000,
    category: 'wide-body' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 70000, // 70 tons
      maxVolume: 475,
    },
    imageUrl: 'https://images.unsplash.com/photo-1583792931785-5ad89e2f7954?w=400',
    firstFlight: 2010,
    productionStatus: 'active' as const,
  },
  
  // Used/Converted Freighters (Cheaper options)
  {
    id: 'cargo-md11f',
    manufacturer: 'McDonnell Douglas',
    model: 'MD-11F',
    variant: 'Freighter',
    seats: 0,
    range: 7240,
    fuelConsumption: 12.8,
    purchasePrice: 85000000, // Used/converted - cheaper
    leaseCost: 450000,
    leaseDeposit: 1350000,
    maintenanceCost: 75000,
    category: 'wide-body' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 90000, // 90 tons
      maxVolume: 544,
    },
    imageUrl: 'https://images.unsplash.com/photo-1583792931785-5ad89e2f7954?w=400',
    firstFlight: 1990,
    productionStatus: 'discontinued' as const,
    availableTo: 2025, // Only available used
  },
  {
    id: 'cargo-b757-200f',
    manufacturer: 'Boeing',
    model: '757-200F',
    variant: 'Package Freighter',
    seats: 0,
    range: 5834,
    fuelConsumption: 7.8,
    purchasePrice: 65000000, // Used/converted
    leaseCost: 380000,
    leaseDeposit: 1140000,
    maintenanceCost: 55000,
    category: 'narrow-body' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 39780, // 39.8 tons
      maxVolume: 305,
    },
    imageUrl: 'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?w=400',
    firstFlight: 1982,
    productionStatus: 'discontinued' as const,
    availableTo: 2020,
  },
  {
    id: 'cargo-a300-600f',
    manufacturer: 'Airbus',
    model: 'A300-600F',
    variant: 'Freighter',
    seats: 0,
    range: 7500,
    fuelConsumption: 9.8,
    purchasePrice: 72000000, // Used
    leaseCost: 420000,
    leaseDeposit: 1260000,
    maintenanceCost: 62000,
    category: 'wide-body' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 54000, // 54 tons
      maxVolume: 420,
    },
    imageUrl: 'https://images.unsplash.com/photo-1583792931785-5ad89e2f7954?w=400',
    firstFlight: 1983,
    productionStatus: 'discontinued' as const,
    availableTo: 2018,
  },

  // Heavy Cargo (Special operations)
  {
    id: 'cargo-an124',
    manufacturer: 'Antonov',
    model: 'An-124',
    variant: 'Ruslan',
    seats: 0,
    range: 5400,
    fuelConsumption: 18.5,
    purchasePrice: 150000000,
    leaseCost: 800000,
    leaseDeposit: 2400000,
    maintenanceCost: 125000,
    category: 'long-haul' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 150000, // 150 tons - one of the largest
      maxVolume: 1000,
    },
    imageUrl: 'https://images.unsplash.com/photo-1583792931785-5ad89e2f7954?w=400',
    firstFlight: 1982,
    productionStatus: 'active' as const,
  },
];

// Cargo Terminal Level Specifications
export const cargoTerminalLevels: Record<number, {
  capacity: number; // kg per week
  constructionCost: number;
  operatingCostPerWeek: number;
  constructionTimeWeeks: number;
  description: string;
}> = {
  1: {
    capacity: 500000, // 500 tons/week
    constructionCost: 5000000,
    operatingCostPerWeek: 15000,
    constructionTimeWeeks: 8,
    description: 'Basic cargo terminal - suitable for regional operations',
  },
  2: {
    capacity: 1500000, // 1,500 tons/week
    constructionCost: 15000000,
    operatingCostPerWeek: 35000,
    constructionTimeWeeks: 12,
    description: 'Standard cargo hub - handles most cargo operations',
  },
  3: {
    capacity: 4000000, // 4,000 tons/week
    constructionCost: 40000000,
    operatingCostPerWeek: 75000,
    constructionTimeWeeks: 16,
    description: 'Large cargo hub - dedicated freight operations',
  },
  4: {
    capacity: 10000000, // 10,000 tons/week
    constructionCost: 100000000,
    operatingCostPerWeek: 150000,
    constructionTimeWeeks: 20,
    description: 'Major cargo hub - international freight center',
  },
  5: {
    capacity: 25000000, // 25,000 tons/week
    constructionCost: 250000000,
    operatingCostPerWeek: 300000,
    constructionTimeWeeks: 24,
    description: 'Super hub - world-class cargo operations (FedEx/UPS level)',
  },
};

// Generate mock cargo demand between airports
export function generateCargoDemand(airports: string[]): CargoDemand[] {
  const demands: CargoDemand[] = [];
  
  // Generate demand between major city pairs
  for (let i = 0; i < airports.length; i++) {
    for (let j = i + 1; j < airports.length; j++) {
      const origin = airports[i];
      const destination = airports[j];
      
      // Random weekly demand between 5-100 tons
      const weeklyDemand = Math.floor(Math.random() * 95000) + 5000; // 5-100 tons in kg
      
      // Price per kg varies by distance and demand (typically $2-8 per kg)
      const pricePerKg = 2 + Math.random() * 6;
      
      demands.push({
        origin,
        destination,
        weeklyDemand,
        pricePerKg,
      });
      
      // Also add reverse route
      demands.push({
        origin: destination,
        destination: origin,
        weeklyDemand: Math.floor(weeklyDemand * (0.6 + Math.random() * 0.8)), // Asymmetric demand
        pricePerKg,
      });
    }
  }
  
  return demands;
}