import { Aircraft, StaffRole, SALARY_RANGES } from '../data/gameData';

export interface StaffCategory {
  role: StaffRole;
  current: number;
  required: number;
  averageSalary: number;
  totalMonthlyCost: number;
  efficiency: number; // 0-100%, based on salary level
  morale: number; // 0-100%, based on salary vs market rate
  status: 'understaffed' | 'optimal' | 'overstaffed';
}

export interface StaffSalarySettings {
  pilots: number; // Average salary
  mechanics: number;
  groundStaff: number;
}

// Calculate required staff based on fleet and routes
export function calculateStaffRequirements(
  fleet: Aircraft[],
  activeRoutes: number
): Record<StaffRole, number> {
  const ownedAircraft = fleet.filter(a => a.status === 'owned');
  const fleetSize = ownedAircraft.length;
  
  // Pilots: 3 per aircraft (for rotation + backup)
  const pilotsRequired = Math.ceil(fleetSize * 3);
  
  // Mechanics: 1 per 3 aircraft + 1 senior per 10 aircraft
  const mechanicsRequired = Math.ceil(fleetSize / 3 + fleetSize / 10);
  
  // Ground Staff: Based on fleet size and routes
  // 2 per aircraft + 1 per 2 routes
  const groundStaffRequired = Math.ceil(fleetSize * 2 + activeRoutes / 2);
  
  return {
    pilot: pilotsRequired,
    mechanic: mechanicsRequired,
    'ground-staff': groundStaffRequired,
  };
}

// Calculate efficiency based on salary level
export function calculateEfficiency(
  role: StaffRole,
  averageSalary: number
): { efficiency: number; morale: number; experienceLevel: 'junior' | 'standard' | 'senior' | 'expert' } {
  const salaryRange = SALARY_RANGES[role];
  
  // Market rates (midpoint of standard)
  const marketRate = (salaryRange.standard.min + salaryRange.standard.max) / 2;
  
  // Calculate salary ratio vs market
  const salaryRatio = averageSalary / marketRate;
  
  let efficiency = 0;
  let morale = 0;
  let experienceLevel: 'junior' | 'standard' | 'senior' | 'expert' = 'junior';
  
  if (salaryRatio < 0.7) {
    // Very low pay - junior staff, poor morale
    efficiency = 50 + Math.random() * 20; // 50-70%
    morale = 30 + Math.random() * 20; // 30-50%
    experienceLevel = 'junior';
  } else if (salaryRatio < 1.0) {
    // Below market - mix of junior/standard
    efficiency = 70 + Math.random() * 15; // 70-85%
    morale = 50 + Math.random() * 20; // 50-70%
    experienceLevel = 'standard';
  } else if (salaryRatio < 1.3) {
    // Market rate - standard staff
    efficiency = 85 + Math.random() * 10; // 85-95%
    morale = 70 + Math.random() * 20; // 70-90%
    experienceLevel = 'standard';
  } else if (salaryRatio < 1.6) {
    // Above market - senior staff
    efficiency = 90 + Math.random() * 8; // 90-98%
    morale = 85 + Math.random() * 10; // 85-95%
    experienceLevel = 'senior';
  } else {
    // Premium pay - expert staff
    efficiency = 95 + Math.random() * 5; // 95-100%
    morale = 95 + Math.random() * 5; // 95-100%
    experienceLevel = 'expert';
  }
  
  return {
    efficiency: Math.min(100, Math.round(efficiency)),
    morale: Math.min(100, Math.round(morale)),
    experienceLevel,
  };
}

// Calculate staff costs and status
export function calculateStaffStatus(
  fleet: Aircraft[],
  activeRoutes: number,
  salarySettings: StaffSalarySettings
): {
  categories: StaffCategory[];
  totalMonthlyCost: number;
  overallEfficiency: number;
  warnings: string[];
} {
  const requirements = calculateStaffRequirements(fleet, activeRoutes);
  const categories: StaffCategory[] = [];
  let totalMonthlyCost = 0;
  const warnings: string[] = [];
  
  // Pilots
  const pilotRequired = requirements.pilot;
  const pilotCurrent = pilotRequired; // Auto-hire
  const pilotStats = calculateEfficiency('pilot', salarySettings.pilots);
  const pilotCost = pilotCurrent * salarySettings.pilots;
  
  categories.push({
    role: 'pilot',
    current: pilotCurrent,
    required: pilotRequired,
    averageSalary: salarySettings.pilots,
    totalMonthlyCost: pilotCost,
    efficiency: pilotStats.efficiency,
    morale: pilotStats.morale,
    status: pilotCurrent >= pilotRequired ? 'optimal' : 'understaffed',
  });
  totalMonthlyCost += pilotCost;
  
  // Mechanics
  const mechRequired = requirements.mechanic;
  const mechCurrent = mechRequired;
  const mechStats = calculateEfficiency('mechanic', salarySettings.mechanics);
  const mechCost = mechCurrent * salarySettings.mechanics;
  
  categories.push({
    role: 'mechanic',
    current: mechCurrent,
    required: mechRequired,
    averageSalary: salarySettings.mechanics,
    totalMonthlyCost: mechCost,
    efficiency: mechStats.efficiency,
    morale: mechStats.morale,
    status: mechCurrent >= mechRequired ? 'optimal' : 'understaffed',
  });
  totalMonthlyCost += mechCost;
  
  // Ground Staff
  const gsRequired = requirements['ground-staff'];
  const gsCurrent = gsRequired;
  const gsStats = calculateEfficiency('ground-staff', salarySettings.groundStaff);
  const gsCost = gsCurrent * salarySettings.groundStaff;
  
  categories.push({
    role: 'ground-staff',
    current: gsCurrent,
    required: gsRequired,
    averageSalary: salarySettings.groundStaff,
    totalMonthlyCost: gsCost,
    efficiency: gsStats.efficiency,
    morale: gsStats.morale,
    status: gsCurrent >= gsRequired ? 'optimal' : 'understaffed',
  });
  totalMonthlyCost += gsCost;
  
  // Calculate overall efficiency (weighted average)
  const totalStaff = categories.reduce((sum, cat) => sum + cat.current, 0);
  const overallEfficiency = totalStaff > 0
    ? categories.reduce((sum, cat) => sum + (cat.efficiency * cat.current), 0) / totalStaff
    : 0;
  
  // Generate warnings
  categories.forEach(cat => {
    if (cat.morale < 50) {
      warnings.push(`Low morale among ${getRoleDisplayName(cat.role)}s - consider raising salaries`);
    }
    if (cat.efficiency < 70) {
      warnings.push(`Poor efficiency among ${getRoleDisplayName(cat.role)}s - salaries too low`);
    }
  });
  
  return {
    categories,
    totalMonthlyCost,
    overallEfficiency: Math.round(overallEfficiency),
    warnings,
  };
}

// Get market rate for a role
export function getMarketRate(role: StaffRole): number {
  const range = SALARY_RANGES[role];
  return Math.round((range.standard.min + range.standard.max) / 2);
}

// Get recommended salary range
export function getRecommendedRange(role: StaffRole): { min: number; max: number; market: number } {
  const range = SALARY_RANGES[role];
  return {
    min: range.junior.min,
    max: range.expert.max,
    market: Math.round((range.standard.min + range.standard.max) / 2),
  };
}

// Get role display name
export function getRoleDisplayName(role: StaffRole): string {
  const names: Record<StaffRole, string> = {
    'pilot': 'Pilot',
    'mechanic': 'Mechanic',
    'ground-staff': 'Ground Staff',
  };
  return names[role];
}

// Get role icon
export function getRoleIcon(role: StaffRole): string {
  const icons: Record<StaffRole, string> = {
    'pilot': '👨‍✈️',
    'mechanic': '🔧',
    'ground-staff': '👔',
  };
  return icons[role];
}

// Calculate monthly staff costs (for GameContext integration)
export function calculateMonthlyStaffCosts(
  fleet: Aircraft[],
  activeRoutes: number,
  salarySettings?: StaffSalarySettings
): number {
  // Use market rates if no settings provided
  const settings = salarySettings || {
    pilots: getMarketRate('pilot'),
    mechanics: getMarketRate('mechanic'),
    groundStaff: getMarketRate('ground-staff'),
  };
  
  const status = calculateStaffStatus(fleet, activeRoutes, settings);
  return status.totalMonthlyCost;
}