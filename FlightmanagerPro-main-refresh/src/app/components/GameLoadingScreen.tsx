import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plane,
  Database,
  Globe,
  BarChart3,
  Shield,
  Cloud,
  Radio,
  MapPin,
  Fuel,
  Users,
  Layers,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface LoadingStage {
  id: string;
  label: string;
  icon: any;
  duration: number; // ms
  detail: string;
}

const loadingStages: LoadingStage[] = [
  { id: 'auth', label: 'Authenticating', icon: Shield, duration: 600, detail: 'Verifying session token...' },
  { id: 'world', label: 'Connecting to Server', icon: Globe, duration: 900, detail: 'Establishing WebSocket connection...' },
  { id: 'db', label: 'Loading Game Data', icon: Database, duration: 1100, detail: 'Syncing airline database...' },
  { id: 'fleet', label: 'Loading Fleet', icon: Plane, duration: 700, detail: 'Fetching aircraft status...' },
  { id: 'routes', label: 'Building Route Network', icon: MapPin, duration: 800, detail: 'Calculating route profitability...' },
  { id: 'weather', label: 'Weather Systems', icon: Cloud, duration: 500, detail: 'Processing METAR/TAF data...' },
  { id: 'fuel', label: 'Fuel Markets', icon: Fuel, duration: 400, detail: 'Loading fuel price indices...' },
  { id: 'players', label: 'Player Data', icon: Users, duration: 600, detail: 'Synchronizing leaderboards...' },
  { id: 'ui', label: 'Preparing Interface', icon: Layers, duration: 500, detail: 'Rendering dashboard modules...' },
  { id: 'done', label: 'Ready', icon: CheckCircle2, duration: 400, detail: 'Launching Flight Manager: PRO...' },
];

const tips = [
  { tip: 'Diversify your fleet with both narrow-body and wide-body aircraft to maximize route coverage.', category: 'Fleet' },
  { tip: 'Monitor fuel prices regularly — hedging at the right time can save millions.', category: 'Finance' },
  { tip: 'High-demand routes with low competition yield the best profit margins.', category: 'Routes' },
  { tip: 'Join an alliance early — codeshare agreements boost passenger numbers significantly.', category: 'Alliance' },
  { tip: 'Keep aircraft utilization above 80% to maximize return on investment.', category: 'Fleet' },
  { tip: 'Weather events can disrupt routes — always have backup schedules ready.', category: 'Operations' },
  { tip: 'Invest in IFE systems for long-haul flights — passengers pay premium for entertainment.', category: 'Service' },
  { tip: 'Reputation above 90 unlocks exclusive aircraft deals and premium routes.', category: 'Strategy' },
  { tip: 'Smart Pair routes share turnaround slots — use them to reduce idle aircraft time.', category: 'Routes' },
  { tip: 'Check the leaderboard to scout competitors before expanding into new markets.', category: 'Strategy' },
  { tip: 'Regional jets are perfect for feeder routes to your main hub.', category: 'Fleet' },
  { tip: 'Cargo operations can supplement passenger revenue on underperforming routes.', category: 'Finance' },
];

interface GameLoadingScreenProps {
  airlineName?: string;
  airlineLogo?: string;
  serverName?: string;
  onComplete: () => void;
}

export function GameLoadingScreen({ airlineName, airlineLogo, serverName, onComplete }: GameLoadingScreenProps) {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentTip, setCurrentTip] = useState(() => tips[Math.floor(Math.random() * tips.length)]);
  const [fadeOut, setFadeOut] = useState(false);
  const completedRef = useRef(false);

  const totalDuration = loadingStages.reduce((sum, s) => sum + s.duration, 0);

  // Rotate tips
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip(tips[Math.floor(Math.random() * tips.length)]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Progress through stages
  useEffect(() => {
    if (currentStageIndex >= loadingStages.length || completedRef.current) return;

    const stage = loadingStages[currentStageIndex];
    const stepTime = 30;
    const steps = stage.duration / stepTime;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = Math.min((currentStep / steps) * 100, 100);
      setStageProgress(progress);

      // Calculate overall progress
      const completedDuration = loadingStages
        .slice(0, currentStageIndex)
        .reduce((sum, s) => sum + s.duration, 0);
      const currentProgress = (stage.duration * progress) / 100;
      setOverallProgress(((completedDuration + currentProgress) / totalDuration) * 100);

      if (currentStep >= steps) {
        clearInterval(interval);
        setCompletedStages(prev => [...prev, stage.id]);
        setStageProgress(0);

        if (currentStageIndex < loadingStages.length - 1) {
          setTimeout(() => setCurrentStageIndex(prev => prev + 1), 100);
        } else {
          // All done
          setOverallProgress(100);
          completedRef.current = true;
          setTimeout(() => {
            setFadeOut(true);
            setTimeout(onComplete, 600);
          }, 500);
        }
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [currentStageIndex]);

  const currentStage = loadingStages[currentStageIndex];
  const StageIcon = currentStage?.icon || CheckCircle2;

  return (
    <AnimatePresence>
      {!fadeOut && (
        <motion.div
          className="fixed inset-0 z-[9999] bg-[#060910] flex flex-col items-center justify-center overflow-hidden"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Background effects */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Grid */}
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, transparent, transparent 59px, rgba(6,182,212,0.3) 59px, rgba(6,182,212,0.3) 60px), repeating-linear-gradient(0deg, transparent, transparent 59px, rgba(6,182,212,0.3) 59px, rgba(6,182,212,0.3) 60px)',
              }}
            />

            {/* Glow orbs */}
            <motion.div
              className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-cyan-500/[0.07] rounded-full blur-[150px]"
              animate={{ scale: [1, 1.2, 1], opacity: [0.07, 0.12, 0.07] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-blue-600/[0.06] rounded-full blur-[120px]"
              animate={{ scale: [1.1, 0.9, 1.1], opacity: [0.06, 0.1, 0.06] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            />
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-purple-600/[0.04] rounded-full blur-[100px]"
              animate={{ scale: [0.8, 1.3, 0.8] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            />

            {/* Flying particles */}
            {Array.from({ length: 30 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-px h-px rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  background: i % 3 === 0 ? '#06b6d4' : i % 3 === 1 ? '#3b82f6' : '#a855f7',
                  boxShadow: `0 0 ${4 + Math.random() * 6}px ${i % 3 === 0 ? '#06b6d4' : i % 3 === 1 ? '#3b82f6' : '#a855f7'}`,
                }}
                animate={{
                  y: [0, -(20 + Math.random() * 40), 0],
                  x: [0, (Math.random() - 0.5) * 30, 0],
                  opacity: [0, 0.8, 0],
                  scale: [0, 1.5, 0],
                }}
                transition={{
                  duration: 3 + Math.random() * 4,
                  repeat: Infinity,
                  delay: Math.random() * 5,
                  ease: 'easeInOut',
                }}
              />
            ))}

            {/* Animated flight path line */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.08]" preserveAspectRatio="none">
              <motion.path
                d="M 0 60% Q 25% 40%, 50% 50% T 100% 35%"
                fill="none"
                stroke="url(#pathGradient)"
                strokeWidth="1.5"
                strokeDasharray="8 6"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 4, ease: 'easeInOut' }}
              />
              <defs>
                <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
                  <stop offset="30%" stopColor="#06b6d4" />
                  <stop offset="70%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Main content */}
          <div className="relative z-10 flex flex-col items-center max-w-lg w-full px-6">
            {/* Logo & Title */}
            <motion.div
              className="mb-10 text-center"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Animated airplane logo */}
              <div className="relative mb-6">
                <motion.div
                  className="w-20 h-20 mx-auto relative"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {/* Outer ring */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl border-2 border-cyan-500/30"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    style={{ borderRadius: '24px' }}
                  />
                  {/* Inner glow */}
                  <div className="absolute inset-1 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-purple-600/20 rounded-xl backdrop-blur-sm" />
                  {/* Logo content */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    {airlineLogo ? (
                      airlineLogo.startsWith('data:') ? (
                        <img src={airlineLogo} alt="" className="w-12 h-12 object-cover rounded-lg" />
                      ) : (
                        <span className="text-3xl">{airlineLogo}</span>
                      )
                    ) : (
                      <Plane className="w-8 h-8 text-cyan-400" />
                    )}
                  </div>
                  {/* Pulse ring */}
                  <motion.div
                    className="absolute -inset-2 rounded-3xl border border-cyan-500/20"
                    animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  />
                </motion.div>

                {/* Orbiting dot */}
                <motion.div
                  className="absolute w-2 h-2 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50"
                  style={{ top: '50%', left: '50%' }}
                  animate={{
                    x: [40, 0, -40, 0, 40],
                    y: [0, -40, 0, 40, 0],
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                />
              </div>

              <h1 className="text-2xl font-bold text-white mb-1">
                Flight Manager<span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">: PRO</span>
              </h1>
              <p className="text-xs text-gray-600">v0.1 Alpha</p>

              {/* Airline & Server info */}
              {(airlineName || serverName) && (
                <motion.div
                  className="mt-4 flex items-center justify-center gap-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {airlineName && (
                    <span className="text-sm text-gray-400 bg-[#0f1420] border border-[#1a1f2e] rounded-lg px-3 py-1.5">
                      {airlineName}
                    </span>
                  )}
                  {serverName && (
                    <span className="text-xs text-cyan-400/70 bg-cyan-500/5 border border-cyan-500/15 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                      <Radio className="w-3 h-3" />
                      {serverName}
                    </span>
                  )}
                </motion.div>
              )}
            </motion.div>

            {/* Current stage display */}
            <motion.div
              className="w-full mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <motion.div
                  key={currentStage?.id}
                  className="w-10 h-10 bg-gradient-to-br from-cyan-500/15 to-blue-600/15 border border-cyan-500/25 rounded-xl flex items-center justify-center"
                  initial={{ scale: 0.5, opacity: 0, rotate: -90 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <StageIcon className="w-5 h-5 text-cyan-400" />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStage?.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="text-sm font-semibold text-white">{currentStage?.label}</div>
                      <div className="text-xs text-gray-500 font-mono">{currentStage?.detail}</div>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <span className="text-xs font-mono text-cyan-400/60">{Math.round(overallProgress)}%</span>
              </div>

              {/* Main progress bar */}
              <div className="relative h-1.5 bg-[#0f1420] rounded-full overflow-hidden border border-[#1a1f2e]/50">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #06b6d4, #3b82f6, #a855f7)',
                    width: `${overallProgress}%`,
                  }}
                  transition={{ duration: 0.1 }}
                />
                {/* Shimmer effect */}
                <motion.div
                  className="absolute inset-y-0 w-20 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
                  }}
                  animate={{ x: ['-80px', '500px'] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
            </motion.div>

            {/* Stage checklist */}
            <motion.div
              className="w-full mb-8 max-h-[180px] overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                {loadingStages.map((stage, idx) => {
                  const Icon = stage.icon;
                  const isCompleted = completedStages.includes(stage.id);
                  const isCurrent = idx === currentStageIndex;
                  return (
                    <motion.div
                      key={stage.id}
                      className="flex items-center gap-2"
                      initial={{ opacity: 0.3 }}
                      animate={{
                        opacity: isCompleted ? 0.5 : isCurrent ? 1 : 0.25,
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : isCurrent
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-[#0f1420] text-gray-700'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : isCurrent ? (
                          <motion.div
                            className="w-1.5 h-1.5 bg-cyan-400 rounded-full"
                            animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          />
                        ) : (
                          <Icon className="w-2.5 h-2.5" />
                        )}
                      </div>
                      <span className={`text-[11px] truncate ${
                        isCompleted ? 'text-gray-600 line-through' : isCurrent ? 'text-white' : 'text-gray-700'
                      }`}>
                        {stage.label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Tip section */}
            <motion.div
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <div className="bg-[#0c1018]/80 border border-[#1a1f2e]/60 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[10px] text-amber-400/80 uppercase tracking-wider font-semibold">Pro Tip</span>
                  <span className="text-[9px] text-gray-600 bg-[#1a1f2e] rounded px-1.5 py-0.5 ml-auto">{currentTip.category}</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentTip.tip}
                    className="text-xs text-gray-400 leading-relaxed"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                  >
                    {currentTip.tip}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Bottom branding */}
            <motion.div
              className="mt-8 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              transition={{ delay: 1 }}
            >
              <p className="text-[10px] text-gray-700 tracking-widest uppercase">Flight Manager: PRO</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
