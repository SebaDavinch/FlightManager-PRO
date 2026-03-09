import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from '../hooks/useTranslation';
import { useAvailabilityCheck } from '../hooks/useAvailabilityCheck';
import { useGame } from '../contexts/GameContext';
import { servers } from '../data/servers';
import { airports, Airport } from '../data/airports';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import {
  Home,
  User,
  Mail,
  Lock,
  Check,
  X,
  Loader2,
  Server,
  Plane,
  Building2,
  Upload,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Globe,
  Users,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Footer } from '../components/Footer';
import { DiscordIcon } from '../components/icons/DiscordIcon';
import { TelegramIcon } from '../components/icons/TelegramIcon';
import { AirportMap } from '../components/AirportMap';

export function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { login, authenticate } = useGame();
  const [step, setStep] = useState(1);
  
  // Step 1: Account
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Availability checks
  const emailCheck = useAvailabilityCheck(email, 'email');
  const nicknameCheck = useAvailabilityCheck(nickname, 'nickname');
  
  // Step 2: Server
  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  
  // Step 3: Airline
  const [airlineName, setAirlineName] = useState('');
  const [iataCode, setIataCode] = useState('');
  const [icaoCode, setIcaoCode] = useState('');
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [selectedAirport, setSelectedAirport] = useState<Airport | null>(null);
  
  // Availability checks for airline codes
  const iataCheck = useAvailabilityCheck(iataCode, 'iata');
  const icaoCheck = useAvailabilityCheck(icaoCode, 'icao');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogo(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStep1Next = () => {
    if (!email || !nickname || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (nickname.length < 3) {
      toast.error('Nickname must be at least 3 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setStep(2);
  };

  const handleOAuthRegister = (provider: 'discord' | 'telegram') => {
    // Mock OAuth registration
    toast.info(`Redirecting to ${provider.charAt(0).toUpperCase() + provider.slice(1)}...`);
    
    // Simulate OAuth success - skip to server selection step
    setTimeout(() => {
      const generatedNickname = `${provider}_user_${Math.random().toString(36).substring(2, 8)}`;
      setEmail(`${provider}@user.com`);
      setNickname(generatedNickname);
      setPassword('oauth-generated');
      setConfirmPassword('oauth-generated');
      toast.success(`Connected via ${provider.charAt(0).toUpperCase() + provider.slice(1)}!`);
      setStep(2);
    }, 1500);
  };

  const handleStep2Next = () => {
    if (!selectedServer) {
      toast.error('Please select a server');
      return;
    }
    setStep(3);
  };

  const handleStep3Submit = () => {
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
    
    // 1. Save account to accounts list
    const savedAccountsStr = localStorage.getItem('accounts');
    const accounts = savedAccountsStr ? JSON.parse(savedAccountsStr) : [];
    
    const existingAccount = accounts.find((acc: any) => acc.email === email);
    if (!existingAccount) {
      accounts.push({
        email: email,
        nickname: nickname,
        password: password,
        registeredDate: new Date().toISOString(),
      });
      localStorage.setItem('accounts', JSON.stringify(accounts));
    }
    
    // 2. Save current user (authenticate)
    const currentUserData = {
      email: email,
      nickname: nickname,
      registeredDate: new Date().toISOString(),
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUserData));
    
    const airlineData = {
      name: airlineName,
      iata: iataCode.toUpperCase(),
      icao: icaoCode.toUpperCase(),
      logo: logoPreview || '✈️',
      hubAirport: selectedAirport.code,
    };

    // 3. Save registration data
    const registrationData = {
      email,
      password,
      serverId: selectedServer,
      airline: airlineData,
    };
    
    localStorage.setItem('registrationData', JSON.stringify(registrationData));
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', email);
    
    // 4. Add to savedAirlines list for quick login
    const savedAirlinesStr = localStorage.getItem('savedAirlines');
    const savedAirlines = savedAirlinesStr ? JSON.parse(savedAirlinesStr) : [];
    
    const newAirline = {
      id: Date.now().toString(),
      email: email,
      serverId: selectedServer,
      airline: {
        ...airlineData,
        logo: logoPreview || '✈️',
      },
    };
    
    // Check if airline already exists
    const existingIndex = savedAirlines.findIndex((a: any) => a.email === email && a.serverId === selectedServer);
    if (existingIndex >= 0) {
      savedAirlines[existingIndex] = newAirline;
    } else {
      savedAirlines.push(newAirline);
    }
    
    localStorage.setItem('savedAirlines', JSON.stringify(savedAirlines));

    // 5. Update React context state so ProtectedRoute and Landing see changes immediately
    authenticate(email, password);        // → isAuthenticated = true, currentUser set
    login(selectedServer!, airlineData);  // → isLoggedIn = true, gameState updated

    toast.success('Registration successful! Welcome to Flight Manager: PRO!');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e1a] via-[#0f1420] to-[#1a1f2e] flex items-center justify-center p-6">
      <div className={`w-full ${step === 3 ? 'max-w-6xl' : 'max-w-4xl'}`}>
        {/* Header Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/landing')}
              className="absolute left-6 top-6 text-gray-400 hover:text-white hover:bg-white/5 gap-1.5"
            >
              <Home className="w-4 h-4" />
              Home
            </Button>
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
              <span className={`ml-2 ${step >= 1 ? 'text-white' : 'text-gray-500'}`}>Account</span>
            </div>
            <div className={`w-16 h-0.5 ${step >= 2 ? 'bg-cyan-500' : 'bg-gray-700'}`} />
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 2 ? 'bg-cyan-500 text-white' : 'bg-gray-700 text-gray-400'
              }`}>
                {step > 2 ? <Check className="w-5 h-5" /> : '2'}
              </div>
              <span className={`ml-2 ${step >= 2 ? 'text-white' : 'text-gray-500'}`}>Server</span>
            </div>
            <div className={`w-16 h-0.5 ${step >= 3 ? 'bg-cyan-500' : 'bg-gray-700'}`} />
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 3 ? 'bg-cyan-500 text-white' : 'bg-gray-700 text-gray-400'
              }`}>
                3
              </div>
              <span className={`ml-2 ${step >= 3 ? 'text-white' : 'text-gray-500'}`}>Airline</span>
            </div>
          </div>
        </div>

        {/* Step 1: Create Account */}
        {step === 1 && (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">Create Account</h1>
              <p className="text-gray-400">Start your aviation empire journey</p>
            </div>
            
            <div className="space-y-4 max-w-md mx-auto">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg pl-11 pr-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                {emailCheck.status === 'checking' && (
                  <div className="text-xs text-gray-500 mt-1">Checking availability...</div>
                )}
                {emailCheck.status === 'available' && (
                  <div className="text-xs text-green-500 mt-1">Available</div>
                )}
                {emailCheck.status === 'unavailable' && (
                  <div className="text-xs text-red-500 mt-1">Already taken</div>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-2 block">Nickname</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="Your nickname"
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg pl-11 pr-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                {nicknameCheck.status === 'checking' && (
                  <div className="text-xs text-gray-500 mt-1">Checking availability...</div>
                )}
                {nicknameCheck.status === 'available' && (
                  <div className="text-xs text-green-500 mt-1">Available</div>
                )}
                {nicknameCheck.status === 'unavailable' && (
                  <div className="text-xs text-red-500 mt-1">Already taken</div>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-2 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg pl-11 pr-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-2 block">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg pl-11 pr-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <Button
                onClick={handleStep1Next}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 mt-6"
              >
                Next Step
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#2a2f3e]"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-[#0f1420] text-gray-500">or continue with</span>
                </div>
              </div>

              {/* OAuth Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => handleOAuthRegister('discord')}
                  variant="outline"
                  className="bg-[#5865F2]/10 border-[#5865F2]/50 text-[#5865F2] hover:bg-[#5865F2]/20 hover:border-[#5865F2]"
                >
                  <DiscordIcon className="w-5 h-5 mr-2" />
                  Discord
                </Button>
                <Button
                  onClick={() => handleOAuthRegister('telegram')}
                  variant="outline"
                  className="bg-[#0088cc]/10 border-[#0088cc]/50 text-[#0088cc] hover:bg-[#0088cc]/20 hover:border-[#0088cc]"
                >
                  <TelegramIcon className="w-5 h-5 mr-2" />
                  Telegram
                </Button>
              </div>

              <div className="text-center pt-4">
                <button
                  onClick={() => navigate('/login')}
                  className="text-cyan-400 hover:text-cyan-300 text-sm"
                >
                  Already have an account? Sign in
                </button>
              </div>
            </div>
          </Card>
        )}

        {/* Step 2: Select Server */}
        {step === 2 && (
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
                onClick={() => setStep(1)}
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </Button>
              <Button
                onClick={handleStep2Next}
                disabled={!selectedServer}
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Step
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 3: Create Airline */}
        {step === 3 && (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">Create Your Airline</h1>
              <p className="text-gray-400">Set up your aviation company</p>
            </div>

            <div className="space-y-6">{/* Removed max-w-2xl mx-auto */}
              {/* Logo Upload */}
              <div className="flex items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-2xl bg-[#1a1f2e] border-2 border-dashed border-[#2a2f3e] flex items-center justify-center overflow-hidden">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
                    ) : (
                      <Plane className="w-12 h-12 text-gray-600" />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-sm text-gray-400 mb-2 block">Airline Logo (Optional)</label>
                  <div className="flex gap-2">
                    <label className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <div className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-3 text-gray-400 hover:border-cyan-500/50 cursor-pointer flex items-center justify-center gap-2 transition-colors">
                        <Upload className="w-5 h-5" />
                        Choose File
                      </div>
                    </label>
                    {logoPreview && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setLogo(null);
                          setLogoPreview('');
                        }}
                        className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">PNG, JPG up to 5MB. Recommended: 512x512px</p>
                </div>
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
                  {iataCheck.status === 'checking' && (
                    <div className="text-xs text-gray-500 mt-1">Checking availability...</div>
                  )}
                  {iataCheck.status === 'available' && (
                    <div className="text-xs text-green-500 mt-1">Available</div>
                  )}
                  {iataCheck.status === 'unavailable' && (
                    <div className="text-xs text-red-500 mt-1">Already taken</div>
                  )}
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
                  {icaoCheck.status === 'checking' && (
                    <div className="text-xs text-gray-500 mt-1">Checking availability...</div>
                  )}
                  {icaoCheck.status === 'available' && (
                    <div className="text-xs text-green-500 mt-1">Available</div>
                  )}
                  {icaoCheck.status === 'unavailable' && (
                    <div className="text-xs text-red-500 mt-1">Already taken</div>
                  )}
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
                        <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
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
                  onClick={() => setStep(2)}
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={handleStep3Submit}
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
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </div>
  );
}