import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useGame } from '../contexts/GameContext';
import { servers } from '../data/servers';
import type { Airport } from '../components/AirportMap';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { AirportMap } from '../components/AirportMap';
import { LogoPicker } from '../components/LogoPicker';
import { 
  ArrowLeft,
  Building2,
  Globe,
  Users,
  Zap,
  TrendingUp,
  Upload,
  Check,
  Plane,
} from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Footer } from '../components/Footer';

export function CreateAirline() {
  const navigate = useNavigate();
  const { login } = useGame();
  const [step, setStep] = useState(1);
  
  // Step 1: Server Selection
  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  
  // Step 2: Airline Details
  const [airlineName, setAirlineName] = useState('');
  const [iataCode, setIataCode] = useState('');
  const [icaoCode, setIcaoCode] = useState('');
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [selectedAirport, setSelectedAirport] = useState<Airport | null>(null);

  const handleStep1Next = () => {
    if (!selectedServer) {
      toast.error('Please select a server');
      return;
    }
    setStep(2);
  };

  const handleStep2Submit = () => {
    if (!airlineName || !iataCode || !icaoCode || !selectedAirport) {
      toast.error('Please fill in all airline information');
      return;
    }
    if (iataCode.length !== 2) {
      toast.error('IATA code must be exactly 2 characters');
      return;
    }
    if (icaoCode.length !== 3) {
      toast.error('ICAO code must be exactly 3 characters');
      return;
    }
    
    (async () => {
      const currentUserStr = localStorage.getItem('currentUser');
      const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;
      if (!currentUser?.id) {
        toast.error('Please login first to create airline');
        return;
      }

      try {
        const listResp = await fetch(`/api/airlines?user_id=${encodeURIComponent(String(currentUser.id))}`);
        if (listResp.ok) {
          const existing = await listResp.json();
          if (Array.isArray(existing) && existing.length >= 3) {
            toast.error('Maximum 3 airlines per account');
            return;
          }
        }
      } catch {
        // Ignore pre-check failures; backend remains source of truth.
      }

      const payload = {
        serverId: selectedServer,
        airline: {
          user: currentUser.id,
          name: airlineName,
          iata_code: iataCode.toUpperCase(),
          icao_code: icaoCode.toUpperCase(),
          // prefer PB airport id
          headquarters: selectedAirport.id || selectedAirport.code,
          logo_url: logoPreview || null,
          balance: 10000000,
          status: 'active',
        },
        lastPlayed: new Date().toISOString(),
      };
      try {
        const r = await fetch('/api/airlines', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (r.ok) {
          const created = await r.json();
          localStorage.setItem('currentAirline', JSON.stringify(created));
          localStorage.setItem('currentServer', selectedServer || '');

          login(selectedServer || '', {
            name: created?.name || airlineName,
            iata: created?.iata_code || iataCode.toUpperCase(),
            icao: created?.icao_code || icaoCode.toUpperCase(),
            logo: created?.logo_url || logoPreview || '✈️',
            hubAirport: created?.headquarters?.iata_code || selectedAirport?.code || 'JFK',
          });

          toast.success('Airline created successfully!');
          navigate('/');
          return;
        }
        let errMessage = 'Create airline failed';
        try {
          const body = await r.json();
          errMessage = String(body?.detail || body?.message || errMessage);
        } catch {
          const errText = await r.text();
          if (errText) errMessage = errText;
        }
        throw new Error(errMessage);
      } catch (e) {
        console.warn('Failed to create airline via backend', e);
        const message = e instanceof Error ? e.message : 'PocketBase create airline failed';
        toast.error(message);
      }
    })();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e1a] via-[#0f1420] to-[#1a1f2e] flex items-center justify-center p-6">
      <div className={`w-full ${step === 2 ? 'max-w-6xl' : 'max-w-4xl'}`}>
        {/* Header Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-cyan-500/30">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent pb-1" style={{ lineHeight: '1.3' }}>
              Flight Manager: PRO
            </h1>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 1 ? 'bg-cyan-500 text-white' : 'bg-gray-700 text-gray-400'
              }`}>
                {step > 1 ? <Check className="w-5 h-5" /> : '1'}
              </div>
              <span className={`ml-2 ${step >= 1 ? 'text-white' : 'text-gray-500'}`}>Server</span>
            </div>
            <div className={`w-16 h-0.5 ${step >= 2 ? 'bg-cyan-500' : 'bg-gray-700'}`} />
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 2 ? 'bg-cyan-500 text-white' : 'bg-gray-700 text-gray-400'
              }`}>
                2
              </div>
              <span className={`ml-2 ${step >= 2 ? 'text-white' : 'text-gray-500'}`}>Airline</span>
            </div>
          </div>
        </div>

        {/* Step 1: Select Server */}
        {step === 1 && (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">Select Server</h1>
              <p className="text-gray-400">Choose your game world</p>
            </div>

            <div className="space-y-4 mb-8">
              {servers.map((server) => (
                <Card
                  key={server.id}
                  onClick={() => server.status !== 'full' && setSelectedServer(server.id)}
                  className={`p-6 cursor-pointer transition-all ${
                    selectedServer === server.id
                      ? 'bg-cyan-500/10 border-cyan-500'
                      : server.status === 'full'
                        ? 'bg-[#1a1f2e] border-[#2a2f3e] opacity-50 cursor-not-allowed'
                        : 'bg-[#1a1f2e] border-[#2a2f3e] hover:border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-white">{server.name}</h3>
                        <Badge
                          className={
                            server.status === 'online'
                              ? 'bg-green-500/20 text-green-400 border-green-500/50'
                              : server.status === 'full'
                                ? 'bg-red-500/20 text-red-400 border-red-500/50'
                                : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
                          }
                        >
                          {server.status === 'online' ? 'Online' : server.status === 'full' ? 'Full' : 'Maintenance'}
                        </Badge>
                        <Badge
                          className={
                            server.difficulty === 'easy'
                              ? 'bg-green-500/20 text-green-400 border-green-500/50'
                              : server.difficulty === 'hard'
                                ? 'bg-red-500/20 text-red-400 border-red-500/50'
                                : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
                          }
                        >
                          {server.difficulty.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-gray-400 text-sm mb-4">{server.description}</p>
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                            <Globe className="w-3 h-3" />
                            Region
                          </div>
                          <div className="text-sm text-white font-medium">{server.region}</div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                            <Users className="w-3 h-3" />
                            Players
                          </div>
                          <div className="text-sm text-white font-medium">
                            {server.playerCount}/{server.maxPlayers}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                            <TrendingUp className="w-3 h-3" />
                            Year
                          </div>
                          <div className="text-sm text-white font-medium">{server.currentYear}</div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                            <Zap className="w-3 h-3" />
                            Speed
                          </div>
                          <div className="text-sm text-white font-medium">{server.speed}</div>
                        </div>
                      </div>
                    </div>
                    {selectedServer === server.id && (
                      <div className="ml-4">
                        <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => navigate('/login')}
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Login
              </Button>
              <Button
                onClick={handleStep1Next}
                disabled={!selectedServer}
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Step
                <Plane className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 2: Create Airline */}
        {step === 2 && (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">Create Your Airline</h1>
              <p className="text-gray-400">Set up your aviation company</p>
            </div>

            <div className="space-y-6">
              {/* Logo Picker */}
              <div>
                <label className="text-sm text-gray-400 mb-3 block">Airline Logo *</label>
                <LogoPicker
                  currentLogo={logoPreview}
                  onLogoSelect={(logo) => setLogoPreview(logo)}
                  onFileUpload={(file, preview) => {
                    setLogo(file);
                    setLogoPreview(preview);
                  }}
                />
              </div>

              {/* Airline Name */}
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Airline Name *</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    value={airlineName}
                    onChange={(e) => setAirlineName(e.target.value)}
                    placeholder="e.g., Pacific Airways"
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg pl-11 pr-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* IATA Code */}
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">IATA Code *</label>
                  <input
                    type="text"
                    value={iataCode}
                    onChange={(e) => setIataCode(e.target.value.toUpperCase())}
                    placeholder="e.g., PA"
                    maxLength={2}
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 uppercase"
                  />
                  <p className="text-xs text-gray-500 mt-1">2 characters (e.g., AA, BA, LH)</p>
                </div>

                {/* ICAO Code */}
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">ICAO Code *</label>
                  <input
                    type="text"
                    value={icaoCode}
                    onChange={(e) => setIcaoCode(e.target.value.toUpperCase())}
                    placeholder="e.g., PAC"
                    maxLength={3}
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 uppercase"
                  />
                  <p className="text-xs text-gray-500 mt-1">3 characters (e.g., AAL, BAW, DLH)</p>
                </div>
              </div>

              {/* Hub Airport */}
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Hub Airport (Headquarters) *</label>
                <p className="text-xs text-gray-500 mb-4">Select your airline's main base of operations on the map below</p>
                
                {/* Airport Map */}
                <AirportMap
                  onSelectAirport={(airport) => setSelectedAirport(airport)}
                  selectedAirport={selectedAirport}
                />
              </div>

              {/* Preview */}
              {airlineName && iataCode && icaoCode && (
                <Card className="bg-[#1a1f2e] border-cyan-500/30 p-4">
                  <div className="text-sm text-gray-400 mb-2">Preview:</div>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-[#0f1420] flex items-center justify-center overflow-hidden">
                      {logoPreview ? (
                        logoPreview.startsWith('data:image') ? (
                          <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                        ) : logoPreview.startsWith('<svg') ? (
                          <div 
                            className="w-full h-full"
                            dangerouslySetInnerHTML={{ __html: logoPreview }}
                          />
                        ) : (
                          <span className="text-3xl">{logoPreview}</span>
                        )
                      ) : (
                        <Plane className="w-8 h-8 text-gray-600" />
                      )}
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{airlineName}</div>
                      <div className="text-sm text-gray-400">
                        {iataCode} / {icaoCode}
                      </div>
                      <div className="text-xs text-cyan-400">
                        {servers.find(s => s.id === selectedServer)?.name} • {servers.find(s => s.id === selectedServer)?.currentYear}
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={handleStep2Submit}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                >
                  Create Airline
                  <Check className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Footer */}
        <Footer />
      </div>

      {/* Theme Toggle */}
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      {/* Language Toggle */}
      <div className="absolute top-6 left-6">
        <LanguageToggle />
      </div>
    </div>
  );
}