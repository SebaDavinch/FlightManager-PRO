import { useState, useEffect, useContext } from 'react';
import { Clock } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import { TurnaroundModal } from './TurnaroundModal';
import { GameContext } from '../contexts/GameContext';

export function TurnaroundTimer() {
  const { t } = useTranslation();
  const gameContext = useContext(GameContext);
  const [timeRemaining, setTimeRemaining] = useState({ minutes: 0, seconds: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastTurnDate, setLastTurnDate] = useState<Date | null>(null);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const minutes = 59 - now.getMinutes();
      const seconds = 59 - now.getSeconds();
      
      setTimeRemaining({ minutes, seconds });

      // Check if we hit the hour mark (new turn)
      if (minutes === 59 && seconds === 59 && (!lastTurnDate || now.getTime() - lastTurnDate.getTime() > 60000)) {
        setLastTurnDate(now);
        // Trigger new turn
        if (gameContext) {
          gameContext.advanceDay();
          setIsModalOpen(true);
        }
      }
    };

    // Update immediately
    updateTimer();

    // Update every second
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [lastTurnDate, gameContext]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // Calculate mock stats for the modal
  const mockRevenue = Math.floor(Math.random() * 500000) + 100000;
  const mockExpenses = Math.floor(Math.random() * 300000) + 50000;
  const mockPassengers = Math.floor(Math.random() * 5000) + 1000;

  return (
    <>
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
        <Clock className="w-4 h-4 text-purple-400 animate-pulse" />
        <div className="flex flex-col">
          <span className="text-[10px] font-medium text-purple-300 uppercase tracking-wide">
            {t('header.turnaroundIn')}
          </span>
          <span className="text-sm font-bold text-purple-100 tabular-nums">
            {String(timeRemaining.minutes).padStart(2, '0')}:{String(timeRemaining.seconds).padStart(2, '0')}
          </span>
        </div>
      </div>

      {gameContext && (
        <TurnaroundModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          date={gameContext.gameState.date}
          revenue={mockRevenue}
          expenses={mockExpenses}
          passengers={mockPassengers}
        />
      )}
    </>
  );
}