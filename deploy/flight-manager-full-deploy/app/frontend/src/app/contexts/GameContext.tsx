import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GameState, Route, SavedConfiguration, IFSProfile, DeliveryOrder, DeliveryType, DELIVERY_TIMES, STARTER_BONUS_LIMIT, aircraftDatabase, getFuelDepotCapacity } from '../data/gameData';
import { servers } from '../data/servers';
import { processWeatherImpactForTurn, WeatherImpactReport, WeatherNotification } from '../utils/weatherImpactSystem';
import { processOverdueAircraftForTurn, AircraftLifespanEvent } from '../utils/aircraftLifespanSystem';
import { WorldNewsItem, createFuelPriceNews } from '../utils/worldNewsSystem';
import { FuelPriceData, initializeFuelPrice, updateFuelPrice, getFuelDepotDiscount } from '../utils/fuelPriceSystem';

// Интерфейс для маршрута игрока
export interface PlayerRoute extends Route {
  airlineName: string;
  airlineIata: string;
  airlineIcao: string;
  frequency: number; // flights per day
}

interface GameContextType {
  gameState: GameState;
  updateGameState: (updates: Partial<GameState>) => void;
  advanceDay: () => void;
  isLoggedIn: boolean;
  isAuthenticated: boolean;
  currentUser: { email: string; nickname?: string; registeredDate: string; role?: 'user' | 'admin'; isAdmin?: boolean } | null;
  login: (serverId: string, airlineData?: { name: string; iata: string; icao: string; logo?: string; hubAirport?: string }) => void;
  authenticate: (email: string, password: string) => boolean;
  logout: () => void;
  logoutAccount: () => void;
  playerRoutes: PlayerRoute[];
  savedConfigurations: SavedConfiguration[];
  saveConfiguration: (config: SavedConfiguration) => void;
  deleteConfiguration: (id: string) => void;
  getConfigurationsForAircraft: (aircraftModel: string) => SavedConfiguration[];
  ifsProfiles: IFSProfile[];
  saveIFSProfile: (profile: IFSProfile) => void;
  deleteIFSProfile: (id: string) => void;
  weatherImpactReport: WeatherImpactReport;
  weatherNotifications: WeatherNotification[];
  aircraftLifespanEvents: AircraftLifespanEvent[];
  worldNews: WorldNewsItem[];
  fuelPriceData: FuelPriceData;
  updateFuelPrice: () => void;
  buyFuel: (gallons: number) => { success: boolean; totalCost: number; discountPercent: number; message: string };
  consumeFuel: (gallons: number) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Export GameContext so it can be used directly in components that need it
export { GameContext };

// Mock данные о маршрутах игоков
const mockPlayerRoutes: PlayerRoute[] = [
  {
    id: 'route-1',
    from: 'JFK',
    to: 'LAX',
    distance: 3977,
    ticketPrice: 450,
    demand: 92,
    dailyProfit: 85000,
    aircraftId: 'b737-800',
    status: 'active',
    airlineName: 'American Wings',
    airlineIata: 'AW',
    airlineIcao: 'AWG',
    frequency: 4,
  },
  {
    id: 'route-2',
    from: 'JFK',
    to: 'LHR',
    distance: 5567,
    ticketPrice: 850,
    demand: 95,
    dailyProfit: 125000,
    aircraftId: 'b787-9',
    status: 'active',
    airlineName: 'TransAtlantic Air',
    airlineIata: 'TA',
    airlineIcao: 'TAA',
    frequency: 3,
  },
  {
    id: 'route-3',
    from: 'JFK',
    to: 'CDG',
    distance: 5839,
    ticketPrice: 780,
    demand: 88,
    dailyProfit: 98000,
    aircraftId: 'a350-900',
    status: 'active',
    airlineName: 'EuroConnect',
    airlineIata: 'EC',
    airlineIcao: 'ECN',
    frequency: 2,
  },
  {
    id: 'route-4',
    from: 'JFK',
    to: 'MIA',
    distance: 1762,
    ticketPrice: 320,
    demand: 85,
    dailyProfit: 45000,
    aircraftId: 'a320neo',
    status: 'active',
    airlineName: 'American Wings',
    airlineIata: 'AW',
    airlineIcao: 'AWG',
    frequency: 5,
  },
  {
    id: 'route-5',
    from: 'JFK',
    to: 'ORD',
    distance: 1182,
    ticketPrice: 280,
    demand: 90,
    dailyProfit: 38000,
    aircraftId: 'b737-900',
    status: 'active',
    airlineName: 'Nordwind Airlines',
    airlineIata: 'NW',
    airlineIcao: 'NWD',
    frequency: 6,
  },
  {
    id: 'route-6',
    from: 'JFK',
    to: 'SFO',
    distance: 4141,
    ticketPrice: 420,
    demand: 87,
    dailyProfit: 72000,
    aircraftId: 'a321neo',
    status: 'active',
    airlineName: 'Pacific Sky',
    airlineIata: 'PS',
    airlineIcao: 'PSK',
    frequency: 4,
  },
  {
    id: 'route-7',
    from: 'JFK',
    to: 'DXB',
    distance: 11012,
    ticketPrice: 1200,
    demand: 78,
    dailyProfit: 145000,
    aircraftId: 'b777-300er',
    status: 'active',
    airlineName: 'Global Wings',
    airlineIata: 'GW',
    airlineIcao: 'GWG',
    frequency: 1,
  },
  {
    id: 'route-8',
    from: 'JFK',
    to: 'FRA',
    distance: 6205,
    ticketPrice: 820,
    demand: 91,
    dailyProfit: 110000,
    aircraftId: 'a330-900',
    status: 'active',
    airlineName: 'TransAtlantic Air',
    airlineIata: 'TA',
    airlineIcao: 'TAA',
    frequency: 2,
  },
  {
    id: 'route-9',
    from: 'JFK',
    to: 'HND',
    distance: 10863,
    ticketPrice: 1350,
    demand: 82,
    dailyProfit: 165000,
    aircraftId: 'a350-900',
    status: 'active',
    airlineName: 'Pacific Sky',
    airlineIata: 'PS',
    airlineIcao: 'PSK',
    frequency: 1,
  },
  {
    id: 'route-10',
    from: 'JFK',
    to: 'LAX',
    distance: 3977,
    ticketPrice: 460,
    demand: 89,
    dailyProfit: 82000,
    aircraftId: 'a321neo',
    status: 'active',
    airlineName: 'Nordwind Airlines',
    airlineIata: 'NW',
    airlineIcao: 'NWD',
    frequency: 3,
  },
];

export function GameProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    // Check if user is authenticated (logged into account, but may not have selected airline)
    const savedUser = localStorage.getItem('currentUser');
    return !!savedUser;
  });

  const [currentUser, setCurrentUser] = useState<{ email: string; nickname?: string; registeredDate: string; role?: 'user' | 'admin'; isAdmin?: boolean } | null>(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        return user;
      } catch (err) {
        console.error('Error parsing currentUser:', err);
        return null;
      }
    }
    return null;
  });

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    // Check if user is logged in from localStorage (selected an airline)
    const savedLogin = localStorage.getItem('isLoggedIn');
    const savedData = localStorage.getItem('registrationData');
    return savedLogin === 'true' && !!savedData;
  });
  const [gameState, setGameState] = useState<GameState>(() => {
    // Try to load saved registration data
    const savedData = localStorage.getItem('registrationData');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        const server = servers.find(s => s.id === data.serverId);
        const startYear = server?.startYear || 2020;
        const endYear = startYear + 10; // 10 years game duration
        const currentYear = startYear; // Start at beginning
        const yearsRemaining = endYear - currentYear;
        const monthsRemaining = 0; // Start at beginning of year
        
        // Initialize fuel price
        const savedFuelPrice = localStorage.getItem('fuelPriceData');
        let fuelPrice;
        if (savedFuelPrice) {
          try {
            const fuelData = JSON.parse(savedFuelPrice);
            fuelPrice = {
              currentPrice: fuelData.currentPrice,
              previousPrice: fuelData.previousPrice,
              basePrice: fuelData.basePrice,
              priceChange: fuelData.priceChange,
              volatilityLevel: fuelData.volatilityLevel,
              trend: fuelData.trend,
            };
          } catch (err) {
            console.error('Error parsing fuel price:', err);
            const initialFuelPrice = initializeFuelPrice();
            fuelPrice = {
              currentPrice: initialFuelPrice.currentPrice,
              previousPrice: initialFuelPrice.previousPrice,
              basePrice: initialFuelPrice.basePrice,
              priceChange: 0,
              volatilityLevel: 'low' as const,
              trend: 'stable' as const,
            };
          }
        } else {
          const initialFuelPrice = initializeFuelPrice();
          fuelPrice = {
            currentPrice: initialFuelPrice.currentPrice,
            previousPrice: initialFuelPrice.previousPrice,
            basePrice: initialFuelPrice.basePrice,
            priceChange: 0,
            volatilityLevel: 'low' as const,
            trend: 'stable' as const,
          };
        }
        
        return {
          server: data.serverId,
          cash: 10000000, // Starting balance: $10M
          date: {
            day: 1,
            month: 1,
            year: 2020,
          },
          airline: {
            name: data.airline.name,
            iata: data.airline.iata,
            icao: data.airline.icao,
            logo: data.airline.logo || '✈️',
            hubAirport: data.airline.hubAirport || 'JFK',
          },
          reputation: 50,
          totalPassengers: 0,
          dailyProfit: 0,
          dailyExpenses: 0,
          savedSeatConfigurations: [],
          fleet: data.fleet || [],
          routes: data.routes || [],
          fuelPrice,
        };
      } catch (err) {
        console.error('Failed to load saved data:', err);
      }
    }
    
    // Default state
    const initialFuelPrice = initializeFuelPrice();
    return {
      server: '',
      cash: 10000000, // Starting balance: $10M
      date: {
        day: 1,
        month: 1,
        year: 2020,
      },
      airline: {
        name: '',
        iata: '',
        icao: '',
        logo: '✈️',
        hubAirport: 'JFK',
      },
      reputation: 50,
      totalPassengers: 0,
      dailyProfit: 0,
      dailyExpenses: 0,
      savedSeatConfigurations: [],
      fleet: [],
      routes: [],
      fuelPrice: {
        currentPrice: initialFuelPrice.currentPrice,
        previousPrice: initialFuelPrice.previousPrice,
        basePrice: initialFuelPrice.basePrice,
        priceChange: 0,
        volatilityLevel: 'low',
        trend: 'stable',
      },
    };
  });

  const authenticate = (email: string, password: string): boolean => {
    // Ensure default admin account exists
    const ensureDefaults = () => {
      const raw = localStorage.getItem('accounts');
      const accs = raw ? JSON.parse(raw) : [];
      if (!accs.find((a: any) => a.email === 'admin@fmpro.dev')) {
        accs.push({ email: 'admin@fmpro.dev', nickname: 'Admin', password: 'admin', registeredDate: '2025-01-01T00:00:00Z', role: 'admin' });
        localStorage.setItem('accounts', JSON.stringify(accs));
      }
    };
    ensureDefaults();

    // Mock authentication - check against saved accounts
    const savedAccounts = localStorage.getItem('accounts');
    if (savedAccounts) {
      try {
        const accounts = JSON.parse(savedAccounts);
        const account = accounts.find((acc: any) => acc.email === email && acc.password === password);
        if (account) {
          setIsAuthenticated(true);
          const user = {
            email: account.email,
            nickname: account.nickname,
            registeredDate: account.registeredDate || new Date().toISOString(),
            role: account.role || 'user',
            isAdmin: account.role === 'admin'
          };
          setCurrentUser(user);
          localStorage.setItem('currentUser', JSON.stringify(user));
          return true;
        }
      } catch (err) {
        console.error('Authentication error:', err);
      }
    }
    return false;
  };

  const logoutAccount = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('registrationData');
  };

  const login = (serverId: string, airlineData?: { name: string; iata: string; icao: string; logo?: string; hubAirport?: string }) => {
    const server = servers.find(s => s.id === serverId);
    const startYear = server?.startYear || 2020;
    
    setGameState(prev => ({
      ...prev,
      server: serverId,
      date: {
        day: 1,
        month: 1,
        year: startYear,
      },
      cash: 10000000, // Starting balance: $10M
      reputation: 50,
      totalPassengers: 0,
      dailyProfit: 0,
      dailyExpenses: 0,
      savedSeatConfigurations: [],
      fleet: [],
      routes: [],
      ...(airlineData && {
        airline: {
          ...prev.airline,
          name: airlineData.name,
          iata: airlineData.iata,
          icao: airlineData.icao,
          logo: airlineData.logo || '✈️',
          hubAirport: airlineData.hubAirport || 'JFK',
        }
      })
    }));
    setIsLoggedIn(true);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('registrationData', JSON.stringify({
      serverId,
      airline: {
        name: airlineData?.name || '',
        iata: airlineData?.iata || '',
        icao: airlineData?.icao || '',
        logo: airlineData?.logo || '✈️',
        hubAirport: airlineData?.hubAirport || 'JFK',
      }
    }));
  };

  const logout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('registrationData');
  };

  const updateGameState = (updates: Partial<GameState>) => {
    setGameState(prev => ({ ...prev, ...updates }));
  };

  // Sync auth state from localStorage on storage events (cross-tab) and on mount
  useEffect(() => {
    const syncFromStorage = () => {
      const savedUser = localStorage.getItem('currentUser');
      const savedLogin = localStorage.getItem('isLoggedIn');
      const savedData = localStorage.getItem('registrationData');

      if (savedUser) {
        try {
          const user = JSON.parse(savedUser);
          setCurrentUser(prev => {
            if (!prev || prev.email !== user.email) return user;
            return prev;
          });
          setIsAuthenticated(true);
        } catch {}
      } else {
        setIsAuthenticated(false);
        setCurrentUser(null);
      }

      if (savedLogin === 'true' && savedData) {
        setIsLoggedIn(true);
      }
    };

    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, []);

  // Auto-save airline stats to localStorage whenever key game state changes
  // This allows the Login page to display up-to-date stats on airline cards
  useEffect(() => {
    if (isLoggedIn && gameState.airline.icao) {
      const statsKey = `airlineStats_${gameState.airline.icao}`;
      localStorage.setItem(statsKey, JSON.stringify({
        cash: gameState.cash,
        fleetCount: (gameState.fleet || []).length,
        routesCount: (gameState.routes || []).length,
        dailyProfit: gameState.dailyProfit,
        totalPassengers: gameState.totalPassengers,
        reputation: gameState.reputation,
      }));
    }
  }, [isLoggedIn, gameState.cash, gameState.fleet, gameState.routes, gameState.totalPassengers, gameState.airline.icao]);

  const advanceDay = () => {
    setGameState(prev => {
      const newDate = { ...prev.date };
      newDate.day += 1;
      
      const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      if (newDate.day > daysInMonth[newDate.month - 1]) {
        newDate.day = 1;
        newDate.month += 1;
        if (newDate.month > 12) {
          newDate.month = 1;
          newDate.year += 1;
        }
      }

      // ========== FUEL CONSUMPTION ==========
      const LITERS_PER_GALLON = 3.78541;
      const activeRoutes = (prev.routes || []).filter(r => r.status === 'active');
      let totalFuelGallons = 0;

      for (const route of activeRoutes) {
        // Find aircraft fuelConsumption (liters/km) from database
        const aircraftId = (route as any).aircraftId || route.aircraftModel || '';
        const aircraft = aircraftDatabase.find(
          a => a.id === aircraftId || a.model === aircraftId || a.model === route.aircraftModel
        );
        const fuelConsumptionLPerKm = aircraft?.fuelConsumption || 5.0; // default 5.0 l/km
        const frequency = (route as any).frequency || 1;
        const gallonsPerFlight = (route.distance * fuelConsumptionLPerKm) / LITERS_PER_GALLON;
        totalFuelGallons += gallonsPerFlight * frequency;
      }

      totalFuelGallons = Math.round(totalFuelGallons);

      // Split consumption between reserves (pre-paid) and market (new expense)
      const currentReserves = prev.fuelReserves?.currentGallons || 0;
      const avgPurchasePrice = prev.fuelReserves?.avgPurchasePrice || 0;
      const currentMarketPrice = fuelPriceData.currentPrice;

      const gallonsFromReserves = Math.min(totalFuelGallons, currentReserves);
      const gallonsFromMarket = totalFuelGallons - gallonsFromReserves;

      // Cost from market (actual cash outflow for fuel not covered by reserves)
      const marketFuelCost = gallonsFromMarket * currentMarketPrice;
      // Cost from reserves (accounting only — already paid when purchased)
      const reserveFuelCost = gallonsFromReserves * avgPurchasePrice;
      // Full market cost if player had no reserves at all
      const fullMarketCost = totalFuelGallons * currentMarketPrice;
      // Savings = what player would have paid at market minus what they actually paid
      const fuelSavings = fullMarketCost - (marketFuelCost + reserveFuelCost);

      // Update reserves after consumption
      const newReservesGallons = currentReserves - gallonsFromReserves;

      // Updated fuel reserves with daily tracking data
      const updatedFuelReserves = prev.fuelReserves
        ? {
            ...prev.fuelReserves,
            currentGallons: newReservesGallons,
            dailyFuelGallons: totalFuelGallons,
            dailyFuelCostMarket: marketFuelCost,
            dailyFuelCostReserves: reserveFuelCost,
            dailyFuelSavings: Math.max(0, fuelSavings),
          }
        : totalFuelGallons > 0
          ? {
              currentGallons: 0,
              totalCapacity: 0,
              avgPurchasePrice: 0,
              dailyFuelGallons: totalFuelGallons,
              dailyFuelCostMarket: marketFuelCost,
              dailyFuelCostReserves: 0,
              dailyFuelSavings: 0,
            }
          : prev.fuelReserves;

      // Cash: profit - base expenses - market fuel cost (reserves are pre-paid)
      const newCash = prev.cash + prev.dailyProfit - prev.dailyExpenses - marketFuelCost;

      // ========== FUEL CONSUMPTION HISTORY ==========
      const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const dayLabel = `${monthNames[newDate.month - 1]} ${newDate.day}`;
      const historyEntry = {
        day: dayLabel,
        gallons: totalFuelGallons,
        costMarket: marketFuelCost,
        costReserves: reserveFuelCost,
        savings: Math.max(0, fuelSavings),
        reserveLevel: newReservesGallons,
        marketPrice: currentMarketPrice,
      };
      const prevHistory = prev.fuelConsumptionHistory || [];
      // Keep last 60 entries
      const newHistory = [...prevHistory, historyEntry].slice(-60);

      return {
        ...prev,
        date: newDate,
        cash: newCash,
        fuelReserves: updatedFuelReserves,
        fuelConsumptionHistory: newHistory,
      };
    });
  };

  const [savedConfigurations, setSavedConfigurations] = useState<SavedConfiguration[]>(() => {
    const savedConfigs = localStorage.getItem('savedConfigurations');
    if (savedConfigs) {
      try {
        return JSON.parse(savedConfigs);
      } catch (err) {
        console.error('Error parsing saved configurations:', err);
        return [];
      }
    }
    return [];
  });

  const saveConfiguration = (config: SavedConfiguration) => {
    setSavedConfigurations(prev => {
      const newConfigs = [...prev, config];
      localStorage.setItem('savedConfigurations', JSON.stringify(newConfigs));
      return newConfigs;
    });
  };

  const deleteConfiguration = (id: string) => {
    setSavedConfigurations(prev => {
      const newConfigs = prev.filter(c => c.id !== id);
      localStorage.setItem('savedConfigurations', JSON.stringify(newConfigs));
      return newConfigs;
    });
  };

  const getConfigurationsForAircraft = (aircraftModel: string) => {
    return savedConfigurations.filter(c => c.aircraftModel === aircraftModel);
  };

  const [ifsProfiles, setIFSProfiles] = useState<IFSProfile[]>(() => {
    const savedProfiles = localStorage.getItem('ifsProfiles');
    if (savedProfiles) {
      try {
        return JSON.parse(savedProfiles);
      } catch (err) {
        console.error('Error parsing IFS profiles:', err);
        return [];
      }
    }
    return [];
  });

  const saveIFSProfile = (profile: IFSProfile) => {
    setIFSProfiles(prev => {
      // Check if updating existing profile
      const existingIndex = prev.findIndex(p => p.id === profile.id);
      let newProfiles;
      
      if (existingIndex >= 0) {
        // Update existing profile
        newProfiles = [...prev];
        newProfiles[existingIndex] = profile;
      } else {
        // Add new profile
        newProfiles = [...prev, profile];
      }
      
      localStorage.setItem('ifsProfiles', JSON.stringify(newProfiles));
      return newProfiles;
    });
  };

  const deleteIFSProfile = (id: string) => {
    setIFSProfiles(prev => {
      const newProfiles = prev.filter(p => p.id !== id);
      localStorage.setItem('ifsProfiles', JSON.stringify(newProfiles));
      return newProfiles;
    });
  };

  const [weatherImpactReport, setWeatherImpactReport] = useState<WeatherImpactReport>({
    turn: 0,
    date: { day: 1, month: 1, year: 2020 },
    affectedAirports: [],
    totalDelays: 0,
    totalCancellations: 0,
    totalFinancialLoss: 0,
    notifications: [],
    flightStatuses: [],
    severeWeatherAirports: [],
  });
  const [weatherNotifications, setWeatherNotifications] = useState<WeatherNotification[]>([]);

  const [aircraftLifespanEvents, setAircraftLifespanEvents] = useState<AircraftLifespanEvent[]>([]);

  const [worldNews, setWorldNews] = useState<WorldNewsItem[]>([]);

  const [fuelPriceData, setFuelPriceData] = useState<FuelPriceData>(() => {
    const savedFuelPrice = localStorage.getItem('fuelPriceData');
    if (savedFuelPrice) {
      try {
        return JSON.parse(savedFuelPrice);
      } catch (err) {
        console.error('Error parsing fuel price data:', err);
        return initializeFuelPrice();
      }
    }
    return initializeFuelPrice();
  });

  const handleFuelPriceUpdate = () => {
    const currentTurn = 0; // TODO: Track turn number properly
    const result = updateFuelPrice(fuelPriceData, currentTurn, gameState.date);
    
    setFuelPriceData(result.fuelPriceData);
    localStorage.setItem('fuelPriceData', JSON.stringify(result.fuelPriceData));
    
    // Generate news if there's a significant change
    if (result.hasSignificantChange && result.newsType !== 'none') {
      const news = createFuelPriceNews(
        result.fuelPriceData.priceChange,
        result.fuelPriceData.previousPrice,
        result.fuelPriceData.currentPrice,
        {},
        gameState.date,
        currentTurn,
        'en' // TODO: Get from language context
      );
      setWorldNews(prev => [news, ...prev]);
    }
  };

  const buyFuel = (gallons: number) => {
    const hubs = gameState.hubs || [];
    const depotCapacity = getFuelDepotCapacity(hubs);
    const currentReserves = gameState.fuelReserves?.currentGallons || 0;
    const availableCapacity = depotCapacity - currentReserves;
    
    if (depotCapacity <= 0) {
      return { success: false, totalCost: 0, discountPercent: 0, message: 'No fuel depot built. Build a Fuel Depot in your hub first.' };
    }
    if (gallons <= 0) {
      return { success: false, totalCost: 0, discountPercent: 0, message: 'Invalid amount of fuel' };
    }
    if (gallons > availableCapacity) {
      return { success: false, totalCost: 0, discountPercent: 0, message: `Exceeds depot capacity. Available space: ${availableCapacity.toLocaleString()} gal` };
    }

    const { discountPercent, discountedPrice } = getFuelDepotDiscount(gallons, depotCapacity);
    const pricePerGallon = discountedPrice(fuelPriceData.currentPrice);
    const totalCost = gallons * pricePerGallon;

    if (totalCost > gameState.cash) {
      return { success: false, totalCost: 0, discountPercent: 0, message: 'Insufficient funds' };
    }

    // Calculate new weighted average purchase price
    const oldGallons = currentReserves;
    const oldAvgPrice = gameState.fuelReserves?.avgPurchasePrice || 0;
    const newTotalGallons = oldGallons + gallons;
    const newAvgPrice = newTotalGallons > 0
      ? (oldGallons * oldAvgPrice + gallons * pricePerGallon) / newTotalGallons
      : pricePerGallon;

    setGameState(prev => ({
      ...prev,
      cash: prev.cash - totalCost,
      fuelReserves: {
        currentGallons: newTotalGallons,
        totalCapacity: depotCapacity,
        avgPurchasePrice: newAvgPrice,
      },
    }));

    return { success: true, totalCost, discountPercent, message: `Purchased ${gallons.toLocaleString()} gallons at $${pricePerGallon.toFixed(2)}/gal` };
  };

  const consumeFuel = (gallons: number) => {
    setGameState(prev => {
      const currentReserves = prev.fuelReserves?.currentGallons || 0;
      if (currentReserves <= 0) return prev; // No own fuel to consume
      const consumed = Math.min(gallons, currentReserves);
      return {
        ...prev,
        fuelReserves: {
          ...prev.fuelReserves!,
          currentGallons: currentReserves - consumed,
        },
      };
    });
  };

  return (
    <GameContext.Provider value={{ 
      gameState, 
      updateGameState, 
      advanceDay, 
      isLoggedIn, 
      isAuthenticated,
      currentUser,
      login, 
      authenticate,
      logout, 
      logoutAccount,
      playerRoutes: mockPlayerRoutes,
      savedConfigurations,
      saveConfiguration,
      deleteConfiguration,
      getConfigurationsForAircraft,
      ifsProfiles,
      saveIFSProfile,
      deleteIFSProfile,
      weatherImpactReport,
      weatherNotifications,
      aircraftLifespanEvents,
      worldNews,
      fuelPriceData,
      updateFuelPrice: handleFuelPriceUpdate,
      buyFuel,
      consumeFuel
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    // During hot reload or if component is rendered outside of provider,
    // return mock context to prevent errors
    console.warn('useGame called outside of GameProvider - using mock context');
    
    // Return a mock context with safe defaults
    return {
      gameState: {
        server: '',
        cash: 0,
        date: { day: 1, month: 1, year: 2000 },
        airline: {
          name: '',
          iata: '',
          icao: '',
          logo: '',
          hubAirport: ''
        },
        reputation: 0,
        totalPassengers: 0,
        dailyProfit: 0,
        dailyExpenses: 0,
        savedSeatConfigurations: [],
        fleet: [],
        routes: [],
      },
      isLoggedIn: false,
      isAuthenticated: false,
      currentUser: null,
      savedConfigurations: [],
      ifsProfiles: [],
      playerRoutes: [],
      updateGameState: () => {},
      advanceDay: () => {},
      login: () => {},
      logout: () => {},
      logoutAccount: () => {},
      authenticate: () => false,
      saveConfiguration: () => {},
      deleteConfiguration: () => {},
      getConfigurationsForAircraft: () => [],
      saveIFSProfile: () => {},
      deleteIFSProfile: () => {},
      weatherImpactReport: {},
      weatherNotifications: [],
      aircraftLifespanEvents: [],
      worldNews: [],
      fuelPriceData: initializeFuelPrice(),
      updateFuelPrice: () => {},
      buyFuel: () => ({ success: false, totalCost: 0, discountPercent: 0, message: 'Error' }),
      consumeFuel: () => {}
    } as GameContextType;
  }
  return context;
}