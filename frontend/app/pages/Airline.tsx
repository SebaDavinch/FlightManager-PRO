import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { LogoPicker } from "../components/LogoPicker";
import { useGame } from "../contexts/GameContext";
import { Building2, Plane, Globe2, Award, Armchair, Trash2, UtensilsCrossed, Plus, Edit, Trophy, Calendar, Clock, TrendingUp, UserCheck, Package, Fuel, ArrowDown, ArrowUp, Minus, AlertTriangle, Droplets } from "lucide-react";
import { toast } from "sonner";
import { InFlightServiceModal } from "../components/InFlightServiceModal";
import { CargoManagementModal } from "../components/CargoManagementModal";
import { IFSProfile, mealOptions, getFuelDepotCapacity } from "../data/gameData";
import { useLanguage } from "../contexts/LanguageContext";
import { airports } from "../data/airports";
import { getCountryFlag } from "../utils/countryFlags";
import { Coffee, Wine } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { alliances as defaultAlliances, Alliance } from "../data/gameData";
import { Handshake, Shield } from "lucide-react";
import { getFuelDepotDiscount, getPriceTrendColor, getVolatilityDescription } from "../utils/fuelPriceSystem";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { getCurrentUserAllianceFromCollection, getSessionAllianceId, listAlliancesFromCollection } from "../utils/alliancesApi";

export function Airline() {
  const navigate = useNavigate();
  const { gameState, updateGameState, ifsProfiles, saveIFSProfile, deleteIFSProfile, fuelPriceData, buyFuel } = useGame();
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [isIFSModalOpen, setIsIFSModalOpen] = useState(false);
  const [isCargoModalOpen, setIsCargoModalOpen] = useState(false);
  const [editingIFSProfile, setEditingIFSProfile] = useState<IFSProfile | undefined>(undefined);
  const [fuelPurchaseAmount, setFuelPurchaseAmount] = useState(10000);
  const [fuelChartRange, setFuelChartRange] = useState<'all' | '30' | '60'>('all');
  const [resolvedAllianceTag, setResolvedAllianceTag] = useState<{ tag: string; color: string; name: string } | null>(null);
  const [formData, setFormData] = useState({
    name: gameState?.airline?.name || '',
    iata: gameState?.airline?.iata || '',
    icao: gameState?.airline?.icao || '',
    logo: gameState?.airline?.logo || '✈️',
  });
  
  // Safety check - after all hooks
  if (!gameState || !gameState.airline) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  // Check if logo is base64 image or emoji
  const isBase64Logo = formData.logo && (formData.logo.startsWith('data:image') || formData.logo.length > 10);
  const displayLogo = !formData.logo || formData.logo === '' ? '✈️' : formData.logo;

  const handleSave = () => {
    updateGameState({
      airline: {
        ...gameState.airline,
        ...formData,
      },
    });
    setIsEditing(false);
    toast.success("Airline details updated successfully!");
  };

  const handleCancel = () => {
    setFormData({
      name: gameState.airline.name,
      iata: gameState.airline.iata,
      icao: gameState.airline.icao,
      logo: gameState.airline.logo,
    });
    setIsEditing(false);
  };

  const handleDeleteConfiguration = (configId: string) => {
    const updatedConfigs = (gameState.savedSeatConfigurations || []).filter(c => c.id !== configId);
    updateGameState({ savedSeatConfigurations: updatedConfigs });
    toast.success('Configuration deleted');
  };

  // Fuel management data
  const hubs = gameState.hubs || [];
  const depotCapacity = getFuelDepotCapacity(hubs);
  const currentReserves = gameState.fuelReserves?.currentGallons || 0;
  const avgPurchasePrice = gameState.fuelReserves?.avgPurchasePrice || 0;
  const availableCapacity = depotCapacity - currentReserves;
  const fillPercent = depotCapacity > 0 ? (currentReserves / depotCapacity) * 100 : 0;
  const depotDiscount = depotCapacity > 0 ? getFuelDepotDiscount(fuelPurchaseAmount, depotCapacity) : null;
  const discountedPricePerGal = depotDiscount ? depotDiscount.discountedPrice(fuelPriceData.currentPrice) : fuelPriceData.currentPrice;
  const purchaseTotalCost = fuelPurchaseAmount * discountedPricePerGal;
  const marketPriceTotal = fuelPurchaseAmount * fuelPriceData.currentPrice;
  const savingsOnPurchase = marketPriceTotal - purchaseTotalCost;
  const trendColor = getPriceTrendColor(fuelPriceData.trend as 'rising' | 'falling' | 'stable');

  const handleBuyFuel = () => {
    const result = buyFuel(fuelPurchaseAmount);
    if (result.success) {
      toast.success('Fuel purchased!', { description: result.message });
    } else {
      toast.error('Purchase failed', { description: result.message });
    }
  };

  const savedConfigs = gameState.savedSeatConfigurations || [];

  useEffect(() => {
    let isMounted = true;

    const loadAllianceTag = async () => {
      try {
        const collectionAlliance = await getCurrentUserAllianceFromCollection(gameState.server || undefined);
        if (collectionAlliance) {
          const allianceName = collectionAlliance.alliance_name || 'Alliance';
          const resolvedTag = collectionAlliance.tag
            ? String(collectionAlliance.tag).toUpperCase()
            : (allianceName
                .toUpperCase()
                .replace(/[^A-Z0-9\s]/g, '')
                .split(/\s+/)
                .filter(Boolean)
                .map((part) => part[0])
                .join('')
                .slice(0, 4) || 'AL');
          const colorPalette = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];
          const hash = Array.from(String(collectionAlliance.id || allianceName)).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

          if (isMounted) {
            setResolvedAllianceTag({
              tag: resolvedTag,
              color: colorPalette[hash % colorPalette.length],
              name: allianceName,
            });
          }
          return;
        }
      } catch {
        // fallback to local sources below
      }

      const userAllianceId = getSessionAllianceId();
      if (!userAllianceId) {
        if (isMounted) setResolvedAllianceTag(null);
        return;
      }

      const localAlliance = [...defaultAlliances].find((alliance) => alliance.id === userAllianceId);
      if (localAlliance) {
        if (isMounted) {
          setResolvedAllianceTag({
            tag: localAlliance.tag,
            color: localAlliance.color,
            name: localAlliance.name,
          });
        }
        return;
      }

      try {
        const records = await listAlliancesFromCollection(gameState.server || undefined);
        const collectionAlliance = (records || []).find((record) => record.id === userAllianceId);
        if (!collectionAlliance) {
          if (isMounted) setResolvedAllianceTag(null);
          return;
        }

        const allianceName = collectionAlliance.alliance_name || 'Alliance';
        const generatedTag = collectionAlliance.tag
          ? String(collectionAlliance.tag).toUpperCase()
          : (allianceName
              .toUpperCase()
              .replace(/[^A-Z0-9\s]/g, '')
              .split(/\s+/)
              .filter(Boolean)
              .map((part) => part[0])
              .join('')
              .slice(0, 4) || 'AL');
        const colorPalette = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];
        const hash = Array.from(String(collectionAlliance.id || allianceName)).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

        if (isMounted) {
          setResolvedAllianceTag({
            tag: generatedTag,
            color: colorPalette[hash % colorPalette.length],
            name: allianceName,
          });
        }
      } catch {
        if (isMounted) setResolvedAllianceTag(null);
      }
    };

    void loadAllianceTag();

    return () => {
      isMounted = false;
    };
  }, [gameState.server]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">My Airline</h1>
          <p className="text-gray-400 mt-1">Manage your airline's identity and reputation</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => navigate('/staff')} 
            className="bg-green-600 hover:bg-green-700"
          >
            <UserCheck className="w-4 h-4 mr-2" />
            Staff Management
          </Button>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} className="bg-cyan-600 hover:bg-cyan-700">
              Edit Details
            </Button>
          )}
        </div>
      </div>

      {/* Airline Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Profile Card */}
        <Card className="lg:col-span-2 bg-[#0f1420] border-[#1a1f2e] p-8">
          <div className="flex items-start gap-6 mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden">
              {formData.logo.startsWith('data:image') ? (
                <img 
                  src={formData.logo} 
                  alt="Airline Logo" 
                  className="w-full h-full object-cover rounded-2xl" 
                />
              ) : formData.logo.startsWith('<svg') ? (
                <div 
                  className="w-full h-full"
                  dangerouslySetInnerHTML={{ __html: formData.logo }}
                />
              ) : (
                <span className="text-5xl">{formData.logo || '✈️'}</span>
              )}
            </div>
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-gray-400">Airline Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="mt-2 bg-[#1a1f2e] border-[#2a2f3e] text-white"
                      placeholder="Enter airline name"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="iata" className="text-gray-400">IATA Code</Label>
                      <Input
                        id="iata"
                        value={formData.iata}
                        onChange={(e) => setFormData({ ...formData, iata: e.target.value.toUpperCase().slice(0, 2) })}
                        className="mt-2 bg-[#1a1f2e] border-[#2a2f3e] text-white"
                        placeholder="XX"
                        maxLength={2}
                      />
                      <p className="text-xs text-gray-500 mt-1">2 letters</p>
                    </div>
                    <div>
                      <Label htmlFor="icao" className="text-gray-400">ICAO Code</Label>
                      <Input
                        id="icao"
                        value={formData.icao}
                        onChange={(e) => setFormData({ ...formData, icao: e.target.value.toUpperCase().slice(0, 3) })}
                        className="mt-2 bg-[#1a1f2e] border-[#2a2f3e] text-white"
                        placeholder="XXX"
                        maxLength={3}
                      />
                      <p className="text-xs text-gray-500 mt-1">3 letters</p>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="logo" className="text-gray-400 mb-2 block">Airline Logo</Label>
                    <LogoPicker
                      currentLogo={formData.logo}
                      onLogoSelect={(logo) => setFormData({ ...formData, logo })}
                      onFileUpload={(file, preview) => {
                        setFormData({ ...formData, logo: preview });
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">{gameState.airline.name}</h2>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="px-3 py-1 bg-blue-500/20 rounded-lg border border-blue-500/30">
                      <span className="text-sm text-blue-400 font-mono font-bold">{gameState.airline.iata}</span>
                    </div>
                    <div className="px-3 py-1 bg-cyan-500/20 rounded-lg border border-cyan-500/30">
                      <span className="text-sm text-cyan-400 font-mono font-bold">{gameState.airline.icao}</span>
                    </div>
                    {/* Alliance Tag */}
                    {resolvedAllianceTag && (
                      <div
                        className="px-3 py-1 rounded-lg border flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                        style={{ backgroundColor: `${resolvedAllianceTag.color}15`, borderColor: `${resolvedAllianceTag.color}30` }}
                        onClick={() => navigate('/alliances')}
                        title={`Member of ${resolvedAllianceTag.name}`}
                      >
                        <Handshake className="w-3.5 h-3.5" style={{ color: resolvedAllianceTag.color }} />
                        <span className="text-sm font-mono font-bold" style={{ color: resolvedAllianceTag.color }}>
                          [{resolvedAllianceTag.tag}]
                        </span>
                        <span className="text-[10px] text-gray-500 hidden sm:inline">{resolvedAllianceTag.name}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-400">
                    Founded in {gameState.date.day < 10 ? '0' + gameState.date.day : gameState.date.day} {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][gameState.date.month - 1]} {gameState.date.year} • Based at {' '}
                    {(() => {
                      const hq = airports.find(a => a.code === (gameState.airline.hubAirport || (gameState.airline as any).headquarters));
                      return hq ? (
                        <>
                          <span className="text-lg">{getCountryFlag(hq.country)}</span> {hq.city} ({hq.code})
                        </>
                      ) : (
                        gameState.airline.hubAirport || (gameState.airline as any).headquarters
                      );
                    })()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-3 pt-6 border-t border-[#1a1f2e]">
              <Button onClick={handleSave} className="flex-1 bg-green-600 hover:bg-green-700">
                Save Changes
              </Button>
              <Button onClick={handleCancel} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          )}

          {!isEditing && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#1a1f2e]">
              <div className="bg-[#1a1f2e] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Plane className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-gray-400">Fleet Size</span>
                </div>
                <div className="text-2xl font-bold text-white">{(gameState.fleet || []).length || 6}</div>
              </div>
              <div className="bg-[#1a1f2e] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Globe2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-gray-400">Routes</span>
                </div>
                <div className="text-2xl font-bold text-white">{(gameState.routes || []).length || 8}</div>
              </div>
              <div className="bg-[#1a1f2e] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-gray-400">Age</span>
                </div>
                <div className="text-2xl font-bold text-white">
                  {gameState.date.year - 2020}y
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Stats Card */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <h3 className="text-lg font-bold text-white mb-6">Airline Statistics</h3>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Reputation</span>
                <span className="text-lg font-bold text-amber-400">{gameState.reputation}%</span>
              </div>
              <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                  style={{ width: `${gameState.reputation}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Industry average: 55%</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Safety Rating</span>
                <span className="text-lg font-bold text-green-400">98%</span>
              </div>
              <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 w-[98%]" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Excellent safety record</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Customer Satisfaction</span>
                <span className="text-lg font-bold text-blue-400">92%</span>
              </div>
              <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 w-[92%]" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Based on 11,718 reviews</p>
            </div>

            <div className="pt-4 border-t border-[#1a1f2e]">
              <div className="text-sm text-gray-400 mb-3">Certifications</div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Award className="w-4 h-4 text-cyan-400" />
                  <span className="text-white">IATA Operational Safety Audit</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Award className="w-4 h-4 text-green-400" />
                  <span className="text-white">ISO 9001 Quality Management</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Award className="w-4 h-4 text-blue-400" />
                  <span className="text-white">SkyTrax 4-Star Airline</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* =================== FUEL MANAGEMENT =================== */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Fuel Management</h3>
            <p className="text-xs text-gray-400 mt-1">Monitor market prices and manage your fuel reserves</p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${trendColor.bgColor}`}>
              {fuelPriceData.trend === 'rising' && <ArrowUp className={`w-3.5 h-3.5 ${trendColor.color}`} />}
              {fuelPriceData.trend === 'falling' && <ArrowDown className={`w-3.5 h-3.5 ${trendColor.color}`} />}
              {fuelPriceData.trend === 'stable' && <Minus className={`w-3.5 h-3.5 ${trendColor.color}`} />}
              <span className={`text-sm font-bold ${trendColor.color}`}>
                ${fuelPriceData.currentPrice.toFixed(2)}/gal
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Market Info */}
          <div className="space-y-4">
            {/* Price Card */}
            <div className="bg-[#1a1f2e] rounded-xl p-5 border border-[#2a2f3e]">
              <div className="flex items-center gap-2 mb-4">
                <Fuel className="w-5 h-5 text-blue-400" />
                <span className="text-sm font-bold text-white">Market Price</span>
              </div>
              <div className="flex items-end gap-3 mb-3">
                <span className="text-4xl font-bold text-white">${fuelPriceData.currentPrice.toFixed(2)}</span>
                <span className="text-sm text-gray-400 mb-1">/gallon</span>
                {fuelPriceData.priceChange !== 0 && (
                  <span className={`text-sm font-bold mb-1 ${fuelPriceData.priceChange > 0 ? 'text-red-400' : 'text-green-400'}`}>
                    {fuelPriceData.priceChange > 0 ? '+' : ''}{fuelPriceData.priceChange.toFixed(1)}%
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="text-[10px] text-gray-500 mb-0.5">Base Price</div>
                  <div className="text-xs text-gray-300 font-medium">${fuelPriceData.basePrice.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 mb-0.5">Volatility</div>
                  <div className={`text-xs font-medium ${
                    fuelPriceData.volatilityLevel === 'high' ? 'text-red-400' : 
                    fuelPriceData.volatilityLevel === 'medium' ? 'text-amber-400' : 'text-green-400'
                  }`}>
                    {(fuelPriceData.volatilityLevel as string).charAt(0).toUpperCase() + (fuelPriceData.volatilityLevel as string).slice(1)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 mb-0.5">Trend</div>
                  <div className={`text-xs font-medium ${trendColor.color}`}>
                    {(fuelPriceData.trend as string).charAt(0).toUpperCase() + (fuelPriceData.trend as string).slice(1)}
                  </div>
                </div>
              </div>
            </div>

            {/* Depot Discount Info */}
            {depotCapacity > 0 && depotDiscount && (
              <div className="bg-green-500/5 rounded-xl p-4 border border-green-500/15">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-bold text-green-400">Depot Bulk Discount</span>
                </div>
                <p className="text-xs text-gray-400 mb-2">
                  Your fuel depot(s) enable bulk purchasing at discounted rates.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-300">Discount rate</span>
                  <span className="text-sm font-bold text-green-400">-{depotDiscount.discountPercent}%</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-300">Your price</span>
                  <span className="text-sm font-bold text-white">${discountedPricePerGal.toFixed(2)}/gal</span>
                </div>
                {avgPurchasePrice > 0 && (
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-300">Avg. purchase price</span>
                    <span className={`text-sm font-bold ${avgPurchasePrice < fuelPriceData.currentPrice ? 'text-green-400' : 'text-amber-400'}`}>
                      ${avgPurchasePrice.toFixed(2)}/gal
                    </span>
                  </div>
                )}
              </div>
            )}

            {depotCapacity <= 0 && (
              <div className="bg-amber-500/5 rounded-xl p-4 border border-amber-500/15">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-bold text-amber-400">No Fuel Depot</span>
                </div>
                <p className="text-xs text-gray-400 mb-3">
                  Build a Fuel Depot at any of your hubs to store fuel and get bulk purchase discounts of 5-15%.
                </p>
                <Button 
                  size="sm"
                  onClick={() => navigate('/routes')}
                  className="bg-amber-600 hover:bg-amber-700 text-xs"
                >
                  Go to Hub Management
                </Button>
              </div>
            )}
          </div>

          {/* Right Column: Reserves + Buy */}
          <div className="space-y-4">
            {/* Reserves Gauge */}
            <div className="bg-[#1a1f2e] rounded-xl p-5 border border-[#2a2f3e]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-cyan-400" />
                  <span className="text-sm font-bold text-white">Fuel Reserves</span>
                </div>
                {depotCapacity > 0 && (
                  <span className="text-xs text-gray-400">
                    {currentReserves.toLocaleString()} / {depotCapacity.toLocaleString()} gal
                  </span>
                )}
              </div>

              {depotCapacity > 0 ? (
                <>
                  {/* Tank gauge */}
                  <div className="relative h-8 bg-[#0f1420] rounded-lg overflow-hidden border border-[#2a2f3e] mb-3">
                    <div 
                      className="absolute inset-y-0 left-0 transition-all duration-500 rounded-lg"
                      style={{ 
                        width: `${fillPercent}%`,
                        background: fillPercent > 80 
                          ? 'linear-gradient(90deg, #06b6d4, #3b82f6)' 
                          : fillPercent > 30 
                            ? 'linear-gradient(90deg, #06b6d4, #22d3ee)' 
                            : 'linear-gradient(90deg, #f59e0b, #ef4444)',
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-white drop-shadow-md">
                        {fillPercent.toFixed(1)}% Full
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#0f1420] rounded-lg p-3">
                      <div className="text-[10px] text-gray-500 mb-0.5">Available Space</div>
                      <div className="text-sm text-white font-bold">{availableCapacity.toLocaleString()} gal</div>
                    </div>
                    <div className="bg-[#0f1420] rounded-lg p-3">
                      <div className="text-[10px] text-gray-500 mb-0.5">Asset Value</div>
                      <div className="text-sm text-green-400 font-bold">
                        ${(currentReserves * avgPurchasePrice).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <Fuel className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-xs">No fuel depot available</p>
                </div>
              )}
            </div>

            {/* Daily Fuel Consumption Stats */}
            {gameState.fuelReserves?.dailyFuelGallons != null && gameState.fuelReserves.dailyFuelGallons > 0 && (
              <div className="bg-[#1a1f2e] rounded-xl p-4 border border-[#2a2f3e]">
                <div className="flex items-center gap-2 mb-3">
                  <Fuel className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-bold text-white">Daily Consumption</span>
                  <span className="text-[10px] text-gray-500 ml-auto">Last turn</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#0f1420] rounded-lg p-2.5">
                    <div className="text-[10px] text-gray-500 mb-0.5">Gallons Used</div>
                    <div className="text-xs text-white font-bold">{gameState.fuelReserves.dailyFuelGallons.toLocaleString()}</div>
                  </div>
                  <div className="bg-[#0f1420] rounded-lg p-2.5">
                    <div className="text-[10px] text-gray-500 mb-0.5">Total Fuel Cost</div>
                    <div className="text-xs text-red-400 font-bold">
                      ${((gameState.fuelReserves.dailyFuelCostMarket || 0) + (gameState.fuelReserves.dailyFuelCostReserves || 0)).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                  {(gameState.fuelReserves.dailyFuelCostReserves || 0) > 0 && (
                    <div className="bg-[#0f1420] rounded-lg p-2.5">
                      <div className="text-[10px] text-gray-500 mb-0.5">From Reserves</div>
                      <div className="text-xs text-cyan-400 font-bold">
                        ${(gameState.fuelReserves.dailyFuelCostReserves || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  )}
                  {(gameState.fuelReserves.dailyFuelSavings || 0) > 0 && (
                    <div className="bg-green-500/5 rounded-lg p-2.5 border border-green-500/10">
                      <div className="text-[10px] text-green-500 mb-0.5">Savings</div>
                      <div className="text-xs text-green-400 font-bold">
                        ${(gameState.fuelReserves.dailyFuelSavings || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Purchase Panel */}
            {depotCapacity > 0 && (
              <div className="bg-[#1a1f2e] rounded-xl p-5 border border-[#2a2f3e]">
                <div className="flex items-center gap-2 mb-4">
                  <Fuel className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-bold text-white">Purchase Fuel</span>
                </div>

                {/* Amount input */}
                <div className="mb-3">
                  <Label className="text-xs text-gray-400 mb-1.5 block">Amount (gallons)</Label>
                  <Input
                    type="number"
                    min={1000}
                    max={availableCapacity}
                    step={1000}
                    value={fuelPurchaseAmount}
                    onChange={(e) => setFuelPurchaseAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="bg-[#0f1420] border-[#2a2f3e] text-white"
                  />
                </div>

                {/* Quick amounts */}
                <div className="flex gap-2 mb-4">
                  {[5000, 10000, 25000, 50000].filter(v => v <= availableCapacity || availableCapacity >= 5000).map(amount => (
                    <button
                      key={amount}
                      onClick={() => setFuelPurchaseAmount(Math.min(amount, availableCapacity))}
                      className={`flex-1 text-[10px] py-1.5 rounded-md border transition-all ${
                        fuelPurchaseAmount === amount 
                          ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' 
                          : 'bg-[#0f1420] border-[#2a2f3e] text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {(amount / 1000).toFixed(0)}K
                    </button>
                  ))}
                  {availableCapacity > 0 && (
                    <button
                      onClick={() => setFuelPurchaseAmount(availableCapacity)}
                      className={`flex-1 text-[10px] py-1.5 rounded-md border transition-all ${
                        fuelPurchaseAmount === availableCapacity 
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' 
                          : 'bg-[#0f1420] border-[#2a2f3e] text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      MAX
                    </button>
                  )}
                </div>

                {/* Cost summary */}
                <div className="space-y-1.5 mb-4 p-3 bg-[#0f1420] rounded-lg">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Market price</span>
                    <span className="text-gray-300 line-through">${marketPriceTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Your price ({depotDiscount?.discountPercent || 0}% off)</span>
                    <span className="text-white font-bold">${purchaseTotalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                  {savingsOnPurchase > 0 && (
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-[#1a1f2e]">
                      <span className="text-green-400">You save</span>
                      <span className="text-green-400 font-bold">${savingsOnPurchase.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleBuyFuel}
                  disabled={fuelPurchaseAmount <= 0 || fuelPurchaseAmount > availableCapacity || purchaseTotalCost > gameState.cash}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Fuel className="w-4 h-4 mr-2" />
                  Purchase {fuelPurchaseAmount.toLocaleString()} Gallons
                </Button>
                {purchaseTotalCost > gameState.cash && (
                  <p className="text-[10px] text-red-400 mt-1.5 text-center">Insufficient funds (need ${purchaseTotalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })})</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* =================== FUEL PRICE HISTORY CHART =================== */}
        {fuelPriceData.priceHistory.length > 1 && (() => {
          const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
          const fullHistory = fuelPriceData.priceHistory;
          const slicedHistory = fuelChartRange === '30' 
            ? fullHistory.slice(-30) 
            : fuelChartRange === '60' 
              ? fullHistory.slice(-60) 
              : fullHistory;

          const chartData = slicedHistory.map((entry) => ({
            label: `${months[entry.date.month - 1]} ${entry.date.day}`,
            price: parseFloat(entry.price.toFixed(2)),
            change: parseFloat(entry.change.toFixed(1)),
          }));

          const prices = slicedHistory.map(e => e.price);
          const minPrice = Math.floor(Math.min(...prices) * 10) / 10 - 0.2;
          const maxPrice = Math.ceil(Math.max(...prices) * 10) / 10 + 0.2;
          const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
          const highPrice = Math.max(...prices);
          const lowPrice = Math.min(...prices);

          return (
            <div className="mt-6">
              <div className="bg-[#1a1f2e] rounded-xl p-5 border border-[#2a2f3e]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-400" />
                    <span className="text-sm font-bold text-white">Price History</span>
                    <span className="text-[10px] text-gray-500">({slicedHistory.length} data points)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {(['30', '60', 'all'] as const).map(range => (
                      <button
                        key={range}
                        onClick={() => setFuelChartRange(range)}
                        className={`text-[10px] px-2.5 py-1 rounded-md border transition-all ${
                          fuelChartRange === range
                            ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                            : 'bg-[#0f1420] border-[#2a2f3e] text-gray-400 hover:border-gray-600'
                        }`}
                      >
                        {range === 'all' ? 'All' : `${range}D`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  <div className="bg-[#0f1420] rounded-lg p-2.5">
                    <div className="text-[10px] text-gray-500 mb-0.5">High</div>
                    <div className="text-xs text-red-400 font-bold">${highPrice.toFixed(2)}</div>
                  </div>
                  <div className="bg-[#0f1420] rounded-lg p-2.5">
                    <div className="text-[10px] text-gray-500 mb-0.5">Low</div>
                    <div className="text-xs text-green-400 font-bold">${lowPrice.toFixed(2)}</div>
                  </div>
                  <div className="bg-[#0f1420] rounded-lg p-2.5">
                    <div className="text-[10px] text-gray-500 mb-0.5">Average</div>
                    <div className="text-xs text-blue-400 font-bold">${avgPrice.toFixed(2)}</div>
                  </div>
                  <div className="bg-[#0f1420] rounded-lg p-2.5">
                    <div className="text-[10px] text-gray-500 mb-0.5">Spread</div>
                    <div className="text-xs text-amber-400 font-bold">${(highPrice - lowPrice).toFixed(2)}</div>
                  </div>
                </div>

                {/* Chart */}
                <div className="h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="fuelPriceGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#6b7280', fontSize: 10 }}
                        tickLine={false}
                        axisLine={{ stroke: '#2a2f3e' }}
                        interval={Math.max(0, Math.floor(chartData.length / 8) - 1)}
                      />
                      <YAxis
                        domain={[minPrice, maxPrice]}
                        tick={{ fill: '#6b7280', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val: number) => `$${val.toFixed(1)}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f1420',
                          border: '1px solid #2a2f3e',
                          borderRadius: '8px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                        }}
                        labelStyle={{ color: '#9ca3af', fontSize: 11 }}
                        formatter={(value: number, name: string) => {
                          if (name === 'price') return [`$${value.toFixed(2)}/gal`, 'Price'];
                          return [`${value > 0 ? '+' : ''}${value.toFixed(1)}%`, 'Change'];
                        }}
                      />
                      <ReferenceLine
                        y={fuelPriceData.basePrice}
                        stroke="#4b5563"
                        strokeDasharray="6 3"
                        label={{ value: 'Base', fill: '#6b7280', fontSize: 10, position: 'right' }}
                      />
                      {avgPurchasePrice > 0 && (
                        <ReferenceLine
                          y={avgPurchasePrice}
                          stroke="#22c55e"
                          strokeDasharray="4 4"
                          label={{ value: 'Avg Buy', fill: '#22c55e', fontSize: 10, position: 'left' }}
                        />
                      )}
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke="#06b6d4"
                        strokeWidth={2}
                        fill="url(#fuelPriceGradient)"
                        dot={false}
                        activeDot={{ r: 4, fill: '#06b6d4', stroke: '#0f1420', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend */}
                <div className="flex items-center gap-4 mt-3 justify-center">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5 bg-cyan-500 rounded" />
                    <span className="text-[10px] text-gray-400">Market Price</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5 border-t border-dashed border-gray-500" />
                    <span className="text-[10px] text-gray-400">Base Price</span>
                  </div>
                  {avgPurchasePrice > 0 && (
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-0.5 border-t border-dashed border-green-500" />
                      <span className="text-[10px] text-gray-400">Avg. Purchase</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </Card>

      {/* Saved Seat Configurations */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">Saved Seat Configurations</h3>
          <div className="text-sm text-gray-400">
            {savedConfigs.length} configuration{savedConfigs.length !== 1 ? 's' : ''}
          </div>
        </div>

        {savedConfigs.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Armchair className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No saved configurations yet</p>
            <p className="text-xs mt-1">Configure a seat layout in the Fleet page to save it here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedConfigs.map((config) => (
              <div
                key={config.id}
                className="bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg p-4 hover:border-cyan-500/50 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">{config.name}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{config.aircraftModel}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteConfiguration(config.id)}
                    className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Total Seats</span>
                    <span className="text-white font-bold">{config.configuration.total}</span>
                  </div>

                  <div className="space-y-1.5">
                    {config.configuration.firstClass > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: (config.configuration as any).classNames?.first?.color || '#f59e0b' }}
                        />
                        <span className="text-xs text-gray-300">{(config.configuration as any).classNames?.first?.name || 'First Class'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.firstClass}</span>
                      </div>
                    )}
                    {config.configuration.business > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: (config.configuration as any).classNames?.business?.color || '#ef4444' }}
                        />
                        <span className="text-xs text-gray-300">{(config.configuration as any).classNames?.business?.name || 'Business'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.business}</span>
                      </div>
                    )}
                    {config.configuration.premiumEconomy > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: (config.configuration as any).classNames?.premiumEconomy?.color || '#a855f7' }}
                        />
                        <span className="text-xs text-gray-300">{(config.configuration as any).classNames?.premiumEconomy?.name || 'Premium Economy'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.premiumEconomy}</span>
                      </div>
                    )}
                    {config.configuration.economy > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: (config.configuration as any).classNames?.economy?.color || '#3b82f6' }}
                        />
                        <span className="text-xs text-gray-300">{(config.configuration as any).classNames?.economy?.name || 'Economy'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.economy}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#2a2f3e] mt-3 text-xs text-gray-500">
                    Created {new Date((config as any).createdDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Cargo Management System */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold bg-gradient-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">Cargo Management System</h3>
            <p className="text-xs text-gray-400 mt-1">Manage cargo operations and contracts</p>
          </div>
          <Button
            onClick={() => setIsCargoModalOpen(true)}
            className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700"
          >
            <Package className="w-4 h-4 mr-2" />
            Open Cargo Management
          </Button>
        </div>

        <div className="text-center py-8 bg-gradient-to-br from-orange-500/5 to-yellow-500/5 rounded-lg border border-orange-500/10">
          <Package className="w-12 h-12 mx-auto mb-3 text-orange-400" />
          <p className="text-sm text-gray-300 mb-2">NEW: Cargo Operations Available!</p>
          <p className="text-xs text-gray-400">
            Expand your business with freight contracts, dedicated cargo aircraft, and lucrative delivery routes
          </p>
        </div>
      </Card>

      {/* In-Flight Service Profiles */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">{t('ifs.title')}</h3>
            <p className="text-xs text-gray-400 mt-1">{t('ifs.profilesDescription')}</p>
          </div>
          <Button
            onClick={() => {
              setEditingIFSProfile(undefined);
              setIsIFSModalOpen(true);
            }}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('ifs.createProfile')}
          </Button>
        </div>

        {ifsProfiles.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <UtensilsCrossed className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">{t('ifs.noProfiles')}</p>
            <p className="text-xs mt-1">{t('ifs.profilesDescription')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ifsProfiles.map((profile) => {
              const totalCostEconomy = 
                mealOptions[profile.economy.meal.quality].cost +
                (profile.economy.beverages.nonAlcoholic.enabled ? profile.economy.beverages.nonAlcoholic.quantity * profile.economy.beverages.nonAlcoholic.cost : 0) +
                (profile.economy.beverages.softDrinks.enabled ? profile.economy.beverages.softDrinks.quantity * profile.economy.beverages.softDrinks.cost : 0) +
                (profile.economy.beverages.alcoholic.enabled ? profile.economy.beverages.alcoholic.quantity * profile.economy.beverages.alcoholic.cost : 0) +
                (profile.economy.beverages.liquors.enabled ? profile.economy.beverages.liquors.quantity * profile.economy.beverages.liquors.cost : 0);

              const meals = [
                { class: 'First', quality: profile.firstClass.meal.quality },
                { class: 'Business', quality: profile.business.meal.quality },
                { class: 'Premium Eco', quality: profile.premiumEconomy.meal.quality },
                { class: 'Economy', quality: profile.economy.meal.quality },
              ];
              
              const mealQualityOrder = ['5-course', '3-course', 'hot-meal', 'two-meals', 'one-meal', 'none'];
              const bestMeal = meals.reduce((best, current) => {
                const currentIndex = mealQualityOrder.indexOf(current.quality);
                const bestIndex = mealQualityOrder.indexOf(best.quality);
                return currentIndex < bestIndex ? current : best;
              });

              const backgroundImages: Record<string, string> = {
                '5-course': 'https://images.unsplash.com/photo-1736859263619-ce95dbd83149?w=400',
                '3-course': 'https://images.unsplash.com/photo-1684655531429-09beccf4adde?w=400',
                'hot-meal': 'https://images.unsplash.com/photo-1706954537513-d66a9c1570a7?w=400',
                'two-meals': 'https://images.unsplash.com/photo-1508331073087-3e2b3c446c23?w=400',
                'one-meal': 'https://images.unsplash.com/photo-1508331073087-3e2b3c446c23?w=400',
                'none': '',
              };

              return (
                <div
                  key={profile.id}
                  className="relative overflow-hidden rounded-lg border border-[#2a2f3e] hover:border-cyan-500/50 transition-all group"
                >
                  {backgroundImages[bestMeal.quality] && (
                    <>
                      <div 
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                        style={{ backgroundImage: `url(${backgroundImages[bestMeal.quality]})` }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f1420] via-[#0f1420]/95 to-[#0f1420]/60" />
                    </>
                  )}
                  
                  <div className="relative p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <UtensilsCrossed className="w-4 h-4 text-cyan-400" />
                          <h4 className="font-bold text-white text-sm">{profile.name}</h4>
                        </div>
                        <p className="text-xs text-gray-400">
                          Created {new Date((profile as any).createdDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingIFSProfile(profile);
                            setIsIFSModalOpen(true);
                          }}
                          className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            deleteIFSProfile(profile.id);
                            toast.success('IFS profile deleted');
                          }}
                          className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {profile.firstClass.meal.quality !== 'none' && (
                        <div className="bg-purple-500/10 border border-purple-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-purple-400 font-medium mb-0.5">First Class</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.firstClass.meal.quality].name}
                          </div>
                        </div>
                      )}
                      
                      {profile.business.meal.quality !== 'none' && (
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-blue-400 font-medium mb-0.5">Business</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.business.meal.quality].name}
                          </div>
                        </div>
                      )}
                      
                      {profile.premiumEconomy.meal.quality !== 'none' && (
                        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-cyan-400 font-medium mb-0.5">Premium Eco</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.premiumEconomy.meal.quality].name}
                          </div>
                        </div>
                      )}
                      
                      {profile.economy.meal.quality !== 'none' && (
                        <div className="bg-gray-500/10 border border-gray-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-gray-400 font-medium mb-0.5">Economy</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.economy.meal.quality].name}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-gray-700/50">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-gray-400">Economy Cost/pax</span>
                        <span className="text-orange-400 font-bold">${totalCostEconomy.toFixed(2)}</span>
                      </div>
                      {profile.economy.meal.price > 0 && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">Economy Revenue/pax</span>
                          <span className="text-green-400 font-bold">${profile.economy.meal.price.toFixed(2)}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-1 mt-2 flex-wrap">
                        {(profile.economy.beverages.nonAlcoholic.enabled || 
                          profile.business.beverages.nonAlcoholic.enabled ||
                          profile.firstClass.beverages.nonAlcoholic.enabled) && (
                          <div className="text-[10px] px-1.5 py-0.5 bg-blue-500/20 text-blue-300 rounded">
                            <Coffee className="w-3 h-3 inline mr-1" />Water
                          </div>
                        )}
                        {(profile.economy.beverages.softDrinks.enabled || 
                          profile.business.beverages.softDrinks.enabled ||
                          profile.firstClass.beverages.softDrinks.enabled) && (
                          <div className="text-[10px] px-1.5 py-0.5 bg-orange-500/20 text-orange-300 rounded">
                            Soft Drinks
                          </div>
                        )}
                        {(profile.economy.beverages.alcoholic.enabled || 
                          profile.business.beverages.alcoholic.enabled ||
                          profile.firstClass.beverages.alcoholic.enabled) && (
                          <div className="text-[10px] px-1.5 py-0.5 bg-red-500/20 text-red-300 rounded">
                            <Wine className="w-3 h-3 inline mr-1" />Alcohol
                          </div>
                        )}
                        {(profile.economy.beverages.liquors.enabled || 
                          profile.business.beverages.liquors.enabled ||
                          profile.firstClass.beverages.liquors.enabled) && (
                          <div className="text-[10px] px-1.5 py-0.5 bg-amber-500/20 text-amber-300 rounded">
                            Premium
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* IFS Modal */}
      <InFlightServiceModal
        isOpen={isIFSModalOpen}
        onClose={() => {
          setIsIFSModalOpen(false);
          setEditingIFSProfile(undefined);
        }}
        onSave={(profile) => {
          saveIFSProfile(profile);
          toast.success('IFS profile saved successfully!');
        }}
        existingProfile={editingIFSProfile}
      />

      {/* Cargo Management Modal */}
      <CargoManagementModal
        isOpen={isCargoModalOpen}
        onClose={() => setIsCargoModalOpen(false)}
      />

      {/* Company History */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <h3 className="text-lg font-bold text-white mb-6">Company Timeline</h3>
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 bg-cyan-500 rounded-full" />
              <div className="w-0.5 h-full bg-[#1a1f2e] mt-2" />
            </div>
            <div className="flex-1 pb-6">
              <div className="text-sm font-bold text-white mb-1">Company Founded</div>
              <div className="text-xs text-gray-400 mb-2">February 6, 2020</div>
              <p className="text-sm text-gray-300">
                {gameState.airline.name} was established with a vision to provide world-class aviation services.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              <div className="w-0.5 h-full bg-[#1a1f2e] mt-2" />
            </div>
            <div className="flex-1 pb-6">
              <div className="text-sm font-bold text-white mb-1">First Aircraft Acquired</div>
              <div className="text-xs text-gray-400 mb-2">February 6, 2020</div>
              <p className="text-sm text-gray-300">
                Purchased first Boeing 737-800, marking the beginning of operations.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold text-white mb-1">10,000th Passenger</div>
              <div className="text-xs text-gray-400 mb-2">February {gameState.date.day}, {gameState.date.year}</div>
              <p className="text-sm text-gray-300">
                Reached milestone of serving over 10,000 passengers.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}