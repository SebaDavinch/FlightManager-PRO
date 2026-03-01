import { useEffect, useState } from "react";
import { Card } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Clock, TrendingDown, ShoppingCart, Plane, Package } from "lucide-react";
import { aircraftDatabase } from "../data/gameData";
import { useGame } from "../contexts/GameContext";
import { SeatConfigurationModal, SeatConfiguration } from "../components/SeatConfigurationModal";
import { AircraftMarketCard } from "../components/AircraftMarketCard";
import { AircraftAddonsModal, AircraftAddon } from "../components/AircraftAddonsModal";
import { toast } from "sonner";

export function Markets() {
  const { gameState, updateGameState } = useGame();
  const [selectedTab, setSelectedTab] = useState("new");
  const [aircraftFilter, setAircraftFilter] = useState<'all' | 'passenger' | 'cargo'>('all');
  const [isSeatConfigModalOpen, setIsSeatConfigModalOpen] = useState(false);
  const [isAddonsModalOpen, setIsAddonsModalOpen] = useState(false);
  const [selectedAircraft, setSelectedAircraft] = useState<any>(null);
  const [purchaseType, setPurchaseType] = useState<'new' | 'used' | 'lease'>('new');
  const [seatConfig, setSeatConfig] = useState<SeatConfiguration | null>(null);
  const [marketAircraft, setMarketAircraft] = useState<any[]>([]);

  useEffect(() => {
    const loadAircraftTypes = async () => {
      try {
        const r = await fetch('/api/aircraft_types');
        if (!r.ok) return;
        const items = await r.json();
        const mapped = (items || []).map((it: any) => ({
          id: it.id,
          manufacturer: it.manufacturer,
          model: it.model,
          seats: Number(it.seats || 0),
          range: Number(it.range_km || 0),
          fuelConsumption: Number(it.fuel_burn_per_hr || 0),
          purchasePrice: Number(it.base_acquisition_cost || 0),
          leaseDeposit: Math.round(Number(it.base_acquisition_cost || 0) * 0.15),
          leaseCost: Math.round(Number(it.base_acquisition_cost || 0) * 0.015),
          category: Number(it.seats || 0) > 250 ? 'wide-body' : Number(it.seats || 0) > 120 ? 'narrow-body' : 'regional',
          aircraftType: 'passenger' as const,
          image: it.image,
        }));
        setMarketAircraft(mapped);
      } catch (err) {
        console.error('Failed to load aircraft types from backend', err);
      }
    };
    loadAircraftTypes();
  }, []);

  // Б/у самолет�� с различными характеристиками
  const usedAircraft = [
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

  const handlePurchase = (aircraft: any, type: 'new' | 'used') => {
    if (gameState.cash < aircraft.purchasePrice) {
      toast.error("Insufficient funds!", {
        description: `You need $${(aircraft.purchasePrice - gameState.cash).toLocaleString()} more to purchase this aircraft.`
      });
      return;
    }

    // Save aircraft info and open seat configuration modal
    setSelectedAircraft({
      id: aircraft.id,
      model: aircraft.model,
      manufacturer: aircraft.manufacturer,
      maxSeats: aircraft.seats,
      purchasePrice: aircraft.purchasePrice,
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

  // Final purchase with add-ons
  const handleAddonsConfirm = (selectedAddons: AircraftAddon[], totalCost: number) => {
    if (!selectedAircraft || !seatConfig) return;

    // Check if player has enough money for total cost
    if (gameState.cash < totalCost) {
      toast.error("Insufficient funds!", {
        description: `You need $${(totalCost - gameState.cash).toLocaleString()} more for this purchase.`
      });
      return;
    }

    const doPurchase = async () => {
      try {
        const currentUserRaw = localStorage.getItem('currentUser');
        const currentAirlineRaw = localStorage.getItem('currentAirline');
        const currentServer = localStorage.getItem('currentServer');
        const currentUser = currentUserRaw ? JSON.parse(currentUserRaw) : null;
        const currentAirline = currentAirlineRaw ? JSON.parse(currentAirlineRaw) : null;
        const r = await fetch('/api/v2/aircraft/purchase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: currentUser?.id,
            airline_id: currentAirline?.id,
            world_id: currentServer,
            type_id: selectedAircraft.id,
            price: totalCost,
          }),
        });
        if (!r.ok) {
          const errText = await r.text();
          throw new Error(errText || 'Purchase failed');
        }
        const result = await r.json();
        if (result?.airline?.balance !== undefined) {
          updateGameState({ cash: Number(result.airline.balance) });
        } else {
          updateGameState({ cash: gameState.cash - totalCost });
        }

        try {
          const existing = JSON.parse(localStorage.getItem('gameNotifications') || '[]');
          const deliveryNotification = result?.notification || {
            id: `delivery-${Date.now()}`,
            type: 'delivery',
            title: 'Aircraft Delivered',
            message: `${selectedAircraft.manufacturer} ${selectedAircraft.model} has been delivered to your fleet`,
            timestamp: new Date().toISOString(),
            read: false,
          };
          localStorage.setItem('gameNotifications', JSON.stringify([deliveryNotification, ...existing]));
        } catch (error) {
          console.warn('Unable to persist delivery notification', error);
        }

        toast.success("Aircraft purchased!", {
          description: `${selectedAircraft.manufacturer} ${selectedAircraft.model} configured with ${seatConfig.economy}E / ${seatConfig.premiumEconomy}PE / ${seatConfig.business}B / ${seatConfig.firstClass}F has been added to your fleet.`
        });

        setIsAddonsModalOpen(false);
        setSelectedAircraft(null);
        setSeatConfig(null);
      } catch (err: any) {
        toast.error('Purchase failed', { description: String(err?.message || err) });
      }
    };
    doPurchase();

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
    });
    setPurchaseType('lease');
    setIsSeatConfigModalOpen(true);
  };

  const handleCompleteLease = (config: SeatConfiguration) => {
    if (!selectedAircraft) return;

    updateGameState({
      cash: gameState.cash - selectedAircraft.leaseDeposit,
    });

    toast.success("Aircraft leased!", {
      description: `${selectedAircraft.manufacturer} ${selectedAircraft.model} has been leased for 12 months.`
    });

    setIsSeatConfigModalOpen(false);
    setSelectedAircraft(null);
    setSeatConfig(config);
    setIsAddonsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Aircraft Market</h1>
        <p className="text-gray-400 mt-1">Purchase new aircraft, lease, or buy from the used market</p>
      </div>

      {/* Market Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <Clock className="w-8 h-8 text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-1">Aircraft Leasing ★</h3>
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
              <h3 className="text-lg font-bold text-white mb-1">Used Aircraft Market ★</h3>
              <p className="text-sm text-gray-300 mb-3">Buy & sell pre-owned aircraft</p>
              <p className="text-xs text-amber-300">
                Trade pre-owned aircraft at dynamic market prices. Find great deals or sell your fleet for instant cash.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Market Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="bg-[#0f1420] border border-[#1a1f2e]">
          <TabsTrigger value="new">New Aircraft</TabsTrigger>
          <TabsTrigger value="leasing">Leasing ★</TabsTrigger>
          <TabsTrigger value="used">Used Market ★</TabsTrigger>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {(marketAircraft.length ? marketAircraft : aircraftDatabase)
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
            {aircraftDatabase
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
          <Card className="bg-amber-500/10 border-amber-500/20 p-4 mb-4">
            <div className="flex items-start gap-3">
              <TrendingDown className="w-5 h-5 text-amber-400 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-amber-300 mb-1">Market Pricing</h4>
                <p className="text-xs text-amber-200">
                  Prices fluctuate based on aircraft condition, age, and market demand. Better condition = higher price.
                </p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {usedAircraft.map((aircraft) => (
              <AircraftMarketCard 
                key={aircraft.id} 
                aircraft={aircraft} 
                type="used"
                onPurchase={() => handlePurchase(aircraft, 'used')} 
              />
            ))}
          </div>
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