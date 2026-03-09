import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import {
  Search, Filter, X, ChevronDown, ChevronUp, Clock, AlertTriangle,
  Wrench, Tag, Globe, Plane, TrendingDown, Calendar, Hash,
  ArrowRight, ShoppingCart, Info, ChevronRight, MapPin, Users,
  Zap, Activity, BarChart2, ExternalLink,
} from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import {
  worldAircraftRegistry,
  WorldAircraft,
  AircraftStatus,
  getStatusBg,
  getStatusLabel,
  getConditionColor,
  getConditionBar,
  getSeverityColor,
  getSeverityLabel,
  AIRCRAFT_FAMILIES,
  STATUS_FILTERS,
} from '../data/aircraftRegistry';
import { useGame } from '../contexts/GameContext';

// ─────────────────────────────────────────────────
// Detail Panel
// ─────────────────────────────────────────────────
function AircraftDetailPanel({
  aircraft,
  onClose,
  onBuy,
}: {
  aircraft: WorldAircraft;
  onClose: () => void;
  onBuy: (a: WorldAircraft) => void;
}) {
  const [tab, setTab] = useState<'overview' | 'history' | 'incidents' | 'mods'>('overview');

  const flagEmoji = (country: string | null) => {
    if (!country) return '🌐';
    const map: Record<string, string> = {
      US: '🇺🇸', GB: '🇬🇧', DE: '🇩🇪', FR: '🇫🇷', AE: '🇦🇪', AU: '🇦🇺',
      NZ: '🇳🇿', AT: '🇦🇹', IN: '🇮🇳', TR: '🇹🇷', JP: '🇯🇵', LV: '🇱🇻',
      SE: '🇸🇪', SG: '🇸🇬', CH: '🇨🇭', ES: '🇪🇸', IE: '🇮🇪', RU: '🇷🇺',
      PH: '🇵🇭', ID: '🇮🇩',
    };
    return map[country] || '🌐';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end">
      {/* Backdrop */}
      <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="w-full max-w-2xl bg-[#0a0e1a] border-l border-[#1a1f2e] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#1a1f2e] bg-gradient-to-r from-[#0d1220] to-[#0a0e1a]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-gray-500 bg-[#1a1f2e] px-2 py-0.5 rounded">
                  MSN {aircraft.msn}
                </span>
                {aircraft.lineNumber && (
                  <span className="text-xs font-mono text-gray-600">LN {aircraft.lineNumber}</span>
                )}
                <span className={`text-xs font-medium border rounded px-2 py-0.5 ${getStatusBg(aircraft.currentStatus)}`}>
                  {getStatusLabel(aircraft.currentStatus)}
                </span>
              </div>
              <h2 className="text-xl text-white truncate">
                {aircraft.manufacturer} <span className="text-cyan-400">{aircraft.model}</span>
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-mono text-blue-400">{aircraft.currentRegistration}</span>
                {aircraft.currentOperator && (
                  <>
                    <span className="text-gray-600">·</span>
                    <span className="text-sm text-gray-300">
                      {flagEmoji(aircraft.currentOperatorCountry)} {aircraft.currentOperator}
                    </span>
                  </>
                )}
                {aircraft.storageLocation && !aircraft.currentOperator && (
                  <span className="text-xs text-yellow-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {aircraft.storageLocation.split(',')[0]}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-[#1a1f2e] transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick stats row */}
          <div className="grid grid-cols-4 gap-2 mt-4">
            {[
              { label: 'Age', value: `${aircraft.age} yrs`, icon: Calendar },
              { label: 'Hours', value: aircraft.totalHours.toLocaleString(), icon: Clock },
              { label: 'Cycles', value: aircraft.totalCycles.toLocaleString(), icon: Activity },
              { label: 'Owners', value: aircraft.ownershipHistory.length, icon: Users },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-[#111827] rounded-lg p-2.5 text-center">
                <Icon className="w-3.5 h-3.5 text-gray-500 mx-auto mb-1" />
                <div className="text-sm text-white">{value}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Condition bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-500">Aircraft Condition</span>
              <span className={`text-xs font-medium ${getConditionColor(aircraft.condition)}`}>
                {aircraft.condition}%
              </span>
            </div>
            <div className="h-1.5 bg-[#1a1f2e] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${getConditionBar(aircraft.condition)}`}
                style={{ width: `${aircraft.condition}%` }}
              />
            </div>
          </div>

          {/* For Sale CTA */}
          {aircraft.currentStatus === 'for-sale' && aircraft.forSalePrice && (
            <div className="mt-3 p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-lg flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-cyan-400/70 mb-0.5">Listed by {aircraft.forSaleBy}</div>
                <div className="text-lg text-cyan-300">
                  ${(aircraft.forSalePrice / 1_000_000).toFixed(1)}M
                </div>
              </div>
              <Button
                onClick={() => onBuy(aircraft)}
                className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm px-4"
              >
                <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
                Buy Now
              </Button>
            </div>
          )}
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-[#1a1f2e] px-4">
          {([
            { key: 'overview', label: 'Overview', icon: Info },
            { key: 'history', label: `History (${aircraft.ownershipHistory.length})`, icon: Clock },
            { key: 'incidents', label: `Incidents (${aircraft.incidents.length})`, icon: AlertTriangle },
            { key: 'mods', label: `Mods (${aircraft.modifications.length})`, icon: Wrench },
          ] as const).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-3 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === key
                  ? 'border-cyan-500 text-cyan-400'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Type', value: aircraft.model },
                  { label: 'Family', value: aircraft.family },
                  { label: 'Engine', value: aircraft.engineType },
                  { label: 'Category', value: aircraft.category.replace('-', ' ') },
                  { label: 'Max Seats', value: aircraft.seats?.toLocaleString() ?? '—' },
                  { label: 'Max Range', value: `${aircraft.maxRange.toLocaleString()} km` },
                  { label: 'MTOW', value: `${aircraft.maxWeight}t` },
                  { label: 'Wingspan', value: `${aircraft.wingspan}m` },
                  { label: 'First Flight', value: aircraft.firstFlight },
                  { label: 'First Delivery', value: aircraft.deliveryDate },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-[#111827] rounded-lg p-3">
                    <div className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">{label}</div>
                    <div className="text-sm text-white">{value}</div>
                  </div>
                ))}
              </div>

              {aircraft.storageLocation && (
                <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-yellow-400 text-xs mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    Storage Location
                  </div>
                  <div className="text-sm text-white">{aircraft.storageLocation}</div>
                </div>
              )}

              {aircraft.incidents.length > 0 && (
                <div className="bg-orange-500/5 border border-orange-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-orange-400 text-xs mb-2">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {aircraft.incidents.length} Incident{aircraft.incidents.length > 1 ? 's' : ''} on Record
                  </div>
                  <button
                    onClick={() => setTab('incidents')}
                    className="text-xs text-orange-400/80 hover:text-orange-400 flex items-center gap-1 transition-colors"
                  >
                    View incident history <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* OWNERSHIP HISTORY — Timeline */}
          {tab === 'history' && (
            <div className="space-y-0">
              {[...aircraft.ownershipHistory].reverse().map((record, idx, arr) => {
                const isCurrent = record.endDate === null;
                return (
                  <div key={record.id} className="flex gap-3">
                    {/* Timeline line */}
                    <div className="flex flex-col items-center pt-1">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 border-2 ${isCurrent ? 'bg-cyan-500 border-cyan-400' : 'bg-[#1a1f2e] border-gray-600'}`} />
                      {idx < arr.length - 1 && (
                        <div className="w-px flex-1 bg-[#1a1f2e] mt-1 min-h-[32px]" />
                      )}
                    </div>

                    {/* Content */}
                    <div className={`flex-1 pb-4 ${idx < arr.length - 1 ? 'border-b border-[#1a1f2e]/50' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-sm text-white">{record.operator}</span>
                            {record.operatorIata !== '--' && (
                              <span className="text-[10px] font-mono bg-[#1a1f2e] text-gray-400 px-1.5 py-0.5 rounded">
                                {record.operatorIata}
                              </span>
                            )}
                            {isCurrent && (
                              <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                                Current
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span className="font-mono text-blue-400/80">{record.registration}</span>
                            <span>·</span>
                            <span>{record.operatorCountry}</span>
                            <span>·</span>
                            <span className="capitalize">{record.ownershipType}</span>
                          </div>
                          {record.notes && (
                            <div className="text-xs text-gray-500 italic mt-1">{record.notes}</div>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xs text-gray-400">{record.startDate}</div>
                          <div className="text-xs text-gray-600 mt-0.5">
                            {record.endDate ? record.endDate : 'Present'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* INCIDENTS */}
          {tab === 'incidents' && (
            <div className="space-y-3">
              {aircraft.incidents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No incidents on record</p>
                </div>
              ) : (
                aircraft.incidents.map((inc, i) => (
                  <div key={i} className={`border rounded-lg p-3.5 ${getSeverityColor(inc.severity).replace('text-', 'border-').replace('-400', '-500/30').replace('-500', '-500/30')} bg-[#111827]`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className={`text-xs font-medium border rounded px-2 py-0.5 mr-2 ${getSeverityColor(inc.severity)}`}>
                          {getSeverityLabel(inc.severity)}
                        </span>
                        <span className="text-sm text-white">{inc.type}</span>
                      </div>
                      <span className="text-xs text-gray-500 whitespace-nowrap">{inc.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                      <MapPin className="w-3 h-3" />
                      {inc.location}
                      {inc.flightNumber && (
                        <>
                          <span className="text-gray-600 mx-0.5">·</span>
                          <span className="font-mono">{inc.flightNumber}</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">{inc.description}</p>
                    {inc.repairDays && (
                      <div className="mt-2 text-xs text-orange-400/80 flex items-center gap-1">
                        <Wrench className="w-3 h-3" />
                        {inc.repairDays} days AOG for repairs
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* MODIFICATIONS */}
          {tab === 'mods' && (
            <div className="space-y-3">
              {aircraft.modifications.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Wrench className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No modifications on record</p>
                </div>
              ) : (
                aircraft.modifications.map((mod, i) => (
                  <div key={i} className="bg-[#111827] border border-[#1a1f2e] rounded-lg p-3.5">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-sm text-white">{mod.type}</span>
                      <span className="text-xs text-gray-500 whitespace-nowrap">{mod.date}</span>
                    </div>
                    <p className="text-xs text-gray-400 mb-2">{mod.description}</p>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Wrench className="w-3 h-3" />
                      {mod.facility}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────
// Aircraft Row Card
// ─────────────────────────────────────────────────
function AircraftRow({
  aircraft,
  onClick,
  isSelected,
}: {
  aircraft: WorldAircraft;
  onClick: () => void;
  isSelected: boolean;
}) {
  const flagEmoji = (country: string | null) => {
    if (!country) return '🌐';
    const map: Record<string, string> = {
      US: '🇺🇸', GB: '🇬🇧', DE: '🇩🇪', FR: '🇫🇷', AE: '🇦🇪', AU: '🇦🇺',
      NZ: '🇳🇿', AT: '🇦🇹', IN: '🇮🇳', TR: '🇹🇷', JP: '🇯🇵', LV: '🇱🇻',
      SE: '🇸🇪', SG: '🇸🇬', CH: '🇨🇭', ES: '🇪🇸', IE: '🇮🇪', RU: '🇷🇺',
    };
    return map[country] || '🌐';
  };

  return (
    <div
      onClick={onClick}
      className={`group flex items-center gap-3 px-4 py-3 border-b border-[#1a1f2e] cursor-pointer transition-all hover:bg-[#0d1220] ${
        isSelected ? 'bg-cyan-500/5 border-l-2 border-l-cyan-500' : 'border-l-2 border-l-transparent'
      }`}
    >
      {/* Status dot */}
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
        aircraft.currentStatus === 'active' ? 'bg-green-400' :
        aircraft.currentStatus === 'for-sale' ? 'bg-cyan-400' :
        aircraft.currentStatus === 'stored' ? 'bg-yellow-400' :
        aircraft.currentStatus === 'scrapped' ? 'bg-red-400' :
        'bg-gray-400'
      }`} />

      {/* Reg + model */}
      <div className="w-28 flex-shrink-0">
        <div className="text-sm font-mono text-blue-400">{aircraft.currentRegistration}</div>
        <div className="text-xs text-gray-500 font-mono">MSN {aircraft.msn}</div>
      </div>

      {/* Aircraft type */}
      <div className="flex-1 min-w-0">
        <div className="text-sm text-white truncate">{aircraft.manufacturer} {aircraft.model}</div>
        <div className="text-xs text-gray-500">{aircraft.family} · {aircraft.engineType}</div>
      </div>

      {/* Operator */}
      <div className="w-44 flex-shrink-0 hidden md:block">
        {aircraft.currentOperator ? (
          <div className="text-sm text-gray-300 truncate">
            {flagEmoji(aircraft.currentOperatorCountry)} {aircraft.currentOperator}
          </div>
        ) : aircraft.storageLocation ? (
          <div className="text-xs text-yellow-400/80 truncate flex items-center gap-1">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            {aircraft.storageLocation.split(',')[0]}
          </div>
        ) : (
          <div className="text-xs text-gray-600">—</div>
        )}
      </div>

      {/* Age */}
      <div className="w-16 flex-shrink-0 hidden lg:block text-center">
        <div className="text-sm text-white">{aircraft.age}y</div>
        <div className="text-[10px] text-gray-600">{aircraft.totalHours.toLocaleString()}h</div>
      </div>

      {/* Condition */}
      <div className="w-20 flex-shrink-0 hidden lg:block">
        <div className={`text-xs font-medium mb-1 ${getConditionColor(aircraft.condition)}`}>
          {aircraft.condition}%
        </div>
        <div className="h-1 bg-[#1a1f2e] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${getConditionBar(aircraft.condition)}`}
            style={{ width: `${aircraft.condition}%` }}
          />
        </div>
      </div>

      {/* Status badge */}
      <div className="w-24 flex-shrink-0 flex justify-end">
        <span className={`text-[10px] font-medium border rounded px-2 py-0.5 ${getStatusBg(aircraft.currentStatus)}`}>
          {aircraft.currentStatus === 'for-sale'
            ? `$${((aircraft.forSalePrice || 0) / 1_000_000).toFixed(1)}M`
            : getStatusLabel(aircraft.currentStatus)}
        </span>
      </div>

      {/* Incidents warning */}
      {aircraft.incidents.length > 0 && (
        <div className="flex-shrink-0 hidden sm:flex">
          <AlertTriangle className="w-3.5 h-3.5 text-orange-400/70" />
        </div>
      )}

      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 flex-shrink-0 transition-colors" />
    </div>
  );
}

// ─────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────
export function AircraftRegistry() {
  const navigate = useNavigate();
  const { gameState, updateGameState } = useGame();

  const [search, setSearch] = useState('');
  const [familyFilter, setFamilyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<AircraftStatus | 'all'>('all');
  const [selectedAircraft, setSelectedAircraft] = useState<WorldAircraft | null>(null);
  const [showForSaleOnly, setShowForSaleOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'age' | 'condition' | 'hours' | 'price'>('age');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: typeof sortBy) => {
    if (sortBy === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = [...worldAircraftRegistry];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(a =>
        a.msn.includes(q) ||
        a.model.toLowerCase().includes(q) ||
        a.manufacturer.toLowerCase().includes(q) ||
        a.currentRegistration.toLowerCase().includes(q) ||
        (a.currentOperator?.toLowerCase() ?? '').includes(q) ||
        a.family.toLowerCase().includes(q)
      );
    }

    if (familyFilter !== 'All') {
      list = list.filter(a => a.family === familyFilter);
    }

    if (showForSaleOnly) {
      list = list.filter(a => a.currentStatus === 'for-sale');
    } else if (statusFilter !== 'all') {
      list = list.filter(a => a.currentStatus === statusFilter);
    }

    list.sort((a, b) => {
      let va = 0, vb = 0;
      if (sortBy === 'age') { va = a.age; vb = b.age; }
      else if (sortBy === 'condition') { va = a.condition; vb = b.condition; }
      else if (sortBy === 'hours') { va = a.totalHours; vb = b.totalHours; }
      else if (sortBy === 'price') {
        va = a.forSalePrice ?? 0; vb = b.forSalePrice ?? 0;
      }
      return sortDir === 'asc' ? va - vb : vb - va;
    });

    return list;
  }, [search, familyFilter, statusFilter, showForSaleOnly, sortBy, sortDir]);

  const forSaleCount = worldAircraftRegistry.filter(a => a.currentStatus === 'for-sale').length;
  const activeCount = worldAircraftRegistry.filter(a => a.currentStatus === 'active').length;
  const storedCount = worldAircraftRegistry.filter(a => a.currentStatus === 'stored').length;

  const handleBuy = (aircraft: WorldAircraft) => {
    if (!aircraft.forSalePrice) return;
    if (gameState.cash < aircraft.forSalePrice) {
      toast.error('Insufficient funds', {
        description: `You need $${((aircraft.forSalePrice - gameState.cash) / 1_000_000).toFixed(1)}M more to buy this aircraft.`,
      });
      return;
    }
    // Deduct cost and add to fleet (simplified integration)
    updateGameState({ cash: gameState.cash - aircraft.forSalePrice });
    toast.success(`Purchase order placed!`, {
      description: `${aircraft.manufacturer} ${aircraft.model} (MSN ${aircraft.msn}) — $${(aircraft.forSalePrice / 1_000_000).toFixed(1)}M deducted. Aircraft being transferred.`,
    });
    setSelectedAircraft(null);
    navigate('/markets');
  };

  const SortHeader = ({ label, field }: { label: string; field: typeof sortBy }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 text-[10px] text-gray-500 uppercase tracking-wide hover:text-gray-300 transition-colors"
    >
      {label}
      {sortBy === field && (
        sortDir === 'asc'
          ? <ChevronUp className="w-3 h-3" />
          : <ChevronDown className="w-3 h-3" />
      )}
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-white flex items-center gap-2.5">
            <Globe className="w-6 h-6 text-cyan-400" />
            World Aircraft Registry
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Global fleet tracking — ownership history, incidents & used market listings
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/markets')}
          className="border-[#1a1f2e] text-gray-400 hover:text-white hover:border-cyan-500/50 text-xs flex-shrink-0"
        >
          <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
          Markets
        </Button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Tracked', value: worldAircraftRegistry.length, color: 'text-blue-400', sub: 'aircraft in registry' },
          { label: 'Active', value: activeCount, color: 'text-green-400', sub: 'in service' },
          { label: 'Stored / WFU', value: storedCount, color: 'text-yellow-400', sub: 'in storage' },
          { label: 'For Sale', value: forSaleCount, color: 'text-cyan-400', sub: 'on market', onClick: () => setShowForSaleOnly(true) },
        ].map(({ label, value, color, sub, onClick }) => (
          <div
            key={label}
            onClick={onClick}
            className={`bg-[#0d1220] border border-[#1a1f2e] rounded-xl p-3.5 ${onClick ? 'cursor-pointer hover:border-cyan-500/30 transition-colors' : ''}`}
          >
            <div className="text-xs text-gray-500 mb-1">{label}</div>
            <div className={`text-2xl ${color}`}>{value}</div>
            <div className="text-[10px] text-gray-600 mt-0.5">{sub}</div>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="bg-[#0d1220] border border-[#1a1f2e] rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by MSN, registration, model, operator..."
              className="pl-9 bg-[#111827] border-[#1a1f2e] text-gray-200 placeholder:text-gray-600 focus-visible:ring-cyan-500/20 text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <Button
            variant={showForSaleOnly ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowForSaleOnly(v => !v)}
            className={`text-xs flex-shrink-0 ${showForSaleOnly ? 'bg-cyan-600 hover:bg-cyan-500 text-white' : 'border-[#1a1f2e] text-gray-400 hover:text-white'}`}
          >
            <Tag className="w-3.5 h-3.5 mr-1.5" />
            For Sale Only
          </Button>
        </div>

        {/* Family pills */}
        <div className="flex flex-wrap gap-1.5">
          {AIRCRAFT_FAMILIES.map(family => (
            <button
              key={family}
              onClick={() => setFamilyFilter(family)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                familyFilter === family
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
                  : 'border-[#1a1f2e] text-gray-500 hover:text-gray-300 hover:border-gray-600'
              }`}
            >
              {family}
            </button>
          ))}
        </div>

        {/* Status pills */}
        {!showForSaleOnly && (
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setStatusFilter(value as AircraftStatus | 'all')}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  statusFilter === value
                    ? 'bg-blue-500/10 border-blue-500/40 text-blue-400'
                    : 'border-[#1a1f2e] text-gray-500 hover:text-gray-300 hover:border-gray-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Aircraft List */}
      <div className="bg-[#0d1220] border border-[#1a1f2e] rounded-xl overflow-hidden">
        {/* Column headers */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-[#1a1f2e] bg-[#0a0e1a]">
          <div className="w-2 flex-shrink-0" />
          <div className="w-28 flex-shrink-0 text-[10px] text-gray-500 uppercase tracking-wide">Registration</div>
          <div className="flex-1 text-[10px] text-gray-500 uppercase tracking-wide">Aircraft</div>
          <div className="w-44 flex-shrink-0 hidden md:block text-[10px] text-gray-500 uppercase tracking-wide">Operator / Location</div>
          <div className="w-16 flex-shrink-0 hidden lg:block text-center">
            <SortHeader label="Age" field="age" />
          </div>
          <div className="w-20 flex-shrink-0 hidden lg:block">
            <SortHeader label="Condition" field="condition" />
          </div>
          <div className="w-24 flex-shrink-0 text-right text-[10px] text-gray-500 uppercase tracking-wide">Status</div>
          <div className="w-4 flex-shrink-0" />
          <div className="w-4 flex-shrink-0 hidden sm:block" />
        </div>

        {/* Results count */}
        <div className="px-4 py-2 bg-[#0a0e1a]/50 border-b border-[#1a1f2e]">
          <span className="text-xs text-gray-500">
            {filtered.length} aircraft found
            {(search || familyFilter !== 'All' || statusFilter !== 'all' || showForSaleOnly) && (
              <button
                onClick={() => { setSearch(''); setFamilyFilter('All'); setStatusFilter('all'); setShowForSaleOnly(false); }}
                className="ml-2 text-cyan-400/70 hover:text-cyan-400 transition-colors"
              >
                Clear filters
              </button>
            )}
          </span>
        </div>

        {/* Rows */}
        <div className="divide-y divide-[#1a1f2e]/0">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Plane className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No aircraft match your search</p>
            </div>
          ) : (
            filtered.map(aircraft => (
              <AircraftRow
                key={aircraft.msn}
                aircraft={aircraft}
                onClick={() => setSelectedAircraft(selectedAircraft?.msn === aircraft.msn ? null : aircraft)}
                isSelected={selectedAircraft?.msn === aircraft.msn}
              />
            ))
          )}
        </div>
      </div>

      {/* For-sale spotlight */}
      {!showForSaleOnly && !search && (
        <div className="bg-gradient-to-r from-cyan-500/5 to-blue-500/5 border border-cyan-500/15 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-cyan-400" />
                Used Market Spotlight
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">{forSaleCount} aircraft currently available for purchase</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForSaleOnly(true)}
              className="text-xs border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
            >
              View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {worldAircraftRegistry
              .filter(a => a.currentStatus === 'for-sale')
              .slice(0, 3)
              .map(aircraft => (
                <div
                  key={aircraft.msn}
                  onClick={() => setSelectedAircraft(aircraft)}
                  className="bg-[#0a0e1a] border border-[#1a1f2e] hover:border-cyan-500/30 rounded-lg p-3.5 cursor-pointer transition-all hover:bg-[#0d1220] group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="text-xs text-gray-500 font-mono mb-0.5">MSN {aircraft.msn}</div>
                      <div className="text-sm text-white">{aircraft.manufacturer} {aircraft.model}</div>
                    </div>
                    <span className="text-lg text-cyan-300">
                      ${((aircraft.forSalePrice ?? 0) / 1_000_000).toFixed(1)}M
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <span className="font-mono text-blue-400/80">{aircraft.currentRegistration}</span>
                    <span>·</span>
                    <span>{aircraft.age}y old</span>
                    <span>·</span>
                    <span>{aircraft.totalHours.toLocaleString()}h</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-[#1a1f2e] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getConditionBar(aircraft.condition)}`}
                        style={{ width: `${aircraft.condition}%` }}
                      />
                    </div>
                    <span className={`text-xs ${getConditionColor(aircraft.condition)}`}>
                      {aircraft.condition}%
                    </span>
                  </div>
                  <div className="mt-2 text-[10px] text-gray-600 truncate">
                    Sold by: {aircraft.forSaleBy}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Detail Panel */}
      {selectedAircraft && (
        <AircraftDetailPanel
          aircraft={selectedAircraft}
          onClose={() => setSelectedAircraft(null)}
          onBuy={handleBuy}
        />
      )}
    </div>
  );
}
