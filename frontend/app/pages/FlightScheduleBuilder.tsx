import { useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { DroppableTimelineDay } from '../components/DroppableTimelineDay';
import { ChainPreviewPanel } from '../components/ChainPreviewPanel';
import { 
  ArrowLeft, 
  Plane, 
  Clock, 
  Calendar,
  Plus,
  Trash2,
  Save,
  AlertCircle,
  AlertTriangle,
  Info,
  MapPin,
  CheckSquare,
  Square,
  Copy,
  MoveHorizontal,
  Repeat,
  X,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';

interface FlightBlock {
  id: string;
  from: string;
  to: string;
  day: number;
  startTime: number;
  flightDuration: number;
  turnaroundTime: number;
  color: string;
  isRepositionFlight?: boolean;
}

interface RouteInfo {
  from: string;
  to: string;
  distance: number;
  flightTime: number;
  isRepositionFlight?: boolean;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const PIXELS_PER_HOUR = 60;
const TURNAROUND_TIME = 45;

const ROUTE_COLORS = [
  '#06b6d4', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6',
];

export function FlightScheduleBuilder() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const { aircraft, route } = location.state || {
    aircraft: {
      id: '1',
      registration: 'VQ-BEL',
      manufacturer: 'Boeing',
      model: '737-800',
    },
    route: {
      from: 'UUDD',
      to: 'ULLI',
      distance: 635,
      flightTime: 90,
    }
  };

  const [flightBlocks, setFlightBlocks] = useState<FlightBlock[]>([]);
  
  // Flight direction & smart pair
  const [isReturnFlight, setIsReturnFlight] = useState(false);
  const [autoReturn, setAutoReturn] = useState(false);
  
  // Reposition flight
  const [isRepoFlight, setIsRepoFlight] = useState(false);
  
  // Bulk edit
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedFlights, setSelectedFlights] = useState<string[]>([]);
  
  // Chain preview
  const [showChainPreview, setShowChainPreview] = useState(false);

  const minutesToTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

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

  const handleAddFlight = (day: number, startTime: number) => {
    const primaryDuration = route.flightTime;
    const primaryTotalDuration = primaryDuration + TURNAROUND_TIME;
    
    const primaryFrom = isReturnFlight ? route.to : route.from;
    const primaryTo = isReturnFlight ? route.from : route.to;
    
    if (hasConflict(day, startTime, primaryTotalDuration)) {
      toast.error('Time slot conflict detected!');
      return;
    }

    const newBlocks: FlightBlock[] = [];

    const primaryBlock: FlightBlock = {
      id: Date.now().toString(),
      from: primaryFrom,
      to: primaryTo,
      day,
      startTime,
      flightDuration: primaryDuration,
      turnaroundTime: TURNAROUND_TIME,
      color: ROUTE_COLORS[flightBlocks.length % ROUTE_COLORS.length],
      isRepositionFlight: isRepoFlight,
    };
    newBlocks.push(primaryBlock);

    if (autoReturn) {
      const returnStartTime = startTime + primaryTotalDuration;
      let returnDay = day;
      let finalReturnStartTime = returnStartTime;

      if (returnStartTime >= 24 * 60) {
        returnDay = (day + 1) % 7;
        finalReturnStartTime = returnStartTime - 24 * 60;
      }
      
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
          isRepositionFlight: isRepoFlight,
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

  const handleDeleteFlight = (id: string) => {
    setFlightBlocks(flightBlocks.filter(b => b.id !== id));
    toast.success('Flight removed');
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedFlights([]);
  };

  const toggleFlightSelection = (id: string) => {
    setSelectedFlights(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const selectAllFlights = () => setSelectedFlights(flightBlocks.map(f => f.id));
  const deselectAllFlights = () => setSelectedFlights([]);

  const bulkDeleteFlights = () => {
    setFlightBlocks(flightBlocks.filter(b => !selectedFlights.includes(b.id)));
    toast.success(`${selectedFlights.length} flight${selectedFlights.length > 1 ? 's' : ''} deleted`);
    setSelectedFlights([]);
    setSelectionMode(false);
  };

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
  };

  const bulkShiftTime = (hours: number) => {
    const shiftMinutes = hours * 60;
    const updatedBlocks: FlightBlock[] = [];
    let hasError = false;

    selectedFlights.forEach(id => {
      const block = flightBlocks.find(b => b.id === id);
      if (!block) return;
      const newStartTime = block.startTime + shiftMinutes;
      if (newStartTime < 0 || newStartTime + block.flightDuration + block.turnaroundTime > 24 * 60) {
        hasError = true;
        return;
      }
      updatedBlocks.push({ ...block, startTime: newStartTime });
    });

    if (hasError) {
      toast.error('Some flights cannot be shifted: Out of bounds');
      return;
    }

    setFlightBlocks(flightBlocks.map(b => {
      const updated = updatedBlocks.find(ub => ub.id === b.id);
      return updated || b;
    }));
    toast.success(`${updatedBlocks.length} flight${updatedBlocks.length > 1 ? 's' : ''} shifted by ${hours}h`);
    setSelectedFlights([]);
    setSelectionMode(false);
  };

  const bulkChangeColor = (color: string) => {
    setFlightBlocks(flightBlocks.map(b =>
      selectedFlights.includes(b.id) ? { ...b, color } : b
    ));
    toast.success(`Color updated for ${selectedFlights.length} flight${selectedFlights.length > 1 ? 's' : ''}`);
    setSelectedFlights([]);
    setSelectionMode(false);
  };

  const handleTimelineClick = (day: number, event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const totalWidth = rect.width;
    const minutesFromStart = Math.floor((x / totalWidth) * 24 * 60);
    const roundedMinutes = Math.round(minutesFromStart / 15) * 15;
    handleAddFlight(day, roundedMinutes);
  };

  const handleSave = () => {
    if (flightBlocks.length === 0) {
      toast.error('Please add at least one flight');
      return;
    }

    const weeklySchedule = {
      flights: flightBlocks.map(block => ({
        id: block.id,
        day: block.day,
        departureTime: block.startTime,
        flightDuration: block.flightDuration,
        turnaroundTime: block.turnaroundTime,
        isRepositionFlight: block.isRepositionFlight,
      })),
      totalFlightsPerWeek: flightBlocks.length,
      averageFlightsPerDay: parseFloat((flightBlocks.length / 7).toFixed(2)),
    };

    console.log('Saving schedule:', { aircraft, route, weeklySchedule });
    toast.success(`Schedule saved! ${flightBlocks.length} flights/week (${weeklySchedule.averageFlightsPerDay.toFixed(1)} avg/day)`);
    navigate(-1);
  };

  const handleCreateExampleSchedule = () => {
    const exampleFlights: FlightBlock[] = [
      { id: '1', from: route.from, to: route.to, day: 0, startTime: 6 * 60, flightDuration: route.flightTime, turnaroundTime: TURNAROUND_TIME, color: ROUTE_COLORS[0] },
      { id: '2', from: route.to, to: route.from, day: 0, startTime: 10 * 60, flightDuration: route.flightTime, turnaroundTime: TURNAROUND_TIME, color: ROUTE_COLORS[1] },
      { id: '3', from: route.from, to: route.to, day: 0, startTime: 14 * 60, flightDuration: route.flightTime, turnaroundTime: TURNAROUND_TIME, color: ROUTE_COLORS[2] },
      { id: '4', from: route.from, to: route.to, day: 2, startTime: 8 * 60, flightDuration: route.flightTime, turnaroundTime: TURNAROUND_TIME, color: ROUTE_COLORS[3] },
      { id: '5', from: route.to, to: route.from, day: 2, startTime: 12 * 60, flightDuration: route.flightTime, turnaroundTime: TURNAROUND_TIME, color: ROUTE_COLORS[4] },
      { id: '6', from: route.from, to: route.to, day: 4, startTime: 18 * 60, flightDuration: route.flightTime, turnaroundTime: TURNAROUND_TIME, color: ROUTE_COLORS[5] },
      { id: '7', from: route.from, to: route.to, day: 5, startTime: 9 * 60, flightDuration: route.flightTime, turnaroundTime: TURNAROUND_TIME, color: ROUTE_COLORS[0] },
    ];
    setFlightBlocks(exampleFlights);
    toast.success('Example schedule created!');
  };

  const handleDrop = useCallback((block: FlightBlock, newDay: number, offset: { x: number; y: number }) => {
    const container = document.querySelector(`[data-day="${newDay}"]`);
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const totalWidth = rect.width;
    const minutesFromStart = Math.floor((offset.x / totalWidth) * 24 * 60);
    const roundedMinutes = Math.round(minutesFromStart / 15) * 15;
    const totalDuration = block.flightDuration + block.turnaroundTime;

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

    if (roundedMinutes < 0 || roundedMinutes + totalDuration > 24 * 60) {
      toast.error('Flight exceeds day boundaries!');
      return;
    }

    setFlightBlocks(prev => prev.map(b => 
      b.id === block.id ? { ...b, day: newDay, startTime: roundedMinutes } : b
    ));
    toast.success('Flight moved!');
  }, [flightBlocks]);

  // Stats
  const totalFlights = flightBlocks.length;
  const totalHours = flightBlocks.reduce((sum, b) => sum + b.flightDuration, 0) / 60;
  const utilization = ((totalHours / (7 * 24)) * 100).toFixed(1);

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

      {/* Chain Overview Toggle + Panel */}
      {flightBlocks.length > 0 && (
        <div className="mb-6">
          {!showChainPreview ? (
            <button
              onClick={() => setShowChainPreview(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.03] hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all text-sm text-emerald-400 group w-full sm:w-auto"
            >
              <Eye className="w-4 h-4 group-hover:text-emerald-300" />
              <span className="group-hover:text-emerald-300">Chain Overview</span>
              <span className="text-[10px] text-emerald-500/60 ml-1">({flightBlocks.length} flights)</span>
            </button>
          ) : (
            <ChainPreviewPanel
              aircraft={aircraft}
              route={route}
              flightBlocks={flightBlocks}
              onClose={() => setShowChainPreview(false)}
            />
          )}
        </div>
      )}

      {/* Flight Controls */}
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
               <div className="flex items-center gap-1 bg-[#0f1420] p-1 rounded-lg border border-[#2a2f3e]">
                 <button
                   onClick={() => setAutoReturn(false)}
                   className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                     !autoReturn
                       ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]'
                       : 'text-gray-400 hover:text-white hover:bg-white/5'
                   }`}
                 >
                   <Plane className="w-3.5 h-3.5 flex-shrink-0" />
                   <span>Single</span>
                 </button>
                 <button
                   onClick={() => setAutoReturn(true)}
                   className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                     autoReturn
                       ? 'bg-green-500/20 text-green-400 border border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]'
                       : 'text-gray-400 hover:text-white hover:bg-white/5'
                   }`}
                 >
                   <Repeat className="w-3.5 h-3.5 flex-shrink-0" />
                   <span>Smart Pair</span>
                   {autoReturn && <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />}
                 </button>
               </div>
             </div>

             {/* Reposition Flight Toggle */}
             <div>
               <div className="text-[10px] text-gray-400 mb-1.5 font-medium uppercase tracking-wider">Flight Type</div>
               <div className="flex items-center gap-1 bg-[#0f1420] p-1 rounded-lg border border-[#2a2f3e]">
                 <button
                   onClick={() => setIsRepoFlight(false)}
                   className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                     !isRepoFlight
                       ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]'
                       : 'text-gray-400 hover:text-white hover:bg-white/5'
                   }`}
                 >
                   <Plane className="w-3.5 h-3.5 flex-shrink-0" />
                   <span>Regular</span>
                 </button>
                 <button
                   onClick={() => setIsRepoFlight(true)}
                   className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                     isRepoFlight
                       ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.1)]'
                       : 'text-gray-400 hover:text-white hover:bg-white/5'
                   }`}
                 >
                   <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                   <span>Ferry</span>
                   {isRepoFlight && (
                     <span className="px-1.5 py-0.5 bg-yellow-500/30 rounded text-[9px] font-bold text-yellow-200">
                       EMPTY
                     </span>
                   )}
                 </button>
               </div>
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

        {/* Timeline */}
        <div className="overflow-x-auto -mx-4 md:-mx-6 px-4 md:px-6 pb-2">
          <div className="min-w-[1200px] lg:min-w-[1400px] xl:min-w-[1600px]">
            <DndProvider backend={HTML5Backend}>
              <div className="space-y-1.5 md:space-y-2">
                {DAYS.map((day, dayIndex) => (
                  <div key={day} className="grid grid-cols-25 gap-0.5 md:gap-1">
                    <div className="text-[10px] md:text-xs text-gray-300 font-medium flex items-center justify-end pr-2 md:pr-3">
                      <span className="hidden sm:inline">{day}</span>
                      <span className="sm:hidden">{day.slice(0, 3)}</span>
                    </div>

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

                {/* Hour Labels */}
                <div className="grid grid-cols-25 gap-0.5 md:gap-1 mt-2">
                  <div></div>
                  <div className="col-span-24 grid grid-cols-24 gap-0">
                    {HOURS.map((hour) => (
                      <div key={hour} className="text-[9px] md:text-xs text-gray-500 text-center">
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

      {/* Schedule Overview */}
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

        {/* Bulk Actions */}
        {selectionMode && selectedFlights.length > 0 && (
          <Card className="bg-purple-500/10 border-purple-500/20 p-4 mb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-purple-300">
                  {selectedFlights.length} flight{selectedFlights.length > 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" className="text-xs text-gray-400 hover:text-white" onClick={selectAllFlights}>
                    Select All
                  </Button>
                  <Button size="sm" variant="ghost" className="text-xs text-gray-400 hover:text-white" onClick={deselectAllFlights}>
                    Deselect All
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button size="sm" variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10" onClick={bulkDeleteFlights}>
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  Delete
                </Button>

                <Button size="sm" variant="outline" className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10" onClick={bulkDuplicateFlights}>
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                  Duplicate to Next Day
                </Button>

                <div className="flex gap-1">
                  <Button size="sm" variant="outline" className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10" onClick={() => bulkShiftTime(-1)}>
                    <MoveHorizontal className="w-3.5 h-3.5 mr-1.5" />
                    -1h
                  </Button>
                  <Button size="sm" variant="outline" className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10" onClick={() => bulkShiftTime(1)}>
                    <MoveHorizontal className="w-3.5 h-3.5 mr-1.5" />
                    +1h
                  </Button>
                </div>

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
                            <div className="w-3 h-3 rounded-full" style={{ background: flight.color }} />
                            <span className="text-gray-300">
                              {minutesToTime(flight.startTime)} - {minutesToTime(flight.startTime + flight.flightDuration + flight.turnaroundTime)}
                            </span>
                            <span className="text-gray-400">
                              {flight.from} → {flight.to}
                            </span>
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