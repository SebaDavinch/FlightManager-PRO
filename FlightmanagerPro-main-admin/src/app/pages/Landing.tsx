import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useGame } from '../contexts/GameContext';
import { usePages } from '../contexts/PagesContext';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import {
  Plane,
  Globe,
  TrendingUp,
  Users,
  BarChart3,
  Map,
  Shield,
  Zap,
  Star,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Building2,
  DollarSign,
  Route,
  Gauge,
  Trophy,
  Play,
  LogIn,
  UserPlus,
  LogOut,
  ChevronDown,
  Settings,
  User,
  Crown,
  Newspaper,
} from 'lucide-react';
import { DiscordIcon } from '../components/icons/DiscordIcon';

// Animated counter component
function AnimatedCounter({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <div ref={ref}>{prefix}{count.toLocaleString()}{suffix}</div>;
}

// Floating particles
function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-cyan-400/20 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}
    </div>
  );
}

export function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser, isLoggedIn, gameState, logoutAccount } = useGame();
  const { getNavbarPages } = usePages();
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setShowAccountMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const features = [
    {
      icon: <Plane className="w-6 h-6" />,
      title: 'Fleet Management',
      desc: 'Purchase, lease, and manage aircraft. Configure seat layouts, IFE systems, and amenities for maximum profit.',
      color: 'cyan',
    },
    {
      icon: <Route className="w-6 h-6" />,
      title: 'Route Network',
      desc: 'Build global routes with Smart Pair system. Analyze demand, competition, and optimize your network.',
      color: 'blue',
    },
    {
      icon: <DollarSign className="w-6 h-6" />,
      title: 'Financial Empire',
      desc: 'Track revenue, costs, and profits in real-time. Manage fuel hedging, staff salaries, and investments.',
      color: 'emerald',
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Alliances',
      desc: 'Form alliances with other players. Share codeshares, coordinate routes, and dominate the skies together.',
      color: 'purple',
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: 'Live World',
      desc: 'Dynamic weather, fuel prices, and world events affect your airline. Adapt to survive and thrive.',
      color: 'orange',
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      title: 'Leaderboards',
      desc: 'Compete with thousands of players worldwide. Climb the ranks and prove your airline management skills.',
      color: 'amber',
    },
  ];

  const screenshots = [
    { img: 'https://images.unsplash.com/photo-1728518278514-649c8fe6b949?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZSUyMGNvY2twaXQlMjBuaWdodCUyMGRhc2hib2FyZHxlbnwxfHx8fDE3NzIzNjg2NzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', label: 'Dashboard & Analytics' },
    { img: 'https://images.unsplash.com/photo-1758669246636-17a5f6d972ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwb3J0JTIwdGVybWluYWwlMjBtb2Rlcm4lMjBhcmNoaXRlY3R1cmV8ZW58MXx8fHwxNzcyMzUyNTk0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', label: 'Airport Operations' },
    { img: 'https://images.unsplash.com/photo-1586448911122-f74aa8e3e4b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b3JsZCUyMG1hcCUyMGFpcmxpbmUlMjByb3V0ZXMlMjBuZXR3b3JrJTIwZGFya3xlbnwxfHx8fDE3NzIzNjg2Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral', label: 'Global Route Network' },
  ];

  return (
    <div className="min-h-screen bg-[#060910] text-white overflow-x-hidden">
      {/* ===== NAVBAR ===== */}
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 bg-[#060910]/70 backdrop-blur-2xl border-b border-white/5"
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <motion.div
              className="w-9 h-9 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/25"
              whileHover={{ rotate: 12, scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <Plane className="w-5 h-5 text-white" />
            </motion.div>
            <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent hidden sm:inline">
              FM:PRO
            </span>
          </div>

          {/* Center Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {/* Static scroll links */}
            {['Features', 'Screenshots'].map((item) => (
              <button
                key={item}
                onClick={() => document.getElementById(item.toLowerCase())?.scrollIntoView({ behavior: 'smooth' })}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-all"
              >
                {item}
              </button>
            ))}
            {/* News - always static */}
            <button
              onClick={() => navigate('/news')}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-all"
            >
              News
            </button>
            {/* Dynamic pages from context */}
            {getNavbarPages().map((page) => (
              <button
                key={page.id}
                onClick={() => navigate(`/${page.slug}`)}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-all"
              >
                {page.title}
              </button>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <ThemeToggle />
              <LanguageToggle />
            </div>

            {/* Account Section */}
            {isAuthenticated && currentUser ? (
              <div className="relative" ref={accountMenuRef}>
                <motion.button
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#141927]/80 to-[#1a1f2e]/80 border border-[#1e2538] hover:border-cyan-500/30 transition-all"
                  onClick={() => setShowAccountMenu(!showAccountMenu)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Avatar */}
                  <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-cyan-500/20">
                    {isLoggedIn && gameState.airline?.logo ? (
                      gameState.airline.logo.startsWith('data:') ? (
                        <img src={gameState.airline.logo} alt="" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <span className="text-sm">{gameState.airline.logo}</span>
                      )
                    ) : (
                      <User className="w-4 h-4 text-white" />
                    )}
                  </div>

                  {/* User Info */}
                  <div className="hidden sm:block text-left">
                    <div className="text-sm text-white leading-tight">
                      {isLoggedIn && gameState.airline
                        ? gameState.airline.name
                        : currentUser.email.split('@')[0]}
                    </div>
                    <div className="text-[10px] text-gray-500 leading-tight">
                      {isLoggedIn ? `${gameState.airline?.iata} / ${gameState.airline?.icao}` : currentUser.email}
                    </div>
                  </div>

                  <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${showAccountMenu ? 'rotate-180' : ''}`} />
                </motion.button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {showAccountMenu && (
                    <motion.div
                      className="absolute right-0 top-full mt-2 w-72 bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl shadow-black/40 overflow-hidden"
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                    >
                      {/* Profile Header */}
                      <div className="p-4 border-b border-[#1e2538] bg-gradient-to-r from-cyan-500/5 to-blue-500/5">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
                            {isLoggedIn && gameState.airline?.logo ? (
                              gameState.airline.logo.startsWith('data:') ? (
                                <img src={gameState.airline.logo} alt="" className="w-full h-full object-cover rounded-xl" />
                              ) : (
                                <span className="text-xl">{gameState.airline.logo}</span>
                              )
                            ) : (
                              <User className="w-6 h-6 text-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-white truncate">
                              {isLoggedIn ? gameState.airline?.name : currentUser.email.split('@')[0]}
                            </div>
                            <div className="text-xs text-gray-500 truncate">{currentUser.email}</div>
                            {currentUser.role === 'admin' && (
                              <Badge className="mt-1 bg-red-500/10 text-red-400 border-red-500/20 border text-[10px] px-1.5 py-0">
                                <Crown className="w-2.5 h-2.5 mr-0.5" />
                                Admin
                              </Badge>
                            )}
                          </div>
                        </div>

                        {isLoggedIn && (
                          <div className="mt-3 flex items-center gap-2">
                            <div className="flex-1 bg-[#0a0d14]/60 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                              <DollarSign className="w-3.5 h-3.5 text-green-400" />
                              <span className="text-xs text-green-400 font-medium">
                                ${((gameState.cash || 10000000) / 1_000_000).toFixed(1)}M
                              </span>
                            </div>
                            <div className="flex-1 bg-[#0a0d14]/60 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                              <Plane className="w-3.5 h-3.5 text-blue-400" />
                              <span className="text-xs text-blue-400 font-medium">
                                {gameState.fleet?.length || 0} aircraft
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Menu Items */}
                      <div className="p-2">
                        {/* Profile */}
                        <button
                          onClick={() => { setShowAccountMenu(false); navigate('/account'); }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-all text-sm"
                        >
                          <User className="w-4 h-4" />
                          Profile
                        </button>

                        {/* Settings */}
                        <button
                          onClick={() => { setShowAccountMenu(false); navigate('/account-settings'); }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:bg-purple-500/10 hover:text-purple-400 transition-all text-sm"
                        >
                          <Settings className="w-4 h-4" />
                          Settings
                        </button>

                        <div className="my-1 h-px bg-[#1e2538]" />

                        {/* Play / Dashboard */}
                        {isLoggedIn ? (
                          <button
                            onClick={() => { setShowAccountMenu(false); navigate('/'); }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:bg-emerald-500/10 hover:text-emerald-400 transition-all text-sm"
                          >
                            <Gauge className="w-4 h-4" />
                            Play
                          </button>
                        ) : (
                          <button
                            onClick={() => { setShowAccountMenu(false); navigate('/login'); }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:bg-emerald-500/10 hover:text-emerald-400 transition-all text-sm"
                          >
                            <Plane className="w-4 h-4" />
                            Play
                          </button>
                        )}

                        {/* Admin Panel */}
                        {currentUser.role === 'admin' && (
                          <button
                            onClick={() => { setShowAccountMenu(false); navigate('/admin-panel'); }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm"
                          >
                            <Shield className="w-4 h-4" />
                            Admin Panel
                          </button>
                        )}

                        <div className="my-1 h-px bg-[#1e2538]" />

                        {/* Logout */}
                        <button
                          onClick={() => {
                            setShowAccountMenu(false);
                            logoutAccount();
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/login')}
                  className="text-gray-400 hover:text-white hover:bg-white/5"
                >
                  <LogIn className="w-4 h-4 mr-1.5" />
                  Sign In
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate('/register')}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20"
                >
                  <UserPlus className="w-4 h-4 mr-1.5" />
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      </motion.nav>

      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          {/* Stylized gradient art background instead of photo */}
          <div className="absolute inset-0 bg-[#060910]" />
          {/* Large cinematic airplane photo */}
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1769834628918-693863b58f68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21tZXJjaWFsJTIwYWlycGxhbmUlMjB0YWtlb2ZmJTIwZHJhbWF0aWMlMjBjbG91ZHM8ZW58MXx8fHwxNzcyMzY5MTYyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Hero background"
            className="w-full h-full object-cover opacity-40"
          />
          {/* Color overlay for artistic effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#060910]/40 via-[#060910]/50 to-[#060910]" />
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/20 via-transparent to-blue-900/20" />
          {/* Glowing orbs for art feel */}
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-cyan-500/8 rounded-full blur-[150px] pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-600/8 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-600/5 rounded-full blur-[100px] pointer-events-none" />
        </div>

        <FloatingParticles />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent, transparent 79px, #fff 79px, #fff 80px), repeating-linear-gradient(0deg, transparent, transparent 79px, #fff 79px, #fff 80px)',
          }}
        />

        <motion.div
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
          style={{ opacity: heroOpacity, scale: heroScale }}
        >
          {/* Version Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <Badge className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-4 py-1.5 text-sm gap-2">
              <Sparkles className="w-4 h-4" />
              Version 0.1 Alpha — Early Access
            </Badge>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-6 leading-[0.95] tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <span className="bg-gradient-to-r from-white via-white to-gray-400 bg-clip-text text-transparent">
              Flight Manager
            </span>
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              PRO
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            Build your aviation empire from the ground up. Manage fleets, design routes,
            form alliances, and compete with players worldwide in the most realistic
            airline management simulator.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            {isLoggedIn ? (
              <Button
                size="lg"
                onClick={() => navigate('/')}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-8 py-6 text-lg shadow-2xl shadow-cyan-500/25 rounded-xl gap-2"
              >
                <Gauge className="w-5 h-5" />
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  onClick={() => navigate('/register')}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-8 py-6 text-lg shadow-2xl shadow-cyan-500/25 rounded-xl gap-2"
                >
                  <Play className="w-5 h-5" />
                  Start Playing Free
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/login')}
                  className="border-[#1e2538] bg-white/5 hover:bg-white/10 text-gray-300 px-8 py-6 text-lg rounded-xl gap-2"
                >
                  <LogIn className="w-5 h-5" />
                  Sign In
                </Button>
              </>
            )}
          </motion.div>

          {/* Quick stats under hero */}
          <motion.div
            className="mt-16 flex flex-wrap items-center justify-center gap-8 sm:gap-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
          >
            {[
              { value: '15K+', label: 'Players' },
              { value: '5', label: 'Game Worlds' },
              { value: '250+', label: 'Aircraft Models' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown className="w-6 h-6 text-gray-600" />
        </motion.div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section id="features" className="relative py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 border mb-4 px-3 py-1">
              Game Features
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              Everything You Need to{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Rule the Skies
              </span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">
              From fleet management to global route networks, every tool you need to build
              a world-class airline.
            </p>
          </motion.div>

          {/* Features grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="bg-[#0c1018]/80 border-[#1a1f2e]/60 p-6 h-full hover:border-cyan-500/20 transition-all duration-300 group cursor-default backdrop-blur-sm">
                  <div
                    className={`w-12 h-12 rounded-xl bg-${feature.color}-500/10 border border-${feature.color}-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-${feature.color}-400`}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SCREENSHOTS SECTION ===== */}
      <section id="screenshots" className="relative py-24 sm:py-32 overflow-hidden">
        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 border mb-4 px-3 py-1">
              In-Game
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              See It in{' '}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Action
              </span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">
              Stunning visuals and detailed management tools bring your airline to life.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {screenshots.map((ss, i) => (
              <motion.div
                key={ss.label}
                className="group relative rounded-2xl overflow-hidden border border-[#1a1f2e] hover:border-cyan-500/30 transition-all"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.15 }}
                whileHover={{ y: -4 }}
              >
                <div className="aspect-video overflow-hidden">
                  <ImageWithFallback
                    src={ss.img}
                    alt={ss.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#060910] via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="text-sm font-medium text-white">{ss.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section id="stats" className="relative py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="relative bg-gradient-to-br from-[#0c1018] to-[#0f1420] border border-[#1a1f2e] rounded-3xl p-10 sm:p-16 overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            {/* Decorative glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10">
              <div className="text-center mb-12">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
                  The Numbers Speak
                </h2>
                <p className="text-gray-500">Growing community of aviation enthusiasts</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {[
                  { target: 15432, label: 'Total Players', prefix: '', suffix: '', icon: <Users className="w-5 h-5" /> },
                  { target: 3891, label: 'Online Now', prefix: '', suffix: '', icon: <Zap className="w-5 h-5" /> },
                  { target: 247, label: 'Aircraft Types', prefix: '', suffix: '+', icon: <Plane className="w-5 h-5" /> },
                  { target: 12500, label: 'Routes Created', prefix: '', suffix: '+', icon: <Globe className="w-5 h-5" /> },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mb-4">
                      {stat.icon}
                    </div>
                    <div className="text-3xl sm:text-4xl font-bold text-white mb-1">
                      <AnimatedCounter target={stat.target} prefix={stat.prefix} suffix={stat.suffix} />
                    </div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== COMMUNITY / DISCORD SECTION ===== */}
      <section className="relative py-24 sm:py-32">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            <div className="w-16 h-16 bg-[#5865F2]/10 border border-[#5865F2]/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <DiscordIcon className="w-8 h-8 text-[#5865F2]" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Join the Community
            </h2>
            <p className="text-gray-500 text-lg mb-8 max-w-xl mx-auto">
              Connect with thousands of players, share strategies, get updates, and participate
              in exclusive events on our Discord server.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="bg-[#5865F2] hover:bg-[#4752C4] text-white px-8 py-6 text-lg rounded-xl gap-2 shadow-xl shadow-[#5865F2]/20"
              >
                <DiscordIcon className="w-5 h-5" />
                Join Discord Server
              </Button>
              <div className="text-sm text-gray-600">
                <span className="text-[#5865F2] font-medium">3,200+</span> members online
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== LATEST NEWS SECTION ===== */}
      <section className="relative py-24 sm:py-32">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 border mb-4 px-3 py-1">
              Latest News
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Stay{' '}
              <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
                Updated
              </span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto text-lg">
              The latest updates, events, and announcements from the dev team.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                category: 'Update',
                categoryColor: 'blue',
                title: 'FM:PRO v0.1 Alpha — Early Access Launch',
                excerpt: 'Major update with 15 new aircraft, Smart Pair routes, and enhanced seat configuration.',
                date: 'Feb 28, 2026',
                views: '3.8K',
              },
              {
                category: 'Event',
                categoryColor: 'purple',
                title: 'Community Challenge: Longest Route Network',
                excerpt: 'Build the longest route network for exclusive rewards! Challenge ends March 15th.',
                date: 'Feb 25, 2026',
                views: '2.1K',
              },
              {
                category: 'Hotfix',
                categoryColor: 'red',
                title: 'Hotfix v0.1.1 — Critical Bug Fix',
                excerpt: 'Critical fix for revenue calculation on long-haul routes over 5000km.',
                date: 'Feb 20, 2026',
                views: '5.2K',
              },
            ].map((news, i) => (
              <motion.div
                key={news.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.1 }}
              >
                <Card
                  className="bg-[#0c1018]/80 border-[#1a1f2e]/60 p-5 h-full hover:border-orange-500/20 transition-all duration-300 cursor-pointer group"
                  onClick={() => navigate('/news')}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={`bg-${news.categoryColor}-500/10 text-${news.categoryColor}-400 border-${news.categoryColor}-500/20 border text-[10px]`}>
                      {news.category}
                    </Badge>
                    <span className="text-[10px] text-gray-600">{news.date}</span>
                  </div>
                  <h3 className="text-white font-semibold mb-2 group-hover:text-orange-400 transition-colors leading-snug">
                    {news.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-3">{news.excerpt}</p>
                  <div className="text-xs text-gray-600 flex items-center gap-1">
                    <span>{news.views} views</span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="text-center mt-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Button
              variant="outline"
              onClick={() => navigate('/news')}
              className="border-[#1e2538] bg-white/5 hover:bg-white/10 text-gray-300 gap-2"
            >
              <Newspaper className="w-4 h-4" />
              View All News
              <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="relative py-24 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/5 to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
          >
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Ready to Build Your
              <br />
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Aviation Empire?
              </span>
            </h2>
            <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">
              Join thousands of players and start your journey to becoming the world's most
              successful airline CEO.
            </p>

            {isLoggedIn ? (
              <Button
                size="lg"
                onClick={() => navigate('/')}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-10 py-6 text-lg shadow-2xl shadow-cyan-500/25 rounded-xl gap-2"
              >
                <Gauge className="w-5 h-5" />
                Go to Dashboard
              </Button>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  size="lg"
                  onClick={() => navigate('/register')}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-10 py-6 text-lg shadow-2xl shadow-cyan-500/25 rounded-xl gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Create Free Account
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/login')}
                  className="border-[#1e2538] bg-white/5 hover:bg-white/10 text-gray-300 px-8 py-6 text-lg rounded-xl gap-2"
                >
                  Already have an account?
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <div className="border-t border-[#1a1f2e]/50 max-w-7xl mx-auto">
        <Footer />
      </div>
    </div>
  );
}