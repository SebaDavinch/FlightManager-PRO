import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { AlertTriangle, Flame, Wrench, DollarSign, TrendingDown, X, Plane } from 'lucide-react';
import { AircraftLifespanEvent } from '../utils/aircraftLifespanSystem';
import { Button } from './ui/button';
import { useLanguage } from '../contexts/LanguageContext';

interface AircraftLifespanModalProps {
  events: AircraftLifespanEvent[];
  onClose: () => void;
  onEventAcknowledge?: (eventId: string) => void;
}

export function AircraftLifespanModal({ 
  events, 
  onClose,
  onEventAcknowledge 
}: AircraftLifespanModalProps) {
  const { language } = useLanguage();
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  
  if (events.length === 0) return null;
  
  const currentEvent = events[currentEventIndex];
  const hasMoreEvents = currentEventIndex < events.length - 1;
  
  const severityConfig = {
    info: {
      icon: Plane,
      color: 'text-blue-500',
      bg: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20',
      border: 'border-blue-500/30',
      titleColor: 'text-blue-300',
    },
    warning: {
      icon: AlertTriangle,
      color: 'text-amber-500',
      bg: 'bg-gradient-to-br from-amber-500/20 to-orange-500/20',
      border: 'border-amber-500/30',
      titleColor: 'text-amber-300',
    },
    critical: {
      icon: AlertTriangle,
      color: 'text-red-500',
      bg: 'bg-gradient-to-br from-red-500/20 to-orange-600/20',
      border: 'border-red-500/30',
      titleColor: 'text-red-300',
    },
    emergency: {
      icon: Flame,
      color: 'text-red-600',
      bg: 'bg-gradient-to-br from-red-600/30 to-red-500/30',
      border: 'border-red-600/40',
      titleColor: 'text-red-200',
    },
  };
  
  const config = severityConfig[currentEvent.severity || 'info'];
  const Icon = config.icon;
  
  const handleNext = () => {
    if (onEventAcknowledge) {
      onEventAcknowledge(currentEvent.id);
    }
    
    if (hasMoreEvents) {
      setCurrentEventIndex(prev => prev + 1);
    } else {
      onClose();
    }
  };
  
  const handleClose = () => {
    // Acknowledge all remaining events
    if (onEventAcknowledge) {
      events.forEach(event => onEventAcknowledge(event.id));
    }
    onClose();
  };
  
  const labels = {
    aircraftInfo: {
      en: 'Aircraft Information',
      ru: 'Информация о самолёте',
    },
    manufacturer: {
      en: 'Manufacturer',
      ru: 'Производитель',
    },
    model: {
      en: 'Model',
      ru: 'Модель',
    },
    age: {
      en: 'Age',
      ru: 'Возраст',
    },
    condition: {
      en: 'Condition',
      ru: 'Состояние',
    },
    route: {
      en: 'Route',
      ru: 'Маршрут',
    },
    financialImpact: {
      en: 'Financial Impact',
      ru: 'Финансовое влияние',
    },
    repairCosts: {
      en: 'Repair Costs',
      ru: 'Стоимость ремонта',
    },
    compensation: {
      en: 'Passenger Compensation',
      ru: 'Компенсация пассажирам',
    },
    fines: {
      en: 'Regulatory Fines',
      ru: 'Штрафы регулятора',
    },
    totalCost: {
      en: 'Total Cost',
      ru: 'Общие расходы',
    },
    reputationLoss: {
      en: 'Reputation Loss',
      ru: 'Потеря репутации',
    },
    points: {
      en: 'points',
      ru: 'очков',
    },
    years: {
      en: 'years',
      ru: 'лет',
    },
    next: {
      en: 'Next',
      ru: 'Далее',
    },
    close: {
      en: 'Close',
      ru: 'Закрыть',
    },
    eventCount: {
      en: `Event ${currentEventIndex + 1} of ${events.length}`,
      ru: `Событие ${currentEventIndex + 1} из ${events.length}`,
    },
  };
  
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  const totalCost = (currentEvent.costs?.repair || 0) + 
                    (currentEvent.costs?.compensation || 0) + 
                    (currentEvent.costs?.fines || 0);
  
  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent className={`max-w-2xl bg-[#0f1420] border-2 ${config.border} text-white`}>
        <DialogHeader className="border-b border-[#2a2f3e] pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0 ${currentEvent.severity === 'emergency' ? 'animate-pulse' : ''}`}>
                <Icon className={`w-8 h-8 ${config.color}`} />
              </div>
              <div className="flex-1">
                <DialogTitle className={`text-2xl font-bold ${config.titleColor} mb-2`}>
                  {currentEvent.title}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {events.length > 1 && (
                    <span className="text-xs bg-gray-700/50 px-2 py-1 rounded">
                      {labels.eventCount[language]}
                    </span>
                  )}
                </DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Main Message */}
          <div className={`p-4 rounded-lg ${config.bg} border ${config.border}`}>
            <p className="text-white leading-relaxed">
              {currentEvent.message}
            </p>
          </div>

          {/* Aircraft Info */}
          {currentEvent.aircraftInfo && (
            <div className="bg-[#1a1f2e] rounded-lg p-4 border border-[#2a2f3e]">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Plane className="w-4 h-4 text-cyan-400" />
                {labels.aircraftInfo[language]}
              </h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-gray-500 text-xs mb-1">{labels.manufacturer[language]}</div>
                  <div className="text-white font-medium">{currentEvent.aircraftInfo.manufacturer}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs mb-1">{labels.model[language]}</div>
                  <div className="text-white font-medium">{currentEvent.aircraftInfo.model}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs mb-1">{labels.age[language]}</div>
                  <div className="text-white font-medium">
                    {currentEvent.aircraftInfo.age} {labels.years[language]}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs mb-1">{labels.condition[language]}</div>
                  <div className="text-white font-medium">
                    {currentEvent.aircraftInfo.condition}%
                  </div>
                </div>
                {currentEvent.aircraftInfo.route && (
                  <div className="col-span-2">
                    <div className="text-gray-500 text-xs mb-1">{labels.route[language]}</div>
                    <div className="text-cyan-400 font-medium">{currentEvent.aircraftInfo.route}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Financial Impact */}
          {currentEvent.costs && totalCost > 0 && (
            <div className="bg-[#1a1f2e] rounded-lg p-4 border border-red-500/30">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-red-400" />
                {labels.financialImpact[language]}
              </h3>
              <div className="space-y-2 text-sm">
                {currentEvent.costs.repair && (
                  <div className="flex items-center justify-between py-2 border-b border-[#2a2f3e]">
                    <div className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-400">{labels.repairCosts[language]}</span>
                    </div>
                    <span className="text-red-400 font-bold">{formatCurrency(currentEvent.costs.repair)}</span>
                  </div>
                )}
                {currentEvent.costs.compensation && (
                  <div className="flex items-center justify-between py-2 border-b border-[#2a2f3e]">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-400">{labels.compensation[language]}</span>
                    </div>
                    <span className="text-red-400 font-bold">{formatCurrency(currentEvent.costs.compensation)}</span>
                  </div>
                )}
                {currentEvent.costs.fines && (
                  <div className="flex items-center justify-between py-2 border-b border-[#2a2f3e]">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-400">{labels.fines[language]}</span>
                    </div>
                    <span className="text-red-400 font-bold">{formatCurrency(currentEvent.costs.fines)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-white font-bold">{labels.totalCost[language]}</span>
                  <span className="text-red-500 font-bold text-lg">{formatCurrency(totalCost)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Reputation Impact */}
          {currentEvent.reputationImpact && currentEvent.reputationImpact !== 0 && (
            <div className="bg-[#1a1f2e] rounded-lg p-4 border border-orange-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-orange-500" />
                  <span className="text-white font-bold">{labels.reputationLoss[language]}</span>
                </div>
                <span className="text-orange-500 font-bold text-lg">
                  {Math.abs(currentEvent.reputationImpact)} {labels.points[language]}
                </span>
              </div>
            </div>
          )}

          {/* World Message */}
          {currentEvent.worldMessage && (
            <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-lg p-4 border border-purple-500/30">
              <h3 className="text-sm font-bold text-purple-300 mb-2">🌍 World News</h3>
              <p className="text-gray-300 text-sm italic">"{currentEvent.worldMessage}"</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-[#2a2f3e]">
          <div className="text-xs text-gray-500">
            {new Date(currentEvent.timestamp).toLocaleString()}
          </div>
          <div className="flex gap-2">
            {hasMoreEvents ? (
              <Button
                onClick={handleNext}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
              >
                {labels.next[language]} ({events.length - currentEventIndex - 1} remaining)
              </Button>
            ) : (
              <Button
                onClick={handleClose}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
              >
                {labels.close[language]}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
