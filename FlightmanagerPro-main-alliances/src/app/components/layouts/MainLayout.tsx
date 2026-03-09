import { useLocation, useNavigate, Link, Outlet } from "react-router";
import { useContext, useState, useRef, useEffect, useCallback } from "react";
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
  Users,
  Settings,
  Shield,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  User,
  Play,
  Menu,
  BookOpen,
} from "lucide-react";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import { NavCarousel } from "../NavCarousel";

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const gameContext = useContext(GameContext);
  const { language } = useLanguage();
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  if (!gameContext) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0e1a]">
        <div className="text-white">Loading...</div>
      </div>
    );
  }
  
  const { gameState, logout, currentUser } = gameContext;
  const currentServer = servers.find(s => s.id === gameState.server);
  const fleetCount = (gameState.fleet || []).length;

  const formatCash = (amount: number) => {
    const absAmount = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (absAmount >= 1_000_000_000) {
      return `${sign}${(absAmount / 1_000_000_000).toFixed(absAmount >= 10_000_000_000 ? 0 : 1)}B`;
    } else if (absAmount >= 1_000_000) {
      return `${sign}${(absAmount / 1_000_000).toFixed(absAmount >= 10_000_000 ? 0 : 1)}M`;
    } else if (absAmount >= 1_000) {
      return `${sign}${(absAmount / 1_000).toFixed(absAmount >= 10_000 ? 0 : 1)}K`;
    } else {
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
    { path: '/alliances', icon: Users, label: t('nav.alliance', language) },
    { path: '/aircraft-explorer', icon: Briefcase, label: t('nav.explorer', language) },
    { path: '/live-world-map', icon: Globe, label: t('nav.worldMap', language) },
    { path: '/airline', icon: Building2, label: t('nav.myAirline', language) },
    { path: '/wiki', icon: BookOpen, label: t('nav.wiki', language) },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleMobileNav = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Header */}
      <header style={{ backgroundColor: 'var(--bg-card)', borderBottomColor: 'var(--border-primary)' }} className="border-b sticky top-0 z-[2000]">
        <div className="w-full px-2 sm:px-4 lg:px-6 xl:px-8 py-2 md:py-3">
          <div className="flex items-center justify-between gap-1 sm:gap-2 lg:gap-4 xl:gap-6">

            {/* Left side */}
            <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 flex-1 min-w-0">

              {/* Mobile hamburger */}
              <button 
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg bg-[#0f1420]/50 border border-cyan-900/30 hover:border-cyan-500/50 hover:bg-cyan-950/30 transition-all flex-shrink-0"
              >
                <Menu className="w-5 h-5 text-cyan-400" />
              </button>

              {/* 1) Airline Info - static block */}
              <div className="flex items-center gap-3 px-1 flex-shrink-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0 shadow-lg shadow-blue-900/20">
                  {gameState.airline.logo?.startsWith('data:') ? (
                    <img src={gameState.airline.logo} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-lg sm:text-xl">{gameState.airline.logo}</span>
                  )}
                </div>
                <div className="hidden sm:flex flex-col text-left min-w-0">
                  <span className="font-bold text-sm text-white truncate max-w-[140px] lg:max-w-[180px] leading-tight drop-shadow-md">
                    {gameState.airline.name}
                  </span>
                  <span className="text-[11px] text-gray-400 font-medium leading-tight mt-0.5">
                    {gameState.airline.iata} &middot; {currentServer?.name || 'Server'}
                  </span>
                </div>
              </div>

              {/* 2) User Dropdown - nickname trigger */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1.5 px-2 py-1.5 bg-[#0f1420]/50 border border-cyan-900/30 rounded-lg hover:border-cyan-500/50 hover:bg-cyan-950/30 transition-all cursor-pointer flex-shrink-0 h-9 ml-1 sm:ml-2">
                    <Users className="w-4 h-4 text-cyan-400" />
                    <span className="hidden xl:block text-sm font-medium text-cyan-400 truncate max-w-[100px]">
                      {currentUser?.nickname || currentUser?.email?.split('@')[0] || 'Player'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-cyan-400/50" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent 
                  align="start" 
                  sideOffset={8}
                  className="w-64 bg-[#0f1420] border-[#1a1f2e] rounded-xl p-0 overflow-hidden"
                >
                  {/* Profile header inside dropdown */}
                  <div className="p-4 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/20">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-white truncate">
                          {currentUser?.nickname || currentUser?.email?.split('@')[0] || 'Player'}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {currentUser?.email || 'player@fmpro.dev'}
                        </div>
                      </div>
                      {currentUser?.role === 'admin' && (
                        <span className="px-1.5 py-0.5 text-[9px] font-bold bg-gradient-to-r from-red-500 to-orange-600 text-white rounded flex-shrink-0">
                          ADMIN
                        </span>
                      )}
                    </div>
                  </div>

                  <DropdownMenuSeparator className="bg-[#1a1f2e] m-0" />

                  <div className="p-1.5">
                    <DropdownMenuItem 
                      onClick={() => navigate('/profile')}
                      className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white rounded-lg px-3 py-2.5"
                    >
                      <User className="w-4 h-4 mr-3 text-gray-500" />
                      Profile
                    </DropdownMenuItem>

                    <DropdownMenuItem 
                      onClick={() => navigate('/settings')}
                      className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white rounded-lg px-3 py-2.5"
                    >
                      <Settings className="w-4 h-4 mr-3 text-gray-500" />
                      Settings
                    </DropdownMenuItem>

                    {(currentUser?.role === 'admin' || currentUser?.isAdmin) && (
                      <DropdownMenuItem 
                        onClick={() => navigate('/admin-panel')}
                        className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white rounded-lg px-3 py-2.5"
                      >
                        <Shield className="w-4 h-4 mr-3 text-red-400" />
                        Admin Panel
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator className="bg-[#1a1f2e] my-1" />

                    <DropdownMenuItem 
                      onClick={() => navigate('/')}
                      className="cursor-pointer text-gray-300 hover:text-white hover:bg-[#1a1f2e] focus:bg-[#1a1f2e] focus:text-white rounded-lg px-3 py-2.5"
                    >
                      <Play className="w-4 h-4 mr-3 text-gray-500" />
                      Play
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-[#1a1f2e] my-1" />

                    <DropdownMenuItem 
                      onClick={handleLogout}
                      className="cursor-pointer text-gray-400 hover:text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 focus:text-red-400 rounded-lg px-3 py-2.5"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sign Out
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* 3) Navigation - desktop only with scroll arrows */}
              <NavCarousel navItems={navItems} currentPath={location.pathname} />
            </div>

            {/* Right side: Stats & Controls */}
            <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2 xl:gap-3 justify-end flex-shrink-0">
              <div className="flex items-center gap-1 lg:gap-1.5 text-[10px] sm:text-xs lg:text-sm">
                <DollarSign className="w-3 h-3 sm:w-3.5 sm:h-3.5 lg:w-4 lg:h-4 text-green-500" />
                <span className="font-bold text-green-500 whitespace-nowrap">{formatCash(gameState.cash)}</span>
              </div>

              <div className="hidden sm:block w-px h-5 lg:h-6 bg-gray-700" />

              <div className="hidden sm:block text-[10px] lg:text-xs font-medium text-blue-400 whitespace-nowrap">
                {formatDate(gameState.date)}
              </div>

              <div className="hidden lg:block w-px h-5 bg-gray-700" />

              <div className="hidden lg:block">
                <TurnaroundTimer />
              </div>

              <div className="hidden lg:block w-px h-5 bg-gray-700" />

              <div className="hidden lg:flex items-center gap-1 xl:gap-1.5">
                <ThemeToggle />
                <LanguageToggle />
              </div>
              <NotificationsModal />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-[280px] sm:w-[320px] bg-[#0a0e1a] border-[#1a1f2e] p-0">
          <SheetHeader className="p-4 pb-2 border-b border-[#1a1f2e]">
            <SheetTitle className="text-white flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                {gameState.airline.logo?.startsWith('data:') ? (
                  <img src={gameState.airline.logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-lg">{gameState.airline.logo}</span>
                )}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm text-white truncate">{gameState.airline.name}</div>
                <div className="text-[11px] text-gray-400 font-medium">{gameState.airline.iata} &middot; {currentServer?.name || 'Server'}</div>
              </div>
            </SheetTitle>
          </SheetHeader>

          {/* Mobile stats bar */}
          <div className="px-4 py-3 border-b border-[#1a1f2e] flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs">
              <DollarSign className="w-3.5 h-3.5 text-green-500" />
              <span className="font-bold text-green-500">{formatCash(gameState.cash)}</span>
            </div>
            <div className="text-[11px] font-medium text-blue-400">
              {formatDate(gameState.date)}
            </div>
          </div>

          {/* Nav items */}
          <nav className="flex-1 overflow-y-auto py-2 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <button
                  key={item.path}
                  onClick={() => handleMobileNav(item.path)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium mb-0.5
                    ${isActive 
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                      : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
                    }
                  `}
                >
                  <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Mobile controls footer */}
          <div className="p-3 border-t border-[#1a1f2e] space-y-2">
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <LanguageToggle />
            </div>
            <button
              onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="w-full px-3 sm:px-4 md:px-6 py-4 md:py-6 mx-auto max-w-[1920px]">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
      
      {/* News Modal */}
      <NewsModalDialog open={newsModalOpen} onOpenChange={setNewsModalOpen} />
    </div>
  );
}