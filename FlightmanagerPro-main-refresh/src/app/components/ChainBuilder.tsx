import { useState, useCallback, useRef } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Plane,
  Clock,
  Plus,
  Trash2,
  GripVertical,
  MapPin,
  ArrowRight,
  Timer,
  Search,
  X,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Info,
  Zap,
  Globe,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

// === Types ===

interface ChainLeg {
  id: string;
  from: string;
  fromName: string;
  to: string;
  toName: string;
  flightDuration: number;
  distance: number;
  turnaroundTime: number;
  color: string;
}

interface FlightBlock {
  id: string;
  legId: string;
  from: string;
  to: string;
  day: number;
  startTime: number;
  flightDuration: number;
  turnaroundTime: number;
  color: string;
}

interface AircraftInfo {
  id: string;
  registration: string;
  manufacturer: string;
  model: string;
  maxRange: number;
  seats: number;
}

interface ChainBuilderProps {
  aircraft: AircraftInfo;
  initialRoute?: { from: string; to: string; distance: number; flightTime: number };
  onSave: (chain: ChainLeg[]) => void;
  onBack: () => void;
}

// === Constants ===

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const TURNAROUND_TIME = 45;

const ROUTE_COLORS = [
  '#06b6d4', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6',
  '#ef4444', '#14b8a6', '#f97316', '#a855f7',
];

const ITEM_TYPE_LEG = 'CHAIN_LEG_CARD';
const ITEM_TYPE_BLOCK = 'FLIGHT_BLOCK';

// === Mock Airport Data ===
const AIRPORTS: Record<string, { code: string; name: string; city: string; country: string }> = {
  JFK: { code: 'JFK', name: 'John F. Kennedy Intl', city: 'New York', country: 'US' },
  LAX: { code: 'LAX', name: 'Los Angeles Intl', city: 'Los Angeles', country: 'US' },
  ORD: { code: 'ORD', name: "O'Hare Intl", city: 'Chicago', country: 'US' },
  MIA: { code: 'MIA', name: 'Miami Intl', city: 'Miami', country: 'US' },
  SFO: { code: 'SFO', name: 'San Francisco Intl', city: 'San Francisco', country: 'US' },
  LHR: { code: 'LHR', name: 'Heathrow', city: 'London', country: 'GB' },
  CDG: { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'FR' },
  FRA: { code: 'FRA', name: 'Frankfurt', city: 'Frankfurt', country: 'DE' },
  DXB: { code: 'DXB', name: 'Dubai Intl', city: 'Dubai', country: 'AE' },
  SIN: { code: 'SIN', name: 'Changi', city: 'Singapore', country: 'SG' },
  NRT: { code: 'NRT', name: 'Narita Intl', city: 'Tokyo', country: 'JP' },
  SVO: { code: 'SVO', name: 'Sheremetyevo', city: 'Moscow', country: 'RU' },
  LED: { code: 'LED', name: 'Pulkovo', city: 'St. Petersburg', country: 'RU' },
  IST: { code: 'IST', name: 'Istanbul', city: 'Istanbul', country: 'TR' },
  ATL: { code: 'ATL', name: 'Hartsfield-Jackson', city: 'Atlanta', country: 'US' },
  DEN: { code: 'DEN', name: 'Denver Intl', city: 'Denver', country: 'US' },
  SEA: { code: 'SEA', name: 'Seattle-Tacoma', city: 'Seattle', country: 'US' },
  BOS: { code: 'BOS', name: 'Logan Intl', city: 'Boston', country: 'US' },
};

function calcRoute(from: string, to: string): { distance: number; flightTime: number } {
  const hash = (from + to).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const distance = 500 + (hash % 8000);
  const flightTime = Math.round(distance / 14) + 30;
  return { distance, flightTime };
}

const minutesToTime = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

// === Draggable Leg Source Card (sidebar) ===

function LegSourceCard({ leg, onDelete }: { leg: ChainLeg; onDelete: (id: string) => void }) {
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE_LEG,
    item: { leg },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });

  return (
    <div
      ref={drag}
      className={`relative rounded-xl border-2 p-3 cursor-grab active:cursor-grabbing transition-all ${
        isDragging
          ? 'opacity-40 scale-95 border-dashed'
          : 'hover:scale-[1.02] hover:shadow-lg'
      }`}
      style={{
        borderColor: `${leg.color}50`,
        background: `linear-gradient(135deg, ${leg.color}08, ${leg.color}03)`,
      }}
    >
      {/* Color indicator */}
      <div className="absolute top-0 left-0 w-1.5 h-full rounded-l-xl" style={{ background: leg.color }} />

      <div className="pl-2">
        {/* Route */}
        <div className="flex items-center gap-2 mb-1.5">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <span className="text-sm font-bold text-white">{leg.from}</span>
            <ArrowRight className="w-3 h-3 flex-shrink-0" style={{ color: leg.color }} />
            <span className="text-sm font-bold text-white">{leg.to}</span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(leg.id); }}
            className="w-5 h-5 rounded flex items-center justify-center text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Info */}
        <div className="flex items-center gap-3 text-[10px] text-gray-500">
          <span className="flex items-center gap-1">
            <Timer className="w-2.5 h-2.5" />
            {Math.floor(leg.flightDuration / 60)}h {leg.flightDuration % 60}m
          </span>
          <span>{leg.distance.toLocaleString()} km</span>
        </div>

        {/* Drag hint */}
        <div className="flex items-center gap-1 mt-1.5 text-[9px] text-gray-600">
          <GripVertical className="w-2.5 h-2.5" />
          <span>Drag to timeline</span>
        </div>
      </div>
    </div>
  );
}

// === Timeline Day Row ===

function ChainTimelineDay({
  dayName,
  dayIndex,
  blocks,
  onDropLeg,
  onMoveBlock,
  onDeleteBlock,
}: {
  dayName: string;
  dayIndex: number;
  blocks: FlightBlock[];
  onDropLeg: (leg: ChainLeg, dayIndex: number, startTime: number) => void;
  onMoveBlock: (blockId: string, newDay: number, newStartTime: number) => void;
  onDeleteBlock: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const calcTimeFromX = useCallback((clientX: number) => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const minutes = Math.floor((x / rect.width) * 24 * 60);
    return Math.round(Math.max(0, Math.min(minutes, 23 * 60 + 45)) / 15) * 15;
  }, []);

  const [{ isOverLeg }, dropLeg] = useDrop({
    accept: ITEM_TYPE_LEG,
    drop: (item: { leg: ChainLeg }, monitor) => {
      const offset = monitor.getClientOffset();
      if (offset) {
        const startTime = calcTimeFromX(offset.x);
        onDropLeg(item.leg, dayIndex, startTime);
      }
    },
    collect: (monitor) => ({ isOverLeg: monitor.isOver() }),
  });

  const [{ isOverBlock }, dropBlock] = useDrop({
    accept: ITEM_TYPE_BLOCK,
    drop: (item: { block: FlightBlock }, monitor) => {
      const offset = monitor.getClientOffset();
      if (offset) {
        const startTime = calcTimeFromX(offset.x);
        onMoveBlock(item.block.id, dayIndex, startTime);
      }
    },
    collect: (monitor) => ({ isOverBlock: monitor.isOver() }),
  });

  const isOver = isOverLeg || isOverBlock;

  return (
    <div className="flex gap-0.5 md:gap-1">
      <div className="w-12 md:w-16 text-[10px] md:text-xs text-gray-300 font-medium flex items-center justify-end pr-2 flex-shrink-0">
        <span className="hidden sm:inline">{dayName.slice(0, 3)}</span>
        <span className="sm:hidden">{dayName.slice(0, 2)}</span>
      </div>

      <div
        ref={(node) => {
          containerRef.current = node;
          dropLeg(dropBlock(node));
        }}
        data-day={dayIndex}
        className={`relative flex-1 border rounded-lg bg-[#0a0e1a] transition-colors ${
          isOver ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-[#1a1f2e] hover:border-[#2a2f3e]'
        }`}
        style={{ height: '72px' }}
      >
        {/* Time-of-day gradient */}
        <div className="absolute inset-0 pointer-events-none opacity-20 rounded-lg overflow-hidden">
          <div className="absolute h-full bg-gradient-to-r from-blue-900/30 to-transparent" style={{ left: 0, width: '25%' }} />
          <div className="absolute h-full bg-gradient-to-r from-amber-500/20 via-yellow-400/20 to-transparent" style={{ left: '25%', width: '25%' }} />
          <div className="absolute h-full bg-gradient-to-r from-orange-400/20 to-transparent" style={{ left: '50%', width: '25%' }} />
          <div className="absolute h-full bg-gradient-to-r from-purple-800/30 to-blue-900/30" style={{ left: '75%', width: '25%' }} />
        </div>

        {/* Hour lines */}
        {HOURS.map((hour) => (
          <div
            key={hour}
            className={`absolute h-full border-l pointer-events-none ${
              hour % 6 === 0 ? 'border-[#1a1f2e]' : 'border-[#1a1f2e]/30'
            }`}
            style={{ left: `${(hour / 24) * 100}%` }}
          />
        ))}

        {/* Flight blocks */}
        {blocks.map((block) => {
          const left = (block.startTime / (24 * 60)) * 100;
          const totalDuration = block.flightDuration + block.turnaroundTime;
          const width = (totalDuration / (24 * 60)) * 100;
          return (
            <TimelineBlock
              key={block.id}
              block={block}
              left={left}
              width={width}
              onDelete={onDeleteBlock}
            />
          );
        })}

        {/* Drop indicator */}
        {isOver && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="px-3 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-[10px] text-cyan-300 font-medium backdrop-blur-sm">
              Drop to schedule
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// === Draggable block on timeline ===

function TimelineBlock({
  block,
  left,
  width,
  onDelete,
}: {
  block: FlightBlock;
  left: number;
  width: number;
  onDelete: (id: string) => void;
}) {
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE_BLOCK,
    item: { block },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });

  const dep = minutesToTime(block.startTime);
  const arr = minutesToTime(block.startTime + block.flightDuration);

  return (
    <div className="absolute top-1 bottom-1" style={{ left: `${left}%`, width: `${width}%` }}>
      <div
        ref={drag}
        className={`h-full rounded-lg border-2 border-white/20 px-1.5 py-1 group hover:border-white/40 transition-all cursor-move overflow-hidden hover:shadow-lg ${
          isDragging ? 'opacity-40' : ''
        }`}
        style={{ background: `linear-gradient(135deg, ${block.color}dd, ${block.color}99)` }}
      >
        <div className="flex items-center justify-between mb-0.5">
          <div className="flex items-center gap-1 min-w-0">
            <Plane className="w-3 h-3 text-white flex-shrink-0" />
            <span className="text-[10px] md:text-xs font-bold text-white truncate">
              {block.from} → {block.to}
            </span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
            className="w-4 h-4 bg-red-500/80 hover:bg-red-500 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
          >
            <Trash2 className="w-2.5 h-2.5 text-white" />
          </button>
        </div>
        <div className="space-y-0.5 text-[9px] md:text-[10px]">
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-white/60 flex-shrink-0" />
            <span className="text-white/80">DEP</span>
            <span className="text-white font-bold">{dep}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-white/60 flex-shrink-0" />
            <span className="text-white/80">ARR</span>
            <span className="text-white font-bold">{arr}</span>
          </div>
          <div className="flex items-center gap-1 border-t border-white/10 pt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400/80 flex-shrink-0" />
            <span className="text-white/60">T/A</span>
            <span className="text-amber-200 font-bold">{block.turnaroundTime}m</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// === Add Leg Panel ===

function AddLegPanel({ lastAirport, onAdd }: { lastAirport: string; onAdd: (to: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = Object.values(AIRPORTS).filter(
    (a) =>
      a.code !== lastAirport &&
      (a.code.toLowerCase().includes(search.toLowerCase()) ||
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.city.toLowerCase().includes(search.toLowerCase()))
  );

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-cyan-500/20 bg-cyan-500/[0.03] hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all group"
      >
        <Plus className="w-4 h-4 text-cyan-500/50 group-hover:text-cyan-400" />
        <span className="text-sm text-cyan-500/50 group-hover:text-cyan-400">Add leg from {lastAirport}</span>
      </button>
    );
  }

  return (
    <Card className="border-2 border-dashed border-cyan-500/30 bg-cyan-500/[0.03] rounded-xl p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-xs font-medium text-cyan-300">
            Destination from <span className="font-bold text-white">{lastAirport}</span>
          </span>
        </div>
        <button
          className="w-6 h-6 rounded flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/5"
          onClick={() => { setIsOpen(false); setSearch(''); }}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative mb-2">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search airport..."
          className="w-full bg-[#0a0e1a] border border-[#2a2f3e] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-600 focus:border-cyan-500/50 focus:outline-none"
          autoFocus
        />
      </div>

      <div className="max-h-40 overflow-y-auto space-y-0.5">
        {filtered.map((airport) => {
          const info = calcRoute(lastAirport, airport.code);
          return (
            <button
              key={airport.code}
              onClick={() => { onAdd(airport.code); setIsOpen(false); setSearch(''); }}
              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-cyan-500/5 transition-all text-left group"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 group-hover:text-cyan-400 w-8">{airport.code}</span>
                <span className="text-xs text-gray-300 group-hover:text-white">{airport.city}</span>
              </div>
              <span className="text-[10px] text-gray-600">{info.distance.toLocaleString()} km</span>
            </button>
          );
        })}
        {filtered.length === 0 && <div className="text-center py-3 text-xs text-gray-600">No airports found</div>}
      </div>
    </Card>
  );
}

// === Main Chain Builder ===

export function ChainBuilder({ aircraft, initialRoute, onSave, onBack }: ChainBuilderProps) {
  const defaultFrom = initialRoute?.from || 'JFK';
  const defaultTo = initialRoute?.to || 'LAX';
  const defaultInfo = initialRoute
    ? { distance: initialRoute.distance, flightTime: initialRoute.flightTime }
    : calcRoute(defaultFrom, defaultTo);

  const [legs, setLegs] = useState<ChainLeg[]>([
    {
      id: '1',
      from: defaultFrom,
      fromName: AIRPORTS[defaultFrom]?.name || defaultFrom,
      to: defaultTo,
      toName: AIRPORTS[defaultTo]?.name || defaultTo,
      flightDuration: defaultInfo.flightTime,
      distance: defaultInfo.distance,
      turnaroundTime: TURNAROUND_TIME,
      color: ROUTE_COLORS[0],
    },
  ]);

  const [blocks, setBlocks] = useState<FlightBlock[]>([]);

  const addLeg = (toCode: string) => {
    const lastLeg = legs[legs.length - 1];
    const fromCode = lastLeg.to;
    const info = calcRoute(fromCode, toCode);

    setLegs((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        from: fromCode,
        fromName: AIRPORTS[fromCode]?.name || fromCode,
        to: toCode,
        toName: AIRPORTS[toCode]?.name || toCode,
        flightDuration: info.flightTime,
        distance: info.distance,
        turnaroundTime: TURNAROUND_TIME,
        color: ROUTE_COLORS[prev.length % ROUTE_COLORS.length],
      },
    ]);
    toast.success(`Leg added: ${fromCode} → ${toCode}`);
  };

  const deleteLeg = (id: string) => {
    if (legs.length <= 1) {
      toast.error('Cannot delete the last leg');
      return;
    }
    setLegs((prev) => prev.filter((l) => l.id !== id));
    setBlocks((prev) => prev.filter((b) => b.legId !== id));
    toast.success('Leg removed');
  };

  const addReturnToBase = () => {
    const last = legs[legs.length - 1];
    const base = legs[0].from;
    if (last.to === base) {
      toast.info('Already at base!');
      return;
    }
    addLeg(base);
  };

  const hasConflict = useCallback((day: number, startTime: number, duration: number, excludeId?: string) => {
    return blocks.some((b) => {
      if (b.day !== day) return false;
      if (excludeId && b.id === excludeId) return false;
      const bEnd = b.startTime + b.flightDuration + b.turnaroundTime;
      const end = startTime + duration;
      return (startTime >= b.startTime && startTime < bEnd) ||
        (end > b.startTime && end <= bEnd) ||
        (startTime <= b.startTime && end >= bEnd);
    });
  }, [blocks]);

  const handleDropLeg = useCallback(
    (leg: ChainLeg, dayIndex: number, startTime: number) => {
      const totalDuration = leg.flightDuration + leg.turnaroundTime;
      if (startTime + totalDuration > 24 * 60) {
        toast.error('Flight exceeds day boundaries!');
        return;
      }
      if (hasConflict(dayIndex, startTime, totalDuration)) {
        toast.error('Time slot conflict!');
        return;
      }

      const newBlock: FlightBlock = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        legId: leg.id,
        from: leg.from,
        to: leg.to,
        day: dayIndex,
        startTime,
        flightDuration: leg.flightDuration,
        turnaroundTime: leg.turnaroundTime,
        color: leg.color,
      };
      setBlocks((prev) => [...prev, newBlock]);
      toast.success(`Scheduled: ${leg.from} → ${leg.to} on ${DAYS[dayIndex]}`);
    },
    [hasConflict]
  );

  const handleMoveBlock = useCallback(
    (blockId: string, newDay: number, newStartTime: number) => {
      const block = blocks.find((b) => b.id === blockId);
      if (!block) return;

      const totalDuration = block.flightDuration + block.turnaroundTime;
      if (newStartTime + totalDuration > 24 * 60) {
        toast.error('Flight exceeds day boundaries!');
        return;
      }
      if (hasConflict(newDay, newStartTime, totalDuration, blockId)) {
        toast.error('Time slot conflict!');
        return;
      }

      setBlocks((prev) =>
        prev.map((b) => (b.id === blockId ? { ...b, day: newDay, startTime: newStartTime } : b))
      );
      toast.success('Flight moved!');
    },
    [blocks, hasConflict]
  );

  const handleDeleteBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    toast.success('Flight removed');
  }, []);

  // Stats
  const totalFlights = blocks.length;
  const totalFlightHours = blocks.reduce((s, b) => s + b.flightDuration, 0) / 60;
  const utilization = ((totalFlightHours / (7 * 24)) * 100).toFixed(1);
  const lastAirport = legs[legs.length - 1]?.to || defaultFrom;
  const baseAirport = legs[0]?.from || defaultFrom;
  const isCircular = lastAirport === baseAirport;

  const blockCountByLeg = legs.map((l) => ({
    ...l,
    count: blocks.filter((b) => b.legId === l.id).length,
  }));

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col xl:flex-row gap-4">
        {/* === LEFT SIDEBAR === */}
        <div className="xl:w-72 flex-shrink-0 space-y-4">
          {/* Aircraft */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-3">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center">
                <Plane className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">{aircraft.manufacturer} {aircraft.model}</div>
                <div className="text-[10px] text-gray-500">{aircraft.registration}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-[#0a0e1a] rounded-lg p-2 text-center">
                <div className="text-[9px] text-gray-500">Flights</div>
                <div className="text-sm font-bold text-white">{totalFlights}</div>
              </div>
              <div className="bg-[#0a0e1a] rounded-lg p-2 text-center">
                <div className="text-[9px] text-gray-500">Hours</div>
                <div className="text-sm font-bold text-white">{totalFlightHours.toFixed(1)}</div>
              </div>
              <div className="bg-[#0a0e1a] rounded-lg p-2 text-center">
                <div className="text-[9px] text-gray-500">Util.</div>
                <div className="text-sm font-bold text-white">{utilization}%</div>
              </div>
            </div>
          </Card>

          {/* Route chain */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-3">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Route Chain</span>
              <span className="ml-auto text-[10px] text-gray-600">{legs.length} legs</span>
            </div>

            {/* Chain visualization */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 mb-3">
              {legs.map((leg, i) => (
                <div key={leg.id} className="flex items-center flex-shrink-0">
                  {i === 0 && (
                    <div className="w-7 h-7 rounded bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center mr-0.5">
                      <span className="text-[8px] font-bold text-cyan-400">{leg.from}</span>
                    </div>
                  )}
                  <div className="flex items-center mx-0.5">
                    <div className="w-4 h-0.5" style={{ background: `${leg.color}60` }} />
                    <Plane className="w-2.5 h-2.5 rotate-90" style={{ color: leg.color }} />
                    <div className="w-4 h-0.5" style={{ background: `${leg.color}60` }} />
                  </div>
                  <div className={`w-7 h-7 rounded border flex items-center justify-center ${
                    i === legs.length - 1 && !isCircular
                      ? 'bg-amber-500/20 border-amber-500/30'
                      : 'bg-purple-500/20 border-purple-500/30'
                  }`}>
                    <span className={`text-[8px] font-bold ${
                      i === legs.length - 1 && !isCircular ? 'text-amber-400' : 'text-purple-400'
                    }`}>{leg.to}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Circular check */}
            <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] mb-3 ${
              isCircular
                ? 'bg-green-500/10 border border-green-500/20 text-green-300'
                : 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
            }`}>
              {isCircular ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-green-400" />
                  <span>Circular route</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  <span>Open chain</span>
                  <button onClick={addReturnToBase} className="ml-auto underline text-amber-400 hover:text-amber-300">Close</button>
                </>
              )}
            </div>

            {/* Leg cards */}
            <div className="space-y-2 mb-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Zap className="w-3 h-3 text-cyan-400" />
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Leg Cards</span>
              </div>
              {blockCountByLeg.map((leg) => (
                <LegSourceCard key={leg.id} leg={leg} onDelete={deleteLeg} />
              ))}
            </div>

            {/* Add leg */}
            <AddLegPanel lastAirport={lastAirport} onAdd={addLeg} />

            {/* Return to base */}
            {!isCircular && (
              <Button
                size="sm"
                variant="outline"
                className="w-full mt-2 border-amber-500/30 text-amber-400 hover:bg-amber-500/10 text-xs h-8"
                onClick={addReturnToBase}
              >
                <RotateCcw className="w-3 h-3 mr-1.5" />
                Return to {baseAirport}
              </Button>
            )}
          </Card>

          {/* Info */}
          <Card className="bg-cyan-500/5 border-cyan-500/15 p-3">
            <div className="flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-cyan-400 mt-0.5 flex-shrink-0" />
              <div className="text-[11px] text-gray-400">
                <p className="font-medium text-cyan-300 mb-0.5">How it works:</p>
                <p>Add route legs to build a chain, then <span className="text-cyan-300 font-medium">drag the cards</span> onto the weekly timeline to schedule flights. Each leg has its own color.</p>
              </div>
            </div>
          </Card>
        </div>

        {/* === RIGHT: Weekly Timeline === */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Stats bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400">Flights/Week</p>
                  <p className="text-xl font-bold text-white">{totalFlights}</p>
                </div>
                <Calendar className="w-6 h-6 text-cyan-400" />
              </div>
            </Card>
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400">Flight Hours</p>
                  <p className="text-xl font-bold text-white">{totalFlightHours.toFixed(1)}h</p>
                </div>
                <Clock className="w-6 h-6 text-purple-400" />
              </div>
            </Card>
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400">Utilization</p>
                  <p className="text-xl font-bold text-white">{utilization}%</p>
                </div>
                <Plane className="w-6 h-6 text-pink-400" />
              </div>
            </Card>
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400">Turnaround</p>
                  <p className="text-xl font-bold text-white">{TURNAROUND_TIME}min</p>
                </div>
                <AlertCircle className="w-6 h-6 text-amber-400" />
              </div>
            </Card>
          </div>

          {/* Timeline */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                Weekly Schedule
              </h3>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-[#2a2f3e] text-gray-400 hover:text-white text-xs h-8"
                  onClick={() => setBlocks([])}
                >
                  <Trash2 className="w-3 h-3 mr-1.5" />
                  Clear All
                </Button>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-xs h-8"
                  onClick={() => {
                    onSave(legs);
                    toast.success(`Saved! ${totalFlights} flights, ${legs.length} legs`);
                  }}
                >
                  <Save className="w-3 h-3 mr-1.5" />
                  Save
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto -mx-4 px-4 pb-2">
              <div className="min-w-[800px]">
                <div className="space-y-1.5">
                  {DAYS.map((day, dayIndex) => (
                    <ChainTimelineDay
                      key={day}
                      dayName={day}
                      dayIndex={dayIndex}
                      blocks={blocks.filter((b) => b.day === dayIndex)}
                      onDropLeg={handleDropLeg}
                      onMoveBlock={handleMoveBlock}
                      onDeleteBlock={handleDeleteBlock}
                    />
                  ))}
                </div>

                {/* Hour labels */}
                <div className="flex gap-0.5 md:gap-1 mt-2">
                  <div className="w-12 md:w-16 flex-shrink-0" />
                  <div className="flex-1 flex">
                    {HOURS.map((hour) => (
                      <div key={hour} className="flex-1 text-[9px] md:text-[10px] text-gray-500 text-center">
                        {hour.toString().padStart(2, '0')}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Schedule overview */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-400" />
              Schedule Overview
            </h3>

            {blocks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No flights scheduled yet</p>
                <p className="text-xs mt-1 text-gray-600">Drag leg cards from the sidebar onto the timeline</p>
              </div>
            ) : (
              <div className="space-y-2">
                {DAYS.map((day, dayIndex) => {
                  const dayBlocks = blocks.filter((b) => b.day === dayIndex).sort((a, b) => a.startTime - b.startTime);
                  if (dayBlocks.length === 0) return null;

                  return (
                    <div key={day} className="border border-[#1a1f2e] rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-white">{day}</span>
                        <span className="text-[10px] text-gray-500">{dayBlocks.length} flight{dayBlocks.length > 1 ? 's' : ''}</span>
                      </div>
                      <div className="space-y-1">
                        {dayBlocks.map((flight) => (
                          <div
                            key={flight.id}
                            className="flex items-center justify-between text-xs p-2 rounded bg-[#0a0e1a]"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ background: flight.color }} />
                              <span className="text-gray-300">
                                {minutesToTime(flight.startTime)} – {minutesToTime(flight.startTime + flight.flightDuration + flight.turnaroundTime)}
                              </span>
                              <span className="text-gray-400 font-medium">
                                {flight.from} → {flight.to}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteBlock(flight.id)}
                              className="text-gray-600 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Bottom bar */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 sticky bottom-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap text-[10px] text-gray-500">
                {blockCountByLeg.map((leg) => (
                  <div key={leg.id} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: leg.color }} />
                    <span>{leg.from}→{leg.to}</span>
                    <span className="text-gray-600">({leg.count})</span>
                  </div>
                ))}
                {!isCircular && (
                  <div className="flex items-center gap-1 text-amber-400">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Not circular</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[#2a2f3e] text-gray-400 hover:text-white"
                  onClick={onBack}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
                  onClick={() => {
                    onSave(legs);
                    toast.success(`Chain saved! ${legs.length} legs, ${totalFlights} flights/week`);
                  }}
                >
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                  Save Chain
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DndProvider>
  );
}
