import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Plane,
  Clock,
  Calendar,
  MapPin,
  ArrowRight,
  Timer,
  Globe,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  X,
  Users,
  TrendingUp,
  Zap,
} from 'lucide-react';

// === Types ===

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

interface AircraftInfo {
  registration: string;
  manufacturer: string;
  model: string;
}

interface RouteInfo {
  from: string;
  to: string;
  distance: number;
  flightTime: number;
}

interface ChainPreviewPanelProps {
  aircraft: AircraftInfo;
  route: RouteInfo;
  flightBlocks: FlightBlock[];
  onClose: () => void;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const minutesToTime = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

// Derive unique route "legs" from flight blocks
function deriveLegs(blocks: FlightBlock[]) {
  const legMap = new Map<string, { from: string; to: string; color: string; count: number; totalMinutes: number; distances: number[] }>();

  blocks.forEach((b) => {
    const key = `${b.from}->${b.to}`;
    if (legMap.has(key)) {
      const existing = legMap.get(key)!;
      existing.count++;
      existing.totalMinutes += b.flightDuration;
    } else {
      legMap.set(key, {
        from: b.from,
        to: b.to,
        color: b.color,
        count: 1,
        totalMinutes: b.flightDuration,
      distances: [],
      });
    }
  });

  return Array.from(legMap.values());
}

// === Read-only timeline row ===
function TimelineRow({ dayName, blocks }: { dayName: string; blocks: FlightBlock[] }) {
  return (
    <div className="flex gap-0.5 md:gap-1">
      {/* Day label */}
      <div className="w-12 md:w-16 text-[10px] md:text-xs text-gray-300 font-medium flex items-center justify-end pr-2 flex-shrink-0">
        <span className="hidden sm:inline">{dayName.slice(0, 3)}</span>
        <span className="sm:hidden">{dayName.slice(0, 2)}</span>
      </div>

      {/* Timeline */}
      <div
        className="relative flex-1 border border-[#1a1f2e] rounded-lg bg-[#0a0e1a]"
        style={{ height: '56px' }}
      >
        {/* Time-of-day gradient */}
        <div className="absolute inset-0 pointer-events-none opacity-15 rounded-lg overflow-hidden">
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

        {/* Flight blocks (read-only) */}
        {blocks.map((block) => {
          const left = (block.startTime / (24 * 60)) * 100;
          const totalDuration = block.flightDuration + block.turnaroundTime;
          const width = (totalDuration / (24 * 60)) * 100;

          return (
            <div
              key={block.id}
              className="absolute top-1 bottom-1"
              style={{ left: `${left}%`, width: `${width}%` }}
            >
              <div
                className="h-full rounded-md border border-white/20 px-1.5 py-0.5 overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${block.color}cc, ${block.color}88)` }}
              >
                <div className="flex items-center gap-1 mb-0.5">
                  <Plane className="w-2.5 h-2.5 text-white flex-shrink-0" />
                  <span className="text-[9px] md:text-[10px] font-bold text-white truncate">
                    {block.from}→{block.to}
                  </span>
                  {block.isRepositionFlight && (
                    <span className="text-[7px] px-1 bg-yellow-500/30 rounded text-yellow-200 flex-shrink-0">F</span>
                  )}
                </div>
                <div className="text-[8px] md:text-[9px] text-white/70">
                  {minutesToTime(block.startTime)} – {minutesToTime(block.startTime + block.flightDuration)}
                </div>
              </div>
            </div>
          );
        })}

        {/* Empty state */}
        {blocks.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[9px] text-gray-700">—</span>
          </div>
        )}
      </div>
    </div>
  );
}

// === Route Leg Card (read-only) ===
function LegCard({ leg }: { leg: { from: string; to: string; color: string; count: number; totalMinutes: number } }) {
  const avgDuration = Math.round(leg.totalMinutes / leg.count);

  return (
    <div
      className="rounded-xl border p-3 transition-all hover:scale-[1.01]"
      style={{
        borderColor: `${leg.color}30`,
        background: `linear-gradient(135deg, ${leg.color}08, ${leg.color}04)`,
      }}
    >
      {/* Color bar */}
      <div className="flex items-center gap-3">
        <div className="w-1 h-10 rounded-full" style={{ background: leg.color }} />
        <div className="flex-1 min-w-0">
          {/* Route */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold text-white">{leg.from}</span>
            <ArrowRight className="w-3 h-3 flex-shrink-0" style={{ color: leg.color }} />
            <span className="text-sm font-bold text-white">{leg.to}</span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-[10px] text-gray-500">
            <span className="flex items-center gap-1">
              <Timer className="w-2.5 h-2.5" />
              {Math.floor(avgDuration / 60)}h {avgDuration % 60}m
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-2.5 h-2.5" />
              {leg.count}x/week
            </span>
          </div>
        </div>

        {/* Count badge */}
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold"
          style={{ background: `${leg.color}15`, color: leg.color, border: `1px solid ${leg.color}30` }}
        >
          {leg.count}
        </div>
      </div>
    </div>
  );
}

// === Main Component ===

export function ChainPreviewPanel({ aircraft, route, flightBlocks, onClose }: ChainPreviewPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const legs = deriveLegs(flightBlocks);

  // Stats
  const totalFlights = flightBlocks.length;
  const totalHours = flightBlocks.reduce((s, b) => s + b.flightDuration, 0) / 60;
  const utilization = ((totalHours / (7 * 24)) * 100).toFixed(1);
  const uniqueRoutes = legs.length;

  // Chain visualization: unique airports in order
  const airportOrder: string[] = [];
  flightBlocks
    .sort((a, b) => a.day * 10000 + a.startTime - (b.day * 10000 + b.startTime))
    .forEach((b) => {
      if (!airportOrder.includes(b.from)) airportOrder.push(b.from);
      if (!airportOrder.includes(b.to)) airportOrder.push(b.to);
    });

  // Flights per day for sparkline
  const flightsPerDay = DAYS.map((_, i) => flightBlocks.filter((b) => b.day === i).length);
  const maxPerDay = Math.max(...flightsPerDay, 1);

  if (!expanded) {
    return (
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center">
              <Globe className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <span className="text-sm font-bold text-white">Chain Overview</span>
              <span className="text-xs text-gray-500 ml-2">{uniqueRoutes} route{uniqueRoutes !== 1 ? 's' : ''} · {totalFlights} flights/wk</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="text-gray-400 hover:text-white h-8 w-8 p-0"
              onClick={() => setExpanded(true)}
            >
              <ChevronDown className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-gray-400 hover:text-white h-8 w-8 p-0"
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-[#0f1420] border-emerald-500/20 p-4 md:p-5 mb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center">
            <Globe className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Chain Overview
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 uppercase">
                Read-only
              </span>
            </h3>
            <p className="text-[10px] text-gray-500">{aircraft.manufacturer} {aircraft.model} · {aircraft.registration}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="text-gray-400 hover:text-white h-8 w-8 p-0"
            onClick={() => setExpanded(false)}
          >
            <ChevronUp className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-gray-400 hover:text-white h-8 w-8 p-0"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
        <div className="bg-[#0a0e1a] rounded-lg p-2.5 border border-[#1a1f2e]">
          <div className="flex items-center gap-1.5 mb-1">
            <Calendar className="w-3 h-3 text-cyan-400" />
            <span className="text-[9px] text-gray-500 uppercase">Flights</span>
          </div>
          <span className="text-lg font-bold text-white">{totalFlights}</span>
          <span className="text-[9px] text-gray-500 ml-1">/wk</span>
        </div>
        <div className="bg-[#0a0e1a] rounded-lg p-2.5 border border-[#1a1f2e]">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="w-3 h-3 text-purple-400" />
            <span className="text-[9px] text-gray-500 uppercase">Hours</span>
          </div>
          <span className="text-lg font-bold text-white">{totalHours.toFixed(1)}</span>
          <span className="text-[9px] text-gray-500 ml-1">h</span>
        </div>
        <div className="bg-[#0a0e1a] rounded-lg p-2.5 border border-[#1a1f2e]">
          <div className="flex items-center gap-1.5 mb-1">
            <Plane className="w-3 h-3 text-pink-400" />
            <span className="text-[9px] text-gray-500 uppercase">Util.</span>
          </div>
          <span className={`text-lg font-bold ${parseFloat(utilization) > 60 ? 'text-green-400' : parseFloat(utilization) > 30 ? 'text-amber-400' : 'text-red-400'}`}>{utilization}%</span>
        </div>
        <div className="bg-[#0a0e1a] rounded-lg p-2.5 border border-[#1a1f2e]">
          <div className="flex items-center gap-1.5 mb-1">
            <Globe className="w-3 h-3 text-emerald-400" />
            <span className="text-[9px] text-gray-500 uppercase">Routes</span>
          </div>
          <span className="text-lg font-bold text-white">{uniqueRoutes}</span>
        </div>
        {/* Mini sparkline */}
        <div className="bg-[#0a0e1a] rounded-lg p-2.5 border border-[#1a1f2e]">
          <div className="flex items-center gap-1.5 mb-1">
            <TrendingUp className="w-3 h-3 text-teal-400" />
            <span className="text-[9px] text-gray-500 uppercase">Daily</span>
          </div>
          <div className="flex items-end gap-0.5 h-5">
            {flightsPerDay.map((count, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm transition-all"
                style={{
                  height: `${Math.max((count / maxPerDay) * 100, 8)}%`,
                  background: count > 0 ? '#14b8a6' : '#1a1f2e',
                  opacity: count > 0 ? 0.6 + (count / maxPerDay) * 0.4 : 0.3,
                }}
                title={`${DAYS[i].slice(0, 3)}: ${count}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Two columns: Leg cards + Chain route */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Leg cards */}
        <div className="lg:col-span-1 space-y-2">
          <div className="flex items-center gap-1.5 mb-1">
            <Zap className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Route Legs</span>
          </div>
          {legs.length > 0 ? (
            legs.map((leg, i) => <LegCard key={i} leg={leg} />)
          ) : (
            <div className="text-center py-6 text-gray-600 text-xs">
              No routes in schedule
            </div>
          )}

          {/* Chain route preview */}
          {airportOrder.length > 1 && (
            <div className="mt-3 p-2.5 bg-[#0a0e1a] rounded-lg border border-[#1a1f2e]">
              <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-2">Route Map</div>
              <div className="flex items-center gap-1 flex-wrap">
                {airportOrder.map((code, i) => (
                  <div key={`${code}-${i}`} className="flex items-center">
                    <div className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      i === 0 ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/20'
                      : 'bg-purple-500/20 text-purple-400 border border-purple-500/20'
                    }`}>
                      {code}
                    </div>
                    {i < airportOrder.length - 1 && (
                      <ArrowRight className="w-2.5 h-2.5 text-gray-600 mx-0.5" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Weekly Timeline (read-only) */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-1.5 mb-1">
            <Calendar className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Weekly Slots</span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[500px]">
              <div className="space-y-1">
                {DAYS.map((day, dayIndex) => (
                  <TimelineRow
                    key={day}
                    dayName={day}
                    blocks={flightBlocks.filter((b) => b.day === dayIndex)}
                  />
                ))}
              </div>

              {/* Hour labels */}
              <div className="flex gap-0.5 md:gap-1 mt-1.5">
                <div className="w-12 md:w-16 flex-shrink-0" />
                <div className="flex-1 flex">
                  {HOURS.filter((_, i) => i % 3 === 0).map((hour) => (
                    <div
                      key={hour}
                      className="text-[8px] md:text-[9px] text-gray-600 text-center"
                      style={{ width: `${100 / 8}%` }}
                    >
                      {hour.toString().padStart(2, '0')}:00
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Flight list */}
      {totalFlights > 0 && (
        <div className="border-t border-[#1a1f2e] pt-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Plane className="w-3 h-3 text-gray-400" />
            <span className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">All Flights</span>
            <span className="text-[10px] text-gray-600 ml-1">({totalFlights})</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1">
            {DAYS.map((day, dayIndex) => {
              const dayBlocks = flightBlocks
                .filter((b) => b.day === dayIndex)
                .sort((a, b) => a.startTime - b.startTime);
              if (dayBlocks.length === 0) return null;

              return dayBlocks.map((flight) => (
                <div
                  key={flight.id}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#0a0e1a] text-[11px]"
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: flight.color }} />
                  <span className="text-gray-500 w-6 flex-shrink-0">{day.slice(0, 3)}</span>
                  <span className="text-gray-300 font-mono">
                    {minutesToTime(flight.startTime)}-{minutesToTime(flight.startTime + flight.flightDuration)}
                  </span>
                  <span className="text-gray-400 font-medium">{flight.from}→{flight.to}</span>
                  {flight.isRepositionFlight && (
                    <span className="text-[8px] px-1 bg-yellow-500/20 rounded text-yellow-300 ml-auto">FERRY</span>
                  )}
                </div>
              ));
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
