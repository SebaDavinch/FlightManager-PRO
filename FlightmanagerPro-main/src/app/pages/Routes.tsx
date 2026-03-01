import { useEffect, useState } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { MapPin, Plane, DollarSign, TrendingUp, Plus, Grid, List, Search, SortAsc, SortDesc, Building2, ArrowUp, ArrowDown, X } from 'lucide-react';
import { RouteCard } from '../components/RouteCard';
import { RouteListItem } from '../components/RouteListItem';
import { RouteDetailsModal } from '../components/RouteDetailsModal';
import { AirportOverlay } from '../components/AirportOverlay';
import { EditRouteDialog } from '../components/EditRouteDialog';
import { NewRouteModal } from '../components/NewRouteModal';
import { RouteScheduleModal } from '../components/RouteScheduleModal';
import { airports } from '../data/gameData';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';

interface RouteData {
  id: string;
  from: string;
  to: string;
  distance: number;
  aircraftId?: string; // ID самолета из флота
  aircraftModel: string;
  
  // Route type: passenger or cargo
  routeType?: 'passenger' | 'cargo';
  
  // Цены для каждого класса (если класса нет в конфгурации, цена будет 0)
  pricing: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
  };
  
  // Спрос для каждого класса
  demand: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
  };
  
  // Load Factor (%) для каждого класса - показывает загрузку салона
  loadFactor?: {
    economy: number; // 0-100%
    premiumEconomy: number;
    business: number;
    firstClass: number;
    overall: number; // Общая загрузка
  };
  
  // Cargo route specific data
  cargo?: {
    capacity: number; // kg
    demand: number; // kg per week
    pricePerKg: number;
    loadFactor: number; // 0-100%
  };
  
  // DEPRECATED: старое поле для обратной совместимости
  ticketPrice?: number;
  demand?: number;
  
  dailyProfit: number;
  profit?: number;
  last_day?: number;
  last_month?: number;
  last_year?: number;
  slots_info?: any;
  classNames?: {
    first: string;
    business: string;
    premiumEconomy: string;
    economy: string;
  };
  assignedAircraft?: Array<{
    id: string;
    registration: string;
    model: string;
    layoutSummary: string;
  }>;
  status: 'active' | 'inactive';
  isNewRoute?: boolean; // Новый маршрут, ожидает расчета
}

interface AircraftSeatConfiguration {
  firstClass?: number;
  business?: number;
  premiumEconomy?: number;
  economy?: number;
  total?: number;
  classNames?: {
    first?: { name?: string };
    business?: { name?: string };
    premiumEconomy?: { name?: string };
    economy?: { name?: string };
  };
}

type SortOption = 'aircraft' | 'profit' | 'city' | 'distance';
type SortDirection = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';

export function Routes() {
  const [routes, setRoutes] = useState<RouteData[]>([
    {
      id: '1',
      from: 'JFK',
      to: 'LAX',
      distance: 3974,
      aircraftModel: 'Boeing 737',
      routeType: 'passenger',
      pricing: {
        economy: 150,
        premiumEconomy: 200,
        business: 300,
        firstClass: 500,
      },
      demand: {
        economy: 298,
        premiumEconomy: 100,
        business: 50,
        firstClass: 10,
      },
      loadFactor: {
        economy: 85,
        premiumEconomy: 72,
        business: 65,
        firstClass: 45,
        overall: 78,
      },
      dailyProfit: 52034,
      status: 'active',
    },
    {
      id: '2',
      from: 'JFK',
      to: 'LHR',
      distance: 5545,
      aircraftModel: 'Airbus A330-900',
      routeType: 'passenger',
      pricing: {
        economy: 200,
        premiumEconomy: 250,
        business: 400,
        firstClass: 600,
      },
      demand: {
        economy: 458,
        premiumEconomy: 150,
        business: 70,
        firstClass: 20,
      },
      loadFactor: {
        economy: 92,
        premiumEconomy: 88,
        business: 81,
        firstClass: 76,
        overall: 89,
      },
      dailyProfit: 86895,
      status: 'active',
      isNewRoute: true,
    },
    {
      id: '3',
      from: 'DME',
      to: 'LHR',
      distance: 2545,
      aircraftModel: 'Boeing 737',
      routeType: 'passenger',
      pricing: {
        economy: 150,
        premiumEconomy: 200,
        business: 300,
        firstClass: 500,
      },
      demand: {
        economy: 458,
        premiumEconomy: 100,
        business: 50,
        firstClass: 10,
      },
      loadFactor: {
        economy: 78,
        premiumEconomy: 68,
        business: 55,
        firstClass: 40,
        overall: 72,
      },
      dailyProfit: 14895,
      status: 'active',
    },
    {
      id: '4',
      from: 'JFK',
      to: 'CDG',
      distance: 5836,
      aircraftModel: 'Boeing 787-9',
      routeType: 'passenger',
      pricing: {
        economy: 200,
        premiumEconomy: 250,
        business: 400,
        firstClass: 600,
      },
      demand: {
        economy: 412,
        premiumEconomy: 150,
        business: 70,
        firstClass: 20,
      },
      loadFactor: {
        economy: 88,
        premiumEconomy: 82,
        business: 74,
        firstClass: 68,
        overall: 84,
      },
      dailyProfit: 75200,
      status: 'active',
    },
    {
      id: '5',
      from: 'HND',
      to: 'SIN',
      distance: 5328,
      aircraftModel: 'Airbus A350-900',
      routeType: 'passenger',
      pricing: {
        economy: 250,
        premiumEconomy: 300,
        business: 500,
        firstClass: 700,
      },
      demand: {
        economy: 520,
        premiumEconomy: 200,
        business: 100,
        firstClass: 30,
      },
      loadFactor: {
        economy: 95,
        premiumEconomy: 91,
        business: 87,
        firstClass: 82,
        overall: 92,
      },
      dailyProfit: 95400,
      status: 'active',
    },
    {
      id: '6',
      from: 'DXB',
      to: 'HKG',
      distance: 5982,
      aircraftModel: 'Boeing 777-300ER',
      routeType: 'passenger',
      pricing: {
        economy: 200,
        premiumEconomy: 250,
        business: 400,
        firstClass: 600,
      },
      demand: {
        economy: 445,
        premiumEconomy: 150,
        business: 70,
        firstClass: 20,
      },
      loadFactor: {
        economy: 86,
        premiumEconomy: 79,
        business: 72,
        firstClass: 63,
        overall: 81,
      },
      dailyProfit: 78650,
      status: 'active',
    },
    // Cargo route example
    {
      id: '7',
      from: 'HKG',
      to: 'LAX',
      distance: 11668,
      aircraftModel: 'Boeing 747-8F',
      routeType: 'cargo',
      pricing: {
        economy: 0,
        premiumEconomy: 0,
        business: 0,
        firstClass: 0,
      },
      demand: {
        economy: 0,
        premiumEconomy: 0,
        business: 0,
        firstClass: 0,
      },
      cargo: {
        capacity: 140000, // 140 tons
        demand: 98000, // 98 tons per week
        pricePerKg: 5.2,
        loadFactor: 70, // 70% loaded
      },
      dailyProfit: 51520,
      status: 'active',
    },
  ]);

  const [showNewRouteModal, setShowNewRouteModal] = useState(false);
  const [showRouteDetailsModal, setShowRouteDetailsModal] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<RouteData | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleRoute, setScheduleRoute] = useState<{ from: string; to: string; distance: number } | undefined>();
  const [sortBy, setSortBy] = useState<SortOption>('profit');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  // Airport Details Modal
  const [showAirportModal, setShowAirportModal] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState<typeof airports[0] | null>(null);

  // Mock aircraft fleet data
  const mockAircraft = [
    { id: '1', registration: 'VQ-BEL', manufacturer: 'Boeing', model: '737-800', status: 'available' as const },
    { id: '2', registration: 'VQ-BKT', manufacturer: 'Airbus', model: 'A320neo', status: 'available' as const },
    { id: '3', registration: 'RA-73025', manufacturer: 'Boeing', model: '777-300ER', status: 'assigned' as const },
    { id: '4', registration: 'VQ-BFY', manufacturer: 'Airbus', model: 'A350-900', status: 'available' as const },
    { id: '5', registration: 'EI-UNP', manufacturer: 'Boeing', model: '787-9', status: 'maintenance' as const },
    { id: '6', registration: 'VQ-BQH', manufacturer: 'Airbus', model: 'A330-900', status: 'available' as const },
  ];

  const hubAirport = airports.find(a => a.code === 'JFK');

  const normalizeSeatConfig = (value: any): AircraftSeatConfiguration | null => {
    if (!value) return null;
    if (typeof value === 'string') {
      try {
        return normalizeSeatConfig(JSON.parse(value));
      } catch {
        return null;
      }
    }
    if (typeof value !== 'object') return null;
    return {
      firstClass: Number(value.firstClass || value.first || 0),
      business: Number(value.business || 0),
      premiumEconomy: Number(value.premiumEconomy || value.premium || 0),
      economy: Number(value.economy || 0),
      total: Number(value.total || 0),
      classNames: value.classNames || undefined,
    };
  };

  const buildLayoutSummary = (config: AircraftSeatConfiguration | null) => {
    if (!config) return 'No layout';
    const labels = {
      first: config.classNames?.first?.name || 'First',
      business: config.classNames?.business?.name || 'Business',
      premiumEconomy: config.classNames?.premiumEconomy?.name || 'Premium Economy',
      economy: config.classNames?.economy?.name || 'Economy',
    };
    const parts: string[] = [];
    if ((config.firstClass || 0) > 0) parts.push(`${labels.first}: ${config.firstClass}`);
    if ((config.business || 0) > 0) parts.push(`${labels.business}: ${config.business}`);
    if ((config.premiumEconomy || 0) > 0) parts.push(`${labels.premiumEconomy}: ${config.premiumEconomy}`);
    if ((config.economy || 0) > 0) parts.push(`${labels.economy}: ${config.economy}`);
    return parts.length ? parts.join(' • ') : 'No layout';
  };

  useEffect(() => {
    let mounted = true;
    const loadRoutes = async () => {
      try {
        const currentAirlineRaw = localStorage.getItem('currentAirline');
        const currentServer = localStorage.getItem('currentServer');
        const currentAirline = currentAirlineRaw ? JSON.parse(currentAirlineRaw) : null;
        if (!currentAirline?.id) return;

        const query = new URLSearchParams({ world_id: String(currentServer || '') });
        const [routesResp, fleetResp, configsResp] = await Promise.all([
          fetch(`/api/v2/live-map?${query.toString()}`),
          fetch(`/api/v2/fleet?airline_id=${encodeURIComponent(String(currentAirline.id))}&world_id=${encodeURIComponent(String(currentServer || ''))}`),
          fetch(`/api/aircraft_configs?airlineId=${encodeURIComponent(String(currentAirline.id))}`),
        ]);

        if (!routesResp.ok) throw new Error(`Routes status ${routesResp.status}`);
        const data = await routesResp.json();
        const fleet = fleetResp.ok ? await fleetResp.json() : [];
        const configs = configsResp.ok ? await configsResp.json() : [];

        const configById = new Map<string, AircraftSeatConfiguration>();
        (configs || []).forEach((cfg: any) => {
          const config = normalizeSeatConfig(cfg.configuration || cfg.config || cfg.seat_configuration);
          if (cfg?.id && config) {
            configById.set(String(cfg.id), config);
          }
        });

        const filtered = (data?.routes || []).filter((r: any) => String(r.airline_id) === String(currentAirline.id));

        const mapped: RouteData[] = filtered.map((route: any) => {
          const fromAirport = airports.find(a => a.code === route.origin);
          const toAirport = airports.find(a => a.code === route.destination);
          const distance = fromAirport && toAirport
            ? Math.round(Math.sqrt(
                Math.pow(fromAirport.lat - toAirport.lat, 2) +
                Math.pow(fromAirport.lng - toAirport.lng, 2)
              ) * 111)
            : 0;

          const demandEconomy = Number(route.demand || 0);
          const routeProfit = Number(route.profit || 0);
          const lastDay = Number(route.last_day || 0);
          const lastMonth = Number(route.last_month || 0);
          const lastYear = Number(route.last_year || 0);
          const awaitingCalculation = routeProfit === 0 && lastDay === 0 && lastMonth === 0 && lastYear === 0;

          const assignedFleet = (fleet || []).filter((aircraft: any) =>
            String(aircraft.route || aircraft.current_route || '') === String(route.id)
          );

          const assignedAircraft = assignedFleet.map((aircraft: any) => {
            const inlineConfig = normalizeSeatConfig(aircraft.seat_configuration || aircraft.seatConfig);
            const linkedConfigId = String(aircraft.configId || aircraft.aircraft_config_id || aircraft.seat_config_id || '');
            const linkedConfig = linkedConfigId ? configById.get(linkedConfigId) : null;
            const chosenConfig = inlineConfig || linkedConfig || null;

            return {
              id: String(aircraft.id),
              registration: String(aircraft.registration || 'N/A'),
              model: String(aircraft.model_name || route.aircraft_type || 'Aircraft'),
              layoutSummary: buildLayoutSummary(chosenConfig),
              config: chosenConfig,
            };
          });

          const primaryConfig = assignedAircraft.find((aircraft: any) => aircraft.config)?.config as AircraftSeatConfiguration | undefined;

          const classNames = {
            first: primaryConfig?.classNames?.first?.name || 'First Class',
            business: primaryConfig?.classNames?.business?.name || 'Business Class',
            premiumEconomy: primaryConfig?.classNames?.premiumEconomy?.name || 'Premium Economy',
            economy: primaryConfig?.classNames?.economy?.name || 'Economy',
          };

          const totalDemand = Number(route.demand || 0);
          const configuredTotal = Math.max(1,
            Number(primaryConfig?.firstClass || 0) +
            Number(primaryConfig?.business || 0) +
            Number(primaryConfig?.premiumEconomy || 0) +
            Number(primaryConfig?.economy || 0)
          );

          const configuredDemand = primaryConfig
            ? {
                firstClass: Math.round((totalDemand * Number(primaryConfig.firstClass || 0)) / configuredTotal),
                business: Math.round((totalDemand * Number(primaryConfig.business || 0)) / configuredTotal),
                premiumEconomy: Math.round((totalDemand * Number(primaryConfig.premiumEconomy || 0)) / configuredTotal),
                economy: Math.max(0, totalDemand - Math.round((totalDemand * Number(primaryConfig.firstClass || 0)) / configuredTotal) - Math.round((totalDemand * Number(primaryConfig.business || 0)) / configuredTotal) - Math.round((totalDemand * Number(primaryConfig.premiumEconomy || 0)) / configuredTotal)),
              }
            : {
                economy: totalDemand,
                premiumEconomy: Math.round(totalDemand * 0.2),
                business: Math.round(totalDemand * 0.1),
                firstClass: Math.round(totalDemand * 0.05),
              };

          const aircraftModel = assignedAircraft.length
            ? assignedAircraft.map((aircraft: any) => aircraft.model).join(', ')
            : String(route.aircraft_type || 'Unassigned');

          return {
            id: String(route.id),
            from: String(route.origin || ''),
            to: String(route.destination || ''),
            distance,
            aircraftModel,
            routeType: 'passenger',
            pricing: {
              economy: 120,
              premiumEconomy: 180,
              business: 320,
              firstClass: 520,
            },
            demand: configuredDemand,
            dailyProfit: lastDay || routeProfit,
            profit: routeProfit,
            last_day: lastDay,
            last_month: lastMonth,
            last_year: lastYear,
            slots_info: route.slots_info || {},
            classNames,
            assignedAircraft: assignedAircraft.map((aircraft: any) => ({
              id: aircraft.id,
              registration: aircraft.registration,
              model: aircraft.model,
              layoutSummary: aircraft.layoutSummary,
            })),
            status: 'active',
            isNewRoute: awaitingCalculation,
          };
        });

        if (!mounted) return;
        if (mapped.length > 0) {
          setRoutes(mapped);
        }
      } catch (error) {
        console.error('Failed to load routes from backend', error);
      }
    };

    loadRoutes();
    return () => {
      mounted = false;
    };
  }, []);

  const getAirportInfo = (code: string) => {
    return airports.find(a => a.code === code);
  };

  const handleCreateRoute = (from: string, to: string, routeType?: 'passenger' | 'cargo') => {
    (async () => {
      try {
        const currentAirlineRaw = localStorage.getItem('currentAirline');
        const currentServer = localStorage.getItem('currentServer');
        const currentAirline = currentAirlineRaw ? JSON.parse(currentAirlineRaw) : null;
        const payload = {
          world_id: currentServer,
          airline_id: currentAirline?.id,
          origin: from,
          destination: to,
          flights_per_day: 1,
          price: routeType === 'cargo' ? 3 : 120,
          seats: routeType === 'cargo' ? 0 : 180,
          demand: routeType === 'cargo' ? 80 : 150,
          notes: routeType === 'cargo' ? 'Cargo route' : 'Passenger route',
        };
        const r = await fetch('/api/v2/routes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!r.ok) {
          const errText = await r.text();
          throw new Error(errText || 'Failed to create route');
        }
        const created = await r.json();
        setRoutes((prev) => [
          {
            id: String(created.id),
            from,
            to,
            distance: 0,
            aircraftModel: 'Unassigned',
            routeType: routeType || 'passenger',
            pricing: { economy: Number(created.price || 0), premiumEconomy: 0, business: 0, firstClass: 0 },
            demand: { economy: Number(created.demand || 0), premiumEconomy: 0, business: 0, firstClass: 0 },
            dailyProfit: 0,
            status: 'active',
            isNewRoute: true,
          },
          ...prev,
        ]);
        toast.success(`${routeType === 'cargo' ? 'Cargo' : 'Passenger'} route created: ${from} → ${to}`);
      } catch (err: any) {
        toast.error('Route creation failed', { description: String(err?.message || err) });
      }
    })();
  };

  const handleSort = (option: SortOption) => {
    if (sortBy === option) {
      // Toggle direction if clicking the same option
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new sort option with default direction
      setSortBy(option);
      setSortDirection(option === 'profit' || option === 'distance' ? 'desc' : 'asc');
    }
  };

  // Filter routes by search query
  const filteredRoutes = routes.filter((route) => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    const fromAirport = getAirportInfo(route.from);
    const toAirport = getAirportInfo(route.to);
    
    return (
      route.from.toLowerCase().includes(query) ||
      route.to.toLowerCase().includes(query) ||
      fromAirport?.city.toLowerCase().includes(query) ||
      toAirport?.city.toLowerCase().includes(query) ||
      fromAirport?.name.toLowerCase().includes(query) ||
      toAirport?.name.toLowerCase().includes(query)
    );
  });

  const sortedRoutes = [...filteredRoutes].sort((a, b) => {
    let compareValue = 0;
    
    switch (sortBy) {
      case 'aircraft':
        compareValue = a.aircraftModel.localeCompare(b.aircraftModel);
        break;
      case 'profit':
        compareValue = a.dailyProfit - b.dailyProfit;
        break;
      case 'city':
        compareValue = a.from.localeCompare(b.from);
        break;
      case 'distance':
        compareValue = a.distance - b.distance;
        break;
    }
    
    return sortDirection === 'asc' ? compareValue : -compareValue;
  });

  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header с градиентным фоном */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-cyan-500/20 p-8">
        {/* Анимированный фон */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5 animate-pulse" />
        
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Flight Routes
            </h1>
            <p className="text-gray-300 mt-2">Manage your route network and optimize profitability</p>
          </div>
          <Button 
            className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 shadow-lg shadow-cyan-500/20" 
            onClick={() => navigate('/route-creator')}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Route
          </Button>
        </div>
      </div>

      {/* Route Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20 p-4 hover:from-cyan-500/20 hover:to-blue-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-cyan-300">Active Routes</p>
              <p className="text-2xl font-bold text-white mt-1">{routes.length}</p>
            </div>
            <div className="bg-cyan-500/20 p-3 rounded-xl">
              <MapPin className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/20 p-4 hover:from-blue-500/20 hover:to-indigo-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-300">Total Distance</p>
              <p className="text-2xl font-bold text-white mt-1">
                {routes.reduce((sum, r) => sum + r.distance, 0).toLocaleString()} km
              </p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-xl">
              <Plane className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 p-4 hover:from-green-500/20 hover:to-emerald-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-300">Daily Revenue</p>
              <p className="text-2xl font-bold text-white mt-1">
                ${routes.reduce((sum, r) => sum + r.dailyProfit, 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-xl">
              <DollarSign className="w-8 h-8 text-green-400" />
            </div>
          </div>
        </Card>

        <Card 
          className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 p-4 hover:from-purple-500/20 hover:to-pink-500/20 transition-all duration-300 cursor-pointer"
          onClick={() => {
            const jfk = airports.find(a => a.code === 'JFK');
            if (jfk) {
              setSelectedAirport(jfk);
              setShowAirportModal(true);
            }
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-300">Hub Airport</p>
              <p className="text-2xl font-bold text-white mt-1">JFK</p>
              <p className="text-xs text-gray-400 mt-1">Click for 2D view</p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-xl">
              <Building2 className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Active Routes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white">Active Routes</h3>
          
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by city or airport code"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#0f1420] border border-[#1a1f2e] rounded-lg pl-10 pr-10 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 w-72"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort Controls */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Sort by:</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('aircraft')}
                  className={`${
                    sortBy === 'aircraft' 
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <Plane className="w-4 h-4 mr-1.5" />
                  Aircraft
                  {sortBy === 'aircraft' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('profit')}
                  className={`${
                    sortBy === 'profit' 
                      ? 'bg-green-500/20 border-green-500 text-green-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <DollarSign className="w-4 h-4 mr-1.5" />
                  Profit
                  {sortBy === 'profit' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('city')}
                  className={`${
                    sortBy === 'city' 
                      ? 'bg-purple-500/20 border-purple-500 text-purple-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <MapPin className="w-4 h-4 mr-1.5" />
                  City
                  {sortBy === 'city' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('distance')}
                  className={`${
                    sortBy === 'distance' 
                      ? 'bg-blue-500/20 border-blue-500 text-blue-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 mr-1.5" />
                  Distance
                  {sortBy === 'distance' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode('grid')}
                className={`${
                  viewMode === 'grid' 
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                    : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                }`}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode('list')}
                className={`${
                  viewMode === 'list' 
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                    : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                }`}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Search Results Info */}
        {searchQuery && (
          <div className="mb-4 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg flex items-center justify-between">
            <p className="text-sm text-cyan-300">
              Found <span className="font-bold">{sortedRoutes.length}</span> route{sortedRoutes.length !== 1 ? 's' : ''} matching "{searchQuery}"
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Clear search
            </button>
          </div>
        )}
        
        {/* View Mode: Grid (Красивые карточки) */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sortedRoutes.map((route) => {
              const fromAirport = getAirportInfo(route.from);
              const toAirport = getAirportInfo(route.to);
              
              if (!fromAirport || !toAirport) return null;
              
              return (
                <RouteCard
                  key={route.id}
                  route={route}
                  fromAirport={fromAirport}
                  toAirport={toAirport}
                  onViewDetails={() => {
                    setSelectedRoute(route);
                    setShowRouteDetailsModal(true);
                  }}
                  onOptimize={() => {
                    toast.success(`Route ${route.id} optimized!`);
                  }}
                />
              );
            })}
          </div>
        )}

        {/* View Mode: List (Компактный список) */}
        {viewMode === 'list' && (
          <div className="space-y-3">
            {sortedRoutes.map((route) => {
              const fromAirport = getAirportInfo(route.from);
              const toAirport = getAirportInfo(route.to);
              
              if (!fromAirport || !toAirport) return null;
              
              return (
                <RouteListItem
                  key={route.id}
                  route={route}
                  fromAirport={fromAirport}
                  toAirport={toAirport}
                  onViewDetails={() => {
                    setSelectedRoute(route);
                    setShowRouteDetailsModal(true);
                  }}
                  onOptimize={() => {
                    toast.success(`Route ${route.id} optimized!`);
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Advanced Schedule Builder */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Advanced Schedule Builder</h3>
            <p className="text-sm text-gray-400">Configure and save weekly slots directly to route schedule</p>
          </div>
          <Button 
            className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
            onClick={() => {
              const targetRoute = sortedRoutes[0] || routes[0];
              if (!targetRoute?.id) {
                toast.error('No routes found. Create a route first.');
                return;
              }
              navigate(`/flight-schedule-builder?route=${encodeURIComponent(targetRoute.id)}&mode=advanced`);
            }}
          >
            Open Advanced Builder
          </Button>
        </div>
      </Card>

      {/* New Route Modal */}
      <NewRouteModal
        open={showNewRouteModal}
        onOpenChange={setShowNewRouteModal}
        onCreateRoute={handleCreateRoute}
      />

      {/* Route Details Modal */}
      <RouteDetailsModal
        open={showRouteDetailsModal}
        onClose={() => setShowRouteDetailsModal(false)}
        route={selectedRoute}
        onEdit={(id) => {
          toast.info(`Editing route ${id}`);
          setShowRouteDetailsModal(false);
        }}
        onOptimize={(id) => {
          toast.success(`Route ${id} optimized!`);
        }}
        onDelete={(id) => {
          toast.success(`Route ${id} deleted!`);
          setShowRouteDetailsModal(false);
        }}
      />
      
      {/* Airport Details Modal */}
      <AirportOverlay
        open={showAirportModal}
        onOpenChange={setShowAirportModal}
        airport={selectedAirport}
        playerRoutes={selectedAirport ? routes.filter(r => r.from === selectedAirport.code || r.to === selectedAirport.code).length : 0}
      />
      
      {/* Route Schedule Modal */}
      <RouteScheduleModal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        route={scheduleRoute}
        availableAircraft={mockAircraft}
        onSave={(schedule) => {
          console.log('Schedule created:', schedule);
          toast.success('Flight schedule created!');
          setShowScheduleModal(false);
        }}
      />
    </div>
  );
}