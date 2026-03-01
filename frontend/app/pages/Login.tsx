import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useGame } from '../contexts/GameContext';
import { useLanguage } from '../contexts/LanguageContext';
import { servers } from '../data/servers';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Mail, Lock, AlertCircle, Plane, Building2, Calendar, Trash2, LogIn, Users, Server, Package, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { DiscordIcon } from '../components/icons/DiscordIcon';
import { TelegramIcon } from '../components/icons/TelegramIcon';
import { GoogleIcon } from '../components/icons/GoogleIcon';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Footer } from '../components/Footer';

interface SavedAirline {
  email: string;
  airline: {
    name: string;
    iata: string;
    icao: string;
    logo: string | null;
    hubAirport?: string;
  };
  serverId: string;
  id: string;
}

export function Login() {
  const navigate = useNavigate();
  const { login, authenticate, isAuthenticated, currentUser, logoutAccount, setCurrentUser } = useGame();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [savedAirlines, setSavedAirlines] = useState<SavedAirline[]>([]);
  const [userAirlines, setUserAirlines] = useState<SavedAirline[]>([]);

  useEffect(() => {
    // Load saved airlines from localStorage
    const savedAirlinesStr = localStorage.getItem('savedAirlines');
    if (savedAirlinesStr) {
      try {
        const airlines = JSON.parse(savedAirlinesStr);
        setSavedAirlines(airlines);
      } catch (err) {
        console.error('Failed to parse saved airlines', err);
      }
    }
  }, []);

  useEffect(() => {
    // If already authenticated, show user's airlines
    if (isAuthenticated) {
      const userEmails = localStorage.getItem('currentUser');
      if (userEmails) {
        try {
          const user = JSON.parse(userEmails);
          const airlines = savedAirlines.filter(a => a.email === user.email);
          setUserAirlines(airlines);
        } catch (err) {
          console.error('Failed to load user airlines', err);
        }
      }
    }
  }, [isAuthenticated, savedAirlines]);

  const handleLogin = () => {
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    // Try backend authentication first
    (async () => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (res.ok) {
          // Backend authenticated — fetch dashboard to get nickname and airline
          try {
            const dashRes = await fetch(`/api/dashboard?email=${encodeURIComponent(email)}`);
            if (dashRes.ok) {
              const dash = await dashRes.json();
              const nicknameFromServer = dash.user && dash.user.nickname ? dash.user.nickname : undefined;
              const user = { email, nickname: nicknameFromServer, registeredDate: new Date().toISOString() };
              setCurrentUser(user);
              // Persist saved airline if provided
              if (dash.airline) {
                const savedAirlinesStr = localStorage.getItem('savedAirlines');
                const savedAirlines = savedAirlinesStr ? JSON.parse(savedAirlinesStr) : [];
                const pbAir = dash.airline;
                const airlineEntry = {
                  id: pbAir.id || Date.now().toString(),
                  email,
                  serverId: pbAir.serverId || pbAir.world || '',
                  airline: {
                    name: pbAir.name || (pbAir.airline && pbAir.airline.name) || '',
                    iata: (pbAir.iata || pbAir.iata_code || (pbAir.airline && pbAir.airline.iata) || '').toUpperCase(),
                    icao: (pbAir.icao || pbAir.icao_code || (pbAir.airline && pbAir.airline.icao) || '').toUpperCase(),
                    logo: pbAir.logo_url || pbAir.logo || (pbAir.airline && pbAir.airline.logo) || null,
                    hubAirport: pbAir.headquarters || (pbAir.airline && pbAir.airline.hubAirport) || null,
                    hubAirportId: pbAir.headquartersId || null,
                  }
                };
                const existsIdx = savedAirlines.findIndex((a: any) => a.email === email && a.serverId === airlineEntry.serverId);
                if (existsIdx >= 0) savedAirlines[existsIdx] = airlineEntry; else savedAirlines.push(airlineEntry);
                localStorage.setItem('savedAirlines', JSON.stringify(savedAirlines));
                setSavedAirlines(savedAirlines);
                setUserAirlines(savedAirlines.filter(a => a.email === email));
              }
            } else {
              // no dashboard info, still set basic user
              setCurrentUser({ email, nickname: undefined, registeredDate: new Date().toISOString() });
            }
          } catch (err) {
            setCurrentUser({ email, nickname: undefined, registeredDate: new Date().toISOString() });
          }
        } else {
          // fallback to local authentication
          const success = authenticate(email, password);
          if (!success) {
            toast.error('Invalid email or password');
            return;
          }
        }
      } catch (err) {
        // network or backend error — fallback to local auth
        const success = authenticate(email, password);
        if (!success) {
          toast.error('Invalid email or password');
          return;
        }
      }

      // Load user's airlines
      const airlines = savedAirlines.filter(a => a.email === email);
      setUserAirlines(airlines);
      toast.success('Authenticated! Please select an airline.');
    })();
  };

  const handleQuickLogin = (airline: SavedAirline) => {
    // Create airline data with logo
    const airlineData = {
      ...airline.airline,
      logo: airline.airline.logo || '✈️',
    };
    
    login(airline.serverId, airlineData);
    toast.success(`Welcome back to ${airline.airline.name}!`);
    navigate('/');
  };

  const handleDeleteAirline = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedAirlines = savedAirlines.filter(a => a.id !== id);
    setSavedAirlines(updatedAirlines);
    localStorage.setItem('savedAirlines', JSON.stringify(updatedAirlines));
    toast.info('Airline deleted');
  };

  const handleOAuthLogin = (provider: 'discord' | 'telegram' | 'google') => {
    // Mock OAuth login
    toast.info(`Redirecting to ${provider.charAt(0).toUpperCase() + provider.slice(1)}...`);
    
    // Simulate OAuth success after 1.5 seconds
    setTimeout(() => {
      const mockEmail = `user@${provider}.com`;
      const mockAirline = {
        name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} Airways`,
        iata: provider === 'discord' ? 'DA' : 'TA',
        icao: provider === 'discord' ? 'DIS' : 'TEL',
        logo: '',
        hubAirport: 'JFK',
      };

      // Save account if not exists
      const savedAccounts = localStorage.getItem('accounts');
      let accounts = [];
      if (savedAccounts) {
        accounts = JSON.parse(savedAccounts);
      }
      
      const existingAccount = accounts.find((acc: any) => acc.email === mockEmail);
      if (!existingAccount) {
        accounts.push({
          email: mockEmail,
          password: 'oauth',
          registeredDate: new Date().toISOString(),
        });
        localStorage.setItem('accounts', JSON.stringify(accounts));
      }

      // Authenticate
      authenticate(mockEmail, 'oauth');

      // Check if airline exists
      const existingAirline = savedAirlines.find(a => a.email === mockEmail);
      if (existingAirline) {
        login(existingAirline.serverId, existingAirline.airline);
        toast.success(`Welcome back to ${existingAirline.airline.name}!`);
        navigate('/');
      } else {
        // Redirect to create airline
        toast.success('Account linked! Please create your airline.');
        navigate('/create-airline');
      }
    }, 1500);
  };

  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#1a1f2e] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-40" style={{
        backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 59px, #191f35 59px, #191f35 60px), repeating-linear-gradient(0deg, transparent, transparent 59px, #191f35 59px, #191f35 60px)`
      }}></div>
      
      {/* Top Right Controls */}
      <div className="absolute top-6 right-6 flex gap-3 z-10">
        <ThemeToggle />
        <LanguageToggle />
      </div>

      {/* Main Content */}
      <div className="w-full max-w-6xl relative z-10">
        {/* Logo and Tagline */}
        <div className="text-center mb-10 -mt-2">
          <div className="flex items-center justify-center gap-4 mb-3">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Plane className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent leading-tight">
              Flight Manager: PRO
            </h1>
          </div>
          <p className="text-lg text-gray-400 font-medium leading-relaxed">Manage the Aviation World</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Login Form */}
          <Card className="bg-gradient-to-br from-[#0f1420]/90 via-[#1a1f2e]/90 to-[#0f1420]/90 border-[#1a1f2e] backdrop-blur-lg p-8">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">
                      {isAuthenticated && currentUser 
                        ? `Welcome Back, ${currentUser.nickname || currentUser.email.split('@')[0]}!`
                        : 'Sign In'
                      }
                  </h1>
                </div>
              </div>
            </div>

            {!isAuthenticated ? (
              <>
                {/* Email Input */}
                <div className="space-y-2 mb-4">
                  <label className="text-sm text-gray-300 font-medium">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full bg-[#0a0d14] border border-[#1a1f2e] rounded-xl px-12 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-2 mb-5">
                  <label className="text-sm text-gray-300 font-medium">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full bg-[#0a0d14] border border-[#1a1f2e] rounded-xl px-12 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    />
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between mb-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#1a1f2e] bg-[#0a0d14] text-cyan-600 focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
                    />
                    <span className="text-sm text-gray-400">Remember me</span>
                  </label>
                  <button className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
                    Forgot password?
                  </button>
                </div>

                {/* Sign In Button */}
                <Button
                  onClick={handleLogin}
                  className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-cyan-500/20 transition-all"
                >
                  <Plane className="w-5 h-5 mr-2" />
                  Sign In
                </Button>

                {/* Divider */}
                <div className="my-6 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#1a1f2e] to-transparent"></div>
                  <span className="text-sm text-gray-500">or continue with</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#1a1f2e] to-transparent"></div>
                </div>

                {/* OAuth Buttons */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <Button
                    variant="outline"
                    onClick={() => handleOAuthLogin('discord')}
                    className="border-[#1a1f2e] bg-[#0a0d14] hover:bg-[#5865F2]/10 hover:border-[#5865F2] text-white transition-all"
                  >
                    <DiscordIcon className="w-5 h-5 mr-2" />
                    Discord
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleOAuthLogin('telegram')}
                    className="border-[#1a1f2e] bg-[#0a0d14] hover:bg-[#0088cc]/10 hover:border-[#0088cc] text-white transition-all"
                  >
                    <TelegramIcon className="w-5 h-5 mr-2" />
                    Telegram
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleOAuthLogin('google')}
                    className="border-[#1a1f2e] bg-[#0a0d14] hover:bg-[#DB4437]/10 hover:border-[#DB4437] text-white transition-all"
                  >
                    <GoogleIcon className="w-5 h-5 mr-2" />
                    Google
                  </Button>
                </div>

                {/* Divider */}
                <div className="my-6 flex items-center gap-4">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#1a1f2e] to-transparent"></div>
                  <span className="text-sm text-gray-500">or</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#1a1f2e] to-transparent"></div>
                </div>

                {/* Create Account Button */}
                <Button
                  variant="outline"
                  onClick={() => navigate('/register')}
                  className="w-full border-cyan-500/30 bg-cyan-500/5 hover:bg-cyan-500/10 text-cyan-400 transition-all"
                >
                  <Building2 className="w-5 h-5 mr-2" />
                  Create New Account
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Authenticated!</h3>
                <p className="text-gray-400 mb-6">Select an airline to continue →</p>
                
                {/* Logout Button */}
                <Button
                  variant="outline"
                  onClick={() => {
                    logoutAccount();
                    setUserAirlines([]);
                    toast.info('Logged out successfully');
                  }}
                  className="border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-400 transition-all"
                >
                  <LogOut className="w-5 h-5 mr-2" />
                  Logout from Account
                </Button>
              </div>
            )}
          </Card>

          {/* Right Column - Your Airlines */}
          <Card className="bg-gradient-to-br from-[#0f1420]/90 via-[#1a1f2e]/90 to-[#0f1420]/90 border-[#1a1f2e] backdrop-blur-lg p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-1">Your Airlines</h2>
              <p className="text-sm text-gray-400">
                {isAuthenticated 
                  ? 'Select an airline to quick login' 
                  : 'Sign in to see your airlines'}
              </p>
            </div>

            {isAuthenticated && userAirlines.length > 0 ? (
              <div className="space-y-3 mb-6">
                {userAirlines.map((airline) => {
                  const server = servers.find(s => s.id === airline.serverId);
                  return (
                    <Card
                      key={airline.id}
                      className="bg-gradient-to-br from-[#0a0d14] to-[#0f1420] border-[#1a1f2e] p-4 hover:border-cyan-500/40 transition-all cursor-pointer group"
                      onClick={() => handleQuickLogin(airline)}
                    >
                      <div className="flex items-center gap-4">
                        {/* Logo */}
                        <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20 shrink-0">
                          {airline.airline.logo ? (
                            airline.airline.logo.startsWith('data:') ? (
                              <img src={airline.airline.logo} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                            ) : (
                              <span className="text-3xl">{airline.airline.logo}</span>
                            )
                          ) : (
                            <Plane className="w-8 h-8 text-white" />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-white truncate">{airline.airline.name}</h3>
                            <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 text-xs">
                              {server?.name || 'N4'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-400">
                            <div className="flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>ICAO: {airline.airline.icao}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Plane className="w-3.5 h-3.5" />
                              <span>{airline.airline.hubAirport || 'JFK'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{server?.startYear || 2024}</span>
                            </div>
                          </div>
                        </div>

                        {/* Quick Login Button */}
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-lg shadow-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <LogIn className="w-4 h-4 mr-1" />
                          Quick Login
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 mb-6">
                <div className="w-16 h-16 bg-[#1a1f2e] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plane className="w-8 h-8 text-gray-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-400 mb-2">No Airlines Yet</h3>
                <p className="text-sm text-gray-500">
                  {isAuthenticated 
                    ? 'Create your first airline to get started' 
                    : 'Sign in to see your saved airlines'}
                </p>
              </div>
            )}

            {/* Create Another Airline */}
            <Button
              variant="outline"
              onClick={() => navigate('/create-airline')}
              disabled={!isAuthenticated}
              className="w-full border-cyan-500/30 bg-cyan-500/5 hover:bg-cyan-500/10 text-cyan-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plane className="w-5 h-5 mr-2" />
              Create Another Airline
            </Button>
          </Card>
        </div>

        {/* Footer */}
        <Footer className="mt-8" />
      </div>
    </div>
  );
}