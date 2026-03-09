import { AlliancesHelp } from "../components/GameHelpTooltip";
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { alliances } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  Users, 
  Shield, 
  TrendingUp, 
  Fuel, 
  Wrench, 
  Building2,
  Calendar,
  Star,
  Plus,
  CheckCircle2,
  XCircle,
  Handshake,
  Eye,
  Upload,
  Image
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { toast } from 'sonner';

export function Alliances() {
  const navigate = useNavigate();
  const { gameState } = useGame();
  const [selectedAlliance, setSelectedAlliance] = useState<string | null>(null);
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [userAlliance, setUserAlliance] = useState<string | null>(null); // null = no alliance
  
  // Create alliance form state
  const [newAllianceName, setNewAllianceName] = useState('');
  const [newAllianceHQ, setNewAllianceHQ] = useState('');
  const [newAllianceLogo, setNewAllianceLogo] = useState('');
  const [newAllianceSlogan, setNewAllianceSlogan] = useState('');
  const [logoType, setLogoType] = useState<'emoji' | 'url'>('emoji');
  const [logoUrl, setLogoUrl] = useState('');

  const handleJoinAlliance = (allianceId: string) => {
    const alliance = alliances.find(a => a.id === allianceId);
    if (!alliance) return;

    // Check requirements
    const meetsReputation = gameState.reputation >= alliance.requirements.minReputation;
    const meetsFleetSize = true; // Mock: assume player has enough fleet
    const meetsRoutes = true; // Mock: assume player has enough routes

    if (meetsReputation && meetsFleetSize && meetsRoutes) {
      setUserAlliance(allianceId);
      toast.success(`Successfully joined ${alliance.name}!`);
      setShowJoinDialog(false);
    } else {
      toast.error('You do not meet the requirements to join this alliance');
    }
  };

  const handleLeaveAlliance = () => {
    const alliance = alliances.find(a => a.id === userAlliance);
    setUserAlliance(null);
    toast.info(`Left ${alliance?.name}`);
  };

  const handleCreateAlliance = () => {
    toast.success('Alliance created successfully!');
    setShowCreateDialog(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div>
            <h1 className="text-3xl font-bold text-white">Alliances</h1>
            <p className="text-gray-400 mt-1">Join forces with other airlines for mutual benefits</p>
          </div>
          <AlliancesHelp />
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Alliance
        </Button>
      </div>

      {/* Current Alliance Status */}
      {userAlliance && (
        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30 p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
                style={{ backgroundColor: `${alliances.find(a => a.id === userAlliance)?.color}20` }}
              >
                {alliances.find(a => a.id === userAlliance)?.logo}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-2xl font-bold text-white">
                    {alliances.find(a => a.id === userAlliance)?.name}
                  </h3>
                  <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50">
                    Member
                  </Badge>
                </div>
                <p className="text-gray-400">
                  {alliances.find(a => a.id === userAlliance)?.members.length} member airlines
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate('/my-alliance')}
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
              >
                Manage Alliance
              </Button>
              <Button
                variant="outline"
                onClick={handleLeaveAlliance}
                className="border-red-500/50 text-red-400 hover:bg-red-500/10"
              >
                Leave
              </Button>
            </div>
          </div>

          {/* Active Benefits */}
          <div className="grid grid-cols-4 gap-3 mt-6 pt-6 border-t border-cyan-500/20">
            {(() => {
              const alliance = alliances.find(a => a.id === userAlliance);
              if (!alliance) return null;
              return (
                <>
                  <div className="bg-[#0f1420] rounded-lg p-3">
                    <div className="flex items-center gap-2 text-cyan-400 mb-1">
                      <Handshake className="w-4 h-4" />
                      <span className="text-xs">Codeshare</span>
                    </div>
                    <div className="text-xl font-bold text-white">+{alliance.benefits.codeshareBonus}%</div>
                  </div>
                  <div className="bg-[#0f1420] rounded-lg p-3">
                    <div className="flex items-center gap-2 text-purple-400 mb-1">
                      <Star className="w-4 h-4" />
                      <span className="text-xs">Reputation</span>
                    </div>
                    <div className="text-xl font-bold text-white">+{alliance.benefits.reputationBonus}%</div>
                  </div>
                  <div className="bg-[#0f1420] rounded-lg p-3">
                    <div className="flex items-center gap-2 text-green-400 mb-1">
                      <Fuel className="w-4 h-4" />
                      <span className="text-xs">Fuel Discount</span>
                    </div>
                    <div className="text-xl font-bold text-white">-{alliance.benefits.fuelDiscount}%</div>
                  </div>
                  <div className="bg-[#0f1420] rounded-lg p-3">
                    <div className="flex items-center gap-2 text-blue-400 mb-1">
                      <Wrench className="w-4 h-4" />
                      <span className="text-xs">Maintenance</span>
                    </div>
                    <div className="text-xl font-bold text-white">-{alliance.benefits.maintenanceDiscount}%</div>
                  </div>
                </>
              );
            })()}
          </div>
        </Card>
      )}

      {/* Alliance Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {alliances.map((alliance) => {
          const isMember = userAlliance === alliance.id;
          const meetsRequirements = gameState.reputation >= alliance.requirements.minReputation;

          return (
            <Card 
              key={alliance.id} 
              className={`bg-[#0f1420] border-[#1a1f2e] p-6 transition-all ${
                isMember ? 'ring-2 ring-cyan-500/50' : 'hover:border-cyan-500/30'
              }`}
            >
              {/* Alliance Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-2xl"
                    style={{ 
                      backgroundColor: `${alliance.color}20`,
                      boxShadow: `0 0 30px ${alliance.color}30`
                    }}
                  >
                    {alliance.logo}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-1">{alliance.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Building2 className="w-4 h-4" />
                      {alliance.headquarters}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                      <Calendar className="w-4 h-4" />
                      Founded {alliance.founded}
                    </div>
                  </div>
                </div>
                <Badge 
                  variant="outline"
                  className={
                    alliance.type === 'major' ? 'border-yellow-500/50 text-yellow-400' :
                    alliance.type === 'regional' ? 'border-blue-500/50 text-blue-400' :
                    'border-gray-500/50 text-gray-400'
                  }
                >
                  {alliance.type.toUpperCase()}
                </Badge>
              </div>

              {/* Members */}
              <div className="mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                  <Users className="w-4 h-4" />
                  <span>{alliance.members.length} Member Airlines</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {alliance.members.slice(0, 5).map((member) => (
                    <Badge 
                      key={member.airlineIata}
                      variant="outline"
                      className="bg-[#1a1f2e] border-[#2a2f3e] text-gray-300"
                    >
                      {member.airlineIata}
                    </Badge>
                  ))}
                  {alliance.members.length > 5 && (
                    <Badge variant="outline" className="bg-[#1a1f2e] border-[#2a2f3e] text-gray-400">
                      +{alliance.members.length - 5} more
                    </Badge>
                  )}
                </div>
              </div>

              {/* Benefits */}
              <div className="mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                  <Shield className="w-4 h-4" />
                  <span>Alliance Benefits</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#1a1f2e] rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Handshake className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs text-gray-400">Codeshare Bonus</span>
                    </div>
                    <div className="text-lg font-bold text-white">+{alliance.benefits.codeshareBonus}%</div>
                  </div>
                  <div className="bg-[#1a1f2e] rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                      <span className="text-xs text-gray-400">Reputation</span>
                    </div>
                    <div className="text-lg font-bold text-white">+{alliance.benefits.reputationBonus}%</div>
                  </div>
                  <div className="bg-[#1a1f2e] rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Fuel className="w-4 h-4 text-green-400" />
                      <span className="text-xs text-gray-400">Fuel Discount</span>
                    </div>
                    <div className="text-lg font-bold text-white">-{alliance.benefits.fuelDiscount}%</div>
                  </div>
                  <div className="bg-[#1a1f2e] rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Wrench className="w-4 h-4 text-blue-400" />
                      <span className="text-xs text-gray-400">Maintenance</span>
                    </div>
                    <div className="text-lg font-bold text-white">-{alliance.benefits.maintenanceDiscount}%</div>
                  </div>
                </div>
              </div>

              {/* Requirements */}
              <div className="mb-6">
                <div className="text-sm text-gray-400 mb-2">Requirements</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Reputation</span>
                    <div className="flex items-center gap-2">
                      <span className={gameState.reputation >= alliance.requirements.minReputation ? 'text-green-400' : 'text-red-400'}>
                        {gameState.reputation} / {alliance.requirements.minReputation}
                      </span>
                      {gameState.reputation >= alliance.requirements.minReputation ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Fleet Size</span>
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">12 / {alliance.requirements.minFleetSize}</span>
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Active Routes</span>
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">28 / {alliance.requirements.minRoutes}</span>
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <Button
                className={`w-full mb-2 ${
                  isMember 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : meetsRequirements 
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700' 
                      : 'bg-gray-700 cursor-not-allowed'
                }`}
                disabled={isMember || !meetsRequirements || userAlliance !== null}
                onClick={() => {
                  setSelectedAlliance(alliance.id);
                  setShowJoinDialog(true);
                }}
              >
                {isMember ? 'Current Alliance' : 
                 userAlliance ? 'Leave Current Alliance First' :
                 meetsRequirements ? 'Request to Join' : 'Requirements Not Met'}
              </Button>
              
              {/* View Details Button */}
              <Button
                variant="outline"
                className="w-full border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
                onClick={() => navigate(`/alliance/${alliance.id}`)}
              >
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Join Alliance Dialog */}
      <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <DialogContent className="bg-[#0f1420] border-[#1a1f2e] text-white">
          <DialogHeader>
            <DialogTitle>Join Alliance</DialogTitle>
            <DialogDescription className="text-gray-400">
              Are you sure you want to join {alliances.find(a => a.id === selectedAlliance)?.name}?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-400">
              By joining this alliance, you will gain access to exclusive benefits and be able to establish codeshare agreements with member airlines.
            </p>
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                onClick={() => selectedAlliance && handleJoinAlliance(selectedAlliance)}
              >
                Confirm
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                onClick={() => setShowJoinDialog(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Alliance Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-[#0f1420] border-[#1a1f2e] text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Alliance</DialogTitle>
            <DialogDescription className="text-gray-400">
              Create your own alliance and invite other airlines to join.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Alliance Name */}
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Alliance Name</label>
              <input
                type="text"
                placeholder="Enter alliance name"
                value={newAllianceName}
                onChange={(e) => setNewAllianceName(e.target.value)}
                className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Headquarters */}
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Headquarters</label>
              <input
                type="text"
                placeholder="City, Country"
                value={newAllianceHQ}
                onChange={(e) => setNewAllianceHQ(e.target.value)}
                className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Logo Type Selector */}
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Logo Type</label>
              <div className="flex gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setLogoType('emoji')}
                  className={`flex-1 px-4 py-2 rounded-lg border transition-all ${
                    logoType === 'emoji'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                      : 'bg-[#1a1f2e] border-[#2a2f3e] text-gray-400 hover:border-cyan-500/50'
                  }`}
                >
                  <span className="text-lg mr-2">😊</span>
                  Emoji
                </button>
                <button
                  type="button"
                  onClick={() => setLogoType('url')}
                  className={`flex-1 px-4 py-2 rounded-lg border transition-all ${
                    logoType === 'url'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                      : 'bg-[#1a1f2e] border-[#2a2f3e] text-gray-400 hover:border-cyan-500/50'
                  }`}
                >
                  <Image className="w-4 h-4 inline mr-2" />
                  Image URL
                </button>
              </div>

              {/* Emoji Input */}
              {logoType === 'emoji' ? (
                <input
                  type="text"
                  placeholder="✈️"
                  maxLength={2}
                  value={newAllianceLogo}
                  onChange={(e) => setNewAllianceLogo(e.target.value)}
                  className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white text-2xl text-center placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              ) : (
                <div className="space-y-3">
                  <input
                    type="url"
                    placeholder="https://example.com/logo.png"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                  {/* Logo Preview */}
                  {logoUrl && (
                    <div className="flex items-center justify-center">
                      <div className="bg-[#1a1f2e] border border-[#2a2f3e] rounded-xl p-4">
                        <p className="text-xs text-gray-400 mb-2 text-center">Preview</p>
                        <div className="w-24 h-24 bg-[#0f1420] rounded-lg border border-cyan-500/20 flex items-center justify-center overflow-hidden">
                          <img
                            src={logoUrl}
                            alt="Logo preview"
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Slogan */}
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Slogan</label>
              <input
                type="text"
                placeholder="Fly Together, Fly Further"
                maxLength={60}
                value={newAllianceSlogan}
                onChange={(e) => setNewAllianceSlogan(e.target.value)}
                className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <p className="text-xs text-gray-500 mt-1">{newAllianceSlogan.length}/60 characters</p>
            </div>

            {/* Preview Card */}
            {(newAllianceName || newAllianceLogo || logoUrl || newAllianceSlogan) && (
              <div className="bg-[#1a1f2e] border border-cyan-500/30 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-3">Preview</p>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-xl flex items-center justify-center border border-cyan-500/30 overflow-hidden">
                    {logoType === 'emoji' ? (
                      <span className="text-3xl">{newAllianceLogo || '✈️'}</span>
                    ) : logoUrl ? (
                      <img
                        src={logoUrl}
                        alt="Logo"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Image className="w-8 h-8 text-gray-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-white">{newAllianceName || 'Alliance Name'}</h4>
                    <p className="text-sm text-gray-400 italic">{newAllianceSlogan || 'Your slogan here'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                onClick={handleCreateAlliance}
              >
                Create Alliance ($5,000,000)
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                onClick={() => {
                  setShowCreateDialog(false);
                  setNewAllianceName('');
                  setNewAllianceHQ('');
                  setNewAllianceLogo('');
                  setNewAllianceSlogan('');
                  setLogoUrl('');
                  setLogoType('emoji');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}