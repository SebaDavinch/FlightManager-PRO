import { useState } from 'react';
import { motion } from 'motion/react';
import {
  X, Users, MapPin, Gauge, DollarSign, Calendar, Wrench,
  TrendingDown, Zap, Route, Trash2, Settings, History,
  AlertTriangle, BookOpen, ChevronRight,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { AirlineLogo } from './AirlineLogo';
import {
  WorldAircraft,
  getSeverityColor,
  getSeverityLabel,
} from '../data/aircraftRegistry';

interface AircraftDetailsModalProps {
  aircraft: {
    id: string;
    manufacturer: string;
    model: string;
    variant: string;
    seats: number;
    range: number;
    fuelConsumption: number;
    dailyCost: number;
    condition: number;
    age: number;
    status: 'available' | 'in-flight' | 'maintenance';
    assignedRoute?: string;
    purchasePrice?: number;
    yearIntroduced?: number;
    msn?: string;
    registration?: string;
  } | null;
  registryEntry?: WorldAircraft;
  open: boolean;
  onClose: () => void;
  onSell?: (id: string) => void;
  onUpgrade?: (id: string) => void;
  onAssignRoute?: (id: string) => void;
  onMaintenance?: (id: string) => void;
  onGround?: (id: string) => void;
  onConfigureSeats?: (id: string) => void;
}

type MainTab = 'specs' | 'logbook';
type LogbookTab = 'history' | 'incidents' | 'mods';

export function AircraftDetailsModal({
  aircraft,
  registryEntry,
  open,
  onClose,
  onSell,
  onUpgrade,
  onAssignRoute,
  onMaintenance,
  onGround,
  onConfigureSeats,
}: AircraftDetailsModalProps) {
  const [mainTab, setMainTab] = useState<MainTab>('specs');
  const [logTab, setLogTab] = useState<LogbookTab>('history');

  if (!aircraft) return null;

  const reg = registryEntry;

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'available':
        return { color: 'bg-emerald-500', label: 'Available', textColor: 'text-emerald-400' };
      case 'in-flight':
        return { color: 'bg-blue-500', label: 'In Flight', textColor: 'text-blue-400' };
      case 'maintenance':
        return { color: 'bg-amber-500', label: 'Maintenance', textColor: 'text-amber-400' };
      default:
        return { color: 'bg-gray-500', label: 'Unknown', textColor: 'text-gray-400' };
    }
  };

  const getManufacturerGradient = (manufacturer: string) => {
    const gradients: Record<string, string> = {
      'Boeing':     'from-blue-400 via-blue-500 to-cyan-500',
      'Airbus':     'from-cyan-400 via-teal-500 to-blue-500',
      'Embraer':    'from-purple-400 via-purple-500 to-pink-500',
      'Bombardier': 'from-orange-400 via-red-500 to-pink-500',
    };
    return gradients[manufacturer] || 'from-gray-400 via-gray-500 to-slate-500';
  };

  const statusConfig = getStatusConfig(aircraft.status);
  const purchasePrice = aircraft.purchasePrice || 20_000_000;
  const yearIntroduced = aircraft.yearIntroduced || 1958;
  const resaleValue = Math.round(purchasePrice * (aircraft.condition / 100) * (1 - aircraft.age * 0.05));
  const depreciationPercent = Math.round(((purchasePrice - resaleValue) / purchasePrice) * 100);

  const hasHistory = !!(reg && reg.ownershipHistory.length > 0);
  const incidentCount = reg?.incidents.length ?? 0;
  const modCount = reg?.modifications.length ?? 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
        <DialogTitle className="sr-only">
          {aircraft.manufacturer} {aircraft.model} - Aircraft Details
        </DialogTitle>
        <DialogDescription className="sr-only">
          Detailed information about this aircraft including specifications and ownership history
        </DialogDescription>

        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>

        <div className="relative">
          {/* ── Header ── */}
          <div className="relative px-6 pt-6 pb-6 bg-gradient-to-b from-[#141927]/80 to-transparent">
            <div className="flex justify-center mb-4">
              <motion.div
                className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${getManufacturerGradient(aircraft.manufacturer)} flex items-center justify-center shadow-2xl`}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', duration: 0.6 }}
              >
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                >
                  <svg viewBox="0 0 100 100" className="w-12 h-12 text-white">
                    <path fill="currentColor" d="M50 20L30 40H10L20 50L10 60H30L50 80L70 60H90L80 50L90 40H70L50 20Z" />
                  </svg>
                </motion.div>
              </motion.div>
            </div>

            <div className="text-center mb-3">
              <h2 className="text-2xl font-bold text-white mb-1">
                {aircraft.manufacturer} {aircraft.model}
              </h2>
              <div className="flex items-center justify-center gap-2 flex-wrap mb-2">
                <p className="text-gray-400 text-sm">{aircraft.variant}</p>
                {aircraft.registration && (
                  <span className="font-mono text-sm text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    {aircraft.registration}
                  </span>
                )}
                {aircraft.msn && (
                  <span className="font-mono text-xs text-gray-500 bg-[#1a1f2e] px-2 py-0.5 rounded">
                    MSN {aircraft.msn}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-center gap-2">
                <Badge className={`${statusConfig.color} text-white px-3 py-1`}>
                  {statusConfig.label}
                </Badge>
                {reg && (
                  <span className="text-xs bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-1 rounded flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    Logbook available
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── Main Tabs ── */}
          {reg && (
            <div className="flex border-b border-[#1a1f2e] px-6">
              {([
                { key: 'specs',   label: 'Specifications', icon: Settings },
                { key: 'logbook', label: `Logbook`, icon: BookOpen },
              ] as { key: MainTab; label: string; icon: React.ElementType }[]).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setMainTab(key)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    mainTab === key
                      ? 'border-cyan-500 text-cyan-400'
                      : 'border-transparent text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                  {key === 'logbook' && incidentCount > 0 && (
                    <span className="ml-1 w-4 h-4 rounded-full bg-orange-500/20 text-orange-400 text-[10px] flex items-center justify-center border border-orange-500/30">
                      {incidentCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* ── Content ── */}
          <div className="px-6 pb-6 space-y-5 mt-5">

            {/* ════ SPECS TAB ════ */}
            {(!reg || mainTab === 'specs') && (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                        <Users className="w-5 h-5 text-violet-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Capacity</div>
                        <div className="text-lg font-bold text-white">{aircraft.seats} pax</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-sky-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Range</div>
                        <div className="text-lg font-bold text-white">{aircraft.range.toLocaleString()} km</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                        <Gauge className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Fuel/km</div>
                        <div className="text-lg font-bold text-white">${aircraft.fuelConsumption}</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <Wrench className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Daily Maint.</div>
                        <div className="text-lg font-bold text-white">${aircraft.dailyCost.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-rose-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Introduced</div>
                        <div className="text-lg font-bold text-white">{yearIntroduced}</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Purchase Price</div>
                        <div className="text-lg font-bold text-white">${(purchasePrice / 1_000_000).toFixed(0)}M</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Condition */}
                <div className="p-5 rounded-xl bg-gradient-to-br from-[#141927]/80 to-[#0a0d14]/50 border border-[#1a1f2e]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Settings className="w-5 h-5 text-cyan-400" />
                      <span className="font-semibold text-white">Aircraft Condition</span>
                    </div>
                    <span className="text-2xl font-bold text-cyan-400">{aircraft.condition}%</span>
                  </div>
                  <Progress value={aircraft.condition} className="h-3 mb-2" />
                  <p className="text-xs text-gray-500">
                    {aircraft.condition >= 90 && 'Excellent condition — no maintenance needed'}
                    {aircraft.condition >= 70 && aircraft.condition < 90 && 'Good condition — consider routine maintenance'}
                    {aircraft.condition < 70 && 'Poor condition — immediate maintenance recommended'}
                  </p>
                </div>

                {/* Assigned Route */}
                {aircraft.assignedRoute && (
                  <div className="p-5 rounded-xl bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 border border-blue-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <Route className="w-5 h-5 text-blue-400" />
                      <span className="font-semibold text-blue-300">Assigned Route</span>
                    </div>
                    <div className="text-xl font-bold text-white">{aircraft.assignedRoute}</div>
                  </div>
                )}

                <Separator className="bg-[#1a1f2e]" />

                {/* Resale Value */}
                <div className="p-5 rounded-xl bg-gradient-to-br from-rose-900/20 to-red-900/10 border border-rose-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown className="w-5 h-5 text-rose-400" />
                    <span className="font-semibold text-rose-300">Resale Value</span>
                  </div>
                  <p className="text-sm text-gray-400 mb-3">
                    Current market value based on age, condition, and upgrades
                  </p>
                  <div className="flex items-baseline gap-3 mb-2">
                    <div className="text-3xl font-bold text-emerald-400">
                      ${(resaleValue / 1_000_000).toFixed(1)}M
                    </div>
                    <div className="text-sm text-rose-400">
                      -{depreciationPercent}% from purchase
                    </div>
                  </div>
                </div>

                {/* Logbook teaser if registry exists */}
                {reg && (
                  <button
                    onClick={() => setMainTab('logbook')}
                    className="w-full flex items-center justify-between p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 hover:border-cyan-500/40 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-cyan-400" />
                      <div className="text-left">
                        <div className="text-sm text-cyan-300">Aircraft Logbook</div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {reg.ownershipHistory.length} operators · {incidentCount} incidents · {modCount} modifications
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-cyan-400 transition-colors" />
                  </button>
                )}

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3">
                  {onConfigureSeats && (
                    <Button onClick={() => onConfigureSeats(aircraft.id)} className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500">
                      <Settings className="w-4 h-4 mr-2" />Configure Seats
                    </Button>
                  )}
                  {aircraft.status === 'available' && onAssignRoute && (
                    <Button onClick={() => { onAssignRoute(aircraft.id); onClose(); }} className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-lg">
                      <Route className="w-4 h-4 mr-2" />Assign Route
                    </Button>
                  )}
                  {aircraft.status === 'in-flight' && onGround && (
                    <Button onClick={() => { onGround(aircraft.id); onClose(); }} variant="destructive" className="flex-1">
                      <X className="w-4 h-4 mr-2" />Ground Aircraft
                    </Button>
                  )}
                  {aircraft.condition < 90 && onMaintenance && (
                    <Button onClick={() => { onMaintenance(aircraft.id); onClose(); }} variant="outline" className="flex-1 border-amber-500/50 text-amber-400 hover:bg-amber-500/10">
                      <Wrench className="w-4 h-4 mr-2" />Maintenance
                    </Button>
                  )}
                  {onUpgrade && (
                    <Button onClick={() => { onUpgrade(aircraft.id); onClose(); }} className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500">
                      <Zap className="w-4 h-4 mr-2" />Upgrade
                    </Button>
                  )}
                </div>

                <div className="flex gap-3">
                  {onSell && (
                    <Button onClick={() => { onSell(aircraft.id); onClose(); }} variant="outline" className="flex-1 border-rose-500/50 text-rose-400 hover:bg-rose-500/10">
                      <Trash2 className="w-4 h-4 mr-2" />Sell Aircraft
                    </Button>
                  )}
                  <Button onClick={onClose} variant="outline" className="flex-1 border-[#1a1f2e] hover:bg-[#1a1f2e]">
                    Close
                  </Button>
                </div>
              </>
            )}

            {/* ════ LOGBOOK TAB ════ */}
            {reg && mainTab === 'logbook' && (
              <>
                {/* Registry quick-stats */}
                <div className="grid grid-cols-4 gap-px bg-[#1a1f2e] rounded-xl overflow-hidden border border-[#1a1f2e]">
                  {[
                    { label: 'First Flight', value: reg.firstFlight },
                    { label: 'Total Hours',  value: `${(reg.totalHours / 1000).toFixed(1)}k` },
                    { label: 'Cycles',       value: `${(reg.totalCycles / 1000).toFixed(1)}k` },
                    { label: 'Operators',    value: reg.ownershipHistory.length },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-[#0d1220] p-3 text-center">
                      <div className="text-sm text-white">{value}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Logbook sub-tabs */}
                <div className="flex border-b border-[#1a1f2e]">
                  {([
                    { key: 'history',   label: `History (${reg.ownershipHistory.length})`, icon: History },
                    { key: 'incidents', label: `Incidents (${incidentCount})`, icon: AlertTriangle },
                    { key: 'mods',      label: `Mods (${modCount})`, icon: Wrench },
                  ] as { key: LogbookTab; label: string; icon: React.ElementType }[]).map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setLogTab(key)}
                      className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                        logTab === key
                          ? 'border-cyan-500 text-cyan-400'
                          : 'border-transparent text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  ))}
                </div>

                {/* ── History ── */}
                {logTab === 'history' && (
                  <div className="space-y-0">
                    {[...reg.ownershipHistory].reverse().map((record, idx, arr) => {
                      const isCurrent = record.endDate === null;
                      const operatorIata = record.operatorIata !== '--' ? record.operatorIata : null;
                      return (
                        <div key={record.id} className="flex gap-3">
                          <div className="flex flex-col items-center pt-1.5">
                            <div className={`w-3 h-3 rounded-full flex-shrink-0 border-2 ${
                              isCurrent ? 'bg-cyan-400 border-cyan-300' : 'bg-[#1a1f2e] border-gray-600'
                            }`} />
                            {idx < arr.length - 1 && (
                              <div className="w-px flex-1 bg-[#1a1f2e] mt-1 min-h-[40px]" />
                            )}
                          </div>
                          <div className={`flex-1 pb-4 ${idx < arr.length - 1 ? 'border-b border-[#1a1f2e]/40' : ''}`}>
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2.5">
                                <AirlineLogo
                                  iata={operatorIata ?? undefined}
                                  name={record.operator}
                                  size="md"
                                  className="mt-0.5 ring-1 ring-white/10"
                                />
                                <div>
                                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                    <span className="text-sm text-white">{record.operator}</span>
                                    {operatorIata && (
                                      <span className="text-[10px] font-mono bg-[#1a1f2e] text-gray-400 px-1.5 py-0.5 rounded">
                                        {operatorIata}
                                      </span>
                                    )}
                                    {isCurrent && (
                                      <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                                        Previous
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                                    <span className="font-mono text-blue-400/80">{record.registration}</span>
                                    <span>·</span>
                                    <span>{record.operatorCountry}</span>
                                    <span>·</span>
                                    <span className="capitalize">{record.ownershipType}</span>
                                  </div>
                                  {record.notes && (
                                    <div className="text-xs text-gray-600 italic mt-1">{record.notes}</div>
                                  )}
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <div className="text-xs text-gray-400">{record.startDate}</div>
                                <div className="text-xs text-gray-600 mt-0.5">{record.endDate ?? 'Sold'}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* "You" — current owner */}
                    <div className="flex gap-3 mt-1">
                      <div className="flex flex-col items-center pt-1.5">
                        <div className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-emerald-300 flex-shrink-0" />
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-md bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-[9px] text-emerald-400">YOU</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-white">Your Airline</span>
                              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                                Current Owner
                              </span>
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {aircraft.registration && (
                                <span className="font-mono text-blue-400/80 mr-2">{aircraft.registration}</span>
                              )}
                              Purchased · {aircraft.age}y in your fleet
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── Incidents ── */}
                {logTab === 'incidents' && (
                  <div className="space-y-3">
                    {incidentCount === 0 ? (
                      <div className="text-center py-10 text-gray-500">
                        <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No incidents on record — clean aircraft</p>
                      </div>
                    ) : reg!.incidents.map((inc, i) => (
                      <div key={i} className="bg-[#111827] border border-[#1a1f2e] rounded-xl p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-medium border rounded px-2 py-0.5 ${getSeverityColor(inc.severity)}`}>
                              {getSeverityLabel(inc.severity)}
                            </span>
                            <span className="text-sm text-white">{inc.type}</span>
                          </div>
                          <span className="text-xs text-gray-500 whitespace-nowrap">{inc.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                          {inc.location}
                          {inc.flightNumber && (
                            <><span className="text-gray-600 mx-0.5">·</span><span className="font-mono">{inc.flightNumber}</span></>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed">{inc.description}</p>
                        {inc.repairDays && (
                          <div className="mt-2 text-xs text-orange-400/80 flex items-center gap-1">
                            <Wrench className="w-3 h-3" />{inc.repairDays} days AOG for repairs
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* ── Mods ── */}
                {logTab === 'mods' && (
                  <div className="space-y-3">
                    {modCount === 0 ? (
                      <div className="text-center py-10 text-gray-500">
                        <Wrench className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No modifications on record</p>
                      </div>
                    ) : reg!.modifications.map((mod, i) => (
                      <div key={i} className="bg-[#111827] border border-[#1a1f2e] rounded-xl p-4">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-sm text-white">{mod.type}</span>
                          <span className="text-xs text-gray-500 whitespace-nowrap">{mod.date}</span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">{mod.description}</p>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Wrench className="w-3 h-3" />{mod.facility}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Back / Close */}
                <div className="flex gap-3 pt-2">
                  <Button onClick={() => setMainTab('specs')} variant="outline" className="flex-1 border-[#1a1f2e] hover:bg-[#1a1f2e]">
                    ← Specifications
                  </Button>
                  <Button onClick={onClose} variant="outline" className="flex-1 border-[#1a1f2e] hover:bg-[#1a1f2e]">
                    Close
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
