import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Search, X, ChevronDown, ChevronUp, Clock, AlertTriangle,
  Wrench, Tag, Users, ChevronRight, Activity,
  ShoppingCart, Info, History, TrendingDown,
  ArrowUpDown,
} from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { AirlineLogo } from './AirlineLogo';
import {
  worldAircraftRegistry,
  WorldAircraft,
  getConditionColor,
  getConditionBar,
  getSeverityColor,
  getSeverityLabel,
} from '../data/aircraftRegistry';

// ─── Aircraft photo map (same as AircraftMarketCard) ─────────────────────────

const aircraftImages: Record<string, string> = {
  'Boeing 737':  'https://images.unsplash.com/photo-1685873781030-b24e44dc3cda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3MzclMjBhaXJsaW5lciUyMGZsaWdodHxlbnwxfHx8fDE3NzEzMjcwMjh8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Boeing 777':  'https://images.unsplash.com/photo-1767868280592-90e34c041fd6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3NzctMzAwJTIwd2lkZWJvZHklMjBzaWRlfGVufDF8fHx8MTc3MTMyNzAyM3ww&ixlib=rb-4.1.0&q=80&w=1080',
  'Boeing 787':  'https://images.unsplash.com/photo-1717258679609-08aaf5bbe3cd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3ODctOSUyMERyZWFtbGluZXIlMjBwcm9maWxlfGVufDF8fHx8MTc3MTMyNzAyMnww&ixlib=rb-4.1.0&q=80&w=1080',
  'Boeing 747':  'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Boeing 767':  'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Airbus A320': 'https://images.unsplash.com/photo-1724600821056-8088d8140373?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIwJTIwZmFtaWx5JTIwamV0fGVufDF8fHx8MTc3MTMyNzAyOXww&ixlib=rb-4.1.0&q=80&w=1080',
  'Airbus A321': 'https://images.unsplash.com/photo-1698765735124-5306192d6afb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIxbmVvJTIwdGFrZW9mZnxlbnwxfHx8fDE3NzEzMjcwMjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Airbus A350': 'https://images.unsplash.com/photo-1756182680486-77d633e3e6a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzUwLTkwMCUyMFhXQnxlbnwxfHx8fDE3NzEzMjcwMjV8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Airbus A380': 'https://images.unsplash.com/photo-1542450358-d9a5550f504c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzgwJTIwbGFyZ2UlMjBhaXJjcmFmdHxlbnwxfHx8fDE3NzEzMjcwMjl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Regional':    'https://images.unsplash.com/photo-1550096779-7321cab87d8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxFbWJyYWVyJTIwcmVnaW9uYWwlMjBqZXQlMjBzaWRlfGVufDF8fHx8MTc3MTMyNzAyNnww&ixlib=rb-4.1.0&q=80&w=1080',
  'Default':     'https://images.unsplash.com/photo-1765061042123-b7b42d9f4366?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMGNvbW1lcmNpYWwlMjBhaXJjcmFmdCUyMGJsdWUlMjBza3l8ZW58MXx8fHwxNzcxMzI3MDMwfDA&ixlib=rb-4.1.0&q=80&w=1080',
};

function getAircraftImage(manufacturer: string, model: string, category: string): string {
  const key = `${manufacturer} ${model.split('-')[0].split(' ')[0]}`;
  // Try full key first e.g. "Boeing 737", "Airbus A320"
  if (aircraftImages[key]) return aircraftImages[key];
  // Try "Manufacturer First4chars" fallback
  const shortKey = `${manufacturer} ${model.substring(0, 4)}`;
  if (aircraftImages[shortKey]) return aircraftImages[shortKey];
  if (category === 'regional') return aircraftImages['Regional'];
  return aircraftImages['Default'];
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UsedListingAircraft {
  id: string;
  manufacturer: string;
  model: string;
  category: 'narrow-body' | 'wide-body' | 'regional' | 'long-haul';
  aircraftType?: 'passenger' | 'cargo' | 'combi';
  seats: number;
  range: number;
  fuelConsumption: number;
  purchasePrice: number;
  condition: number;
  age: number;
  msn?: string;
  registration?: string;
  previousOwners?: number;
  totalHours?: number;
  totalCycles?: number;
  sellerName?: string;
  registryEntry?: WorldAircraft;
  // Legacy fields
  currentOwner?: string;
  discount?: number;
  discountPercent?: number;
}

interface Props {
  legacyListings: UsedListingAircraft[];
  onPurchase: (aircraft: UsedListingAircraft) => void;
}

// ─── Registry conversion ──────────────────────────────────────────────────────

function fuelFromCategory(cat: string): number {
  switch (cat) {
    case 'regional':     return 2.8;
    case 'narrow-body':  return 4.5;
    case 'wide-body':    return 8.2;
    case 'long-haul':    return 11.4;
    default:             return 4.5;
  }
}

function seatsFromRegistry(a: WorldAircraft): number {
  if (a.seats) return a.seats;
  switch (a.category) {
    case 'regional':    return 72;
    case 'narrow-body': return 180;
    case 'wide-body':   return 280;
    case 'long-haul':   return 380;
    default:            return 180;
  }
}

function registryToListing(a: WorldAircraft): UsedListingAircraft {
  return {
    id: `reg-${a.msn}`,
    manufacturer: a.manufacturer,
    model: a.model,
    category: a.category,
    aircraftType: 'passenger',
    seats: seatsFromRegistry(a),
    range: a.maxRange,
    fuelConsumption: fuelFromCategory(a.category),
    purchasePrice: a.forSalePrice ?? 0,
    condition: a.condition,
    age: a.age,
    msn: a.msn,
    registration: a.currentRegistration,
    previousOwners: a.ownershipHistory.length,
    totalHours: a.totalHours,
    totalCycles: a.totalCycles,
    sellerName: a.forSaleBy,
    registryEntry: a,
  };
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────

function DetailPanel({
  listing,
  onClose,
  onBuy,
}: {
  listing: UsedListingAircraft;
  onClose: () => void;
  onBuy: () => void;
}) {
  const [tab, setTab] = useState<'overview' | 'history' | 'incidents' | 'mods'>('overview');
  const reg = listing.registryEntry;
  const imgUrl = getAircraftImage(listing.manufacturer, listing.model, listing.category);

  // seller info: from registry or legacy fields
  const sellerName = listing.sellerName ?? listing.currentOwner ?? '—';
  // Try to get seller IATA from last ownership record
  const sellerIata = reg?.ownershipHistory?.[reg.ownershipHistory.length - 1]?.operatorIata ?? null;

  const tabs = [
    { key: 'overview' as const, label: 'Overview',   icon: Info },
    ...(reg ? [
      { key: 'history'   as const, label: `History (${reg.ownershipHistory.length})`, icon: History },
      { key: 'incidents' as const, label: `Incidents (${reg.incidents.length})`,       icon: AlertTriangle },
      { key: 'mods'      as const, label: `Mods (${reg.modifications.length})`,        icon: Wrench },
    ] : []),
  ];

  return (
    <div className="fixed inset-0 z-[300] flex items-stretch justify-end">
      {/* Backdrop */}
      <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <motion.div
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="w-full max-w-[620px] bg-[#0a0e1a] border-l border-[#1a1f2e] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* ── Hero image header ── */}
        <div className="relative h-52 flex-shrink-0 overflow-hidden">
          {/* Photo */}
          <ImageWithFallback
            src={imgUrl}
            alt={`${listing.manufacturer} ${listing.model}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Gradient overlay — heavier at bottom for text, lighter at top */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e1a] via-[#0a0e1a]/60 to-transparent" />
          {/* Amber tint */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-lg bg-black/50 backdrop-blur-sm text-gray-300 hover:text-white hover:bg-black/70 transition-colors z-10"
          >
            <X className="w-4 h-4" />
          </button>

          {/* For Sale badge */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
            {listing.msn && (
              <span className="text-[11px] font-mono bg-black/60 backdrop-blur-sm text-gray-300 px-2 py-1 rounded">
                MSN {listing.msn}
              </span>
            )}
            <span className="text-[11px] font-medium bg-amber-500/20 backdrop-blur-sm border border-amber-500/40 text-amber-300 px-2 py-1 rounded">
              For Sale
            </span>
          </div>

          {/* Aircraft name + seller logo at bottom of hero */}
          <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl text-white drop-shadow-lg">
                  {listing.manufacturer} <span className="text-amber-300">{listing.model}</span>
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  {/* Seller logo */}
                  <AirlineLogo
                    iata={sellerIata !== '--' ? sellerIata : null}
                    name={sellerName}
                    size="sm"
                    className="ring-1 ring-white/20"
                  />
                  <span className="text-xs text-gray-300 drop-shadow">{sellerName}</span>
                  {listing.registration && (
                    <span className="text-sm font-mono text-blue-300 drop-shadow ml-1">{listing.registration}</span>
                  )}
                </div>
              </div>
              {/* Price */}
              <div className="text-right flex-shrink-0">
                <div className="text-2xl text-amber-300 drop-shadow-lg">
                  ${(listing.purchasePrice / 1_000_000).toFixed(1)}M
                </div>
                {listing.discountPercent && (
                  <div className="text-xs text-green-400">-{listing.discountPercent}% vs new</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Stats row ── */}
        <div className="grid grid-cols-4 gap-px bg-[#1a1f2e] border-b border-[#1a1f2e] flex-shrink-0">
          {[
            { label: 'Age',    value: `${listing.age}y`,     icon: Clock },
            { label: 'Hours',  value: listing.totalHours  ? `${(listing.totalHours  / 1000).toFixed(1)}k` : '—', icon: Activity },
            { label: 'Cycles', value: listing.totalCycles ? `${(listing.totalCycles / 1000).toFixed(1)}k` : '—', icon: ArrowUpDown },
            { label: 'Owners', value: listing.previousOwners ?? '—', icon: Users },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-[#0d1220] py-3 text-center">
              <Icon className="w-3.5 h-3.5 text-gray-500 mx-auto mb-1" />
              <div className="text-sm text-white">{value}</div>
              <div className="text-[10px] text-gray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* ── Condition bar + Buy CTA ── */}
        <div className="px-5 py-3 border-b border-[#1a1f2e] flex-shrink-0 space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-gray-500">Airframe Condition</span>
              <span className={`text-xs font-medium ${getConditionColor(listing.condition)}`}>
                {listing.condition}%
              </span>
            </div>
            <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${getConditionBar(listing.condition)}`}
                style={{ width: `${listing.condition}%` }}
              />
            </div>
          </div>

          <Button
            onClick={onBuy}
            className="w-full bg-amber-600 hover:bg-amber-500 text-white"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Purchase Aircraft
          </Button>
        </div>

        {/* ── Tabs ── */}
        <div className="flex border-b border-[#1a1f2e] px-4 overflow-x-auto flex-shrink-0">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === key
                  ? 'border-amber-500 text-amber-400'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* ── Tab content ── */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Model',       value: listing.model },
                  { label: 'Category',    value: listing.category.replace('-', ' ') },
                  { label: 'Seats',       value: listing.seats.toLocaleString() },
                  { label: 'Range',       value: `${listing.range.toLocaleString()} km` },
                  { label: 'Fuel/100km',  value: `${listing.fuelConsumption}L` },
                  { label: 'Engine',      value: reg?.engineType     ?? '—' },
                  { label: 'First Flight',value: reg?.firstFlight    ?? '—' },
                  { label: 'Delivered',   value: reg?.deliveryDate   ?? '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-[#111827] rounded-lg p-3">
                    <div className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">{label}</div>
                    <div className="text-sm text-white capitalize">{value}</div>
                  </div>
                ))}
              </div>

              {reg && reg.incidents.length > 0 && (
                <div className="bg-orange-500/5 border border-orange-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-orange-400 text-xs mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {reg.incidents.length} incident{reg.incidents.length > 1 ? 's' : ''} on record
                  </div>
                  <button
                    onClick={() => setTab('incidents')}
                    className="text-xs text-orange-400/70 hover:text-orange-400 flex items-center gap-1 transition-colors"
                  >
                    View incident log <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* HISTORY */}
          {tab === 'history' && reg && (
            <div className="space-y-0">
              {[...reg.ownershipHistory].reverse().map((record, idx, arr) => {
                const isCurrent = record.endDate === null;
                return (
                  <div key={record.id} className="flex gap-3">
                    <div className="flex flex-col items-center pt-1.5">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 border-2 ${isCurrent ? 'bg-amber-400 border-amber-300' : 'bg-[#1a1f2e] border-gray-600'}`} />
                      {idx < arr.length - 1 && <div className="w-px flex-1 bg-[#1a1f2e] mt-1 min-h-[36px]" />}
                    </div>
                    <div className={`flex-1 pb-4 ${idx < arr.length - 1 ? 'border-b border-[#1a1f2e]/50' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          {/* Airline logo in timeline */}
                          <AirlineLogo
                            iata={record.operatorIata !== '--' ? record.operatorIata : null}
                            name={record.operator}
                            size="md"
                            className="mt-0.5 ring-1 ring-white/10"
                          />
                          <div>
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="text-sm text-white">{record.operator}</span>
                              {record.operatorIata !== '--' && (
                                <span className="text-[10px] font-mono bg-[#1a1f2e] text-gray-400 px-1.5 py-0.5 rounded">
                                  {record.operatorIata}
                                </span>
                              )}
                              {isCurrent && (
                                <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded">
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
                              <div className="text-xs text-gray-600 italic mt-1">{record.notes}</div>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xs text-gray-400">{record.startDate}</div>
                          <div className="text-xs text-gray-600 mt-0.5">{record.endDate ?? 'Present'}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* INCIDENTS */}
          {tab === 'incidents' && reg && (
            <div className="space-y-3">
              {reg.incidents.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No incidents on record</p>
                </div>
              ) : reg.incidents.map((inc, i) => (
                <div key={i} className="bg-[#111827] border border-[#1a1f2e] rounded-lg p-3.5">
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
                      <Wrench className="w-3 h-3" />
                      {inc.repairDays} days AOG for repairs
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* MODS */}
          {tab === 'mods' && reg && (
            <div className="space-y-3">
              {reg.modifications.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <Wrench className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No modifications on record</p>
                </div>
              ) : reg.modifications.map((mod, i) => (
                <div key={i} className="bg-[#111827] border border-[#1a1f2e] rounded-lg p-3.5">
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
        </div>
      </motion.div>
    </div>
  );
}

// ─── Listing Row ──────────────────────────────────────────────────────────────

function ListingRow({
  listing,
  onClick,
  isSelected,
}: {
  listing: UsedListingAircraft;
  onClick: () => void;
  isSelected: boolean;
}) {
  const hasIncidents = (listing.registryEntry?.incidents.length ?? 0) > 0;

  // Last operator — for the logo tile
  const reg = listing.registryEntry;
  const lastRecord = reg?.ownershipHistory?.[reg.ownershipHistory.length - 1];
  const operatorName = lastRecord?.operator ?? listing.sellerName ?? listing.currentOwner ?? 'Unknown';
  const operatorIata = lastRecord?.operatorIata !== '--' ? lastRecord?.operatorIata : null;

  // Seller (for "Info" column flags)
  const sellerName = listing.sellerName ?? listing.currentOwner ?? '';

  return (
    <div
      onClick={onClick}
      className={`group flex items-center gap-3 px-4 py-3 cursor-pointer transition-all hover:bg-[#0d1220] border-b border-[#1a1f2e] ${
        isSelected
          ? 'bg-amber-500/5 border-l-2 border-l-amber-500'
          : 'border-l-2 border-l-transparent'
      }`}
    >
      {/* Last-operator logo tile (replaces photo) */}
      <div className="w-14 h-10 rounded-lg overflow-hidden flex-shrink-0 relative bg-[#1a1f2e] flex items-center justify-center">
        <AirlineLogo
          iata={operatorIata ?? undefined}
          name={operatorName}
          size="lg"
        />
        {/* condition dot */}
        <div className={`absolute bottom-1 right-1 w-2 h-2 rounded-full border border-black/40 ${
          listing.condition >= 80 ? 'bg-green-400' :
          listing.condition >= 60 ? 'bg-cyan-400' :
          listing.condition >= 40 ? 'bg-yellow-400' : 'bg-red-400'
        }`} />
      </div>

      {/* Reg / MSN */}
      <div className="w-24 flex-shrink-0">
        {listing.registration
          ? <div className="text-sm font-mono text-blue-400">{listing.registration}</div>
          : null}
        {listing.msn
          ? <div className="text-[10px] text-gray-600 font-mono">MSN {listing.msn}</div>
          : <div className="text-[10px] text-gray-600">{listing.currentOwner}</div>}
      </div>

      {/* Model */}
      <div className="flex-1 min-w-0">
        <div className="text-sm text-white truncate">{listing.manufacturer} {listing.model}</div>
        <div className="text-xs text-gray-500">
          {listing.category.replace('-', ' ')} · {listing.seats} seats · {listing.range.toLocaleString()} km
        </div>
      </div>

      {/* Age + hours */}
      <div className="w-16 flex-shrink-0 hidden sm:block text-right">
        <div className="text-sm text-white">{listing.age}y</div>
        <div className="text-[10px] text-gray-600">
          {listing.totalHours ? `${(listing.totalHours / 1000).toFixed(1)}k h` : '—'}
        </div>
      </div>

      {/* Condition bar */}
      <div className="w-20 flex-shrink-0 hidden md:block">
        <div className={`text-[10px] mb-1 ${getConditionColor(listing.condition)}`}>
          {listing.condition}%
        </div>
        <div className="h-1 bg-[#1a1f2e] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${getConditionBar(listing.condition)}`}
            style={{ width: `${listing.condition}%` }}
          />
        </div>
      </div>

      {/* Seller logo + history flags */}
      <div className="hidden lg:flex items-center gap-2 w-20 flex-shrink-0">
        {hasIncidents && <AlertTriangle className="w-3.5 h-3.5 text-orange-400/70" />}
        {listing.registryEntry && !hasIncidents && (
          <History className="w-3 h-3 text-cyan-500/40" />
        )}
      </div>

      {/* Price */}
      <div className="text-right flex-shrink-0 w-20">
        <div className="text-sm text-amber-300">${(listing.purchasePrice / 1_000_000).toFixed(1)}M</div>
        {listing.discountPercent && (
          <div className="text-[10px] text-green-400">-{listing.discountPercent}%</div>
        )}
      </div>

      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 flex-shrink-0 transition-colors" />
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function UsedMarketTab({ legacyListings, onPurchase }: Props) {
  const [search,     setSearch]     = useState('');
  const [familyFilter, setFamily]   = useState('All');
  const [sortBy,     setSortBy]     = useState<'price' | 'age' | 'condition'>('price');
  const [sortDir,    setSortDir]    = useState<'asc' | 'desc'>('asc');
  const [selected,   setSelected]   = useState<UsedListingAircraft | null>(null);

  const registryListings = useMemo(
    () => worldAircraftRegistry
      .filter(a => a.currentStatus === 'for-sale' && a.forSalePrice)
      .map(registryToListing),
    [],
  );

  const allListings = useMemo(
    () => [...legacyListings, ...registryListings],
    [legacyListings, registryListings],
  );

  const filtered = useMemo(() => {
    let list = [...allListings];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(l =>
        l.model.toLowerCase().includes(q) ||
        l.manufacturer.toLowerCase().includes(q) ||
        (l.registration?.toLowerCase() ?? '').includes(q) ||
        (l.msn?.includes(q) ?? false) ||
        (l.sellerName?.toLowerCase() ?? '').includes(q) ||
        (l.currentOwner?.toLowerCase() ?? '').includes(q),
      );
    }

    if (familyFilter !== 'All') {
      list = list.filter(l =>
        l.registryEntry
          ? l.registryEntry.family === familyFilter
          : l.model.toUpperCase().includes(familyFilter.replace('B', '').replace('A', ''))
      );
    }

    list.sort((a, b) => {
      const va = sortBy === 'price' ? a.purchasePrice : sortBy === 'age' ? a.age : a.condition;
      const vb = sortBy === 'price' ? b.purchasePrice : sortBy === 'age' ? b.age : b.condition;
      return sortDir === 'asc' ? va - vb : vb - va;
    });

    return list;
  }, [allListings, search, familyFilter, sortBy, sortDir]);

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortDir('asc'); }
  };

  const SortBtn = ({ label, field }: { label: string; field: typeof sortBy }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 text-[10px] text-gray-500 uppercase tracking-wide hover:text-gray-300 transition-colors"
    >
      {label}
      {sortBy === field && (sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
    </button>
  );

  const registryCount = registryListings.length;

  return (
    <div className="space-y-4">

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
        <TrendingDown className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-amber-300">Used Aircraft Market</span>
            <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">
              {allListings.length} listings
            </span>
            <span className="text-[10px] text-cyan-400 flex items-center gap-1">
              <History className="w-3 h-3" />
              {registryCount} with full ownership history
            </span>
          </div>
          <p className="text-xs text-amber-200/60 mt-0.5">
            Click any listing to view ownership history, incidents and modifications before buying.
          </p>
        </div>
      </div>

      {/* Search + family pills */}
      <div className="bg-[#0d1220] border border-[#1a1f2e] rounded-xl p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by registration, MSN, model, seller..."
            className="pl-9 bg-[#111827] border-[#1a1f2e] text-gray-200 placeholder:text-gray-600 focus-visible:ring-amber-500/20 text-sm"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'B737', 'B737 MAX', 'B747', 'B767', 'B777', 'B787', 'A320', 'A350', 'A380', 'ATR 72', 'E-Jet'].map(f => (
            <button
              key={f}
              onClick={() => setFamily(f)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                familyFilter === f
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                  : 'border-[#1a1f2e] text-gray-500 hover:text-gray-300 hover:border-gray-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0d1220] border border-[#1a1f2e] rounded-xl overflow-hidden">
        {/* Column headers */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-[#1a1f2e] bg-[#0a0e1a]">
          <div className="w-14 flex-shrink-0" />
          <div className="w-24 flex-shrink-0 text-[10px] text-gray-500 uppercase tracking-wide">Reg / MSN</div>
          <div className="flex-1 text-[10px] text-gray-500 uppercase tracking-wide">Aircraft</div>
          <div className="w-16 hidden sm:block flex-shrink-0 text-right">
            <SortBtn label="Age" field="age" />
          </div>
          <div className="w-20 hidden md:block flex-shrink-0">
            <SortBtn label="Cond." field="condition" />
          </div>
          <div className="w-16 hidden lg:block flex-shrink-0 text-[10px] text-gray-500 uppercase tracking-wide">Info</div>
          <div className="w-20 flex-shrink-0 text-right">
            <SortBtn label="Price" field="price" />
          </div>
          <div className="w-4 flex-shrink-0" />
        </div>

        {/* Count */}
        <div className="px-4 py-2 bg-[#0a0e1a]/50 border-b border-[#1a1f2e] flex items-center justify-between">
          <span className="text-xs text-gray-500">{filtered.length} aircraft available</span>
          {(search || familyFilter !== 'All') && (
            <button
              onClick={() => { setSearch(''); setFamily('All'); }}
              className="text-xs text-amber-400/70 hover:text-amber-400 transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-14 text-gray-500">
            <Tag className="w-8 h-8 mx-auto mb-2 opacity-20" />
            <p className="text-sm">No listings match your search</p>
          </div>
        ) : (
          filtered.map(listing => (
            <ListingRow
              key={listing.id}
              listing={listing}
              onClick={() => setSelected(s => s?.id === listing.id ? null : listing)}
              isSelected={selected?.id === listing.id}
            />
          ))
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-600 px-1">
        <span className="flex items-center gap-1.5"><History className="w-3 h-3 text-cyan-500/60" />Full registry history</span>
        <span className="flex items-center gap-1.5"><AlertTriangle className="w-3 h-3 text-orange-400/60" />Incidents on record</span>
        <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-400" />Condition ≥ 80%</span>
        <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-yellow-400" />40–79%</span>
        <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-400" />&lt; 40%</span>
      </div>

      {/* Detail panel */}
      {selected && (
        <DetailPanel
          listing={selected}
          onClose={() => setSelected(null)}
          onBuy={() => { onPurchase(selected); setSelected(null); }}
        />
      )}
    </div>
  );
}