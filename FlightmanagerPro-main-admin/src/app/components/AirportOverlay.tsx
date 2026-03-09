import { motion } from 'motion/react';
import { 
  X, Building2, Plane, Zap, Crown, Wrench, Package, Fuel,
  Users, DollarSign, AlertCircle, CheckCircle, Lock, Plus, TrendingUp,
  Calculator, Cuboid
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { VisuallyHidden } from './ui/visually-hidden';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Airport } from '../data/gameData';
import { countryFlags } from '../data/gameData';
import { useState, useMemo } from 'react';
import { Airport3DView } from './Airport3DView';

interface AirportOverlayProps {
  airport: Airport | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playerRoutes?: number;
}

interface Building {
  id: string;
  name: string;
  icon: any;
  color: string;
  borderColor: string;
  active: boolean;
  description: string;
  cost: number;
}

export function AirportOverlay({ 
  airport, 
  open, 
  onOpenChange,
  playerRoutes = 0 
}: AirportOverlayProps) {
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  
  // Calculate airport class parameters
  const airportClass = useMemo(() => {
    if (!airport) return {
      runwayCount: 0,
      terminalCount: 0,
      parkingSpots: 0,
      controlTowerHeight: 0,
    };
    
    switch (airport.size) {
      case 'hub':
        return {
          runwayCount: Math.min(airport.runways, 4),
          terminalCount: Math.min(airport.terminals, 6),
          parkingSpots: 24,
          controlTowerHeight: 120,
        };
      case 'major':
        return {
          runwayCount: Math.min(airport.runways, 3),
          terminalCount: Math.min(airport.terminals, 4),
          parkingSpots: 16,
          controlTowerHeight: 100,
        };
      case 'regional':
        return {
          runwayCount: Math.min(airport.runways, 2),
          terminalCount: Math.min(airport.terminals, 2),
          parkingSpots: 8,
          controlTowerHeight: 80,
        };
    }
  }, [airport]);

  // Define available buildings
  const buildings: Building[] = useMemo(() => {
    if (!airport) return [];
    
    return [
      {
        id: 'lounge',
        name: 'Premium Lounge',
        icon: Crown,
        color: '#a855f7',
        borderColor: '#9333ea',
        active: airport.facilities.lounge,
        description: '+15% satisfaction, +10% biz demand',
        cost: 500000
      },
      {
        id: 'maintenance',
        name: 'Maintenance Hangar',
        icon: Wrench,
        color: '#0ea5e9',
        borderColor: '#0284c7',
        active: airport.facilities.maintenance,
        description: '-20% maintenance costs',
        cost: 1200000
      },
      {
        id: 'cargo',
        name: 'Cargo Terminal',
        icon: Package,
        color: '#f97316',
        borderColor: '#ea580c',
        active: airport.facilities.cargo,
        description: 'Unlock freight revenue',
        cost: 800000
      },
      {
        id: 'refueling',
        name: 'Fuel Station',
        icon: Fuel,
        color: '#22c55e',
        borderColor: '#16a34a',
        active: airport.facilities.refueling,
        description: '-12% fuel costs',
        cost: 350000
      }
    ];
  }, [airport]);

  // Calculate total infrastructure value
  const infrastructureValue = useMemo(() => {
    if (!airport) return {
      current: 0,
      slots: 0,
      buildings: 0,
      potential: 0,
      totalPossible: 0
    };
    
    const slotValue = airport.slots.playerOwned * airport.slots.purchaseCost;
    const buildingsValue = buildings.reduce((sum, b) => sum + (b.active ? b.cost : 0), 0);
    const total = slotValue + buildingsValue;
    
    const potentialValue = buildings.reduce((sum, b) => sum + (!b.active ? b.cost : 0), 0);
    const availableSlotValue = airport.slots.available * airport.slots.purchaseCost;
    
    return {
      current: total,
      slots: slotValue,
      buildings: buildingsValue,
      potential: potentialValue + availableSlotValue,
      totalPossible: slotValue + buildingsValue + potentialValue + availableSlotValue
    };
  }, [airport, buildings]);

  if (!airport) return null;

  const slotsUsedPercent = ((airport.slots.occupied + airport.slots.playerOwned) / airport.slots.total) * 100;
  const playerSlotsPercent = (airport.slots.playerOwned / airport.slots.total) * 100;

  const getSizeColor = () => {
    switch (airport.size) {
      case 'hub': return { bg: 'from-purple-500 to-pink-500', border: 'border-purple-500', text: 'text-purple-400' };
      case 'major': return { bg: 'from-cyan-500 to-blue-500', border: 'border-cyan-500', text: 'text-cyan-400' };
      case 'regional': return { bg: 'from-green-500 to-emerald-500', border: 'border-green-500', text: 'text-green-400' };
    }
  };

  const colors = getSizeColor();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[1600px] w-[95vw] max-h-[90vh] bg-[#0a0e1a] border-[#1a1f2e] p-0 overflow-hidden">
        <VisuallyHidden>
          <DialogTitle>Airport Details: {airport.code} - {airport.name}</DialogTitle>
          <DialogDescription>
            View and manage airport infrastructure, facilities, and slots for {airport.code} airport
          </DialogDescription>
        </VisuallyHidden>
        
        {/* Header */}
        <div className={`bg-gradient-to-r ${colors.bg} p-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-3xl font-bold text-white">{airport.code}</h2>
                  <span className="text-3xl">{countryFlags[airport.countryCode]}</span>
                  <Badge className="bg-white/20 text-white border-0">
                    {airport.size.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-white/90 text-sm mt-1">{airport.name} • {airport.city}, {airport.country}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-white/80">
                  <span>{airport.annualPassengers}M pax/year</span>
                  <span>•</span>
                  <span>{airportClass.terminalCount} Terminals</span>
                  <span>•</span>
                  <span>{airportClass.runwayCount} Runways</span>
                  <span>•</span>
                  <span>{airportClass.parkingSpots} Parking Spots</span>
                </div>
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onOpenChange(false)}
              className="text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-140px)]">
          {/* Main 2D Airport View */}
          <div className="flex-1 p-6 overflow-auto">
            <div className="relative bg-[#0f1420] rounded-xl border border-[#1a1f2e] p-8 min-h-[600px]">
              {/* Grid background */}
              <svg className="absolute inset-0 w-full h-full opacity-10" style={{ zIndex: 0 }}>
                <defs>
                  <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="currentColor" strokeWidth="0.5" className={colors.text} />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              <svg viewBox="0 0 1000 600" className="w-full h-full relative" style={{ zIndex: 1 }}>
                {/* Runways - bottom horizontal */}
                {Array.from({ length: airportClass.runwayCount }).map((_, i) => {
                  return (
                    <g key={`runway-${i}`}>
                      <motion.rect
                        initial={{ opacity: 0, scaleX: 0.5 }}
                        animate={{ opacity: 1, scaleX: 1 }}
                        transition={{ delay: i * 0.15, duration: 0.6 }}
                        x="50"
                        y={480 + i * 60}
                        width="900"
                        height="40"
                        fill="#1a1f2e"
                        stroke="#3a4f6e"
                        strokeWidth="2"
                        rx="4"
                      />
                      
                      {/* Center line */}
                      <line
                        x1="60"
                        y1={500 + i * 60}
                        x2="940"
                        y2={500 + i * 60}
                        stroke="#5a7f9e"
                        strokeWidth="2"
                        strokeDasharray="20,10"
                        opacity="0.6"
                      />
                      
                      {/* Runway markings */}
                      {Array.from({ length: 16 }).map((_, j) => (
                        <rect
                          key={`marking-${i}-${j}`}
                          x={80 + j * 55}
                          y={487 + i * 60}
                          width="35"
                          height="26"
                          fill="#4a5f7e"
                          opacity="0.5"
                        />
                      ))}
                      
                      {/* Runway numbers */}
                      <text
                        x="90"
                        y={505 + i * 60}
                        fill="#7dd3fc"
                        fontSize="18"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {String((i + 1) * 9).padStart(2, '0')}L
                      </text>
                      
                      <text
                        x="910"
                        y={505 + i * 60}
                        fill="#7dd3fc"
                        fontSize="18"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {String((i + 1) * 9 + 18).padStart(2, '0')}R
                      </text>
                    </g>
                  );
                })}

                {/* Terminals - center arranged in grid */}
                {Array.from({ length: airportClass.terminalCount }).map((_, i) => {
                  const col = i % 3;
                  const row = Math.floor(i / 3);
                  const terminalX = 300 + col * 200;
                  const terminalY = 180 + row * 180;
                  const isSelected = selectedBuilding === `terminal-${i}`;
                  
                  return (
                    <g key={`terminal-${i}`}>
                      {/* Terminal building */}
                      <motion.rect
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        x={terminalX - 60}
                        y={terminalY}
                        width="120"
                        height="140"
                        fill={isSelected ? "#1e3a5f" : "#0f1420"}
                        stroke={isSelected ? "#60a5fa" : "#2a3f5e"}
                        strokeWidth={isSelected ? "3" : "2"}
                        rx="8"
                        className="cursor-pointer transition-all"
                        onMouseEnter={() => setSelectedBuilding(`terminal-${i}`)}
                        onMouseLeave={() => setSelectedBuilding(null)}
                      />
                      
                      {/* Roof */}
                      <polygon
                        points={`${terminalX - 60},${terminalY} ${terminalX},${terminalY - 20} ${terminalX + 60},${terminalY}`}
                        fill="#2a3f5e"
                        stroke="#3a4f6e"
                        strokeWidth="2"
                      />
                      
                      {/* Windows grid */}
                      {Array.from({ length: 5 }).map((_, row) => (
                        <g key={`windows-${i}-${row}`}>
                          {Array.from({ length: 3 }).map((_, col) => (
                            <rect
                              key={`window-${i}-${row}-${col}`}
                              x={terminalX - 45 + col * 30}
                              y={terminalY + 20 + row * 22}
                              width="20"
                              height="16"
                              fill={isSelected ? "#60a5fa" : "#3a4f6e"}
                              opacity="0.7"
                              rx="2"
                            />
                          ))}
                        </g>
                      ))}
                      
                      {/* Terminal label */}
                      <text
                        x={terminalX}
                        y={terminalY + 80}
                        fill="#60a5fa"
                        fontSize="28"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        T{i + 1}
                      </text>
                      
                      {/* Parking spots indicators */}
                      <g>
                        {Array.from({ length: Math.min(6, Math.floor(airportClass.parkingSpots / airportClass.terminalCount)) }).map((_, spot) => (
                          <circle
                            key={`parking-${i}-${spot}`}
                            cx={terminalX - 55 + spot * 22}
                            cy={terminalY + 155}
                            r="4"
                            fill={
                              spot < Math.floor(airport.slots.playerOwned / airportClass.terminalCount) 
                                ? "#06b6d4" 
                                : spot < Math.floor((airport.slots.playerOwned + airport.slots.occupied) / airportClass.terminalCount)
                                ? "#ef4444"
                                : "#4ade80"
                            }
                            opacity="0.8"
                          />
                        ))}
                      </g>
                      
                      {/* Taxiway connection */}
                      <line
                        x1={terminalX}
                        y1={terminalY + 140}
                        x2={terminalX}
                        y2={terminalY + 200}
                        stroke="#3a4f6e"
                        strokeWidth="3"
                        strokeDasharray="8,4"
                        opacity="0.5"
                      />
                    </g>
                  );
                })}

                {/* Control Tower */}
                <g>
                  <motion.rect
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, type: "spring" }}
                    x="90"
                    y={380 - airportClass.controlTowerHeight}
                    width="40"
                    height={airportClass.controlTowerHeight}
                    fill="url(#tower-gradient)"
                    stroke="#3a4f6e"
                    strokeWidth="2"
                  />
                  <rect
                    x="70"
                    y={380 - airportClass.controlTowerHeight}
                    width="80"
                    height="30"
                    fill="#2a3f5e"
                    stroke="#4a5f7e"
                    strokeWidth="2"
                    rx="6"
                  />
                  {/* Tower windows */}
                  {Array.from({ length: 5 }).map((_, i) => (
                    <rect
                      key={`tower-window-${i}`}
                      x={75 + i * 14}
                      y={385 - airportClass.controlTowerHeight}
                      width="12"
                      height="16"
                      fill="#60a5fa"
                      opacity="0.9"
                      rx="2"
                    />
                  ))}
                  <text
                    x="110"
                    y={370 - airportClass.controlTowerHeight}
                    fill="#94a3b8"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    ATC
                  </text>
                  <defs>
                    <linearGradient id="tower-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#3a4f6e" />
                      <stop offset="100%" stopColor="#1a2f4e" />
                    </linearGradient>
                  </defs>
                </g>

                {/* Infrastructure Buildings - right side */}
                {buildings.map((building, index) => {
                  const buildingY = 120 + index * 110;
                  const isSelected = selectedBuilding === building.id;
                  
                  return (
                    <g key={building.id}>
                      <motion.rect
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                        x="800"
                        y={buildingY}
                        width="150"
                        height="90"
                        fill={building.active ? `url(#gradient-${building.id})` : "#1a1f2e"}
                        stroke={isSelected ? "#ffffff" : building.active ? building.borderColor : "#2a3f5e"}
                        strokeWidth={isSelected ? "4" : building.active ? "3" : "2"}
                        rx="10"
                        className="cursor-pointer transition-all"
                        onMouseEnter={() => setSelectedBuilding(building.id)}
                        onMouseLeave={() => setSelectedBuilding(null)}
                      />
                      
                      {/* Gradient definition */}
                      <defs>
                        <linearGradient id={`gradient-${building.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={building.color} stopOpacity="0.4" />
                          <stop offset="100%" stopColor={building.color} stopOpacity="0.1" />
                        </linearGradient>
                      </defs>

                      {/* Building name */}
                      <text
                        x="875"
                        y={buildingY + 40}
                        fill={building.active ? building.color : "#64748b"}
                        fontSize="14"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {building.name}
                      </text>
                      
                      {/* Status badge */}
                      <rect
                        x="840"
                        y={buildingY + 52}
                        width="70"
                        height="20"
                        fill={building.active ? building.color : "#374151"}
                        opacity="0.25"
                        rx="10"
                      />
                      <text
                        x="875"
                        y={buildingY + 66}
                        fill={building.active ? building.color : "#9ca3af"}
                        fontSize="11"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {building.active ? '✓ ACTIVE' : '✗ LOCKED'}
                      </text>

                      {/* Hover tooltip */}
                      {isSelected && (
                        <g>
                          <rect
                            x="785"
                            y={buildingY - 50}
                            width="180"
                            height="40"
                            fill="#0a0e1a"
                            stroke={building.color}
                            strokeWidth="2"
                            rx="8"
                          />
                          <text
                            x="875"
                            y={buildingY - 32}
                            fill={building.color}
                            fontSize="11"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {building.description}
                          </text>
                          <text
                            x="875"
                            y={buildingY - 18}
                            fill="#94a3b8"
                            fontSize="10"
                            textAnchor="middle"
                          >
                            Cost: ${(building.cost / 1000).toFixed(0)}K
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Legend - parking spots */}
                <g transform="translate(50, 50)">
                  <text x="0" y="0" fill="#94a3b8" fontSize="11" fontWeight="bold">
                    Parking Status:
                  </text>
                  <circle cx="10" cy="15" r="4" fill="#06b6d4" />
                  <text x="20" y="19" fill="#94a3b8" fontSize="10">Your Slots</text>
                  
                  <circle cx="90" cy="15" r="4" fill="#ef4444" />
                  <text x="100" y="19" fill="#94a3b8" fontSize="10">Occupied</text>
                  
                  <circle cx="170" cy="15" r="4" fill="#4ade80" />
                  <text x="180" y="19" fill="#94a3b8" fontSize="10">Available</text>
                </g>
              </svg>

              {/* Airport Info overlay */}
              <div className="absolute top-4 right-4 bg-[#0a0e1a]/95 backdrop-blur-sm border border-[#1a1f2e] rounded-lg p-4 z-10">
                <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5" />
                  Airport Configuration
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-gray-400">Class:</span>
                    <Badge className={`${colors.bg} bg-gradient-to-r text-white text-xs`}>
                      {airport.size.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-gray-400">Your Routes:</span>
                    <span className="font-bold text-cyan-400">{playerRoutes}</span>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-gray-400">Terminals:</span>
                    <span className="font-bold text-white">{airportClass.terminalCount}</span>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-gray-400">Runways:</span>
                    <span className="font-bold text-white">{airportClass.runwayCount}</span>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <span className="text-gray-400">Parking:</span>
                    <span className="font-bold text-green-400">{airportClass.parkingSpots}</span>
                  </div>
                </div>
              </div>

              {/* Infrastructure Value Calculator */}
              <div className="absolute bottom-4 left-4 bg-[#0a0e1a]/95 backdrop-blur-sm border border-[#1a1f2e] rounded-lg p-4 z-10 min-w-[280px]">
                <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
                  <Calculator className="w-3.5 h-3.5 text-amber-400" />
                  Infrastructure Value
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-400">Your Slots:</span>
                    <span className="font-bold text-cyan-400">${(infrastructureValue.slots / 1000000).toFixed(2)}M</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-400">Buildings:</span>
                    <span className="font-bold text-green-400">${(infrastructureValue.buildings / 1000000).toFixed(2)}M</span>
                  </div>
                  <div className="h-px bg-[#1a1f2e] my-2" />
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-white font-bold">Total Invested:</span>
                    <span className="font-bold text-amber-400">${(infrastructureValue.current / 1000000).toFixed(2)}M</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-400">Potential Growth:</span>
                    <span className="font-bold text-purple-400">${(infrastructureValue.potential / 1000000).toFixed(2)}M</span>
                  </div>
                  <div className="h-px bg-[#1a1f2e] my-2" />
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-500 text-[10px]">Max Value:</span>
                    <span className="font-bold text-gray-400 text-[10px]">${(infrastructureValue.totalPossible / 1000000).toFixed(2)}M</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Info & Actions */}
          <div className="w-96 border-l border-[#1a1f2e] bg-[#0a0e1a] p-6 overflow-y-auto">
            <div className="space-y-4">
              {/* Slot Management */}
              <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Slot Allocation
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">Capacity</span>
                      <span className="text-white font-bold">{Math.round(slotsUsedPercent)}%</span>
                    </div>
                    <div className="relative h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${playerSlotsPercent}%` }}
                        className="absolute left-0 top-0 h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                      />
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(airport.slots.occupied / airport.slots.total) * 100}%` }}
                        className="absolute left-0 top-0 h-full bg-red-500/60"
                        style={{ marginLeft: `${playerSlotsPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-cyan-500/10 border border-cyan-500/20 rounded p-2">
                      <div className="text-cyan-400 font-bold">{airport.slots.playerOwned}</div>
                      <div className="text-gray-500">Yours</div>
                    </div>
                    <div className="bg-red-500/10 border border-red-500/20 rounded p-2">
                      <div className="text-red-400 font-bold">{airport.slots.occupied}</div>
                      <div className="text-gray-500">Occupied</div>
                    </div>
                    <div className="bg-green-500/10 border border-green-500/20 rounded p-2">
                      <div className="text-green-400 font-bold">{airport.slots.available}</div>
                      <div className="text-gray-500">Available</div>
                    </div>
                  </div>

                  <div className="pt-2 space-y-2">
                    <Button size="sm" className="w-full bg-cyan-600 hover:bg-cyan-700 text-xs">
                      <Plus className="w-3 h-3 mr-1" />
                      Lease Slot - ${airport.slots.slotCost.toLocaleString()}/mo
                    </Button>
                    <Button size="sm" variant="outline" className="w-full text-xs">
                      <Crown className="w-3 h-3 mr-1" />
                      Purchase - ${airport.slots.purchaseCost.toLocaleString()}
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Facilities */}
              <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
                <h3 className="text-sm font-bold text-white mb-3">Build Infrastructure</h3>
                
                <div className="space-y-2">
                  {buildings.map((building) => {
                    const Icon = building.icon;
                    return (
                      <motion.div
                        key={building.id}
                        whileHover={{ scale: 1.02 }}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          building.active
                            ? 'bg-gradient-to-br'
                            : 'bg-[#1a1f2e] border-[#2a3f5e] hover:border-opacity-70'
                        }`}
                        style={{
                          borderColor: building.active ? building.borderColor : undefined,
                          backgroundImage: building.active ? `linear-gradient(135deg, ${building.color}15, ${building.color}05)` : undefined
                        }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" style={{ color: building.active ? building.color : '#64748b' }} />
                            <span className="text-xs font-bold text-white">{building.name}</span>
                          </div>
                          {building.active ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <Lock className="w-4 h-4 text-gray-500" />
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mb-2">{building.description}</p>
                        {!building.active && (
                          <Button 
                            size="sm" 
                            className="w-full text-xs"
                            style={{ backgroundColor: building.color }}
                          >
                            Build - ${(building.cost / 1000).toFixed(0)}K
                          </Button>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </Card>

              {/* Economics */}
              <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  Economics
                </h3>
                
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Demand Multiplier</span>
                    <span className="font-bold text-green-400">{airport.demandMultiplier}x</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Operating Cost</span>
                    <span className="font-bold text-red-400">${airport.operatingCost.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Competition</span>
                    <Badge className={
                      airport.competitionLevel === 'high' 
                        ? 'bg-red-500/20 text-red-400 text-xs'
                        : airport.competitionLevel === 'medium'
                        ? 'bg-amber-500/20 text-amber-400 text-xs'
                        : 'bg-green-500/20 text-green-400 text-xs'
                    }>
                      {airport.competitionLevel.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </Card>

              {/* Restrictions */}
              {(airport.restrictions.curfew || airport.restrictions.noiseRestrictions || airport.restrictions.slotCoordinated) && (
                <Card className="bg-amber-500/5 border-amber-500/20 p-4">
                  <h3 className="text-sm font-bold text-amber-300 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Restrictions
                  </h3>
                  
                  <div className="space-y-1 text-xs text-gray-400">
                    {airport.restrictions.curfew && (
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>Night curfew 22:00-06:00</span>
                      </div>
                    )}
                    {airport.restrictions.noiseRestrictions && (
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>Noise restrictions apply</span>
                      </div>
                    )}
                    {airport.restrictions.slotCoordinated && (
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>Slot coordination required</span>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}