import { MarketHelp } from "../components/GameHelpTooltip";
import { useState } from "react";
import { Card } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Clock, TrendingDown, ShoppingCart, Plane, Package, Gift, Sparkles, Truck } from "lucide-react";
import { aircraftDatabase, DELIVERY_TIMES, STARTER_BONUS_LIMIT } from "../data/gameData";
import { useGame } from "../contexts/GameContext";
import { useDelivery } from "../contexts/DeliveryContext";
import { SeatConfigurationModal, SeatConfiguration } from "../components/SeatConfigurationModal";
import { AircraftMarketCard } from "../components/AircraftMarketCard";
import { AircraftAddonsModal, AircraftAddon } from "../components/AircraftAddonsModal";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { SlidersHorizontal, MapPin, Users, DollarSign, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "../components/ui/button";
import { useMemo } from "react";
import { UsedMarketTab, UsedListingAircraft } from "../components/UsedMarketTab";

export function Markets() {
  const { gameState, updateGameState } = useGame();
  const { addDeliveryOrder, isStarterBonusActive, starterBonusRemaining, getActiveDeliveries } = useDelivery();
  const [selectedTab, setSelectedTab] = useState("new");
  const [aircraftFilter, setAircraftFilter] = useState<'all' | 'passenger' | 'cargo'>('all');
  const [isSeatConfigModalOpen, setIsSeatConfigModalOpen] = useState(false);
  const [isAddonsModalOpen, setIsAddonsModalOpen] = useState(false);
  const [selectedAircraft, setSelectedAircraft] = useState<any>(null);
  const [purchaseType, setPurchaseType] = useState<'new' | 'used' | 'lease'>('new');
  const [seatConfig, setSeatConfig] = useState<SeatConfiguration | null>(null);

  // Advanced filters
  const [showFilters, setShowFilters] = useState(false);
  const [rangeMin, setRangeMin] = useState('');
  const [rangeMax, setRangeMax] = useState('');
  const [seatsMin, setSeatsMin] = useState('');
  const [seatsMax, setSeatsMax] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  // Compute bounds for placeholders
  const filterBounds = useMemo(() => {
    const ranges = aircraftDatabase.map(a => a.range);
    const seats = aircraftDatabase.map(a => a.seats);
    const prices = aircraftDatabase.map(a => a.purchasePrice);
    return {
      rangeMin: Math.min(...ranges),
      rangeMax: Math.max(...ranges),
      seatsMin: Math.min(...seats),
      seatsMax: Math.max(...seats),
      priceMin: Math.min(...prices),
      priceMax: Math.max(...prices),
    };
  }, []);

  const hasActiveFilters = rangeMin || rangeMax || seatsMin || seatsMax || priceMin || priceMax;

  const resetFilters = () => {
    setRangeMin('');
    setRangeMax('');
    setSeatsMin('');
    setSeatsMax('');
    setPriceMin('');
    setPriceMax('');
  };

  const applyAdvancedFilters = (list: any[]) => {
    return list.filter(aircraft => {
      if (rangeMin && aircraft.range < Number(rangeMin)) return false;
      if (rangeMax && aircraft.range > Number(rangeMax)) return false;
      if (seatsMin && aircraft.seats < Number(seatsMin)) return false;
      if (seatsMax && aircraft.seats > Number(seatsMax)) return false;
      if (priceMin && aircraft.purchasePrice < Number(priceMin) * 1_000_000) return false;
      if (priceMax && aircraft.purchasePrice > Number(priceMax) * 1_000_000) return false;
      return true;
    });
  };

  // Б/у самолет с различными характеристиками
  const usedAircraft: UsedListingAircraft[] = [
    {
      ...aircraftDatabase[0],
      id: 'used-1',
      condition: 72,
      age: 12,
      currentOwner: 'Global Airways',
      purchasePrice: 52000000,
      discount: 26000000,
      discountPercent: 33,
    },
    {
      ...aircraftDatabase[4],
      id: 'used-2',
      condition: 65,
      age: 15,
      currentOwner: 'Atlantic Air',
      purchasePrice: 135000000,
      discount: 103000000,
      discountPercent: 43,
    },
    {
      ...aircraftDatabase[10],
      id: 'used-3',
      condition: 85,
      age: 5,
      currentOwner: 'Regional Express',
      purchasePrice: 36000000,
      discount: 10000000,
      discountPercent: 22,
    },
  ];

  // Get delivery time estimate for an aircraft
  const getDeliveryEstimate = (aircraft: any, type: 'new' | 'used' | 'lease') => {
    const category = aircraft.category || 'narrow-body';
    const times = DELIVERY_TIMES[category] || DELIVERY_TIMES['narrow-body'];
    const range = times[type] || times['new'];
    return range;
  };

  const handlePurchase = (aircraft: any, type: 'new' | 'used') => {
    if (gameState.cash < aircraft.purchasePrice) {
      toast.error("Insufficient funds!", {
        description: `You need $${(aircraft.purchasePrice - gameState.cash).toLocaleString()} more to purchase this aircraft.`
      });
      return;
    }

    // Save aircraft info and open seat configuration modal (including purchasePrice for cost display)
    setSelectedAircraft({
      id: aircraft.id,
      model: aircraft.model,
      manufacturer: aircraft.manufacturer,
      maxSeats: aircraft.seats,
      purchasePrice: aircraft.purchasePrice,
      category: aircraft.category,
      aircraftType: aircraft.aircraftType,
      seats: aircraft.seats,
      range: aircraft.range,
      fuelConsumption: aircraft.fuelConsumption,
      cargoCapability: aircraft.cargoCapability,
    });
    setPurchaseType(type);
    setIsSeatConfigModalOpen(true);
  };

  // After seat config, show add-ons modal
  const handleSeatConfigComplete = (config: SeatConfiguration) => {
    setSeatConfig(config);
    setIsSeatConfigModalOpen(false);
    
    // Check if equipment cost exceeds budget
    const equipmentCost = config.equipmentCost || 0;
    const totalWithEquipment = (selectedAircraft?.purchasePrice || 0) + equipmentCost;
    
    if (gameState.cash < totalWithEquipment) {
      toast.error("Insufficient funds for equipment!", {
        description: `Equipment costs $${(equipmentCost / 1000000).toFixed(2)}M. You need $${((totalWithEquipment - gameState.cash) / 1000000).toFixed(2)}M more.`
      });
      setIsSeatConfigModalOpen(true); // Reopen to adjust
      return;
    }
    
    setIsAddonsModalOpen(true);
  };

  // Final purchase with add-ons — now creates delivery order
  const handleAddonsConfirm = (selectedAddons: AircraftAddon[], totalCost: number) => {
    if (!selectedAircraft || !seatConfig) return;

    // Check if player has enough money for total cost
    if (gameState.cash < totalCost) {
      toast.error("Insufficient funds!", {
        description: `You need $${(totalCost - gameState.cash).toLocaleString()} more for this purchase.`
      });
      return;
    }

    // Deduct total cost
    updateGameState({
      cash: gameState.cash - totalCost,
    });

    // Create delivery order instead of instant add to fleet
    const order = addDeliveryOrder({
      aircraftId: selectedAircraft.id,
      manufacturer: selectedAircraft.manufacturer,
      model: selectedAircraft.model,
      category: selectedAircraft.category || 'narrow-body',
      aircraftType: selectedAircraft.aircraftType,
      seats: selectedAircraft.seats || selectedAircraft.maxSeats,
      range: selectedAircraft.range || 0,
      fuelConsumption: selectedAircraft.fuelConsumption || 0,
      purchasePrice: selectedAircraft.purchasePrice,
      totalCost,
      deliveryType: purchaseType === 'lease' ? 'lease' : purchaseType,
      seatConfiguration: seatConfig,
      cargoCapability: selectedAircraft.cargoCapability,
    });

    // Show success message with delivery info
    const equipmentText = seatConfig.equipmentCost && seatConfig.equipmentCost > 0
      ? ` • Cabin equipment: $${(seatConfig.equipmentCost / 1000000).toFixed(2)}M`
      : '';
    const addonsText = selectedAddons.length > 0 
      ? ` • ${selectedAddons.length} add-on${selectedAddons.length > 1 ? 's' : ''}`
      : '';

    if (order.isStarterBonus) {
      toast.success("Aircraft delivered instantly! 🎁", {
        description: `${selectedAircraft.manufacturer} ${selectedAircraft.model} is ready in your fleet (Starter Bonus ${STARTER_BONUS_LIMIT - starterBonusRemaining + 1}/${STARTER_BONUS_LIMIT}).${equipmentText}${addonsText}`,
        duration: 5000,
      });
    } else {
      const deliveryDate = `${String(order.estimatedDelivery.day).padStart(2, '0')}.${String(order.estimatedDelivery.month).padStart(2, '0')}.${order.estimatedDelivery.year}`;
      toast.success("Aircraft ordered!", {
        description: `${selectedAircraft.manufacturer} ${selectedAircraft.model} — estimated delivery: ${deliveryDate} (${order.totalDeliveryDays} days).${equipmentText}${addonsText}`,
        duration: 6000,
      });
    }

    setIsAddonsModalOpen(false);
    setSelectedAircraft(null);
    setSeatConfig(null);
  };

  const handleLease = (aircraft: any) => {
    if (gameState.cash < aircraft.leaseDeposit!) {
      toast.error("Insufficient funds for deposit!", {
        description: `You need $${(aircraft.leaseDeposit! - gameState.cash).toLocaleString()} more for the lease deposit.`
      });
      return;
    }

    // Open seat configuration modal before completing lease
    setSelectedAircraft({
      id: aircraft.id,
      model: aircraft.model,
      manufacturer: aircraft.manufacturer,
      maxSeats: aircraft.seats,
      leaseDeposit: aircraft.leaseDeposit,
      leaseCost: aircraft.leaseCost,
      purchasePrice: aircraft.leaseDeposit,
      category: aircraft.category,
      aircraftType: aircraft.aircraftType,
      seats: aircraft.seats,
      range: aircraft.range,
      fuelConsumption: aircraft.fuelConsumption,
      cargoCapability: aircraft.cargoCapability,
    });
    setPurchaseType('lease');
    setIsSeatConfigModalOpen(true);
  };

  const handleCompleteLease = (config: SeatConfiguration) => {
    if (!selectedAircraft) return;

    updateGameState({
      cash: gameState.cash - selectedAircraft.leaseDeposit,
    });

    // Create delivery order for lease
    const order = addDeliveryOrder({
      aircraftId: selectedAircraft.id,
      manufacturer: selectedAircraft.manufacturer,
      model: selectedAircraft.model,
      category: selectedAircraft.category || 'narrow-body',
      aircraftType: selectedAircraft.aircraftType,
      seats: selectedAircraft.seats || selectedAircraft.maxSeats,
      range: selectedAircraft.range || 0,
      fuelConsumption: selectedAircraft.fuelConsumption || 0,
      purchasePrice: selectedAircraft.leaseDeposit,
      totalCost: selectedAircraft.leaseDeposit,
      deliveryType: 'lease',
      seatConfiguration: config,
      cargoCapability: selectedAircraft.cargoCapability,
    });

    if (order.isStarterBonus) {
      toast.success("Aircraft leased & delivered instantly! 🎁", {
        description: `${selectedAircraft.manufacturer} ${selectedAircraft.model} is ready — Starter Bonus!`,
      });
    } else {
      const deliveryDate = `${String(order.estimatedDelivery.day).padStart(2, '0')}.${String(order.estimatedDelivery.month).padStart(2, '0')}.${order.estimatedDelivery.year}`;
      toast.success("Aircraft leased!", {
        description: `${selectedAircraft.manufacturer} ${selectedAircraft.model} — delivery: ${deliveryDate} (${order.totalDeliveryDays} days).`,
      });
    }

    setIsSeatConfigModalOpen(false);
    setSelectedAircraft(null);
    setSeatConfig(config);
    // Don't open addons modal for lease to keep it simpler
  };

  const activeDeliveries = getActiveDeliveries();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div>
          <h1 className="text-3xl font-bold text-white">Aircraft Market</h1>
          <p className="text-gray-400 mt-1">Purchase new aircraft, lease, or buy from the used market</p>
        </div>
        <MarketHelp />
      </div>

      {/* Starter Bonus + Active Deliveries Banner */}
      {(isStarterBonusActive || activeDeliveries.length > 0) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {isStarterBonusActive && (
            <Card className="flex-1 bg-gradient-to-r from-emerald-500/10 via-green-500/5 to-teal-500/10 border-emerald-500/25 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Gift className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-emerald-400">Starter Bonus</span>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-xs text-emerald-400/70">
                    Next {starterBonusRemaining} aircraft will be delivered <span className="font-bold">instantly</span> — no waiting!
                  </p>
                </div>
                <div className="ml-auto flex gap-1">
                  {Array.from({ length: STARTER_BONUS_LIMIT }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < STARTER_BONUS_LIMIT - starterBonusRemaining
                          ? 'bg-emerald-400'
                          : 'bg-emerald-500/20 border border-emerald-500/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </Card>
          )}

          {activeDeliveries.length > 0 && (
            <Card className="flex-1 bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-indigo-500/10 border-cyan-500/25 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Truck className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-cyan-400">{activeDeliveries.length} Pending Delivery</span>
                  <p className="text-xs text-cyan-400/70">
                    Check your Fleet page for delivery tracking details
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Market Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <Clock className="w-8 h-8 text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-1">Aircraft Leasing</h3>
              <p className="text-sm text-gray-300 mb-3">Flexible terms, lower costs</p>
              <p className="text-xs text-blue-300">
                Lease aircraft with 2-month deposits and fixed monthly payments. Perfect for expanding without large upfront investments.
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20 p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-8 h-8 text-amber-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-1">Used Aircraft Market</h3>
              <p className="text-sm text-gray-300 mb-3">Buy & sell pre-owned aircraft</p>
              <p className="text-xs text-amber-300">
                Trade pre-owned aircraft at dynamic market prices. Find great deals or sell your fleet for instant cash.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Delivery Times Info */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
        <div className="flex items-start gap-3">
          <Truck className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-cyan-300 mb-2">Delivery Times</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { cat: 'Regional', times: DELIVERY_TIMES['regional'] },
                { cat: 'Narrow-Body', times: DELIVERY_TIMES['narrow-body'] },
                { cat: 'Wide-Body', times: DELIVERY_TIMES['wide-body'] },
                { cat: 'Long-Haul', times: DELIVERY_TIMES['long-haul'] },
              ].map(({ cat, times }) => (
                <div key={cat} className="bg-[#0a0d14] border border-[#1a1f2e] rounded-lg p-2">
                  <div className="text-xs font-semibold text-white mb-1">{cat}</div>
                  <div className="space-y-0.5 text-[10px] text-gray-500">
                    <div>New: <span className="text-blue-400">{times.new.min}–{times.new.max}d</span></div>
                    <div>Used: <span className="text-amber-400">{times.used.min}–{times.used.max}d</span></div>
                    <div>Lease: <span className="text-purple-400">{times.lease.min}–{times.lease.max}d</span></div>
                  </div>
                </div>
              ))}
            </div>
            {isStarterBonusActive && (
              <p className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1">
                <Gift className="w-3 h-3" />
                Starter Bonus: First {STARTER_BONUS_LIMIT} aircraft are delivered instantly regardless of type!
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Market Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="bg-[#0f1420] border border-[#1a1f2e]">
          <TabsTrigger value="new">New Aircraft</TabsTrigger>
          <TabsTrigger value="leasing">Leasing</TabsTrigger>
          <TabsTrigger value="used">Used Market</TabsTrigger>
        </TabsList>

        {/* New Aircraft */}
        <TabsContent value="new" className="space-y-4">
          {/* Filter Tabs */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-gray-400">Filter by type:</span>
            <Tabs value={aircraftFilter} onValueChange={(val) => setAircraftFilter(val as 'all' | 'passenger' | 'cargo')}>
              <TabsList className="bg-[#1a1f2e]">
                <TabsTrigger value="all">All Aircraft</TabsTrigger>
                <TabsTrigger value="passenger" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                  <Plane className="w-4 h-4 mr-2" />
                  Passenger
                </TabsTrigger>
                <TabsTrigger value="cargo" className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">
                  <Package className="w-4 h-4 mr-2" />
                  Cargo
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Advanced Filters */}
          <div className="mb-4">
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                showFilters
                  ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400'
                  : 'bg-[#0f1420] border border-[#1a1f2e] text-gray-400 hover:text-white hover:border-[#2a2f3e]'
              }`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Advanced Filters
              {hasActiveFilters && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-[10px] font-bold text-cyan-400">
                  ON
                </span>
              )}
              {showFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showFilters && (
              <Card className="mt-3 bg-[#0f1420] border-[#1a1f2e] p-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Range Filter */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-sky-400" />
                      <span className="text-xs font-semibold text-sky-300 uppercase tracking-wider">Range (km)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder={`${filterBounds.rangeMin.toLocaleString()}`}
                        value={rangeMin}
                        onChange={(e) => setRangeMin(e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white placeholder:text-gray-600 text-sm"
                      />
                      <span className="text-gray-600 text-xs">—</span>
                      <Input
                        type="number"
                        placeholder={`${filterBounds.rangeMax.toLocaleString()}`}
                        value={rangeMax}
                        onChange={(e) => setRangeMax(e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white placeholder:text-gray-600 text-sm"
                      />
                    </div>
                  </div>

                  {/* Seats Filter */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="w-4 h-4 text-violet-400" />
                      <span className="text-xs font-semibold text-violet-300 uppercase tracking-wider">Seats</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder={`${filterBounds.seatsMin}`}
                        value={seatsMin}
                        onChange={(e) => setSeatsMin(e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white placeholder:text-gray-600 text-sm"
                      />
                      <span className="text-gray-600 text-xs">—</span>
                      <Input
                        type="number"
                        placeholder={`${filterBounds.seatsMax}`}
                        value={seatsMax}
                        onChange={(e) => setSeatsMax(e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white placeholder:text-gray-600 text-sm"
                      />
                    </div>
                  </div>

                  {/* Price Filter */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">Price (M$)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder={`${(filterBounds.priceMin / 1_000_000).toFixed(0)}`}
                        value={priceMin}
                        onChange={(e) => setPriceMin(e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white placeholder:text-gray-600 text-sm"
                      />
                      <span className="text-gray-600 text-xs">—</span>
                      <Input
                        type="number"
                        placeholder={`${(filterBounds.priceMax / 1_000_000).toFixed(0)}`}
                        value={priceMax}
                        onChange={(e) => setPriceMax(e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white placeholder:text-gray-600 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Reset + Active Count */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#1a1f2e]">
                  <span className="text-xs text-gray-500">
                    Values: Range in km, Seats as number, Price in millions ($)
                  </span>
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Filters
                    </button>
                  )}
                </div>
              </Card>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {applyAdvancedFilters(aircraftDatabase)
              .filter((aircraft) => {
                if (aircraftFilter === 'all') return true;
                if (aircraftFilter === 'cargo') return aircraft.aircraftType === 'cargo';
                // passenger - show aircraft WITHOUT cargo type or with passenger type
                return !aircraft.aircraftType || aircraft.aircraftType === 'passenger';
              })
              .map((aircraft) => (
                <AircraftMarketCard 
                  key={aircraft.id} 
                  aircraft={aircraft} 
                  type="new"
                  onPurchase={() => handlePurchase(aircraft, 'new')} 
                />
              ))}
          </div>
        </TabsContent>

        {/* Leasing */}
        <TabsContent value="leasing" className="space-y-4">
          <Card className="bg-blue-500/10 border-blue-500/20 p-4 mb-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-blue-300 mb-1">Leasing Benefits</h4>
                <ul className="text-xs text-blue-200 space-y-1">
                  <li>• Lower upfront costs (2-month deposit only)</li>
                  <li>• Fixed monthly payments at 1.0% of aircraft value</li>
                  <li>• Flexible lease terms from 6 to 36 months</li>
                  <li>• Return aircraft anytime with no penalties</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Filter Tabs */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-gray-400">Filter by type:</span>
            <Tabs value={aircraftFilter} onValueChange={(val) => setAircraftFilter(val as 'all' | 'passenger' | 'cargo')}>
              <TabsList className="bg-[#1a1f2e]">
                <TabsTrigger value="all">All Aircraft</TabsTrigger>
                <TabsTrigger value="passenger" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                  <Plane className="w-4 h-4 mr-2" />
                  Passenger
                </TabsTrigger>
                <TabsTrigger value="cargo" className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">
                  <Package className="w-4 h-4 mr-2" />
                  Cargo
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {applyAdvancedFilters(aircraftDatabase)
              .filter((aircraft) => {
                if (aircraftFilter === 'all') return true;
                if (aircraftFilter === 'cargo') return aircraft.aircraftType === 'cargo';
                // passenger - show aircraft WITHOUT cargo type or with passenger type
                return !aircraft.aircraftType || aircraft.aircraftType === 'passenger';
              })
              .map((aircraft) => (
                <AircraftMarketCard 
                  key={aircraft.id} 
                  aircraft={aircraft} 
                  type="lease"
                  onLease={() => handleLease(aircraft)} 
                />
              ))}
          </div>
        </TabsContent>

        {/* Used Market */}
        <TabsContent value="used" className="space-y-4">
          <UsedMarketTab
            legacyListings={usedAircraft}
            onPurchase={(aircraft) => handlePurchase(aircraft, 'used')}
          />
        </TabsContent>
      </Tabs>

      {/* Seat Configuration Modal */}
      <SeatConfigurationModal
        isOpen={isSeatConfigModalOpen}
        onClose={(open) => setIsSeatConfigModalOpen(open)}
        aircraft={selectedAircraft}
        purchaseType={purchaseType}
        onComplete={purchaseType === 'lease' ? handleCompleteLease : handleSeatConfigComplete}
      />

      {/* Addons Modal */}
      <AircraftAddonsModal
        open={isAddonsModalOpen}
        onClose={() => setIsAddonsModalOpen(false)}
        aircraftModel={selectedAircraft?.model || ''}
        aircraftManufacturer={selectedAircraft?.manufacturer || ''}
        basePrice={(selectedAircraft?.purchasePrice || 0) + (seatConfig?.equipmentCost || 0)}
        onConfirm={handleAddonsConfirm}
      />
    </div>
  );
}