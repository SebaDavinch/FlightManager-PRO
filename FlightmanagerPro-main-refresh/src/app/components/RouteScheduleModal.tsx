import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plane, Clock, Plus, Trash2, MapPin, Calendar, Zap, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface FlightLeg {
  id: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  flightTime: number; // в минутах
}

interface Aircraft {
  id: string;
  registration: string;
  manufacturer: string;
  model: string;
  status: 'available' | 'assigned' | 'maintenance';
}

interface RouteScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  route?: {
    from: string;
    to: string;
    distance: number;
  };
  availableAircraft: Aircraft[];
  onSave: (schedule: any) => void;
}

// Функция определения времени суток по времени вылета
const getTimeOfDay = (time: string): { label: string; emoji: string; color: string } => {
  const [hours] = time.split(':').map(Number);
  
  if (hours >= 5 && hours < 12) {
    return { label: 'Morning', emoji: '🌅', color: 'from-orange-400 to-amber-500' };
  } else if (hours >= 12 && hours < 18) {
    return { label: 'Afternoon', emoji: '☀️', color: 'from-yellow-400 to-orange-400' };
  } else if (hours >= 18 && hours < 22) {
    return { label: 'Evening', emoji: '🌆', color: 'from-purple-400 to-pink-500' };
  } else {
    return { label: 'Night', emoji: '🌙', color: 'from-indigo-500 to-blue-600' };
  }
};

export function RouteScheduleModal({ isOpen, onClose, route, availableAircraft, onSave }: RouteScheduleModalProps) {
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple');
  const [selectedAircraft, setSelectedAircraft] = useState<string>('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [departureTime, setDepartureTime] = useState('08:00');
  
  // Advanced mode state
  const [flightLegs, setFlightLegs] = useState<FlightLeg[]>([
    {
      id: '1',
      from: route?.from || 'UUDD',
      to: route?.to || 'ULLI',
      departureTime: '08:00',
      arrivalTime: '09:30',
      flightTime: 90,
    },
  ]);

  if (!isOpen) return null;

  const handleAddLeg = () => {
    const lastLeg = flightLegs[flightLegs.length - 1];
    const newLeg: FlightLeg = {
      id: Date.now().toString(),
      from: lastLeg.to,
      to: route?.from || 'UUDD',
      departureTime: lastLeg.arrivalTime,
      arrivalTime: '',
      flightTime: 0,
    };
    setFlightLegs([...flightLegs, newLeg]);
  };

  const handleRemoveLeg = (id: string) => {
    if (flightLegs.length > 1) {
      setFlightLegs(flightLegs.filter(leg => leg.id !== id));
    }
  };

  const handleSave = () => {
    const schedule = {
      aircraftId: selectedAircraft,
      mode,
      frequency,
      legs: mode === 'simple' ? [{
        from: route?.from,
        to: route?.to,
        departureTime,
      }] : flightLegs,
    };
    onSave(schedule);
    onClose();
  };

  const calculateTotalTime = () => {
    return flightLegs.reduce((sum, leg) => sum + leg.flightTime, 0);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden"
        >
          {/* Gradient border */}
          <div className="absolute -inset-[1px] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-2xl opacity-75" />
          
          {/* Content */}
          <div className="relative bg-[#0a0e1a] rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="relative px-6 py-4 border-b border-[#1a1f2e]">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Create Flight Schedule</h2>
                    {route && (
                      <p className="text-sm text-gray-400">
                        {route.from} → {route.to} ({route.distance} km)
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* Mode Selection */}
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-300 mb-3 block">Schedule Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setMode('simple')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      mode === 'simple'
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-[#1a1f2e] bg-[#0f1420] hover:border-cyan-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Zap className={`w-5 h-5 ${mode === 'simple' ? 'text-cyan-400' : 'text-gray-400'}`} />
                      <span className="font-bold text-white">Simple Mode</span>
                    </div>
                    <p className="text-xs text-gray-400 text-left">
                      One direct route A→B→A. Perfect for beginners.
                    </p>
                  </button>

                  <button
                    onClick={() => setMode('advanced')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      mode === 'advanced'
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-[#1a1f2e] bg-[#0f1420] hover:border-purple-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Settings className={`w-5 h-5 ${mode === 'advanced' ? 'text-purple-400' : 'text-gray-400'}`} />
                      <span className="font-bold text-white">Advanced Mode</span>
                    </div>
                    <p className="text-xs text-gray-400 text-left">
                      Multi-leg schedules. Maximum efficiency.
                    </p>
                  </button>
                </div>
              </div>

              {/* Aircraft Selection */}
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-300 mb-3 block">Select Aircraft</label>
                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                  {availableAircraft.map((aircraft) => (
                    <button
                      key={aircraft.id}
                      onClick={() => setSelectedAircraft(aircraft.id)}
                      disabled={aircraft.status !== 'available'}
                      className={`p-3 rounded-xl border transition-all text-left ${
                        selectedAircraft === aircraft.id
                          ? 'border-cyan-500 bg-cyan-500/10'
                          : aircraft.status === 'available'
                          ? 'border-[#1a1f2e] bg-[#0f1420] hover:border-cyan-500/50'
                          : 'border-[#1a1f2e] bg-[#0f1420] opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Plane className={`w-4 h-4 ${
                            selectedAircraft === aircraft.id ? 'text-cyan-400' : 'text-gray-400'
                          }`} />
                          <div>
                            <div className="font-bold text-white text-sm">
                              {aircraft.manufacturer} {aircraft.model}
                            </div>
                            <div className="text-xs text-gray-400">{aircraft.registration}</div>
                          </div>
                        </div>
                        <Badge className={
                          aircraft.status === 'available'
                            ? 'bg-green-500/20 text-green-400 border-green-500/50'
                            : aircraft.status === 'assigned'
                            ? 'bg-blue-500/20 text-blue-400 border-blue-500/50'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                        }>
                          {aircraft.status}
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Simple Mode Settings */}
              {mode === 'simple' && (
                <div className="space-y-4 p-4 bg-[#0f1420] rounded-xl border border-[#1a1f2e]">
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 block">Frequency</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setFrequency('daily')}
                        className={`p-3 rounded-lg border transition-all ${
                          frequency === 'daily'
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                            : 'border-[#1a1f2e] text-gray-400 hover:border-cyan-500/50'
                        }`}
                      >
                        <Clock className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-sm font-medium">Daily</span>
                      </button>
                      <button
                        onClick={() => setFrequency('weekly')}
                        className={`p-3 rounded-lg border transition-all ${
                          frequency === 'weekly'
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                            : 'border-[#1a1f2e] text-gray-400 hover:border-cyan-500/50'
                        }`}
                      >
                        <Calendar className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-sm font-medium">Weekly</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 block">Departure Time</label>
                    <div className="space-y-2">
                      <input
                        type="time"
                        value={departureTime}
                        onChange={(e) => setDepartureTime(e.target.value)}
                        className="w-full px-4 py-2 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                      {/* Time of Day Indicator */}
                      {departureTime && (() => {
                        const timeInfo = getTimeOfDay(departureTime);
                        return (
                          <div className={`flex items-center gap-2 p-3 rounded-lg bg-gradient-to-r ${timeInfo.color} bg-opacity-10 border border-current border-opacity-30`}>
                            <span className="text-2xl">{timeInfo.emoji}</span>
                            <div>
                              <div className="text-sm font-bold text-white">{timeInfo.label} Flight</div>
                              <div className="text-xs text-gray-300 opacity-80">Departure at {departureTime}</div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                    <div className="flex items-center gap-2 text-cyan-400 text-sm">
                      <MapPin className="w-4 h-4" />
                      <span className="font-medium">Round Trip:</span>
                      <span>{route?.from} → {route?.to} → {route?.from}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Advanced Mode Settings */}
              {mode === 'advanced' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-300">Flight Legs</h3>
                    <Button
                      onClick={handleAddLeg}
                      className="bg-purple-600 hover:bg-purple-700"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Leg
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {flightLegs.map((leg, index) => {
                      const timeInfo = getTimeOfDay(leg.departureTime);
                      return (
                        <motion.div
                          key={leg.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="p-4 bg-[#0f1420] rounded-xl border border-[#1a1f2e] relative group"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/50">
                              Leg {index + 1}
                            </Badge>
                            {/* Time of Day Badge */}
                            <Badge className={`bg-gradient-to-r ${timeInfo.color} bg-opacity-20 border-current border-opacity-30`}>
                              <span className="mr-1">{timeInfo.emoji}</span>
                              {timeInfo.label}
                            </Badge>
                            {flightLegs.length > 1 && (
                              <button
                                onClick={() => handleRemoveLeg(leg.id)}
                                className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/20 rounded"
                              >
                                <Trash2 className="w-4 h-4 text-red-400" />
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">From</label>
                              <input
                                type="text"
                                value={leg.from}
                                onChange={(e) => {
                                  const updated = [...flightLegs];
                                  updated[index].from = e.target.value.toUpperCase();
                                  setFlightLegs(updated);
                                }}
                                className="w-full px-3 py-2 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="ICAO"
                                maxLength={4}
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">To</label>
                              <input
                                type="text"
                                value={leg.to}
                                onChange={(e) => {
                                  const updated = [...flightLegs];
                                  updated[index].to = e.target.value.toUpperCase();
                                  setFlightLegs(updated);
                                }}
                                className="w-full px-3 py-2 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="ICAO"
                                maxLength={4}
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">Departure</label>
                              <input
                                type="time"
                                value={leg.departureTime}
                                onChange={(e) => {
                                  const updated = [...flightLegs];
                                  updated[index].departureTime = e.target.value;
                                  setFlightLegs(updated);
                                }}
                                className="w-full px-3 py-2 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">Flight Time (min)</label>
                              <input
                                type="number"
                                value={leg.flightTime}
                                onChange={(e) => {
                                  const updated = [...flightLegs];
                                  updated[index].flightTime = parseInt(e.target.value) || 0;
                                  setFlightLegs(updated);
                                }}
                                className="w-full px-3 py-2 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                min="0"
                              />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-purple-400 font-medium">Total Flight Time:</span>
                      <span className="text-white font-bold">
                        {Math.floor(calculateTotalTime() / 60)}h {calculateTotalTime() % 60}m
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#1a1f2e] bg-[#0a0e1a]">
              <div className="flex gap-3">
                <Button
                  onClick={onClose}
                  className="flex-1 bg-[#1a1f2e] hover:bg-[#2a2f3e] text-white"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!selectedAircraft}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Create Schedule
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}