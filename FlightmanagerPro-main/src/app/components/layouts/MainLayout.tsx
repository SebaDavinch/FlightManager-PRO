import { useLocation, useNavigate, Link, Outlet } from "react-router";
import { useContext, useEffect, useState } from "react";
import { GameContext } from "../../contexts/GameContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { t } from "../../locales/translations";
import { servers } from "../../data/servers";
import { 
  LayoutDashboard, 
  Plane, 
  Route, 
  ShoppingCart, 
  DollarSign, 
  Briefcase, 
  Building2, 
  Globe,
  LogOut,
  Server,
  Users,
  Trophy,
  Settings,
  Shield,
  ChevronDown,
  Newspaper,
  User,
  Earth
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { ThemeToggle } from "../ThemeToggle";
import { LanguageToggle } from "../LanguageToggle";
import { NotificationsModal } from "../NotificationsModal";
import { NewsModalDialog } from "../NewsModalDialog";
import { TurnaroundTimer } from "../TurnaroundTimer";
import { Footer } from "../Footer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const gameContext = useContext(GameContext);
  const { language } = useLanguage();
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  
  // News data - should match NewsModal
  const allNews = [
    { id: 1, isNew: true },
    { id: 2, isNew: true },
    { id: 3, isNew: false },
    { id: 4, isNew: false },
    { id: 5, isNew: false },
    { id: 6, isNew: false },
  ];
  const unreadNewsCount = allNews.filter(n => n.isNew).length;
  
  // If context is not available yet (during hot reload), show loading state
  if (!gameContext) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0e1a]">
        <div className="text-white">Loading...</div>
      </div>
    );
  }
  
  const { gameState, logout, currentUser, updateGameState } = gameContext;
  const currentServer = servers.find(s => s.id === gameState.server);
  const [liveCash, setLiveCash] = useState<number | null>(null);
  const [liveDate, setLiveDate] = useState<{ day: number; month: number; year: number } | null>(null);

  useEffect(() => {
    let mounted = true;

    const syncHeaderFromBackend = async () => {
      try {
        if (!currentUser?.id) return;
        const currentServerId = localStorage.getItem('currentServer') || '';
        const q = new URLSearchParams({ user_id: String(currentUser.id) });
        if (currentServerId) q.set('world_id', currentServerId);
        const r = await fetch(`/api/v2/dashboard?${q.toString()}`);
        if (!r.ok) return;
        const data = await r.json();
        if (!mounted) return;

        const nextCash = Number(data?.stats?.cash);
        if (Number.isFinite(nextCash)) {
          setLiveCash(nextCash);
          updateGameState({ cash: nextCash });
        }

        const y = Number(data?.world?.year);
        const m = Number(data?.world?.month);
        const d = Number(data?.world?.day);
        if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d) && y > 0 && m > 0 && d > 0) {
          const nextDate = { year: y, month: m, day: d };
          setLiveDate(nextDate);
          updateGameState({ date: nextDate });
        }
      } catch (err) {
        console.warn('Header sync failed:', err);
      }
    };

    syncHeaderFromBackend();
    const timer = setInterval(syncHeaderFromBackend, 30000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [currentUser?.id, updateGameState]);

  const formatCash = (amount: number) => {
    const absAmount = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    
    if (absAmount >= 1_000_000_000) {
      // Миллиарды: 1.5B, 10B
      return `${sign}${(absAmount / 1_000_000_000).toFixed(absAmount >= 10_000_000_000 ? 0 : 1)}B`;
    } else if (absAmount >= 1_000_000) {
      // Миллионы: 1.5M, 10M
      return `${sign}${(absAmount / 1_000_000).toFixed(absAmount >= 10_000_000 ? 0 : 1)}M`;
    } else if (absAmount >= 1_000) {
      // Тысячи: 1.5K, 10K
      return `${sign}${(absAmount / 1_000).toFixed(absAmount >= 10_000 ? 0 : 1)}K`;
    } else {
      // Меньше тысячи: 500, 999
      return `${sign}${absAmount}`;
    }
  };

  const formatDate = (date: { day: number; month: number; year: number }) => {
    return `${String(date.day).padStart(2, '0')}.${String(date.month).padStart(2, '0')}.${date.year}`;
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: t('nav.dashboard', language) },
    { path: '/fleet', icon: Plane, label: t('nav.fleet', language) },
    { path: '/routes', icon: Route, label: t('nav.routes', language) },
    { path: '/markets', icon: ShoppingCart, label: t('nav.market', language) },
    { path: '/finances', icon: DollarSign, label: t('nav.finances', language) },
    { path: '/leaderboard', icon: Trophy, label: t('nav.leaderboard', language) },
    { path: '/aircraft-explorer', icon: Briefcase, label: t('nav.explorer', language) },
    { path: '/live-world-map', icon: Globe, label: t('nav.worldMap', language) },
    { path: '/airline', icon: Building2, label: t('nav.myAirline', language) },
  ];
  const wipTabPaths = new Set(['/markets', '/airline']);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Extended Header - Responsive */}
      <header style={{ backgroundColor: 'var(--bg-card)', borderBottomColor: 'var(--border-primary)' }} className="border-b sticky top-0 z-[2000]">
        <div className="w-full px-2 sm:px-4 lg:px-6 xl:px-8 py-2 md:py-3">
          <div className="flex items-center justify-between gap-1 sm:gap-2 lg:gap-4 xl:gap-6">
            {/* Left: Logo & Airline + Navigation */}
            <div className="flex items-center gap-1 sm:gap-2 lg:gap-3 xl:gap-4 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 min-w-fit flex-shrink-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                  {gameState.airline.logo?.startsWith('data:') ? (
                    <img src={gameState.airline.logo} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-base sm:text-lg lg:text-xl">{gameState.airline.logo}</span>
                  )}
                </div>
                <div className="flex-shrink-0 min-w-0">
                  <div className="font-bold text-[10px] sm:text-xs lg:text-sm leading-tight whitespace-nowrap truncate max-w-[80px] sm:max-w-none" style={{ color: 'var(--text-primary)' }}>
                    {gameState.airline.name}
                  </div>
                  <div className="text-[9px] sm:text-xs leading-tight flex items-center gap-1 sm:gap-2" style={{ color: 'var(--text-tertiary)' }}>
                    <span>{gameState.airline.iata}</span>
                    {currentServer && (
                      <>
                        <span className="hidden sm:inline">•</span>
                        <span className="hidden sm:inline lg:inline">{currentServer.name}</span>
                      </>
                    )}
                  </div>
                </div>
                {currentUser?.nickname && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="hidden sm:flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-md flex-shrink-0 hover:bg-cyan-500/20 transition-colors cursor-pointer">
                        <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400" />
                        <span className="text-[10px] sm:text-xs font-semibold text-cyan-400 max-w-[60px] lg:max-w-none truncate">{currentUser.nickname}</span>
                        <ChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-cyan-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      align="start" 
                      className="w-56 bg-[#0f1420] border-[#1a1f2e]"
                    >
                      <DropdownMenuLabel className="text-gray-400">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-cyan-400" />
                          <span>{currentUser.nickname}</span>
                          {currentUser?.role === 'admin' && (
                            <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-gradient-to-r from-red-500 to-orange-600 text-white rounded">
                              ADMIN
                            </span>
                          )}
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-[#1a1f2e]" />
                      
                      <DropdownMenuItem 
                        onClick={() => navigate('/')}
                        className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                      >
                        <LayoutDashboard className="w-4 h-4 mr-2 text-cyan-400" />
                        {t('nav.dashboard', language)}
                      </DropdownMenuItem>
                      
                      {/* Admin Dashboard - только для администраторов */}
                      {(currentUser?.role === 'admin' || currentUser?.isAdmin) && (
                        <>
                          <DropdownMenuItem 
                            onClick={() => navigate('/admin-dashboard')}
                            className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                          >
                            <Shield className="w-4 h-4 mr-2 text-red-400" />
                            Admin Dashboard
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-[#1a1f2e]" />
                        </>
                      )}
                      
                      <DropdownMenuItem 
                        onClick={() => navigate('/profile')}
                        className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                      >
                        <User className="w-4 h-4 mr-2 text-blue-400" />
                        {t('nav.profile', language)}
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem 
                        onClick={() => navigate('/leaderboard')}
                        className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                      >
                        <Trophy className="w-4 h-4 mr-2 text-amber-400" />
                        {t('nav.leaderboard', language)}
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem 
                        onClick={() => navigate('/settings')}
                        className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                      >
                        <Settings className="w-4 h-4 mr-2 text-purple-400" />
                        {t('nav.settings', language)}
                      </DropdownMenuItem>
                      
                      <DropdownMenuSeparator className="bg-[#1a1f2e]" />
                      
                      {/* Global News */}
                      <DropdownMenuItem 
                        onClick={() => navigate('/global-news')}
                        className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                      >
                        <Newspaper className="w-4 h-4 mr-2 text-purple-400" />
                        {t('nav.globalNews', language)}
                      </DropdownMenuItem>
                      
                      {/* News - with badge */}
                      <DropdownMenuItem 
                        onClick={() => setNewsModalOpen(true)}
                        className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                      >
                        <Newspaper className="w-4 h-4 mr-2 text-orange-400" />
                        {t('nav.news', language)}
                        {unreadNewsCount > 0 && (
                          <Badge 
                            variant="destructive" 
                            className="ml-auto h-5 min-w-[20px] flex items-center justify-center text-[10px] font-bold bg-red-500 hover:bg-red-600"
                          >
                            {unreadNewsCount}
                          </Badge>
                        )}
                      </DropdownMenuItem>
                      
                      {/* Admin Panel - только для администраторов */}
                      {currentUser?.role === 'admin' && (
                        <DropdownMenuItem 
                          onClick={() => navigate('/admin')}
                          className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white"
                        >
                          <Shield className="w-4 h-4 mr-2 text-red-400" />
                          {t('nav.adminPanel', language)}
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator className="bg-[#1a1f2e]" />
                      
                      <DropdownMenuItem 
                        onClick={handleLogout}
                        className="cursor-pointer text-red-400 hover:text-red-300 hover:bg-red-500/10 focus:bg-red-500/10 focus:text-red-300"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        {t('nav.logout', language)}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* Navigation - скрываем на очень маленьких экранах */}
              <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 xl:gap-1.5 overflow-x-auto scrollbar-hide flex-1 min-w-0">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`
                        flex items-center gap-1 lg:gap-1.5 xl:gap-2 px-1.5 lg:px-2 xl:px-3 py-1.5 lg:py-2 xl:py-2.5 rounded-lg transition-all text-[10px] lg:text-xs xl:text-sm font-medium whitespace-nowrap flex-shrink-0
                        ${isActive 
                          ? 'bg-cyan-500/10 text-cyan-400' 
                          : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                        }
                      `}
                    >
                      <Icon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                      <span className="hidden lg:inline xl:inline">
                        {item.label}
                        {wipTabPaths.has(item.path) ? ' ★' : ''}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right: Compact Stats & Controls */}
            <div className="flex items-center gap-1 sm:gap-2 lg:gap-3 xl:gap-4 justify-end flex-shrink-0">
              <div className="flex items-center gap-1 lg:gap-1.5 text-[10px] sm:text-xs lg:text-sm">
                <DollarSign className="w-3 h-3 sm:w-3.5 sm:h-3.5 lg:w-4 lg:h-4 text-green-500" />
                <span className="font-bold text-green-500 whitespace-nowrap">{formatCash(liveCash ?? gameState.cash)}</span>
              </div>

              <div className="hidden md:block w-px h-4 sm:h-5 lg:h-6 bg-gray-700"></div>

              <div className="hidden md:block text-[10px] lg:text-xs font-medium text-blue-400 whitespace-nowrap">
                {formatDate(liveDate ?? gameState.date)}
              </div>

              <div className="hidden lg:block w-px h-6 bg-gray-700"></div>

              <div className="hidden lg:block">
                <TurnaroundTimer />
              </div>

              <div className="hidden md:block w-px h-4 sm:h-5 lg:h-6 bg-gray-700"></div>

              <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
                <ThemeToggle />
                <LanguageToggle />
              </div>
              <NotificationsModal />
              
              <div className="hidden sm:block w-px h-4 sm:h-5 lg:h-6 bg-gray-700"></div>
              
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="gap-1 sm:gap-1.5 text-gray-400 hover:text-red-400 p-1 sm:p-2"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6 max-w-[1920px]">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
      
      {/* News Modal */}
      <NewsModalDialog open={newsModalOpen} onOpenChange={setNewsModalOpen} />
    </div>
  );
}