import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { DroppableTimelineDay } from '../components/DroppableTimelineDay';
import { 
  ArrowLeft, 
  Plane, 
  Clock, 
  Calendar,
  Plus,
  Trash2,
  Save,
  AlertCircle,
  Info,
  MapPin,
  CheckSquare,
  Square,
  Copy,
  MoveHorizontal,
  Palette,
  Repeat,
  X,
  ArrowRightLeft,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';

interface FlightBlock {
  id: string;
  from: string;
  to: string;
  day: number; // 0-6 (Пн-Вс)
  startTime: number; // минуты от начала дня (0-1440)
  flightDuration: number; // минуты
  turnaroundTime: number; // минуты
  color: string;
  isRepositionFlight?: boolean; // ✈️ Перегоночный рейс
}

interface RouteInfo {
  from: string;
  to: string;
  distance: number;
  flightTime: number; // минуты
  isRepositionFlight?: boolean; // ✈️ Перегоночный рейс
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const PIXELS_PER_HOUR = 60;
const TURNAROUND_TIME = 45; // минуты

// Цвета для разных маршрутов
const ROUTE_COLORS = [
  '#06b6d4', // cyan
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // emerald
  '#3b82f6', // blue
];

export function FlightScheduleBuilder() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const routeIdFromQuery = searchParams.get('route');
  const modeFromQuery = searchParams.get('mode');
  
  // Получаем данные из route state
  const fallbackAircraft = {
      id: '1',
      registration: 'VQ-BEL',
      manufacturer: 'Boeing',
      model: '737-800',
    };
  const fallbackRoute = {
      id: routeIdFromQuery || 'demo-route',
      from: 'UUDD',
      to: 'ULLI',
      distance: 635,
      flightTime: 90, // 1.5 часа
      slots_info: {},
    };

  const stateAircraft = location.state?.aircraft;
  const stateRoute = location.state?.route;
  const [aircraft, setAircraft] = useState<any>(stateAircraft || fallbackAircraft);
  const [route, setRoute] = useState<any>(stateRoute || fallbackRoute);

  const [mode, setMode] = useState<'simple' | 'advanced' | null>(
    modeFromQuery === 'advanced' || !!routeIdFromQuery ? 'advanced' : null
  );
  const [flightBlocks, setFlightBlocks] = useState<FlightBlock[]>([]);
  const [selectedDay, setSelectedDay] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ day: number; time: number } | null>(null);
  
  // New States for Reverse/Smart Build
  const [isReturnFlight, setIsReturnFlight] = useState(false); // false = Outbound (A->B), true = Inbound (B->A)
  const [autoReturn, setAutoReturn] = useState(false); // Smart Pair

  // Bulk Edit States
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedFlights, setSelectedFlights] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const loadedFromSlotsRef = useRef(false);

  const hydrateBlocksFromSlots = useCallback((slotsInfo: any) => {
    if (!slotsInfo || loadedFromSlotsRef.current) return;
    const flights = Array.isArray(slotsInfo?.flights) ? slotsInfo.flights : [];
    if (!flights.length) return;

    const hydrated: FlightBlock[] = flights.map((flight: any, index: number) => {
      const fromCode = String(flight.from || route.from || '');
      const toCode = String(flight.to || route.to || '');
      const day = Number.isFinite(Number(flight.day)) ? Number(flight.day) : 0;
      const departureTime = Number.isFinite(Number(flight.departureTime)) ? Number(flight.departureTime) : 0;
      const flightDuration = Number.isFinite(Number(flight.flightDuration)) ? Number(flight.flightDuration) : Number(route.flightTime || 90);
      const turnaroundTime = Number.isFinite(Number(flight.turnaroundTime)) ? Number(flight.turnaroundTime) : TURNAROUND_TIME;

      return {
        id: String(flight.id || `${Date.now()}-${index}`),
        from: fromCode,
        to: toCode,
        day: Math.max(0, Math.min(6, day)),
        startTime: Math.max(0, Math.min(1439, departureTime)),
        flightDuration,
        turnaroundTime,
        color: String(flight.color || ROUTE_COLORS[index % ROUTE_COLORS.length]),
        isRepositionFlight: !!flight.isRepositionFlight,
      };
    });

    setFlightBlocks(hydrated);
    loadedFromSlotsRef.current = true;
  }, [route.from, route.to, route.flightTime]);

  useEffect(() => {
    const routeId = routeIdFromQuery || stateRoute?.id;
    if (!routeId) {
      hydrateBlocksFromSlots(stateRoute?.slots_info);
      return;
    }

    let cancelled = false;

    const loadRouteContext = async () => {
      try {
        const currentAirlineRaw = localStorage.getItem('currentAirline');
        const currentServer = localStorage.getItem('currentServer');
        const currentAirline = currentAirlineRaw ? JSON.parse(currentAirlineRaw) : null;
        if (!currentAirline?.id) return;

        const query = new URLSearchParams({
          airline_id: String(currentAirline.id),
        });
        if (currentServer) query.set('world_id', currentServer);

        const [routesResponse, fleetResponse] = await Promise.all([
          fetch(`/api/v2/routes?${query.toString()}`),
          fetch(`/api/v2/fleet?${query.toString()}`),
        ]);

        if (!routesResponse.ok) {
          throw new Error(`Failed to load routes (${routesResponse.status})`);
        }

        const routesPayload = await routesResponse.json();
        const fleetPayload = fleetResponse.ok ? await fleetResponse.json() : [];

        const routeRecord = (Array.isArray(routesPayload) ? routesPayload : []).find(
          (item: any) => String(item.id) === String(routeId)
        );

        if (!routeRecord || cancelled) return;

        const distance = Number(routeRecord.distance_km || routeRecord.distance || stateRoute?.distance || 0);
        const estimatedFlightTime = Number(
          routeRecord.flight_time_minutes || routeRecord.flightTime || (distance > 0 ? Math.round((distance / 800) * 60) : stateRoute?.flightTime || 90)
        );

        setRoute((prev: any) => ({
          ...prev,
          ...stateRoute,
          id: String(routeRecord.id),
          from: String(routeRecord.origin || routeRecord.from || prev.from || ''),
          to: String(routeRecord.destination || routeRecord.to || prev.to || ''),
          distance,
          flightTime: estimatedFlightTime,
          slots_info: routeRecord.slots_info || stateRoute?.slots_info || {},
        }));

        const assignedFleet = (Array.isArray(fleetPayload) ? fleetPayload : []).filter(
          (aircraftItem: any) => String(aircraftItem.route || aircraftItem.current_route || '') === String(routeRecord.id)
        );

        const primaryAircraft = assignedFleet[0];
        if (primaryAircraft) {
          setAircraft((prev: any) => ({
            ...prev,
            id: String(primaryAircraft.id || prev.id),
            registration: String(primaryAircraft.registration || prev.registration || 'N/A'),
            manufacturer: String(primaryAircraft.manufacturer || prev.manufacturer || 'Aircraft'),
            model: String(primaryAircraft.model_name || prev.model || 'Unknown Model'),
          }));
        }

        hydrateBlocksFromSlots(routeRecord.slots_info || stateRoute?.slots_info);
      } catch (error) {
        console.error('Failed to load schedule builder route context', error);
        hydrateBlocksFromSlots(stateRoute?.slots_info);
      }
    };

    loadRouteContext();
    return () => {
      cancelled = true;
    };
  }, [routeIdFromQuery, stateRoute?.id, stateRoute?.slots_info, stateRoute, hydrateBlocksFromSlots]);

  // Конвертация минут в HH:MM
  const minutesToTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  // Расчет позиции блока
  const getBlockStyle = (block: FlightBlock, dayIndex: number) => {
    if (block.day !== dayIndex) return null;
    
    const top = (block.startTime / 60) * PIXELS_PER_HOUR;
    const totalDuration = block.flightDuration + block.turnaroundTime;
    const height = (totalDuration / 60) * PIXELS_PER_HOUR;
    
    return {
      top: `${top}px`,
      height: `${height}px`,
      background: block.color,
    };
  };

  // Проверка конфликтов
  const hasConflict = (day: number, startTime: number, duration: number) => {
    const endTime = startTime + duration;
    
    return flightBlocks.some(block => {
      if (block.day !== day) return false;
      
      const blockEnd = block.startTime + block.flightDuration + block.turnaroundTime;
      
      return (
        (startTime >= block.startTime && startTime < blockEnd) ||
        (endTime > block.startTime && endTime <= blockEnd) ||
        (startTime <= block.startTime && endTime >= blockEnd)
      );
    });
  };

  // Добавление рейса
  const handleAddFlight = (day: number, startTime: number) => {
    const primaryDuration = route.flightTime;
    const primaryTotalDuration = primaryDuration + TURNAROUND_TIME;
    
    // Determine primary flight details based on direction
    const primaryFrom = isReturnFlight ? route.to : route.from;
    const primaryTo = isReturnFlight ? route.from : route.to;
    
    // 1. Check Primary Conflict
    if (hasConflict(day, startTime, primaryTotalDuration)) {
      toast.error('Time slot conflict detected!');
      return;
    }

    const newBlocks: FlightBlock[] = [];

    // Create Primary Block
    const primaryBlock: FlightBlock = {
      id: Date.now().toString(),
      from: primaryFrom,
      to: primaryTo,
      day,
      startTime,
      flightDuration: primaryDuration,
      turnaroundTime: TURNAROUND_TIME,
      color: ROUTE_COLORS[flightBlocks.length % ROUTE_COLORS.length],
      isRepositionFlight: route.isRepositionFlight,
    };
    newBlocks.push(primaryBlock);

    // 2. Handle Auto-Return (Smart Pair)
    if (autoReturn) {
      // Return starts after primary lands + turnaround
      const returnStartTime = startTime + primaryTotalDuration;
      let returnDay = day;
      let finalReturnStartTime = returnStartTime;

      // Handle day wrap
      if (returnStartTime >= 24 * 60) {
        returnDay = (day + 1) % 7;
        finalReturnStartTime = returnStartTime - 24 * 60;
      }
      
      // Check Return Conflict
      if (hasConflict(returnDay, finalReturnStartTime, primaryTotalDuration)) {
        toast.warning('Primary flight added, but return flight blocked by conflict!');
      } else {
        const returnBlock: FlightBlock = {
          id: (Date.now() + 1).toString(),
          from: primaryTo,
          to: primaryFrom,
          day: returnDay,
          startTime: finalReturnStartTime,
          flightDuration: primaryDuration,
          turnaroundTime: TURNAROUND_TIME,
          color: ROUTE_COLORS[(flightBlocks.length + 1) % ROUTE_COLORS.length],
          isRepositionFlight: route.isRepositionFlight,
        };
        newBlocks.push(returnBlock);
      }
    }

    setFlightBlocks(prev => [...prev, ...newBlocks]);
    
    if (newBlocks.length === 2) {
      toast.success(`Round trip added: ${primaryFrom}↔${primaryTo}`);
    } else {
      toast.success(`Flight added: ${primaryFrom}→${primaryTo}`);
    }
  };

  // Удаление рейса
  const handleDeleteFlight = (id: string) => {
    setFlightBlocks(flightBlocks.filter(b => b.id !== id));
    toast.success('Flight removed');
  };

  // Toggle selection mode
  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedFlights([]);
    setShowBulkActions(false);
  };

  // Toggle flight selection
  const toggleFlightSelection = (id: string) => {
    setSelectedFlights(prev => 
      prev.includes(id) 
        ? prev.filter(fid => fid !== id)
        : [...prev, id]
    );
  };

  // Select all flights
  const selectAllFlights = () => {
    setSelectedFlights(flightBlocks.map(f => f.id));
  };

  // Deselect all flights
  const deselectAllFlights = () => {
    setSelectedFlights([]);
  };

  // Bulk delete selected flights
  const bulkDeleteFlights = () => {
    setFlightBlocks(flightBlocks.filter(b => !selectedFlights.includes(b.id)));
    toast.success(`${selectedFlights.length} flight${selectedFlights.length > 1 ? 's' : ''} deleted`);
    setSelectedFlights([]);
    setSelectionMode(false);
    setShowBulkActions(false);
  };

  // Bulk duplicate selected flights to next day
  const bulkDuplicateFlights = () => {
    const newFlights: FlightBlock[] = [];
    const selectedBlocks = flightBlocks.filter(b => selectedFlights.includes(b.id));

    selectedBlocks.forEach(block => {
      const nextDay = (block.day + 1) % 7;
      const newBlock: FlightBlock = {
        ...block,
        id: Date.now().toString() + Math.random().toString(),
        day: nextDay,
      };

      // Check for conflicts
      if (!hasConflict(nextDay, block.startTime, block.flightDuration + block.turnaroundTime)) {
        newFlights.push(newBlock);
      }
    });

    if (newFlights.length > 0) {
      setFlightBlocks([...flightBlocks, ...newFlights]);
      toast.success(`${newFlights.length} flight${newFlights.length > 1 ? 's' : ''} duplicated`);
    } else {
      toast.error('Cannot duplicate: Time conflicts detected');
    }

    setSelectedFlights([]);
    setSelectionMode(false);
    setShowBulkActions(false);
  };

  // Bulk shift time (+/- hours)
  const bulkShiftTime = (hours: number) => {
    const shiftMinutes = hours * 60;
    const updatedBlocks: FlightBlock[] = [];
    let hasError = false;

    selectedFlights.forEach(id => {
      const block = flightBlocks.find(b => b.id === id);
      if (!block) return;

      const newStartTime = block.startTime + shiftMinutes;

      // Check boundaries
      if (newStartTime < 0 || newStartTime + block.flightDuration + block.turnaroundTime > 24 * 60) {
        hasError = true;
        return;
      }

      updatedBlocks.push({
        ...block,
        startTime: newStartTime,
      });
    });

    if (hasError) {
      toast.error('Some flights cannot be shifted: Out of bounds');
      return;
    }

    // Update flights
    setFlightBlocks(flightBlocks.map(b => {
      const updated = updatedBlocks.find(ub => ub.id === b.id);
      return updated || b;
    }));

    toast.success(`${updatedBlocks.length} flight${updatedBlocks.length > 1 ? 's' : ''} shifted by ${hours}h`);
    setSelectedFlights([]);
    setSelectionMode(false);
    setShowBulkActions(false);
  };

  // Bulk change color
  const bulkChangeColor = (color: string) => {
    setFlightBlocks(flightBlocks.map(b =>
      selectedFlights.includes(b.id) ? { ...b, color } : b
    ));
    toast.success(`Color updated for ${selectedFlights.length} flight${selectedFlights.length > 1 ? 's' : ''}`);
    setSelectedFlights([]);
    setSelectionMode(false);
    setShowBulkActions(false);
  };

  // Клик по сетке времени
  const handleTimelineClick = (day: number, event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const totalWidth = rect.width;
    
    // Вычисляем время в зависимости от позиции по X
    const minutesFromStart = Math.floor((x / totalWidth) * 24 * 60);
    
    // Округляем до 15 минут
    const roundedMinutes = Math.round(minutesFromStart / 15) * 15;
    
    handleAddFlight(day, roundedMinutes);
  };

  // Сохранение расписания
  const handleSave = async () => {
    if (flightBlocks.length === 0) {
      toast.error('Please add at least one flight');
      return;
    }

    // Подготовка данных для сохранения в Route
    const weeklySchedule = {
      flights: flightBlocks.map(block => ({
        id: block.id,
        from: block.from,
        to: block.to,
        day: block.day,
        departureTime: block.startTime,
        flightDuration: block.flightDuration,
        turnaroundTime: block.turnaroundTime,
        isRepositionFlight: block.isRepositionFlight,
        color: block.color,
      })),
      totalFlightsPerWeek: flightBlocks.length,
      averageFlightsPerDay: parseFloat((flightBlocks.length / 7).toFixed(2)),
      generatedBy: 'advanced-schedule-builder',
      updatedAt: new Date().toISOString(),
    };

    try {
      if (route?.id) {
        const response = await fetch(`/api/v2/routes/${encodeURIComponent(route.id)}/slots_info`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slots_info: weeklySchedule,
            flights_per_day: Math.max(1, Math.round(weeklySchedule.averageFlightsPerDay)),
          }),
        });
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
      }
    } catch (error) {
      toast.error('Failed to save schedule to route');
      return;
    }

    toast.success(`Schedule saved! ${flightBlocks.length} flights/week (${weeklySchedule.averageFlightsPerDay.toFixed(1)} avg/day)`);
    navigate(-1);
  };

  // Создание примера расписания
  const handleCreateExampleSchedule = () => {
    const exampleFlights: FlightBlock[] = [
      // Monday morning
      {
        id: '1',
        from: route.from,
        to: route.to,
        day: 0,
        startTime: 6 * 60, // 06:00
        flightDuration: route.flightTime,
        turnaroundTime: TURNAROUND_TIME,
        color: ROUTE_COLORS[0],
      },
      // Monday afternoon
      {
        id: '2',
        from: route.from,
        to: route.to,
        day: 0,
        startTime: 14 * 60, // 14:00
        flightDuration: route.flightTime,
        turnaroundTime: TURNAROUND_TIME,
        color: ROUTE_COLORS[1],
      },
      // Wednesday morning
      {
        id: '3',
        from: route.from,
        to: route.to,
        day: 2,
        startTime: 8 * 60, // 08:00
        flightDuration: route.flightTime,
        turnaroundTime: TURNAROUND_TIME,
        color: ROUTE_COLORS[2],
      },
      // Friday evening
      {
        id: '4',
        from: route.from,
        to: route.to,
        day: 4,
        startTime: 18 * 60, // 18:00
        flightDuration: route.flightTime,
        turnaroundTime: TURNAROUND_TIME,
        color: ROUTE_COLORS[3],
      },
      // Saturday morning
      {
        id: '5',
        from: route.from,
        to: route.to,
        day: 5,
        startTime: 9 * 60, // 09:00
        flightDuration: route.flightTime,
        turnaroundTime: TURNAROUND_TIME,
        color: ROUTE_COLORS[4],
      },
    ];

    setFlightBlocks(exampleFlights);
    toast.success('Example schedule created!');
  };

  // Обработка drag & drop - мемоизируем для оптимизации
  const handleDrop = useCallback((block: FlightBlock, newDay: number, offset: { x: number; y: number }) => {
    // offset уже относительный (от начала контейнера)
    // Получаем ширину контейнера через элемент
    const container = document.querySelector(`[data-day="${newDay}"]`);
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const totalWidth = rect.width;
    
    // Вычисляем время в зависимости от позиции по X (offset.x уже относительный)
    const minutesFromStart = Math.floor((offset.x / totalWidth) * 24 * 60);
    const roundedMinutes = Math.round(minutesFromStart / 15) * 15;

    const totalDuration = block.flightDuration + block.turnaroundTime;

    // Проверка конфликтов (исключая сам премещаемый блок)
    const hasConflictExcludingSelf = flightBlocks.some(b => {
      if (b.id === block.id || b.day !== newDay) return false;
      
      const blockEnd = b.startTime + b.flightDuration + b.turnaroundTime;
      const newEndTime = roundedMinutes + totalDuration;
      
      return (
        (roundedMinutes >= b.startTime && roundedMinutes < blockEnd) ||
        (newEndTime > b.startTime && newEndTime <= blockEnd) ||
        (roundedMinutes <= b.startTime && newEndTime >= blockEnd)
      );
    });

    if (hasConflictExcludingSelf) {
      toast.error('Cannot move: Time slot conflict!');
      return;
    }

    // Проверка выхода за границы дня
    if (roundedMinutes < 0 || roundedMinutes + totalDuration > 24 * 60) {
      toast.error('Flight exceeds day boundaries!');
      return;
    }

    // Обновляем позицию блока
    setFlightBlocks(prev => prev.map(b => 
      b.id === block.id 
        ? { ...b, day: newDay, startTime: roundedMinutes }
        : b
    ));

    toast.success('Flight moved!');
  }, [flightBlocks]); // Зависимость только от flightBlocks

  // Статистика
  const totalFlights = flightBlocks.length;
  const totalHours = flightBlocks.reduce((sum, b) => sum + b.flightDuration, 0) / 60;
  const utilization = ((totalHours / (7 * 24)) * 100).toFixed(1);

  // Если режим не выбран, показываем экран выбора
  if (!mode) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] p-6">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            className="mb-4 text-gray-400 hover:text-white"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Routes
          </Button>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-cyan-500/20 p-6">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Flight Schedule Builder
              </h1>
              <div className="flex items-center gap-6 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <Plane className="w-4 h-4 text-cyan-400" />
                  <span className="text-gray-300">
                    {aircraft.manufacturer} {aircraft.model}
                  </span>
                  <span className="text-gray-500">({aircraft.registration})</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-purple-400" />
                  <span className="text-gray-300">
                    {route.from} → {route.to}
                  </span>
                  <span className="text-gray-500">({route.distance} km)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Choose Scheduling Mode</h2>
            <p className="text-gray-400">Select how you want to build your flight schedule</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Simple Mode */}
            <Card 
              className="bg-[#0f1420] border-cyan-500/30 p-6 cursor-pointer hover:border-cyan-500 hover:bg-cyan-500/5 transition-all group"
              onClick={() => setMode('simple')}
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center group-hover:bg-cyan-500/30 transition-colors">
                    <Clock className="w-6 h-6 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Simple Mode</h3>
                    <p className="text-xs text-cyan-400">Recommended for beginners</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6 flex-1">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2" />
                    <p className="text-sm text-gray-300">
                      <span className="font-medium text-white">One aircraft, one route:</span> Simple A→B→A pattern
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2" />
                    <p className="text-sm text-gray-300">
                      <span className="font-medium text-white">Quick setup:</span> Just select departure times
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2" />
                    <p className="text-sm text-gray-300">
                      <span className="font-medium text-white">Auto-calculate:</span> Turnaround time handled automatically
                    </p>
                  </div>
                </div>

                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3">
                  <p className="text-xs text-cyan-300">
                    Perfect for direct point-to-point routes and getting started quickly
                  </p>
                </div>

                <Button className="w-full mt-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                  Start Simple Mode
                </Button>
              </div>
            </Card>

            {/* Advanced Mode */}
            <Card 
              className="bg-[#0f1420] border-purple-500/30 p-6 cursor-pointer hover:border-purple-500 hover:bg-purple-500/5 transition-all group"
              onClick={() => setMode('advanced')}
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
                    <Calendar className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Advanced Mode</h3>
                    <p className="text-xs text-purple-400">For experienced players</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6 flex-1">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2" />
                    <p className="text-sm text-gray-300">
                      <span className="font-medium text-white">Multi-leg scheduling:</span> Build complex routes (A→B→C→D)
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2" />
                    <p className="text-sm text-gray-300">
                      <span className="font-medium text-white">Visual timeline:</span> Drag & drop flight blocks on weekly grid
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2" />
                    <p className="text-sm text-gray-300">
                      <span className="font-medium text-white">Full control:</span> Optimize aircraft utilization
                    </p>
                  </div>
                </div>

                <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-3">
                  <p className="text-xs text-purple-300">
                    Maximize efficiency with hub-and-spoke networks and complex rotations
                  </p>
                </div>

                <Button className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  Start Advanced Mode
                </Button>
              </div>
            </Card>
          </div>

          {/* Info Card */}
          <Card className="bg-cyan-500/10 border-cyan-500/20 p-4 mt-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-cyan-300">
                <p className="font-medium mb-1">Not sure which mode to choose?</p>
                <p className="text-xs">
                  Start with <span className="font-medium">Simple Mode</span> to learn the basics. 
                  You can always switch to Advanced Mode later as your airline grows.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] p-3 md:p-6">
      {/* Header */}
      <div className="mb-4 md:mb-6">
        <Button
          variant="ghost"
          className="mb-3 md:mb-4 text-gray-400 hover:text-white text-sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-3.5 h-3.5 md:w-4 md:h-4 mr-2" />
          Back to Routes
        </Button>

        <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-cyan-500/20 p-4 md:p-6">
          <div className="relative">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Flight Schedule Builder
            </h1>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mt-3 md:mt-4 text-xs md:text-sm">
              <div className="flex items-center gap-2">
                <Plane className="w-3.5 h-3.5 md:w-4 md:h-4 text-cyan-400 flex-shrink-0" />
                <span className="text-gray-300">
                  {aircraft.manufacturer} {aircraft.model}
                </span>
                <span className="text-gray-500">({aircraft.registration})</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4 text-purple-400 flex-shrink-0" />
                <span className="text-gray-300">
                  {route.from} → {route.to}
                </span>
                <span className="text-gray-500">({route.distance} km)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">Total Flights</p>
              <p className="text-xl md:text-2xl font-bold text-white">{totalFlights}</p>
            </div>
            <Calendar className="w-6 h-6 md:w-8 md:h-8 text-cyan-400" />
          </div>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">Flight Hours/Week</p>
              <p className="text-xl md:text-2xl font-bold text-white">{totalHours.toFixed(1)}h</p>
            </div>
            <Clock className="w-6 h-6 md:w-8 md:h-8 text-purple-400" />
          </div>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">Utilization</p>
              <p className="text-xl md:text-2xl font-bold text-white">{utilization}%</p>
            </div>
            <Plane className="w-6 h-6 md:w-8 md:h-8 text-pink-400" />
          </div>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">Turnaround</p>
              <p className="text-xl md:text-2xl font-bold text-white">{TURNAROUND_TIME}min</p>
            </div>
            <AlertCircle className="w-6 h-6 md:w-8 md:h-8 text-amber-400" />
          </div>
        </Card>
      </div>

      {/* Flight Controls & Instructions */}
      <Card className="bg-[#1a1f2e] border-[#2a2f3e] p-4 mb-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 w-full lg:w-auto">
             {/* Direction Toggle */}
             <div>
               <div className="text-[10px] text-gray-400 mb-1.5 font-medium uppercase tracking-wider">Flight Direction</div>
               <div className="flex items-center gap-1 bg-[#0f1420] p-1 rounded-lg border border-[#2a2f3e]">
                  <button
                    onClick={() => setIsReturnFlight(false)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 ${
                      !isReturnFlight 
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]' 
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="font-bold">{route.from}</span>
                    <ArrowRight className="w-3 h-3" />
                    <span className="font-bold">{route.to}</span>
                  </button>
                  <button
                    onClick={() => setIsReturnFlight(true)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 ${
                      isReturnFlight 
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.1)]' 
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="font-bold">{route.to}</span>
                    <ArrowRight className="w-3 h-3" />
                    <span className="font-bold">{route.from}</span>
                  </button>
               </div>
             </div>

             {/* Auto-Return Toggle */}
             <div>
               <div className="text-[10px] text-gray-400 mb-1.5 font-medium uppercase tracking-wider">Quick Actions</div>
               <button
                  onClick={() => setAutoReturn(!autoReturn)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 border h-[34px] ${
                    autoReturn
                      ? 'bg-green-500/20 text-green-400 border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]'
                      : 'bg-[#0f1420] text-gray-400 border-[#2a2f3e] hover:border-gray-500 hover:text-white'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Smart Pair (Auto-Return)</span>
                  {autoReturn && <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse ml-1" />}
                </button>
             </div>
          </div>

          {/* Helper Text */}
          <div className="flex items-start gap-3 bg-cyan-500/5 border border-cyan-500/10 rounded-lg p-3 max-w-md">
            <Info className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-gray-400">
              <p className="font-medium text-cyan-300 mb-0.5">How to schedule:</p>
              Click on the timeline to add a flight. Enable <span className="text-green-400 font-medium">Smart Pair</span> to automatically schedule the return flight immediately after turnaround.
            </div>
          </div>
        </div>
      </Card>

      {/* Weekly Schedule Grid */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-4 md:p-6">
        <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-white">Weekly Schedule</h3>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              className="border-[#1a1f2e] text-gray-400 hover:text-white flex-1 sm:flex-none text-xs sm:text-sm"
              onClick={() => setFlightBlocks([])}
            >
              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
              Clear All
            </Button>
            <Button
              className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 flex-1 sm:flex-none text-xs sm:text-sm"
              onClick={handleSave}
            >
              <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
              Save Schedule
            </Button>
          </div>
        </div>

        {/* Responsive Timeline Container */}
        <div className="overflow-x-auto -mx-4 md:-mx-6 px-4 md:px-6 pb-2">
          {/* Adaptive width based on screen size */}
          <div className="min-w-[1200px] lg:min-w-[1400px] xl:min-w-[1600px]">
            {/* Timeline Grid */}
            <DndProvider backend={HTML5Backend}>
              <div className="space-y-1.5 md:space-y-2">
                {/* Days as Rows */}
                {DAYS.map((day, dayIndex) => (
                  <div key={day} className="grid grid-cols-25 gap-0.5 md:gap-1">
                    {/* Day Label */}
                    <div className="text-[10px] md:text-xs text-gray-300 font-medium flex items-center justify-end pr-2 md:pr-3">
                      <span className="hidden sm:inline">{day}</span>
                      <span className="sm:hidden">{day.slice(0, 3)}</span>
                    </div>

                    {/* Hours Columns */}
                    <div className="col-span-24 grid grid-cols-24 gap-0">
                      <DroppableTimelineDay
                        day={day}
                        dayIndex={dayIndex}
                        blocks={flightBlocks.filter(b => b.day === dayIndex)}
                        hours={HOURS}
                        pixelsPerHour={PIXELS_PER_HOUR}
                        onDrop={handleDrop}
                        onClick={handleTimelineClick}
                        onDelete={handleDeleteFlight}
                        getBlockStyle={getBlockStyle}
                        minutesToTime={minutesToTime}
                      />
                    </div>
                  </div>
                ))}

                {/* Hour Labels at Bottom */}
                <div className="grid grid-cols-25 gap-0.5 md:gap-1 mt-2">
                  <div></div>
                  <div className="col-span-24 grid grid-cols-24 gap-0">
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className="text-[9px] md:text-xs text-gray-500 text-center"
                      >
                        {hour.toString().padStart(2, '0')}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </DndProvider>
          </div>
        </div>
      </Card>

      {/* Flight List */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Schedule Overview</h3>
          {flightBlocks.length > 0 && (
            <Button
              variant="outline"
              className={`border-[#1a1f2e] ${selectionMode ? 'bg-purple-500/20 border-purple-500/50 text-purple-400' : 'text-gray-400 hover:text-white'}`}
              onClick={toggleSelectionMode}
            >
              {selectionMode ? (
                <>
                  <X className="w-4 h-4 mr-2" />
                  Cancel Selection
                </>
              ) : (
                <>
                  <CheckSquare className="w-4 h-4 mr-2" />
                  Bulk Edit
                </>
              )}
            </Button>
          )}
        </div>

        {/* Bulk Actions Panel */}
        {selectionMode && selectedFlights.length > 0 && (
          <Card className="bg-purple-500/10 border-purple-500/20 p-4 mb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-purple-300">
                  {selectedFlights.length} flight{selectedFlights.length > 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs text-gray-400 hover:text-white"
                    onClick={selectAllFlights}
                  >
                    Select All
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs text-gray-400 hover:text-white"
                    onClick={deselectAllFlights}
                  >
                    Deselect All
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Delete */}
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                  onClick={bulkDeleteFlights}
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  Delete
                </Button>

                {/* Duplicate */}
                <Button
                  size="sm"
                  variant="outline"
                  className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                  onClick={bulkDuplicateFlights}
                >
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                  Duplicate to Next Day
                </Button>

                {/* Shift Time */}
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                    onClick={() => bulkShiftTime(-1)}
                  >
                    <MoveHorizontal className="w-3.5 h-3.5 mr-1.5" />
                    -1h
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                    onClick={() => bulkShiftTime(1)}
                  >
                    <MoveHorizontal className="w-3.5 h-3.5 mr-1.5" />
                    +1h
                  </Button>
                </div>

                {/* Change Color */}
                <div className="flex gap-1">
                  {ROUTE_COLORS.map((color, idx) => (
                    <button
                      key={idx}
                      className="w-7 h-7 rounded border-2 border-gray-600 hover:border-white transition-colors"
                      style={{ background: color }}
                      onClick={() => bulkChangeColor(color)}
                      title={`Change to color ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Card>
        )}
        
        {flightBlocks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No flights scheduled yet</p>
            <p className="text-sm mt-1 mb-4">Click on the timeline to add flights</p>
            <Button
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              onClick={handleCreateExampleSchedule}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Example Schedule
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {DAYS.map((day, dayIndex) => {
              const dayFlights = flightBlocks.filter(b => b.day === dayIndex);
              if (dayFlights.length === 0) return null;

              return (
                <div key={day} className="border border-[#1a1f2e] rounded-lg p-3">
                  <div className="font-medium text-white mb-2">{day}</div>
                  <div className="space-y-1">
                    {dayFlights
                      .sort((a, b) => a.startTime - b.startTime)
                      .map((flight) => (
                        <div
                          key={flight.id}
                          className={`flex items-center justify-between text-sm p-2 rounded transition-all ${
                            selectedFlights.includes(flight.id)
                              ? 'bg-purple-500/20 border-2 border-purple-500/50'
                              : 'bg-[#0a0e1a] border-2 border-transparent'
                          }`}
                          onClick={() => selectionMode && toggleFlightSelection(flight.id)}
                          style={{ cursor: selectionMode ? 'pointer' : 'default' }}
                        >
                          <div className="flex items-center gap-3">
                            {selectionMode && (
                              <div className="flex-shrink-0">
                                {selectedFlights.includes(flight.id) ? (
                                  <CheckSquare className="w-4 h-4 text-purple-400" />
                                ) : (
                                  <Square className="w-4 h-4 text-gray-500" />
                                )}
                              </div>
                            )}
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ background: flight.color }}
                            />
                            <span className="text-gray-300">
                              {minutesToTime(flight.startTime)} - {minutesToTime(flight.startTime + flight.flightDuration + flight.turnaroundTime)}
                            </span>
                            <span className="text-gray-400">
                              {flight.from} → {flight.to}
                            </span>
                            {/* Ferry Flight Badge */}
                            {flight.isRepositionFlight && (
                              <span className="px-1.5 py-0.5 bg-yellow-500/20 border border-yellow-400/40 rounded text-[10px] font-bold text-yellow-300">
                                FERRY
                              </span>
                            )}
                          </div>
                          {!selectionMode && (
                            <button
                              onClick={() => handleDeleteFlight(flight.id)}
                              className="text-red-400 hover:text-red-300 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}