import { FleetHelp } from "../components/GameHelpTooltip";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Plane, TrendingUp, Activity, AlertTriangle, Filter, Package } from "lucide-react";
import { AircraftCard } from "../components/AircraftCard";
import { AircraftDetailsModal } from "../components/AircraftDetailsModal";
import { SeatConfigurationModal, SeatConfiguration } from "../components/SeatConfigurationModal";
import { DeliveryQueueModal } from "../components/DeliveryQueueModal";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useDelivery } from "../contexts/DeliveryContext";
import { toast } from "sonner";
import { worldAircraftRegistry, WorldAircraft } from "../data/aircraftRegistry";

interface FleetAircraft {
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
  // Cargo support
  aircraftType?: 'passenger' | 'cargo' | 'combi';
  cargoCapability?: {
    maxWeight: number;
    maxVolume: number;
  };
  // Registry / history
  msn?: string;
  registration?: string;
  registryEntry?: WorldAircraft;
}

// Find registry entry by MSN
function findRegistry(msn: string): WorldAircraft | undefined {
  return worldAircraftRegistry.find(a => a.msn === msn);
}

export function Fleet() {
  const navigate = useNavigate();
  const { getActiveDeliveries } = useDelivery();
  const [fleet, setFleet] = useState<FleetAircraft[]>([
    {
      id: '1',
      manufacturer: 'Boeing',
      model: '737-800',
      variant: 'NARROW BODY',
      seats: 189,
      range: 5765,
      fuelConsumption: 4.5,
      dailyCost: 12000,
      condition: 100,
      age: 0,
      status: 'available',
      aircraftType: 'passenger',
    },
    {
      id: '2',
      manufacturer: 'Boeing',
      model: '737-900',
      variant: 'NARROW BODY',
      seats: 220,
      range: 5925,
      fuelConsumption: 4.8,
      dailyCost: 13500,
      condition: 95,
      age: 2,
      status: 'available',
      aircraftType: 'passenger',
    },
    {
      id: '3',
      manufacturer: 'Airbus',
      model: 'A320neo',
      variant: 'NARROW BODY',
      seats: 189,
      range: 6300,
      fuelConsumption: 4.2,
      dailyCost: 11500,
      condition: 90,
      age: 4,
      status: 'in-flight',
      assignedRoute: 'JFK → LAX',
      aircraftType: 'passenger',
    },
    {
      id: '4',
      manufacturer: 'Boeing',
      model: '787-9',
      variant: 'WIDE BODY',
      seats: 296,
      range: 14140,
      fuelConsumption: 5.2,
      dailyCost: 25000,
      condition: 82,
      age: 7,
      status: 'available',
      aircraftType: 'passenger',
      // Linked to World Aircraft Registry (purchased used from Air New Zealand)
      msn: '36444',
      registration: 'ZK-NZM',
      registryEntry: findRegistry('36444'),
    },
    {
      id: '5',
      manufacturer: 'Airbus',
      model: 'A330-900',
      variant: 'WIDE BODY',
      seats: 287,
      range: 13334,
      fuelConsumption: 5.0,
      dailyCost: 24000,
      condition: 75,
      age: 10,
      status: 'in-flight',
      assignedRoute: 'JFK → LHR',
      aircraftType: 'passenger',
    },
    {
      id: '6',
      manufacturer: 'Embraer',
      model: 'E195-E2',
      variant: 'REGIONAL',
      seats: 146,
      range: 4815,
      fuelConsumption: 3.8,
      dailyCost: 8500,
      condition: 65,
      age: 13,
      status: 'maintenance',
      aircraftType: 'passenger',
    },
    {
      id: '7',
      manufacturer: 'Airbus',
      model: 'A350-900',
      variant: 'WIDE BODY',
      seats: 325,
      range: 15000,
      fuelConsumption: 5.4,
      dailyCost: 28000,
      condition: 97,
      age: 1,
      status: 'in-flight',
      assignedRoute: 'JFK → HKG',
      aircraftType: 'passenger',
    },
    {
      id: '8',
      manufacturer: 'Boeing',
      model: '777-300ER',
      variant: 'LONG HAUL',
      seats: 396,
      range: 13649,
      fuelConsumption: 6.8,
      dailyCost: 35000,
      condition: 50,
      age: 18,
      status: 'available',
      aircraftType: 'passenger',
      // Linked to World Aircraft Registry (purchased used from Emirates)
      msn: '29725',
      registration: 'A6-EMS',
      registryEntry: findRegistry('29725'),
    },
    {
      id: '9',
      manufacturer: 'Bombardier',
      model: 'CRJ900',
      variant: 'REGIONAL',
      seats: 90,
      range: 2956,
      fuelConsumption: 3.2,
      dailyCost: 6500,
      condition: 35,
      age: 22,
      status: 'maintenance',
      aircraftType: 'passenger',
    },
    // Cargo Aircraft
    {
      id: '10',
      manufacturer: 'Boeing',
      model: '747-8F',
      variant: 'FREIGHTER',
      seats: 0,
      range: 8130,
      fuelConsumption: 15.5,
      dailyCost: 180000,
      condition: 92,
      age: 3,
      status: 'in-flight',
      assignedRoute: 'HKG → LAX',
      aircraftType: 'cargo',
      cargoCapability: {
        maxWeight: 140000,
        maxVolume: 858,
      },
    },
    {
      id: '11',
      manufacturer: 'Boeing',
      model: '777F',
      variant: 'FREIGHTER',
      seats: 0,
      range: 9200,
      fuelConsumption: 13.2,
      dailyCost: 150000,
      condition: 88,
      age: 5,
      status: 'available',
      aircraftType: 'cargo',
      cargoCapability: {
        maxWeight: 102000,
        maxVolume: 653,
      },
    },
    {
      id: '12',
      manufacturer: 'Boeing',
      model: '767-300F',
      variant: 'FREIGHTER',
      seats: 0,
      range: 6025,
      fuelConsumption: 9.5,
      dailyCost: 95000,
      condition: 75,
      age: 8,
      status: 'available',
      aircraftType: 'cargo',
      cargoCapability: {
        maxWeight: 52700,
        maxVolume: 438,
      },
    },
  ]);

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedAircraft, setSelectedAircraft] = useState<FleetAircraft | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isSeatConfigModalOpen, setIsSeatConfigModalOpen] = useState(false);
  const [aircraftForConfig, setAircraftForConfig] = useState<{ id: string; model: string; manufacturer: string; maxSeats: number } | null>(null);
  const [isDeliveryQueueOpen, setIsDeliveryQueueOpen] = useState(false);

  const filteredFleet = fleet.filter(aircraft => {
    if (filterStatus === 'all') return true;
    return aircraft.status === filterStatus;
  });

  const totalDailyCost = fleet.reduce((sum, aircraft) => sum + aircraft.dailyCost, 0);
  const averageCondition = fleet.length > 0 
    ? Math.round(fleet.reduce((sum, aircraft) => sum + aircraft.condition, 0) / fleet.length)
    : 0;

  const activeDeliveries = getActiveDeliveries();

  const handleViewDetails = (id: string) => {
    const aircraft = fleet.find(a => a.id === id);
    if (aircraft) {
      setSelectedAircraft(aircraft);
      setIsDetailsModalOpen(true);
    }
  };

  const handleSell = (id: string) => {
    const aircraft = fleet.find(a => a.id === id);
    if (aircraft) {
      setFleet(fleet.filter(a => a.id !== id));
      toast.success(`${aircraft.manufacturer} ${aircraft.model} sold successfully!`);
    }
  };

  const handleUpgrade = (id: string) => {
    toast.info('Aircraft upgrade system coming soon!');
  };

  const handleAssignRoute = (id: string) => {
    toast.info('Route assignment system coming soon!');
  };

  const handleMaintenance = (id: string) => {
    setFleet(fleet.map(a => {
      if (a.id === id) {
        return { ...a, status: 'maintenance' as const };
      }
      return a;
    }));
    toast.success('Aircraft sent to maintenance');
  };

  const handleGround = (id: string) => {
    setFleet(fleet.map(a => {
      if (a.id === id) {
        return { ...a, status: 'available' as const, assignedRoute: undefined };
      }
      return a;
    }));
    toast.success('Aircraft grounded successfully');
  };

  const handleSeatConfiguration = (id: string) => {
    const aircraft = fleet.find(a => a.id === id);
    if (aircraft) {
      setAircraftForConfig({ id: aircraft.id, model: aircraft.model, manufacturer: aircraft.manufacturer, maxSeats: aircraft.seats });
      setIsSeatConfigModalOpen(true);
    }
  };

  const handleSaveSeatConfig = (config: SeatConfiguration) => {
    // Update the aircraft's seat configuration
    toast.success(`Seat configuration updated: ${config.economy}E / ${config.premiumEconomy}PE / ${config.business}B / ${config.firstClass}F`);
  };

  return (
    <div className="space-y-6">
      {/* Header with Aircraft Background */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 border border-cyan-500/20 p-8">
        {/* Background Image */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1754481387410-7c8c9350372c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        
        {/* Grid Pattern Overlay */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(6, 182, 212, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.1) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Your Fleet
            </h1>
            <p className="text-gray-400 mt-2">Manage your aircraft and monitor their condition</p>
          </div>
          <FleetHelp />
        </div>
      </div>

      {/* Fleet Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card className="group bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-cyan-500/40 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Total Aircraft</p>
              <p className="text-2xl md:text-3xl font-bold text-white">{fleet.length}</p>
            </div>
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Plane className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#1a1f2e]">
            <div className="text-xs text-gray-500">Daily Cost: <span className="text-white font-semibold">${totalDailyCost.toLocaleString()}</span></div>
          </div>
        </Card>

        <Card className="group bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-emerald-500/40 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Available</p>
              <p className="text-2xl md:text-3xl font-bold text-emerald-400">
                {fleet.filter(a => a.status === 'available').length}
              </p>
            </div>
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <TrendingUp className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#1a1f2e]">
            <div className="text-xs text-emerald-400 font-medium">Ready for assignment</div>
          </div>
        </Card>

        <Card className="group bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-blue-500/40 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">In Flight</p>
              <p className="text-2xl md:text-3xl font-bold text-blue-400">
                {fleet.filter(a => a.status === 'in-flight').length}
              </p>
            </div>
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Activity className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#1a1f2e]">
            <div className="text-xs text-blue-400 font-medium">Currently flying</div>
          </div>
        </Card>

        <Card className="group bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-amber-500/40 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Avg Condition</p>
              <p className="text-2xl md:text-3xl font-bold text-amber-400">
                {averageCondition}%
              </p>
            </div>
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <AlertTriangle className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#1a1f2e]">
            <div className="text-xs text-gray-500">
              {fleet.filter(a => a.status === 'maintenance').length} in maintenance
            </div>
          </div>
        </Card>
      </div>

      {/* Delivery Queue Banner */}
      <button
        onClick={() => setIsDeliveryQueueOpen(true)}
        className="w-full text-left"
      >
        <Card className="group bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] hover:border-cyan-500/40 transition-all duration-300 p-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/15 to-blue-600/15 border border-cyan-500/25 flex items-center justify-center flex-shrink-0">
              <Package className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">Delivery Queue</span>
                {activeDeliveries.length > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                    {activeDeliveries.length} pending
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {activeDeliveries.length > 0
                  ? `${activeDeliveries.length} aircraft order${activeDeliveries.length > 1 ? 's' : ''} in progress — click to track deliveries`
                  : 'No active deliveries. Purchase aircraft from the Market to start.'}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {activeDeliveries.length > 0 && (
                <div className="flex gap-1">
                  {activeDeliveries.slice(0, 4).map((_, i) => (
                    <div key={i} className="w-1.5 h-6 rounded-full bg-cyan-500/30 relative overflow-hidden">
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-cyan-400 rounded-full"
                        style={{ height: `${Math.random() * 60 + 30}%` }}
                      />
                    </div>
                  ))}
                </div>
              )}
              <svg className="w-4 h-4 text-gray-600 group-hover:text-cyan-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </Card>
      </button>

      {/* Filter Tabs */}
      <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-3 md:p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 text-gray-400">
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filter:</span>
          </div>
          <Tabs value={filterStatus} onValueChange={setFilterStatus} className="w-full sm:flex-1">
            <TabsList className="bg-[#0a0d14] border border-[#1a1f2e] w-full sm:w-auto flex flex-wrap">
              <TabsTrigger value="all" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
                All ({fleet.length})
              </TabsTrigger>
              <TabsTrigger value="available" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                Available ({fleet.filter(a => a.status === 'available').length})
              </TabsTrigger>
              <TabsTrigger value="in-flight" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                In Flight ({fleet.filter(a => a.status === 'in-flight').length})
              </TabsTrigger>
              <TabsTrigger value="maintenance" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
                Maintenance ({fleet.filter(a => a.status === 'maintenance').length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Card>

      {/* Fleet List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {filteredFleet.map((aircraft, index) => (
          <AircraftCard
            key={aircraft.id}
            aircraft={aircraft}
            index={index}
            onViewDetails={handleViewDetails}
            onAssignRoute={handleAssignRoute}
            onGround={handleGround}
            onMaintain={handleMaintenance}
            onSeatConfiguration={handleSeatConfiguration}
          />
        ))}
      </div>

      {filteredFleet.length === 0 && (
        <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-12">
          <div className="text-center">
            <Plane className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No aircraft found</h3>
            <p className="text-gray-400">Try changing the filter to see more aircraft</p>
          </div>
        </Card>
      )}

      {/* Aircraft Details Modal */}
      {isDetailsModalOpen && selectedAircraft && (
        <AircraftDetailsModal
          aircraft={selectedAircraft}
          registryEntry={selectedAircraft.registryEntry}
          open={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          onSell={handleSell}
          onUpgrade={handleUpgrade}
          onAssignRoute={handleAssignRoute}
          onMaintenance={handleMaintenance}
          onGround={handleGround}
        />
      )}

      {/* Seat Configuration Modal */}
      {isSeatConfigModalOpen && aircraftForConfig && (
        <SeatConfigurationModal
          aircraft={aircraftForConfig}
          isOpen={isSeatConfigModalOpen}
          onClose={setIsSeatConfigModalOpen}
          onComplete={handleSaveSeatConfig}
        />
      )}

      {/* Delivery Queue Modal */}
      <DeliveryQueueModal
        open={isDeliveryQueueOpen}
        onOpenChange={setIsDeliveryQueueOpen}
      />
    </div>
  );
}