import { AlertTriangle, CheckCircle, Clock, Flame, AlertOctagon } from 'lucide-react';
import { Aircraft } from '../data/gameData';
import { 
  getRemainingLifespan, 
  getLifecycleStatus, 
  isLifespanExpired,
  getMonthsOverdue,
  LIFESPAN_CONFIG 
} from '../utils/aircraftLifespanSystem';
import { useLanguage } from '../contexts/LanguageContext';

interface AircraftLifespanBadgeProps {
  aircraft: Aircraft;
  currentDate: { day: number; month: number; year: number };
  showDetails?: boolean;
}

export function AircraftLifespanBadge({ 
  aircraft, 
  currentDate, 
  showDetails = false 
}: AircraftLifespanBadgeProps) {
  const { language } = useLanguage();
  
  if (!aircraft.purchaseDate) return null;
  
  const remaining = getRemainingLifespan(aircraft, currentDate);
  const status = getLifecycleStatus(aircraft, currentDate);
  const expired = isLifespanExpired(aircraft, currentDate);
  const monthsOverdue = getMonthsOverdue(aircraft, currentDate);
  
  const statusConfig = {
    new: {
      icon: CheckCircle,
      label: { en: 'New', ru: 'Новый' },
      color: 'text-green-400',
      bg: 'bg-green-500/10',
      border: 'border-green-500/30',
    },
    good: {
      icon: CheckCircle,
      label: { en: 'Good', ru: 'Хороший' },
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/30',
    },
    aging: {
      icon: Clock,
      label: { en: 'Aging', ru: 'Стареющий' },
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/30',
    },
    old: {
      icon: AlertTriangle,
      label: { en: 'Old', ru: 'Старый' },
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
    },
    critical: {
      icon: AlertOctagon,
      label: { en: 'Critical', ru: 'Критический' },
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
    },
    expired: {
      icon: Flame,
      label: { en: 'EXPIRED', ru: 'ПРОСРОЧЕН' },
      color: 'text-red-600',
      bg: 'bg-red-600/20',
      border: 'border-red-600/50',
    },
  };
  
  const config = statusConfig[status];
  const Icon = config.icon;
  
  const labels = {
    remaining: {
      en: 'remaining',
      ru: 'осталось',
    },
    overdue: {
      en: 'overdue',
      ru: 'просрочено',
    },
    months: {
      en: 'mo',
      ru: 'мес',
    },
    replaceImmediately: {
      en: 'Replace immediately!',
      ru: 'Замените немедленно!',
    },
    replaceWithin: {
      en: 'Replace within',
      ru: 'Замените в течение',
    },
  };
  
  const shouldAnimate = status === 'critical' || status === 'expired';
  
  if (!showDetails) {
    // Compact badge view
    return (
      <div 
        className={`
          inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium
          ${config.bg} ${config.color} border ${config.border}
          ${shouldAnimate ? 'animate-pulse' : ''}
        `}
        title={`${remaining} months ${expired ? 'overdue' : 'remaining'}`}
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{config.label[language]}</span>
      </div>
    );
  }
  
  // Detailed view with progress and warnings
  return (
    <div className={`p-3 rounded-lg border ${config.border} ${config.bg}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${config.color} ${shouldAnimate ? 'animate-pulse' : ''}`} />
          <span className={`text-sm font-bold ${config.color}`}>
            {config.label[language]}
          </span>
        </div>
        <span className="text-xs text-gray-400">
          {aircraft.age || 0} {labels.months.en}
        </span>
      </div>
      
      {/* Progress bar */}
      {!expired && (
        <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden mb-2">
          <div 
            className={`h-full ${
              status === 'new' ? 'bg-green-500' :
              status === 'good' ? 'bg-cyan-500' :
              status === 'aging' ? 'bg-yellow-500' :
              status === 'old' ? 'bg-amber-500' :
              'bg-red-500'
            }`}
            style={{ 
              width: `${Math.max(5, Math.min(100, (remaining / 300) * 100))}%` 
            }}
          />
        </div>
      )}
      
      {/* Status message */}
      <div className="text-xs">
        {expired ? (
          <div className={`${config.color} font-bold flex items-center gap-1`}>
            <AlertOctagon className="w-3 h-3" />
            <span>
              {monthsOverdue} {labels.months[language]} {labels.overdue[language]}
            </span>
          </div>
        ) : remaining <= LIFESPAN_CONFIG.WARNING_MONTHS_BEFORE ? (
          <div className="text-amber-400">
            ⚠️ {labels.replaceWithin[language]} {remaining} {labels.months[language]}
          </div>
        ) : (
          <div className="text-gray-400">
            {remaining} {labels.months[language]} {labels.remaining[language]}
          </div>
        )}
      </div>
    </div>
  );
}
