import { useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { LogoPicker } from "../components/LogoPicker";
import { useGame } from "../contexts/GameContext";
import { Building2, Plane, Globe2, Award, Armchair, Trash2, UtensilsCrossed, Plus, Edit, Trophy, Calendar, Clock, TrendingUp, UserCheck, Package } from "lucide-react";
import { toast } from "sonner";
import { InFlightServiceModal } from "../components/InFlightServiceModal";
import { CargoManagementModal } from "../components/CargoManagementModal";
import { IFSProfile, mealOptions } from "../data/gameData";
import { useEffect } from 'react';
import { useLanguage } from "../contexts/LanguageContext";
import { airports } from "../data/airports";
import { getCountryFlag } from "../utils/countryFlags";
import { Coffee, Wine } from "lucide-react";

export function Airline() {
  const navigate = useNavigate();
  const { gameState, updateGameState, ifsProfiles, saveIFSProfile, deleteIFSProfile } = useGame();
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [isIFSModalOpen, setIsIFSModalOpen] = useState(false);
  const [isCargoModalOpen, setIsCargoModalOpen] = useState(false);
  const [editingIFSProfile, setEditingIFSProfile] = useState<IFSProfile | undefined>(undefined);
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

  const savedConfigs = gameState.savedSeatConfigurations || [];
  const [remoteConfigs, setRemoteConfigs] = useState<any[]>(savedConfigs);
  const [editingConfig, setEditingConfig] = useState<any | null>(null);

  useEffect(() => {
    // load configs from backend for current airline
    (async () => {
      try {
        const reg = localStorage.getItem('registrationData');
        const regObj = reg ? JSON.parse(reg) : null;
        const email = localStorage.getItem('userEmail') || (regObj ? regObj.email : null);
        const serverId = regObj ? regObj.serverId : null;
        const params = [];
        if (serverId) params.push(`airlineId=${encodeURIComponent(serverId)}`);
        if (email) params.push(`email=${encodeURIComponent(email)}`);
        const q = params.length ? ('?' + params.join('&')) : '';
        const res = await fetch(`/api/aircraft_configs${q}`);
        if (res.ok) {
          const json = await res.json();
          setRemoteConfigs(Array.isArray(json) ? json : []);
        }
      } catch (err) {
        console.debug('Failed to load aircraft configs', err);
      }
    })();
  }, []);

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
                  </div>
                  <p className="text-gray-400">
                    Founded in {gameState.date.day < 10 ? '0' + gameState.date.day : gameState.date.day} {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][gameState.date.month - 1]} {gameState.date.year} • Based at {' '}
                    {(() => {
                      const hq = airports.find(a => a.code === (gameState.airline.hubAirport || gameState.airline.headquarters));
                      return hq ? (
                        <>
                          <span className="text-lg">{getCountryFlag(hq.country)}</span> {hq.city} ({hq.code})
                        </>
                      ) : (
                        gameState.airline.hubAirport || gameState.airline.headquarters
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
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#1a1f2e]">
              <div className="bg-[#1a1f2e] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Plane className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-gray-400">Fleet Size</span>
                </div>
                <div className="text-2xl font-bold text-white">6</div>
              </div>
              <div className="bg-[#1a1f2e] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Globe2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-gray-400">Routes</span>
                </div>
                <div className="text-2xl font-bold text-white">8</div>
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

                  <div className="flex items-center justify-between mt-3">
                    <Button size="sm" onClick={() => setEditingConfig(config)} className="bg-cyan-600 hover:bg-cyan-700">Edit</Button>
                    <Button size="sm" variant="outline" onClick={() => handleDeleteConfiguration(config.id)}>Delete</Button>
                  </div>

                  <div className="space-y-1.5">
                    {config.configuration.firstClass > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: config.configuration.classNames?.first.color || '#f59e0b' }}
                        />
                        <span className="text-xs text-gray-300">{config.configuration.classNames?.first.name || 'First Class'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.firstClass}</span>
                      </div>
                    )}
                    {config.configuration.business > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: config.configuration.classNames?.business.color || '#ef4444' }}
                        />
                        <span className="text-xs text-gray-300">{config.configuration.classNames?.business.name || 'Business'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.business}</span>
                      </div>
                    )}
                    {config.configuration.premiumEconomy > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: config.configuration.classNames?.premiumEconomy.color || '#a855f7' }}
                        />
                        <span className="text-xs text-gray-300">{config.configuration.classNames?.premiumEconomy.name || 'Premium Economy'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.premiumEconomy}</span>
                      </div>
                    )}
                    {config.configuration.economy > 0 && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: config.configuration.classNames?.economy.color || '#3b82f6' }}
                        />
                        <span className="text-xs text-gray-300">{config.configuration.classNames?.economy.name || 'Economy'}</span>
                        <span className="ml-auto text-xs text-gray-400">{config.configuration.economy}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#2a2f3e] mt-3 text-xs text-gray-500">
                    Created {new Date(config.createdDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Seat Configuration Editor Modal */}
      {editingConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-2xl bg-[#0f1420] border border-[#2a2f3e] rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Edit Configuration</h3>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setEditingConfig(null)}>Close</Button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-gray-400">Name</Label>
                <Input value={editingConfig.name || ''} onChange={(e) => setEditingConfig({ ...editingConfig, name: e.target.value })} className="mt-2" />
              </div>

              <div>
                <Label className="text-gray-400">Economy</Label>
                <input type="range" min={0} max={editingConfig.configuration.total} value={editingConfig.configuration.economy} onChange={(e) => {
                  const val = parseInt(e.target.value || '0', 10);
                  const cfg = { ...editingConfig.configuration, economy: val };
                  cfg.total = (cfg.economy || 0) + (cfg.premiumEconomy||0) + (cfg.business||0) + (cfg.firstClass||0);
                  setEditingConfig({ ...editingConfig, configuration: cfg });
                }} className="w-full" />
                <div className="text-sm text-gray-400">{editingConfig.configuration.economy} seats</div>
              </div>

              <div>
                <Label className="text-gray-400">Premium Economy</Label>
                <input type="range" min={0} max={editingConfig.configuration.total} value={editingConfig.configuration.premiumEconomy} onChange={(e) => {
                  const val = parseInt(e.target.value || '0', 10);
                  const cfg = { ...editingConfig.configuration, premiumEconomy: val };
                  cfg.total = (cfg.economy || 0) + (cfg.premiumEconomy||0) + (cfg.business||0) + (cfg.firstClass||0);
                  setEditingConfig({ ...editingConfig, configuration: cfg });
                }} className="w-full" />
                <div className="text-sm text-gray-400">{editingConfig.configuration.premiumEconomy} seats</div>
              </div>

              <div>
                <Label className="text-gray-400">Business</Label>
                <input type="range" min={0} max={editingConfig.configuration.total} value={editingConfig.configuration.business} onChange={(e) => {
                  const val = parseInt(e.target.value || '0', 10);
                  const cfg = { ...editingConfig.configuration, business: val };
                  cfg.total = (cfg.economy || 0) + (cfg.premiumEconomy||0) + (cfg.business||0) + (cfg.firstClass||0);
                  setEditingConfig({ ...editingConfig, configuration: cfg });
                }} className="w-full" />
                <div className="text-sm text-gray-400">{editingConfig.configuration.business} seats</div>
              </div>

              <div>
                <Label className="text-gray-400">First Class</Label>
                <input type="range" min={0} max={editingConfig.configuration.total} value={editingConfig.configuration.firstClass} onChange={(e) => {
                  const val = parseInt(e.target.value || '0', 10);
                  const cfg = { ...editingConfig.configuration, firstClass: val };
                  cfg.total = (cfg.economy || 0) + (cfg.premiumEconomy||0) + (cfg.business||0) + (cfg.firstClass||0);
                  setEditingConfig({ ...editingConfig, configuration: cfg });
                }} className="w-full" />
                <div className="text-sm text-gray-400">{editingConfig.configuration.firstClass} seats</div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#1a1f2e]">
                <Button variant="outline" onClick={() => setEditingConfig(null)}>Cancel</Button>
                <Button onClick={async () => {
                  try {
                    // persist to backend (create or update)
                    if (editingConfig.id && !editingConfig.id.toString().startsWith('local-')) {
                      const res = await fetch(`/api/aircraft_configs/${editingConfig.id}`, {
                        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editingConfig)
                      });
                      if (res.ok) {
                        const js = await res.json();
                        toast.success('Configuration saved');
                      } else {
                        toast.error('Failed to save configuration');
                      }
                    } else {
                      const res = await fetch('/api/aircraft_configs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editingConfig) });
                      if (res.ok) {
                        const js = await res.json();
                        toast.success('Configuration created');
                      } else {
                        toast.error('Failed to create configuration');
                      }
                    }
                    setEditingConfig(null);
                  } catch (err) {
                    console.error(err);
                    toast.error('Save error');
                  }
                }} className="bg-green-600 hover:bg-green-700">Save Configuration</Button>
              </div>
            </div>
          </div>
        </div>
      )}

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

              // Определяем самое премиальное блюдо в профиле
              const meals = [
                { class: 'First', quality: profile.firstClass.meal.quality },
                { class: 'Business', quality: profile.business.meal.quality },
                { class: 'Premium Eco', quality: profile.premiumEconomy.meal.quality },
                { class: 'Economy', quality: profile.economy.meal.quality },
              ];
              
              // Выбираем изображение в зависимости от лучшего типа питания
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
                  {/* Background Image with Gradient Overlay */}
                  {backgroundImages[bestMeal.quality] && (
                    <>
                      <div 
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                        style={{ backgroundImage: `url(${backgroundImages[bestMeal.quality]})` }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f1420] via-[#0f1420]/95 to-[#0f1420]/60" />
                    </>
                  )}
                  
                  {/* Content */}
                  <div className="relative p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <UtensilsCrossed className="w-4 h-4 text-cyan-400" />
                          <h4 className="font-bold text-white text-sm">{profile.name}</h4>
                        </div>
                        <p className="text-xs text-gray-400">
                          Created {new Date(profile.createdDate).toLocaleDateString()}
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

                    {/* Class Info Grid */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {/* First Class */}
                      {profile.firstClass.meal.quality !== 'none' && (
                        <div className="bg-purple-500/10 border border-purple-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-purple-400 font-medium mb-0.5">First Class</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.firstClass.meal.quality].name}
                          </div>
                        </div>
                      )}
                      
                      {/* Business */}
                      {profile.business.meal.quality !== 'none' && (
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-blue-400 font-medium mb-0.5">Business</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.business.meal.quality].name}
                          </div>
                        </div>
                      )}
                      
                      {/* Premium Economy */}
                      {profile.premiumEconomy.meal.quality !== 'none' && (
                        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-cyan-400 font-medium mb-0.5">Premium Eco</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.premiumEconomy.meal.quality].name}
                          </div>
                        </div>
                      )}
                      
                      {/* Economy */}
                      {profile.economy.meal.quality !== 'none' && (
                        <div className="bg-gray-500/10 border border-gray-500/20 rounded px-2 py-1.5">
                          <div className="text-[10px] text-gray-400 font-medium mb-0.5">Economy</div>
                          <div className="text-xs text-white font-medium truncate">
                            {mealOptions[profile.economy.meal.quality].name}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Cost Summary */}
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
                      
                      {/* Beverage indicators */}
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