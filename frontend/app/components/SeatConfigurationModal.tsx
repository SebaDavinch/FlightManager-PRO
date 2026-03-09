import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Plane, Users, DollarSign, ThumbsUp, RotateCcw, Tv, Wifi, UsbIcon, Zap, Armchair, X, Save, Trash2, BookOpen, Palette, Plus, ChevronDown, Columns3 } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from './ui/switch';
import { useGame } from '../contexts/GameContext';
import { Input } from './ui/input';
import { SeatConfigHelp, IFEHelp, IFSHelp } from './GameHelpTooltip';

interface SeatConfigurationModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  aircraft: {
    id: string;
    model: string;
    manufacturer: string;
    maxSeats: number;
    purchasePrice?: number; // Base aircraft purchase price
  } | null;
  purchaseType?: 'new' | 'used' | 'lease';
  onComplete: (config: SeatConfiguration) => void;
}

interface ClassCustomization {
  name: string;
  color: string;
}

export interface SeatConfiguration {
  firstClass: number;
  business: number;
  premiumEconomy: number;
  economy: number;
  total: number;
  amenities?: CabinAmenities;
  equipmentCost?: number; // Total equipment installation cost
  monthlyEquipmentCost?: number; // Monthly equipment maintenance/service cost
  classNames?: {
    first: ClassCustomization;
    business: ClassCustomization;
    premiumEconomy: ClassCustomization;
    economy: ClassCustomization;
  };
  cabinLayouts?: {
    first: string;           // Layout label e.g. "2-2"
    business: string;
    premiumEconomy: string;
    economy: string;
  };
}

interface CabinAmenities {
  first: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
  business: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
  premiumEconomy: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
  economy: {
    ife: boolean;
    wifi: boolean;
    usb: boolean;
    power: boolean;
    meals: boolean;
    extraLegroom: boolean;
  };
}

interface ClassConfig {
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  priceMultiplier: number;
  satisfactionImpact: number;
  seatWidth: number; // Seats per row
}

const classConfigs: Record<string, ClassConfig> = {
  first: {
    name: 'First Class',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-500/30',
    priceMultiplier: 5,
    satisfactionImpact: 1.5,
    seatWidth: 4, // 2-2 configuration
  },
  business: {
    name: 'Business',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
    priceMultiplier: 3,
    satisfactionImpact: 1.2,
    seatWidth: 4, // 2-2 configuration
  },
  premiumEconomy: {
    name: 'Premium Economy',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/30',
    priceMultiplier: 1.5,
    satisfactionImpact: 1.1,
    seatWidth: 5, // 2-3-2 or 3-2 configuration
  },
  economy: {
    name: 'Economy',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/30',
    priceMultiplier: 1,
    satisfactionImpact: 0.8,
    seatWidth: 6, // 3-3 configuration
  },
};

const presets = {
  allEconomy: { first: 0, business: 0, premiumEconomy: 0, economy: 100 },
  mixed: { first: 5, business: 15, premiumEconomy: 20, economy: 60 },
  premium: { first: 10, business: 30, premiumEconomy: 30, economy: 30 },
  businessFocus: { first: 15, business: 45, premiumEconomy: 20, economy: 20 },
};

// Equipment pricing per seat (installation cost)
const EQUIPMENT_PRICES = {
  ife: {
    first: 15000, // $15k per seat for premium IFE
    business: 12000, // $12k per seat
    premiumEconomy: 8000, // $8k per seat
    economy: 5000, // $5k per seat for basic IFE
  },
  wifi: {
    // Wi-Fi is aircraft-wide, not per-seat
    baseInstallation: 800000, // $800k base installation
    monthlyService: 15000, // $15k/month satellite service
  },
  usb: {
    first: 200, // $200 per seat
    business: 200,
    premiumEconomy: 150,
    economy: 100,
  },
  power: {
    first: 500, // $500 per seat for power outlets
    business: 500,
    premiumEconomy: 400,
    economy: 300,
  },
  meals: {
    // No installation cost, only operational (monthly)
    monthlyPerSeat: {
      first: 50, // $50/seat/month
      business: 30,
      premiumEconomy: 20,
      economy: 10,
    },
  },
  extraLegroom: {
    // Free (it's just seat spacing)
    cost: 0,
  },
};

// Monthly maintenance costs for equipment
const EQUIPMENT_MONTHLY_COSTS = {
  ife: {
    first: 100, // $100/seat/month for content & maintenance
    business: 80,
    premiumEconomy: 60,
    economy: 40,
  },
};

// Cabin layout configurations
interface CabinLayout {
  label: string;        // Display label like "3-3" or "2-4-2"
  groups: number[];     // Seat groups per row, e.g. [3, 3] or [2, 4, 2]
  seatsPerRow: number;  // Total seats per row
  type: 'narrow' | 'wide';
}

const CABIN_LAYOUTS: Record<string, CabinLayout[]> = {
  first: [
    { label: '1-1', groups: [1, 1], seatsPerRow: 2, type: 'narrow' },
    { label: '2-2', groups: [2, 2], seatsPerRow: 4, type: 'narrow' },
    { label: '1-2-1', groups: [1, 2, 1], seatsPerRow: 4, type: 'wide' },
    { label: '1-1-1', groups: [1, 1, 1], seatsPerRow: 3, type: 'wide' },
    { label: '2-2-2', groups: [2, 2, 2], seatsPerRow: 6, type: 'wide' },
  ],
  business: [
    { label: '2-2', groups: [2, 2], seatsPerRow: 4, type: 'narrow' },
    { label: '3-3', groups: [3, 3], seatsPerRow: 6, type: 'narrow' },
    { label: '1-2-1', groups: [1, 2, 1], seatsPerRow: 4, type: 'wide' },
    { label: '2-2-2', groups: [2, 2, 2], seatsPerRow: 6, type: 'wide' },
    { label: '2-3-2', groups: [2, 3, 2], seatsPerRow: 7, type: 'wide' },
  ],
  premiumEconomy: [
    { label: '3-3', groups: [3, 3], seatsPerRow: 6, type: 'narrow' },
    { label: '2-2', groups: [2, 2], seatsPerRow: 4, type: 'narrow' },
    { label: '2-3-2', groups: [2, 3, 2], seatsPerRow: 7, type: 'wide' },
    { label: '2-4-2', groups: [2, 4, 2], seatsPerRow: 8, type: 'wide' },
    { label: '3-3-3', groups: [3, 3, 3], seatsPerRow: 9, type: 'wide' },
  ],
  economy: [
    { label: '3-3', groups: [3, 3], seatsPerRow: 6, type: 'narrow' },
    { label: '2-3', groups: [2, 3], seatsPerRow: 5, type: 'narrow' },
    { label: '2-4-2', groups: [2, 4, 2], seatsPerRow: 8, type: 'wide' },
    { label: '3-3-3', groups: [3, 3, 3], seatsPerRow: 9, type: 'wide' },
    { label: '3-4-3', groups: [3, 4, 3], seatsPerRow: 10, type: 'wide' },
  ],
};

// Default layout indices per class
const DEFAULT_LAYOUTS = {
  first: 1,           // 2-2
  business: 0,        // 2-2
  premiumEconomy: 0,  // 3-3
  economy: 0,         // 3-3
};

export function SeatConfigurationModal({ isOpen, onClose, aircraft, purchaseType, onComplete }: SeatConfigurationModalProps) {
  const { savedConfigurations, saveConfiguration, deleteConfiguration, getConfigurationsForAircraft } = useGame();
  
  const [percentages, setPercentages] = useState({
    first: 5,
    business: 15,
    premiumEconomy: 20,
    economy: 60,
  });

  const [classNames, setClassNames] = useState({
    first: { name: 'First Class', color: '#fbbf24' },
    business: { name: 'Business', color: '#f87171' },
    premiumEconomy: { name: 'Premium Economy', color: '#c084fc' },
    economy: { name: 'Economy', color: '#60a5fa' },
  });

  const [showClassEditor, setShowClassEditor] = useState(false);

  const [amenities, setAmenities] = useState<CabinAmenities>({
    first: {
      ife: false,
      wifi: false,
      usb: false,
      power: false,
      meals: false,
      extraLegroom: false,
    },
    business: {
      ife: false,
      wifi: false,
      usb: false,
      power: false,
      meals: false,
      extraLegroom: false,
    },
    premiumEconomy: {
      ife: false,
      wifi: false,
      usb: false,
      power: false,
      meals: false,
      extraLegroom: false,
    },
    economy: {
      ife: false,
      wifi: false,
      usb: false,
      power: false,
      meals: false,
      extraLegroom: false,
    },
  });

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [configName, setConfigName] = useState('');
  const [collapsedClasses, setCollapsedClasses] = useState<Record<string, boolean>>({});

  // Cabin layout selection per class (index into CABIN_LAYOUTS[class])
  const [cabinLayouts, setCabinLayouts] = useState<Record<string, number>>({
    first: DEFAULT_LAYOUTS.first,
    business: DEFAULT_LAYOUTS.business,
    premiumEconomy: DEFAULT_LAYOUTS.premiumEconomy,
    economy: DEFAULT_LAYOUTS.economy,
  });

  // Helper to get current layout for a class
  const getLayout = (classKey: string): CabinLayout => {
    const layouts = CABIN_LAYOUTS[classKey];
    const idx = cabinLayouts[classKey] ?? 0;
    return layouts[idx] || layouts[0];
  };

  const maxSeats = aircraft?.maxSeats || 189;

  // Calculate seat counts based on percentages
  const calculateSeats = () => {
    const total = maxSeats;
    const first = Math.floor((total * percentages.first) / 100);
    const business = Math.floor((total * percentages.business) / 100);
    const premiumEconomy = Math.floor((total * percentages.premiumEconomy) / 100);
    const economy = total - first - business - premiumEconomy; // Remaining seats

    return { first, business, premiumEconomy, economy, total };
  };

  const seats = calculateSeats();

  // Calculate average ticket price and satisfaction
  const calculateMetrics = () => {
    const basePrice = 200; // Base economy ticket price
    const avgPrice =
      (seats.first * basePrice * classConfigs.first.priceMultiplier +
        seats.business * basePrice * classConfigs.business.priceMultiplier +
        seats.premiumEconomy * basePrice * classConfigs.premiumEconomy.priceMultiplier +
        seats.economy * basePrice * classConfigs.economy.priceMultiplier) /
      seats.total;

    const satisfaction =
      (seats.first * classConfigs.first.satisfactionImpact +
        seats.business * classConfigs.business.satisfactionImpact +
        seats.premiumEconomy * classConfigs.premiumEconomy.satisfactionImpact +
        seats.economy * classConfigs.economy.satisfactionImpact) /
      seats.total;

    const dailyRevenue = Math.round(avgPrice * seats.total * 0.85); // 85% load factor

    return {
      avgPrice: Math.round(avgPrice),
      satisfaction: Math.round(satisfaction * 100),
      dailyRevenue,
    };
  };

  const metrics = calculateMetrics();

  // Calculate equipment costs
  const calculateEquipmentCosts = () => {
    let installationCost = 0;
    let monthlyCost = 0;

    // IFE System
    if (amenities.first.ife && seats.first > 0) {
      installationCost += seats.first * EQUIPMENT_PRICES.ife.first;
      monthlyCost += seats.first * EQUIPMENT_MONTHLY_COSTS.ife.first;
    }
    if (amenities.business.ife && seats.business > 0) {
      installationCost += seats.business * EQUIPMENT_PRICES.ife.business;
      monthlyCost += seats.business * EQUIPMENT_MONTHLY_COSTS.ife.business;
    }
    if (amenities.premiumEconomy.ife && seats.premiumEconomy > 0) {
      installationCost += seats.premiumEconomy * EQUIPMENT_PRICES.ife.premiumEconomy;
      monthlyCost += seats.premiumEconomy * EQUIPMENT_MONTHLY_COSTS.ife.premiumEconomy;
    }
    if (amenities.economy.ife && seats.economy > 0) {
      installationCost += seats.economy * EQUIPMENT_PRICES.ife.economy;
      monthlyCost += seats.economy * EQUIPMENT_MONTHLY_COSTS.ife.economy;
    }

    // Wi-Fi (aircraft-wide)
    const hasWiFi = amenities.first.wifi || amenities.business.wifi || 
                     amenities.premiumEconomy.wifi || amenities.economy.wifi;
    if (hasWiFi) {
      installationCost += EQUIPMENT_PRICES.wifi.baseInstallation;
      monthlyCost += EQUIPMENT_PRICES.wifi.monthlyService;
    }

    // USB Charging
    if (amenities.first.usb && seats.first > 0) {
      installationCost += seats.first * EQUIPMENT_PRICES.usb.first;
    }
    if (amenities.business.usb && seats.business > 0) {
      installationCost += seats.business * EQUIPMENT_PRICES.usb.business;
    }
    if (amenities.premiumEconomy.usb && seats.premiumEconomy > 0) {
      installationCost += seats.premiumEconomy * EQUIPMENT_PRICES.usb.premiumEconomy;
    }
    if (amenities.economy.usb && seats.economy > 0) {
      installationCost += seats.economy * EQUIPMENT_PRICES.usb.economy;
    }

    // Power Outlets
    if (amenities.first.power && seats.first > 0) {
      installationCost += seats.first * EQUIPMENT_PRICES.power.first;
    }
    if (amenities.business.power && seats.business > 0) {
      installationCost += seats.business * EQUIPMENT_PRICES.power.business;
    }
    if (amenities.premiumEconomy.power && seats.premiumEconomy > 0) {
      installationCost += seats.premiumEconomy * EQUIPMENT_PRICES.power.premiumEconomy;
    }
    if (amenities.economy.power && seats.economy > 0) {
      installationCost += seats.economy * EQUIPMENT_PRICES.power.economy;
    }

    // Premium Meals (monthly operational cost)
    if (amenities.first.meals && seats.first > 0) {
      monthlyCost += seats.first * EQUIPMENT_PRICES.meals.monthlyPerSeat.first;
    }
    if (amenities.business.meals && seats.business > 0) {
      monthlyCost += seats.business * EQUIPMENT_PRICES.meals.monthlyPerSeat.business;
    }
    if (amenities.premiumEconomy.meals && seats.premiumEconomy > 0) {
      monthlyCost += seats.premiumEconomy * EQUIPMENT_PRICES.meals.monthlyPerSeat.premiumEconomy;
    }
    if (amenities.economy.meals && seats.economy > 0) {
      monthlyCost += seats.economy * EQUIPMENT_PRICES.meals.monthlyPerSeat.economy;
    }

    return {
      installationCost: Math.round(installationCost),
      monthlyCost: Math.round(monthlyCost),
    };
  };

  const equipmentCosts = calculateEquipmentCosts();

  const handleSliderChange = (className: keyof typeof percentages, value: number[]) => {
    const newValue = value[0];
    const diff = newValue - percentages[className];
    
    // Distribute the difference to other classes proportionally
    const otherClasses = Object.keys(percentages).filter(k => k !== className) as Array<keyof typeof percentages>;
    const totalOther = otherClasses.reduce((sum, k) => sum + percentages[k], 0);
    
    if (totalOther === 0 && diff > 0) return; // Can't increase if others are 0
    
    const newPercentages = { ...percentages };
    newPercentages[className] = newValue;
    
    // Adjust other classes
    let remaining = 100 - newValue;
    otherClasses.forEach((key, index) => {
      if (index === otherClasses.length - 1) {
        // Last class gets the remaining to ensure total is 100%
        newPercentages[key] = Math.max(0, remaining);
      } else {
        const proportion = totalOther > 0 ? percentages[key] / totalOther : 1 / otherClasses.length;
        const newVal = Math.max(0, Math.round(remaining * proportion));
        newPercentages[key] = newVal;
        remaining -= newVal;
      }
    });
    
    setPercentages(newPercentages);
  };

  const applyPreset = (preset: typeof presets.allEconomy) => {
    setPercentages(preset);
    toast.success('Preset applied');
  };

  const handleSeatCountChange = (className: keyof typeof percentages, value: number) => {
    const newCount = Math.max(0, Math.min(value, maxSeats));
    const newPercentage = Math.round((newCount / maxSeats) * 100);
    
    setPercentages(prev => {
      const newPercentages = { ...prev, [className]: newPercentage };
      
      // Recalculate other classes proportionally
      const otherClasses = Object.keys(prev).filter(k => k !== className) as Array<keyof typeof percentages>;
      const remaining = 100 - newPercentage;
      const currentOtherTotal = otherClasses.reduce((sum, k) => sum + prev[k], 0);
      
      if (currentOtherTotal > 0) {
        let distributed = 0;
        otherClasses.forEach((key, index) => {
          if (index === otherClasses.length - 1) {
            newPercentages[key] = Math.max(0, remaining - distributed);
          } else {
            const proportion = prev[key] / currentOtherTotal;
            const newVal = Math.round(remaining * proportion);
            newPercentages[key] = newVal;
            distributed += newVal;
          }
        });
      }
      
      return newPercentages;
    });
  };

  const addClassBack = (className: keyof typeof percentages) => {
    setPercentages(prev => {
      const newPercentages = { ...prev, [className]: 10 };
      
      // Reduce other classes proportionally
      const otherClasses = Object.keys(prev).filter(k => k !== className) as Array<keyof typeof percentages>;
      const remaining = 90;
      const currentOtherTotal = otherClasses.reduce((sum, k) => sum + prev[k], 0);
      
      if (currentOtherTotal > 0) {
        let distributed = 0;
        otherClasses.forEach((key, index) => {
          if (index === otherClasses.length - 1) {
            newPercentages[key] = Math.max(0, remaining - distributed);
          } else {
            const proportion = prev[key] / currentOtherTotal;
            const newVal = Math.round(remaining * proportion);
            newPercentages[key] = newVal;
            distributed += newVal;
          }
        });
      }
      
      return newPercentages;
    });
    toast.success('Class added back');
  };

  // Render a single airline-style seat (top-down view like online check-in)
  const renderSeat = (key: string, color: string, size: 'lg' | 'md' | 'sm' | 'xs', letter: string) => {
    const sizeMap = {
      lg: { w: 28, h: 32, armW: 3, headH: 8, gap: 2, fontSize: 8 },
      md: { w: 24, h: 28, armW: 2.5, headH: 7, gap: 2, fontSize: 7 },
      sm: { w: 22, h: 26, armW: 2, headH: 6, gap: 1.5, fontSize: 7 },
      xs: { w: 20, h: 24, armW: 2, headH: 5, gap: 1.5, fontSize: 6 },
    };
    const s = sizeMap[size];
    const totalW = s.w + s.armW * 2 + s.gap * 2;
    return (
      <div key={key} className="flex flex-col items-center" style={{ width: totalW }}>
        <svg width={totalW} height={s.h} viewBox={`0 0 ${totalW} ${s.h}`}>
          {/* Left armrest */}
          <rect x={0} y={s.headH - 1} width={s.armW} height={s.h - s.headH} rx={1} fill={`${color}60`} />
          {/* Right armrest */}
          <rect x={s.w + s.armW + s.gap * 2} y={s.headH - 1} width={s.armW} height={s.h - s.headH} rx={1} fill={`${color}60`} />
          {/* Seat back (headrest) - rounded top */}
          <rect x={s.armW + s.gap} y={0} width={s.w} height={s.headH + 2} rx={s.w / 4} ry={s.headH / 2} fill={`${color}40`} stroke={color} strokeWidth={1} />
          {/* Seat cushion */}
          <rect x={s.armW + s.gap} y={s.headH + 1} width={s.w} height={s.h - s.headH - 2} rx={2} fill={`${color}25`} stroke={color} strokeWidth={1} />
          {/* Seat letter */}
          <text x={s.armW + s.gap + s.w / 2} y={s.headH + (s.h - s.headH) / 2 + 1} textAnchor="middle" dominantBaseline="middle" fill={color} fontSize={s.fontSize} fontWeight="bold" opacity={0.9}>
            {letter}
          </text>
        </svg>
      </div>
    );
  };

  // Get seat letters based on group configuration (skip I - airline convention)
  const getSeatLetters = (groups: number[]): string[] => {
    const total = groups.reduce((a, b) => a + b, 0);
    const letters = 'ABCDEFGHJK';
    return Array.from({ length: total }, (_, i) => letters[i] || String(i + 1));
  };

  // Render seat rows with aisle gap, row numbers, and seat letters
  const renderSeatRows = (
    totalSeats: number,
    classKey: string,
    color: string,
    seatsPerRow: number,
    groups: number[],
    size: 'lg' | 'md' | 'sm' | 'xs',
    startRow?: number
  ) => {
    const numRows = Math.ceil(totalSeats / seatsPerRow);
    const seatLetters = getSeatLetters(groups);
    let seatCounter = 0;
    const sizeW: Record<string, number> = { lg: 36, md: 31, sm: 28, xs: 26 };

    return (
      <div className="flex flex-col gap-0.5">
        {/* Seat letter header */}
        <div className="flex items-center justify-center gap-0.5 mb-1">
          <div className="w-6 flex-shrink-0" />
          {groups.map((groupSize, groupIndex) => (
            <div key={`${classKey}-hdr-${groupIndex}`} className="contents">
              {groupIndex > 0 && <div className="w-5 flex-shrink-0" />}
              <div className="flex gap-0.5">
                {Array.from({ length: groupSize }).map((_, i) => {
                  const li = groups.slice(0, groupIndex).reduce((a, b) => a + b, 0) + i;
                  return (
                    <div key={`ltr-${groupIndex}-${i}`} className="flex items-center justify-center" style={{ width: sizeW[size] }}>
                      <span className="text-[9px] text-gray-500 font-mono">{seatLetters[li]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="w-6 flex-shrink-0" />
        </div>
        {/* Seat rows */}
        {Array.from({ length: numRows }).map((_, rowIndex) => {
          const seatsInRow = Math.min(seatsPerRow, totalSeats - rowIndex * seatsPerRow);
          const rowElements: React.ReactNode[] = [];
          let seatInRow = 0;
          const rowNum = (startRow || 1) + rowIndex;

          rowElements.push(
            <div key={`${classKey}-rnl-${rowIndex}`} className="w-6 flex-shrink-0 flex items-center justify-center">
              <span className="text-[9px] text-gray-500 font-mono">{rowNum}</span>
            </div>
          );

          groups.forEach((groupSize, groupIndex) => {
            if (groupIndex > 0 && seatInRow < seatsInRow) {
              rowElements.push(
                <div key={`${classKey}-aisle-${rowIndex}-${groupIndex}`} className="w-5 flex-shrink-0 flex items-center justify-center">
                  <div className="w-px h-3 bg-gray-700" />
                </div>
              );
            }
            const groupSeats: React.ReactNode[] = [];
            for (let i = 0; i < groupSize && seatInRow < seatsInRow; i++) {
              const li = groups.slice(0, groupIndex).reduce((a, b) => a + b, 0) + i;
              groupSeats.push(renderSeat(`${classKey}-${rowIndex}-${seatCounter}`, color, size, seatLetters[li]));
              seatCounter++;
              seatInRow++;
            }
            rowElements.push(
              <div key={`${classKey}-grp-${rowIndex}-${groupIndex}`} className="flex gap-0.5">{groupSeats}</div>
            );
          });

          rowElements.push(
            <div key={`${classKey}-rnr-${rowIndex}`} className="w-6 flex-shrink-0 flex items-center justify-center">
              <span className="text-[9px] text-gray-500 font-mono">{rowNum}</span>
            </div>
          );

          return (
            <div key={`${classKey}-row-${rowIndex}`} className="flex items-center justify-center gap-0.5">
              {rowElements}
            </div>
          );
        })}
      </div>
    );
  };

  const handleSave = () => {
    onComplete({
      firstClass: seats.first,
      business: seats.business,
      premiumEconomy: seats.premiumEconomy,
      economy: seats.economy,
      total: seats.total,
      amenities,
      equipmentCost: equipmentCosts.installationCost,
      monthlyEquipmentCost: equipmentCosts.monthlyCost,
      classNames,
      cabinLayouts: {
        first: getLayout('first').label,
        business: getLayout('business').label,
        premiumEconomy: getLayout('premiumEconomy').label,
        economy: getLayout('economy').label,
      },
    });
    toast.success('Seat configuration saved!');
    onClose(false);
  };

  if (!aircraft) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[1100px] w-full bg-[#0f1420] border-[#1a1f2e] text-white p-0 overflow-hidden">
        <div className="flex flex-col max-h-[90vh]">
          {/* Header */}
          <DialogHeader className="px-6 py-4 border-b border-[#1a1f2e]">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-2xl flex items-center gap-2">Seat Configuration <SeatConfigHelp /></DialogTitle>
                <DialogDescription className="text-gray-400 text-sm mt-1">
                  {aircraft.manufacturer} {aircraft.model} • Total Seats: {seats.total}
                </DialogDescription>
              </div>
              <div className="flex items-center gap-2">
                {aircraft && getConfigurationsForAircraft(aircraft.model).length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const configs = getConfigurationsForAircraft(aircraft.model);
                      if (configs && configs.length > 0) {
                        // Delete the first (most recent) configuration
                        deleteConfiguration(configs[0].id);
                        toast.success('Configuration deleted');
                      }
                    }}
                    className="border-red-600/50 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Config
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset(presets.mixed)}
                  className="border-gray-600"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(280px,420px)_280px] gap-6 p-6">
              {/* Left Panel - Stats */}
              <div className="space-y-4">
                {/* Summary Card */}
                <Card className="bg-[#1a1f2e] border-[#2a2f3e] p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center">
                      <Plane className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{aircraft.model}</h3>
                      <p className="text-sm text-gray-400">Total: {seats.total} seats</p>
                    </div>
                  </div>

                  {/* Class Breakdown */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: `${classNames.first.color}20`, borderColor: `${classNames.first.color}50`, borderWidth: '1px' }}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: classNames.first.color }} />
                        <span className="text-sm text-gray-300">{classNames.first.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold" style={{ color: classNames.first.color }}>{seats.first}</div>
                        <div className="text-xs text-gray-500">{percentages.first}%</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: `${classNames.business.color}20`, borderColor: `${classNames.business.color}50`, borderWidth: '1px' }}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: classNames.business.color }} />
                        <span className="text-sm text-gray-300">{classNames.business.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold" style={{ color: classNames.business.color }}>{seats.business}</div>
                        <div className="text-xs text-gray-500">{percentages.business}%</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: `${classNames.premiumEconomy.color}20`, borderColor: `${classNames.premiumEconomy.color}50`, borderWidth: '1px' }}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: classNames.premiumEconomy.color }} />
                        <span className="text-sm text-gray-300">{classNames.premiumEconomy.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold" style={{ color: classNames.premiumEconomy.color }}>{seats.premiumEconomy}</div>
                        <div className="text-xs text-gray-500">{percentages.premiumEconomy}%</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: `${classNames.economy.color}20`, borderColor: `${classNames.economy.color}50`, borderWidth: '1px' }}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: classNames.economy.color }} />
                        <span className="text-sm text-gray-300">{classNames.economy.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold" style={{ color: classNames.economy.color }}>{seats.economy}</div>
                        <div className="text-xs text-gray-500">{percentages.economy}%</div>
                      </div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="pt-4 border-t border-[#2a2f3e] space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ThumbsUp className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-gray-400">Satisfaction</span>
                      </div>
                      <div className="text-xl font-bold text-green-400">{metrics.satisfaction}%</div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-amber-400" />
                        <span className="text-sm text-gray-400">Avg Ticket</span>
                      </div>
                      <div className="text-xl font-bold text-amber-400">${metrics.avgPrice}</div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-400" />
                        <span className="text-sm text-gray-400">Daily Revenue</span>
                      </div>
                      <div className="text-xl font-bold text-blue-400">${metrics.dailyRevenue.toLocaleString()}</div>
                    </div>
                  </div>
                </Card>

                {/* Equipment Costs Summary */}
                <Card className="bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border-cyan-500/20 p-6 transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-cyan-400" />
                      </div>
                      <h4 className="font-bold text-white">Equipment Costs</h4>
                    </div>
                    {equipmentCosts.installationCost > 1000000 && (
                      <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                        Premium
                      </Badge>
                    )}
                  </div>
                  
                  {equipmentCosts.installationCost === 0 && equipmentCosts.monthlyCost === 0 ? (
                    <div className="text-center py-4">
                      <div className="text-sm text-gray-500 mb-1">No equipment selected</div>
                      <div className="text-xs text-gray-600">
                        Toggle amenities to see costs →
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Installation:</span>
                        <span className="text-lg font-bold text-cyan-400 transition-all duration-300">
                          ${(equipmentCosts.installationCost / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Monthly:</span>
                        <span className="text-lg font-bold text-purple-400 transition-all duration-300">
                          ${(equipmentCosts.monthlyCost / 1000).toFixed(0)}k/mo
                        </span>
                      </div>
                      
                      {equipmentCosts.installationCost > 0 && (
                        <div className="pt-3 border-t border-cyan-500/20">
                          <div className="text-xs text-gray-500">
                            Added to aircraft purchase price
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Card>

                {/* Saved Configurations */}
                {aircraft && getConfigurationsForAircraft(aircraft.model).length > 0 && (
                  <Card className="bg-[#1a1f2e] border-[#2a2f3e] p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        My Configurations
                      </h4>
                    </div>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto">
                      {getConfigurationsForAircraft(aircraft.model).map((config) => {
                        // Get active classes
                        const activeClasses = [];
                        if (config.configuration.firstClass > 0) {
                          activeClasses.push({
                            name: config.configuration.classNames?.first?.name || 'First',
                            seats: config.configuration.firstClass,
                            color: config.configuration.classNames?.first?.color || '#fbbf24'
                          });
                        }
                        if (config.configuration.business > 0) {
                          activeClasses.push({
                            name: config.configuration.classNames?.business?.name || 'Business',
                            seats: config.configuration.business,
                            color: config.configuration.classNames?.business?.color || '#f87171'
                          });
                        }
                        if (config.configuration.premiumEconomy > 0) {
                          activeClasses.push({
                            name: config.configuration.classNames?.premiumEconomy?.name || 'Premium Eco',
                            seats: config.configuration.premiumEconomy,
                            color: config.configuration.classNames?.premiumEconomy?.color || '#c084fc'
                          });
                        }
                        if (config.configuration.economy > 0) {
                          activeClasses.push({
                            name: config.configuration.classNames?.economy?.name || 'Economy',
                            seats: config.configuration.economy,
                            color: config.configuration.classNames?.economy?.color || '#60a5fa'
                          });
                        }

                        return (
                          <div
                            key={config.id}
                            className="p-3 rounded-lg bg-[#0f1420] border border-[#2a2f3e] hover:border-cyan-500/50 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <button
                                onClick={() => {
                                  const total = config.configuration.total;
                                  setPercentages({
                                    first: Math.round((config.configuration.firstClass / total) * 100),
                                    business: Math.round((config.configuration.business / total) * 100),
                                    premiumEconomy: Math.round((config.configuration.premiumEconomy / total) * 100),
                                    economy: Math.round((config.configuration.economy / total) * 100),
                                  });
                                  if (config.configuration.amenities) {
                                    setAmenities(config.configuration.amenities);
                                  }
                                  if (config.configuration.classNames) {
                                    setClassNames(config.configuration.classNames);
                                  }
                                  
                                  // Show equipment cost info if available
                                  const equipCost = config.configuration.equipmentCost;
                                  const monthlyCost = config.configuration.monthlyEquipmentCost;
                                  const costInfo = equipCost && equipCost > 0 
                                    ? ` (Equipment: $${(equipCost / 1000).toFixed(0)}k${monthlyCost ? ` • $${(monthlyCost / 1000).toFixed(0)}k/mo` : ''})`
                                    : '';
                                  
                                  toast.success(`Loaded: ${config.name}${costInfo}`);
                                }}
                                className="flex-1 text-left"
                              >
                                <div className="font-medium text-white text-sm mb-1 hover:text-cyan-400 transition-colors">
                                  {config.name}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {activeClasses.map((cls, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center gap-1 px-2 py-0.5 rounded text-xs"
                                      style={{ 
                                        backgroundColor: `${cls.color}15`,
                                        borderColor: `${cls.color}40`,
                                        borderWidth: '1px'
                                      }}
                                    >
                                      <div 
                                        className="w-1.5 h-1.5 rounded-full"
                                        style={{ backgroundColor: cls.color }}
                                      />
                                      <span style={{ color: cls.color }} className="font-medium">
                                        {cls.name}
                                      </span>
                                      <span className="text-gray-500">×{cls.seats}</span>
                                    </div>
                                  ))}
                                </div>
                              </button>
                              <button
                                onClick={() => {
                                  deleteConfiguration(config.id);
                                  toast.success('Configuration deleted');
                                }}
                                className="text-gray-400 hover:text-red-400 transition-colors mt-1"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                )}

                {/* Customize Classes */}
                <Card className="bg-[#1a1f2e] border-[#2a2f3e] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-white flex items-center gap-2">
                      <Palette className="w-4 h-4" />
                      Customize Classes
                    </h4>
                    <div className="flex items-center gap-2">
                      {showClassEditor && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setClassNames({
                              first: { name: 'First Class', color: '#fbbf24' },
                              business: { name: 'Business', color: '#f87171' },
                              premiumEconomy: { name: 'Premium Economy', color: '#c084fc' },
                              economy: { name: 'Economy', color: '#60a5fa' },
                            });
                            toast.success('Classes reset to default');
                          }}
                          className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Reset
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowClassEditor(!showClassEditor)}
                      >
                        {showClassEditor ? 'Hide' : 'Edit'}
                      </Button>
                    </div>
                  </div>
                  
                  {showClassEditor && (
                    <div className="space-y-4">
                      {/* First Class */}
                      {percentages.first > 0 && (
                      <div className="space-y-2 p-3 rounded-lg bg-[#0f1420] border border-[#2a2f3e] relative">
                        <div className="flex items-center justify-between">
                          <label className="text-xs text-gray-400">Class 1 (First)</label>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setPercentages(prev => ({ ...prev, first: 0 }));
                              toast.success('First class removed');
                            }}
                            className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <Input
                          value={classNames.first.name}
                          onChange={(e) => setClassNames({ ...classNames, first: { ...classNames.first, name: e.target.value } })}
                          className="bg-[#1a1f2e] border-[#2a2f3e] text-white text-sm"
                          placeholder="First Class"
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-400">Color:</label>
                          <input
                            type="color"
                            value={classNames.first.color}
                            onChange={(e) => setClassNames({ ...classNames, first: { ...classNames.first, color: e.target.value } })}
                            className="w-8 h-8 rounded border border-[#2a2f3e] cursor-pointer"
                          />
                          <span className="text-xs text-gray-500">{classNames.first.color}</span>
                        </div>
                      </div>
                      )}

                      {/* Business Class */}
                      {percentages.business > 0 && (
                      <div className="space-y-2 p-3 rounded-lg bg-[#0f1420] border border-[#2a2f3e] relative">
                        <div className="flex items-center justify-between">
                          <label className="text-xs text-gray-400">Class 2 (Business)</label>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setPercentages(prev => ({ ...prev, business: 0 }));
                              toast.success('Business class removed');
                            }}
                            className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <Input
                          value={classNames.business.name}
                          onChange={(e) => setClassNames({ ...classNames, business: { ...classNames.business, name: e.target.value } })}
                          className="bg-[#1a1f2e] border-[#2a2f3e] text-white text-sm"
                          placeholder="Business"
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-400">Color:</label>
                          <input
                            type="color"
                            value={classNames.business.color}
                            onChange={(e) => setClassNames({ ...classNames, business: { ...classNames.business, color: e.target.value } })}
                            className="w-8 h-8 rounded border border-[#2a2f3e] cursor-pointer"
                          />
                          <span className="text-xs text-gray-500">{classNames.business.color}</span>
                        </div>
                      </div>
                      )}

                      {/* Premium Economy */}
                      {percentages.premiumEconomy > 0 && (
                      <div className="space-y-2 p-3 rounded-lg bg-[#0f1420] border border-[#2a2f3e] relative">
                        <div className="flex items-center justify-between">
                          <label className="text-xs text-gray-400">Class 3 (Premium Economy)</label>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setPercentages(prev => ({ ...prev, premiumEconomy: 0 }));
                              toast.success('Premium economy removed');
                            }}
                            className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <Input
                          value={classNames.premiumEconomy.name}
                          onChange={(e) => setClassNames({ ...classNames, premiumEconomy: { ...classNames.premiumEconomy, name: e.target.value } })}
                          className="bg-[#1a1f2e] border-[#2a2f3e] text-white text-sm"
                          placeholder="Premium Economy"
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-400">Color:</label>
                          <input
                            type="color"
                            value={classNames.premiumEconomy.color}
                            onChange={(e) => setClassNames({ ...classNames, premiumEconomy: { ...classNames.premiumEconomy, color: e.target.value } })}
                            className="w-8 h-8 rounded border border-[#2a2f3e] cursor-pointer"
                          />
                          <span className="text-xs text-gray-500">{classNames.premiumEconomy.color}</span>
                        </div>
                      </div>
                      )}

                      {/* Economy */}
                      {percentages.economy > 0 && (
                      <div className="space-y-2 p-3 rounded-lg bg-[#0f1420] border border-[#2a2f3e] relative">
                        <div className="flex items-center justify-between">
                          <label className="text-xs text-gray-400">Class 4 (Economy)</label>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setPercentages(prev => ({ ...prev, economy: 0 }));
                              toast.success('Economy class removed');
                            }}
                            className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <Input
                          value={classNames.economy.name}
                          onChange={(e) => setClassNames({ ...classNames, economy: { ...classNames.economy, name: e.target.value } })}
                          className="bg-[#1a1f2e] border-[#2a2f3e] text-white text-sm"
                          placeholder="Economy"
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-400">Color:</label>
                          <input
                            type="color"
                            value={classNames.economy.color}
                            onChange={(e) => setClassNames({ ...classNames, economy: { ...classNames.economy, color: e.target.value } })}
                            className="w-8 h-8 rounded border border-[#2a2f3e] cursor-pointer"
                          />
                          <span className="text-xs text-gray-500">{classNames.economy.color}</span>
                        </div>
                      </div>
                      )}
                    </div>
                  )}
                </Card>
              </div>

              {/* Middle - Aircraft Visualization */}
              <div>
                <Card className="bg-[#1a1f2e] border-[#2a2f3e] p-6 h-full">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-white">Cabin Layout</h4>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                      <Columns3 className="w-3 h-3" />
                      <span>{getLayout('first').label} / {getLayout('business').label} / {getLayout('premiumEconomy').label} / {getLayout('economy').label}</span>
                    </div>
                  </div>

                  {/* Layout Selector per class */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {(['first', 'business', 'premiumEconomy', 'economy'] as const).map((classKey) => {
                      const layouts = CABIN_LAYOUTS[classKey];
                      const currentIdx = cabinLayouts[classKey];
                      const cn = classNames[classKey];
                      const classLabel = classKey === 'premiumEconomy' ? 'Prem. Eco' : classKey === 'first' ? 'First' : classKey === 'business' ? 'Business' : 'Economy';
                      if (percentages[classKey] === 0) return null;
                      return (
                        <div key={classKey} className="bg-[#0d1117] rounded-lg p-2 border border-gray-800">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cn.color }} />
                            <span className="text-[10px] text-gray-400">{classLabel}</span>
                          </div>
                          <div className="flex gap-1 flex-wrap">
                            {layouts.map((layout, idx) => (
                              <button
                                key={layout.label}
                                onClick={() => setCabinLayouts(prev => ({ ...prev, [classKey]: idx }))}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-all ${
                                  idx === currentIdx
                                    ? 'text-white border'
                                    : 'text-gray-500 bg-gray-800/50 hover:text-gray-300 hover:bg-gray-700/50 border border-transparent'
                                }`}
                                style={idx === currentIdx ? {
                                  backgroundColor: `${cn.color}20`,
                                  borderColor: `${cn.color}60`,
                                  color: cn.color,
                                } : undefined}
                                title={`${layout.type === 'wide' ? 'Wide-body' : 'Narrow-body'}: ${layout.label}`}
                              >
                                {layout.label}
                                {layout.type === 'wide' && <span className="ml-0.5 opacity-50">W</span>}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Aircraft Body */}
                  <div className="relative bg-gradient-to-b from-[#0d1117] to-[#111827] rounded-3xl p-5 border border-gray-700/50 overflow-hidden">
                    {/* Fuselage walls */}
                    <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-gray-600/30 to-transparent" />
                    <div className="absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-gray-600/30 to-transparent" />
                    {/* Nose */}
                    <div className="relative w-full h-14 mb-3">
                      <div className="absolute inset-x-4 bottom-0 h-14 bg-gradient-to-b from-gray-600/20 to-transparent rounded-t-[100%]" />
                      <div className="absolute inset-x-[30%] top-0 h-3 bg-gray-500/10 rounded-t-full" />
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] text-gray-600 tracking-widest font-mono">COCKPIT</div>
                    </div>

                    {/* Cabin Sections */}
                    <div className="space-y-4">
                      {/* First Class */}
                      {seats.first > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: classNames.first.color }} />
                            <span className="text-xs font-bold" style={{ color: classNames.first.color }}>{classNames.first.name.toUpperCase()} ({seats.first} seats)</span>
                          </div>
                          {renderSeatRows(seats.first, 'first', classNames.first.color, getLayout('first').seatsPerRow, getLayout('first').groups, getLayout('first').seatsPerRow <= 4 ? 'lg' : 'md', 1)}
                          <div className="flex items-center gap-2 my-3">
                            <div className="flex-1 h-px bg-gray-700" />
                            <span className="text-[8px] text-gray-600 font-mono tracking-wider px-1">EXIT</span>
                            <div className="flex-1 h-px bg-gray-700" />
                          </div>
                        </div>
                      )}

                      {/* Business Class */}
                      {seats.business > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: classNames.business.color }} />
                            <span className="text-xs font-bold" style={{ color: classNames.business.color }}>{classNames.business.name.toUpperCase()} ({seats.business} seats)</span>
                          </div>
                          {renderSeatRows(seats.business, 'business', classNames.business.color, getLayout('business').seatsPerRow, getLayout('business').groups, getLayout('business').seatsPerRow <= 4 ? 'md' : 'sm', Math.ceil(seats.first / getLayout('first').seatsPerRow) + 1)}
                          <div className="flex items-center gap-2 my-3">
                            <div className="flex-1 h-px bg-gray-700" />
                            <span className="text-[8px] text-gray-600 font-mono tracking-wider px-1">EXIT</span>
                            <div className="flex-1 h-px bg-gray-700" />
                          </div>
                        </div>
                      )}

                      {/* Premium Economy */}
                      {seats.premiumEconomy > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: classNames.premiumEconomy.color }} />
                            <span className="text-xs font-bold" style={{ color: classNames.premiumEconomy.color }}>{classNames.premiumEconomy.name.toUpperCase()} ({seats.premiumEconomy} seats)</span>
                          </div>
                          {renderSeatRows(seats.premiumEconomy, 'premium', classNames.premiumEconomy.color, getLayout('premiumEconomy').seatsPerRow, getLayout('premiumEconomy').groups, getLayout('premiumEconomy').seatsPerRow <= 6 ? 'sm' : 'xs', Math.ceil(seats.first / getLayout('first').seatsPerRow) + Math.ceil(seats.business / getLayout('business').seatsPerRow) + 1)}
                          <div className="flex items-center gap-2 my-3">
                            <div className="flex-1 h-px bg-gray-700" />
                            <span className="text-[8px] text-gray-600 font-mono tracking-wider px-1">EXIT</span>
                            <div className="flex-1 h-px bg-gray-700" />
                          </div>
                        </div>
                      )}

                      {/* Economy Class */}
                      {seats.economy > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: classNames.economy.color }} />
                            <span className="text-xs font-bold" style={{ color: classNames.economy.color }}>{classNames.economy.name.toUpperCase()} ({seats.economy} seats)</span>
                          </div>
                          {renderSeatRows(seats.economy, 'economy', classNames.economy.color, getLayout('economy').seatsPerRow, getLayout('economy').groups, getLayout('economy').seatsPerRow <= 6 ? 'sm' : 'xs', Math.ceil(seats.first / getLayout('first').seatsPerRow) + Math.ceil(seats.business / getLayout('business').seatsPerRow) + Math.ceil(seats.premiumEconomy / getLayout('premiumEconomy').seatsPerRow) + 1)}
                        </div>
                      )}
                    </div>

                    {/* Tail */}
                    <div className="relative w-full h-10 mt-3">
                      <div className="absolute inset-x-4 top-0 h-10 bg-gradient-to-t from-gray-600/20 to-transparent rounded-b-[100%]" />
                      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[8px] text-gray-600 tracking-widest font-mono">AFT</div>
                    </div>
                  </div>

                  {/* Sliders */}
                  <div className="mt-6 space-y-6">
                    {/* Add Class Button - Show only if some classes are removed */}
                    {(percentages.first === 0 || percentages.business === 0 || percentages.premiumEconomy === 0 || percentages.economy === 0) && (
                      <div className="mb-4">
                        <div className="text-xs text-gray-400 mb-2">Add removed classes:</div>
                        <div className="flex gap-2 flex-wrap">
                          {percentages.first === 0 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => addClassBack('first')}
                              style={{
                                borderColor: `${classNames.first.color}80`,
                                color: classNames.first.color,
                              }}
                              className="hover:opacity-80"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = `${classNames.first.color}15`;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              {classNames.first.name}
                            </Button>
                          )}
                          {percentages.business === 0 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => addClassBack('business')}
                              style={{
                                borderColor: `${classNames.business.color}80`,
                                color: classNames.business.color,
                              }}
                              className="hover:opacity-80"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = `${classNames.business.color}15`;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              {classNames.business.name}
                            </Button>
                          )}
                          {percentages.premiumEconomy === 0 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => addClassBack('premiumEconomy')}
                              style={{
                                borderColor: `${classNames.premiumEconomy.color}80`,
                                color: classNames.premiumEconomy.color,
                              }}
                              className="hover:opacity-80"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = `${classNames.premiumEconomy.color}15`;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              {classNames.premiumEconomy.name}
                            </Button>
                          )}
                          {percentages.economy === 0 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => addClassBack('economy')}
                              style={{
                                borderColor: `${classNames.economy.color}80`,
                                color: classNames.economy.color,
                              }}
                              className="hover:opacity-80"
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = `${classNames.economy.color}15`;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              {classNames.economy.name}
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    {percentages.first > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium" style={{ color: classNames.first.color }}>{classNames.first.name}</label>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={seats.first}
                              onChange={(e) => handleSeatCountChange('first', parseInt(e.target.value) || 0)}
                              className="w-16 h-7 px-2 text-xs bg-[#0f1420] border-[#2a2f3e] text-white text-center"
                              min="0"
                              max={maxSeats}
                            />
                            <span className="text-sm text-gray-400">({percentages.first}%)</span>
                          </div>
                        </div>
                        <Slider
                          value={[percentages.first]}
                          onValueChange={(value) => handleSliderChange('first', value)}
                          max={100}
                          step={1}
                          className="cursor-pointer"
                        />
                      </div>
                    )}

                    {percentages.business > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium" style={{ color: classNames.business.color }}>{classNames.business.name}</label>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={seats.business}
                              onChange={(e) => handleSeatCountChange('business', parseInt(e.target.value) || 0)}
                              className="w-16 h-7 px-2 text-xs bg-[#0f1420] border-[#2a2f3e] text-white text-center"
                              min="0"
                              max={maxSeats}
                            />
                            <span className="text-sm text-gray-400">({percentages.business}%)</span>
                          </div>
                        </div>
                        <Slider
                          value={[percentages.business]}
                          onValueChange={(value) => handleSliderChange('business', value)}
                          max={100}
                          step={1}
                          className="cursor-pointer"
                        />
                      </div>
                    )}

                    {percentages.premiumEconomy > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium" style={{ color: classNames.premiumEconomy.color }}>{classNames.premiumEconomy.name}</label>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={seats.premiumEconomy}
                              onChange={(e) => handleSeatCountChange('premiumEconomy', parseInt(e.target.value) || 0)}
                              className="w-16 h-7 px-2 text-xs bg-[#0f1420] border-[#2a2f3e] text-white text-center"
                              min="0"
                              max={maxSeats}
                            />
                            <span className="text-sm text-gray-400">({percentages.premiumEconomy}%)</span>
                          </div>
                        </div>
                        <Slider
                          value={[percentages.premiumEconomy]}
                          onValueChange={(value) => handleSliderChange('premiumEconomy', value)}
                          max={100}
                          step={1}
                          className="cursor-pointer"
                        />
                      </div>
                    )}

                    {percentages.economy > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium" style={{ color: classNames.economy.color }}>{classNames.economy.name}</label>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={seats.economy}
                              onChange={(e) => handleSeatCountChange('economy', parseInt(e.target.value) || 0)}
                              className="w-16 h-7 px-2 text-xs bg-[#0f1420] border-[#2a2f3e] text-white text-center"
                              min="0"
                              max={maxSeats}
                            />
                            <span className="text-sm text-gray-400">({percentages.economy}%)</span>
                          </div>
                        </div>
                        <Slider
                          value={[percentages.economy]}
                          onValueChange={(value) => handleSliderChange('economy', value)}
                          max={100}
                          step={1}
                          className="cursor-pointer"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Right Panel - Amenities with Cost Badges */}
              <div>
                <Card className="bg-[#1a1f2e] border-[#2a2f3e] p-6 h-full overflow-y-auto">
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-white">Cabin Amenities</h4>
                      <IFEHelp />
                      <IFSHelp />
                    </div>
                    <p className="text-xs text-gray-500">
                      Toggle equipment per class. Cost badges show total price for your configuration.
                    </p>
                  </div>

                  {/* Amenity row helper component rendered inline */}
                  {(() => {
                    const renderAmenityRow = (
                      icon: React.ReactNode,
                      label: string,
                      costLabel: string,
                      monthlyLabel: string | null,
                      checked: boolean,
                      onChange: (v: boolean) => void,
                      isEnabled: boolean,
                    ) => {
                      if (!isEnabled) return null;
                      return (
                        <div className={`flex items-center justify-between p-2.5 rounded-lg transition-all ${checked ? 'bg-cyan-500/5 border border-cyan-500/20' : 'border border-transparent hover:bg-[#0f1420]'}`}>
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            {icon}
                            <div className="flex-1 min-w-0">
                              <span className="text-sm text-gray-300">{label}</span>
                              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${checked ? 'bg-cyan-500/20 text-cyan-300' : 'bg-gray-800 text-gray-500'}`}>
                                  {costLabel}
                                </span>
                                {monthlyLabel && (
                                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${checked ? 'bg-purple-500/20 text-purple-300' : 'bg-gray-800 text-gray-500'}`}>
                                    {monthlyLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <Switch checked={checked} onCheckedChange={onChange} />
                        </div>
                      );
                    };

                    // Check if Wi-Fi is already enabled by any class
                    const hasAnyWifi = amenities.first.wifi || amenities.business.wifi || amenities.premiumEconomy.wifi || amenities.economy.wifi;

                    const classEntries = [
                      { key: 'first', seatCount: seats.first, pct: percentages.first, classColor: classNames.first.color, className: classNames.first.name, amenity: amenities.first, setAmenity: (a: typeof amenities.first) => setAmenities({ ...amenities, first: a }), iconColor: 'text-amber-400', priceKey: 'first' as const },
                      { key: 'business', seatCount: seats.business, pct: percentages.business, classColor: classNames.business.color, className: classNames.business.name, amenity: amenities.business, setAmenity: (a: typeof amenities.business) => setAmenities({ ...amenities, business: a }), iconColor: 'text-red-400', priceKey: 'business' as const },
                      { key: 'premiumEconomy', seatCount: seats.premiumEconomy, pct: percentages.premiumEconomy, classColor: classNames.premiumEconomy.color, className: classNames.premiumEconomy.name, amenity: amenities.premiumEconomy, setAmenity: (a: typeof amenities.premiumEconomy) => setAmenities({ ...amenities, premiumEconomy: a }), iconColor: 'text-purple-400', priceKey: 'premiumEconomy' as const },
                      { key: 'economy', seatCount: seats.economy, pct: percentages.economy, classColor: classNames.economy.color, className: classNames.economy.name, amenity: amenities.economy, setAmenity: (a: typeof amenities.economy) => setAmenities({ ...amenities, economy: a }), iconColor: 'text-blue-400', priceKey: 'economy' as const },
                    ];

                    const formatCost = (amount: number) => {
                      if (amount >= 1000) return `+$${(amount / 1000).toFixed(0)}k`;
                      return `+$${amount}`;
                    };

                    return classEntries.filter(c => c.pct > 0).map((cls, idx) => {
                      const isCollapsed = collapsedClasses[cls.key] ?? false;
                      return (
                      <div key={cls.key} className={`${idx > 0 ? 'pt-5 mt-5 border-t border-[#2a2f3e]' : ''}`}>
                        <button
                          type="button"
                          onClick={() => setCollapsedClasses(prev => ({ ...prev, [cls.key]: !prev[cls.key] }))}
                          className="flex items-center justify-between w-full cursor-pointer hover:opacity-80 transition-opacity mb-3"
                        >
                          <h5 className="text-sm font-bold flex items-center gap-2" style={{ color: cls.classColor }}>
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cls.classColor }} />
                            {cls.className}
                          </h5>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">{cls.seatCount} seats</span>
                            <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
                          </div>
                        </button>
                        {!isCollapsed && <div className="space-y-1">
                          {renderAmenityRow(
                            <Tv className={`w-4 h-4 ${cls.iconColor} flex-shrink-0`} />,
                            'IFE System',
                            formatCost(EQUIPMENT_PRICES.ife[cls.priceKey] * cls.seatCount),
                            `+$${(EQUIPMENT_MONTHLY_COSTS.ife[cls.priceKey] * cls.seatCount / 1000).toFixed(1)}k/mo`,
                            cls.amenity.ife,
                            (v) => cls.setAmenity({ ...cls.amenity, ife: v }),
                            true,
                          )}
                          {renderAmenityRow(
                            <Wifi className={`w-4 h-4 ${cls.iconColor} flex-shrink-0`} />,
                            'Wi-Fi',
                            !hasAnyWifi || cls.amenity.wifi ? formatCost(EQUIPMENT_PRICES.wifi.baseInstallation) : 'Shared',
                            `+$${(EQUIPMENT_PRICES.wifi.monthlyService / 1000).toFixed(0)}k/mo`,
                            cls.amenity.wifi,
                            (v) => cls.setAmenity({ ...cls.amenity, wifi: v }),
                            true,
                          )}
                          {renderAmenityRow(
                            <UsbIcon className={`w-4 h-4 ${cls.iconColor} flex-shrink-0`} />,
                            'USB Ports',
                            formatCost(EQUIPMENT_PRICES.usb[cls.priceKey] * cls.seatCount),
                            null,
                            cls.amenity.usb,
                            (v) => cls.setAmenity({ ...cls.amenity, usb: v }),
                            true,
                          )}
                          {renderAmenityRow(
                            <Zap className={`w-4 h-4 ${cls.iconColor} flex-shrink-0`} />,
                            'Power Outlets',
                            formatCost(EQUIPMENT_PRICES.power[cls.priceKey] * cls.seatCount),
                            null,
                            cls.amenity.power,
                            (v) => cls.setAmenity({ ...cls.amenity, power: v }),
                            true,
                          )}
                          {renderAmenityRow(
                            <Armchair className={`w-4 h-4 ${cls.iconColor} flex-shrink-0`} />,
                            'Extra Legroom',
                            'Free',
                            null,
                            cls.amenity.extraLegroom,
                            (v) => cls.setAmenity({ ...cls.amenity, extraLegroom: v }),
                            true,
                          )}
                        </div>}
                      </div>
                    );});
                  })()}
                </Card>
              </div>
            </div>
          </div>

          {/* Save Dialog */}
          {showSaveDialog && (
            <div className="px-6 py-4 border-t border-[#1a1f2e] bg-[#1a1f2e]/50">
              <div className="flex items-center gap-3">
                <Input
                  placeholder="Configuration name..."
                  value={configName}
                  onChange={(e) => setConfigName(e.target.value)}
                  className="flex-1 bg-[#0f1420] border-[#2a2f3e] text-white"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (!configName.trim() || !aircraft) {
                        toast.error('Please enter a name');
                        return;
                      }
                      saveConfiguration({
                        id: Date.now().toString(),
                        name: configName,
                        aircraftModel: aircraft.model,
                        configuration: {
                          firstClass: seats.first,
                          business: seats.business,
                          premiumEconomy: seats.premiumEconomy,
                          economy: seats.economy,
                          total: seats.total,
                          amenities,
                        },
                        createdDate: new Date().toISOString(),
                      });
                      toast.success('Configuration saved!');
                      setShowSaveDialog(false);
                      setConfigName('');
                    }
                  }}
                />
                <Button
                  onClick={() => {
                    if (!configName.trim() || !aircraft) {
                      toast.error('Please enter a name');
                      return;
                    }
                    saveConfiguration({
                      id: Date.now().toString(),
                      name: configName,
                      aircraftModel: aircraft.model,
                      configuration: {
                        firstClass: seats.first,
                        business: seats.business,
                        premiumEconomy: seats.premiumEconomy,
                        economy: seats.economy,
                        total: seats.total,
                        amenities,
                      },
                      createdDate: new Date().toISOString(),
                    });
                    toast.success('Configuration saved!');
                    setShowSaveDialog(false);
                    setConfigName('');
                  }}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline" onClick={() => {
                  setShowSaveDialog(false);
                  setConfigName('');
                }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Footer with Total Cost Summary */}
          <div className="px-6 py-4 border-t border-[#1a1f2e] space-y-4">
            {/* Total Cost Breakdown */}
            <div className="bg-gradient-to-r from-[#0a0e1a] to-[#0f1420] rounded-xl p-4 border border-cyan-500/20">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                {aircraft?.purchasePrice != null && (
                  <div>
                    <div className="text-xs text-gray-500 mb-0.5">Base Aircraft</div>
                    <div className="text-sm font-bold text-white">
                      ${(aircraft.purchasePrice / 1000000).toFixed(1)}M
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-xs text-gray-500 mb-0.5">Equipment Install</div>
                  <div className={`text-sm font-bold ${equipmentCosts.installationCost > 0 ? 'text-cyan-400' : 'text-gray-600'}`}>
                    {equipmentCosts.installationCost > 0 ? `+$${(equipmentCosts.installationCost / 1000).toFixed(0)}k` : '$0'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-0.5">Monthly Costs</div>
                  <div className={`text-sm font-bold ${equipmentCosts.monthlyCost > 0 ? 'text-purple-400' : 'text-gray-600'}`}>
                    {equipmentCosts.monthlyCost > 0 ? `$${(equipmentCosts.monthlyCost / 1000).toFixed(1)}k/mo` : '$0/mo'}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-lg px-3 py-1.5 border border-cyan-500/30">
                  <div className="text-xs text-cyan-300 mb-0.5">Total Purchase</div>
                  <div className="text-lg font-bold text-white">
                    ${(((aircraft?.purchasePrice || 0) + equipmentCosts.installationCost) / 1000000).toFixed(2)}M
                  </div>
                </div>
              </div>
              {equipmentCosts.installationCost > 0 && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <DollarSign className="w-3 h-3" />
                  <span>Equipment cost will be added to the aircraft purchase price</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => onClose(false)}>
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowSaveDialog(true)}
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
              >
                <Save className="w-4 h-4 mr-2" />
                Save as Template
              </Button>
              <Button 
                onClick={handleSave}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
              >
                {aircraft?.purchasePrice != null 
                  ? `Confirm — $${(((aircraft.purchasePrice || 0) + equipmentCosts.installationCost) / 1000000).toFixed(2)}M`
                  : 'Save Configuration'
                }
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}