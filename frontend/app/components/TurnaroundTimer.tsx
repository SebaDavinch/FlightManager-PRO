import { useState, useEffect, useContext, useRef } from 'react';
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
  const lastServerTurn = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchState = async () => {
      try {
        const world = gameContext?.gameState?.server;
        // Try PocketBase-backed world state first (if record exists), fallback to local API
        let res = null;
        if (world) {
          try {
            res = await fetch(`/api/pb/game/state?collection=worlds&id=${encodeURIComponent(world)}`);
            if (!res.ok) {
              res = null;
            }
          } catch (e) {
            res = null;
          }
        }
        if (!res) {
          const url = world ? `/api/game/state?world=${encodeURIComponent(world)}` : '/api/game/state';
          res = await fetch(url);
        }
        if (!res.ok) throw new Error('network');
        const data = await res.json();
        // data: { running, turn_minutes, current_time, last_tick, turn, turn_logs }
        if (!mounted) return;

        const now = new Date();
        const turnMinutes = Number(data.tick_interval_minutes || data.turn_minutes || data.turnMinutes || 30);
        // Construct currentTime from possible representations
        let currentTime = new Date();
        if (data.year && data.day) {
          // data.day is day-of-year
          const y = Number(data.year);
          const dayOfYear = Number(data.day);
          const base = new Date(Date.UTC(y, 0, 1));
          currentTime = new Date(base.getTime() + (dayOfYear - 1) * 24 * 60 * 60 * 1000);
        } else if (data.year && data.month && data.day_of_month) {
          currentTime = new Date(Date.UTC(Number(data.year), Number(data.month) - 1, Number(data.day_of_month)));
        } else if (data.current_time) {
          currentTime = new Date(data.current_time);
        }

        // compute next tick time
        const nextTick = new Date(currentTime.getTime() + turnMinutes * 60 * 1000);
        const diffMs = nextTick.getTime() - now.getTime();
        const diffSec = Math.max(0, Math.floor(diffMs / 1000));
        const minutes = Math.floor(diffSec / 60);
        const seconds = diffSec % 60;
        setTimeRemaining({ minutes, seconds });

        // detect server-side turn increase
        const serverTurn = Number(data.turn || 0);
        if (lastServerTurn.current === null) {
          lastServerTurn.current = serverTurn;
        } else if (serverTurn > lastServerTurn.current) {
          lastServerTurn.current = serverTurn;
          // sync game context date from server (prefer PB-style year/day)
          if (gameContext) {
            if (data.year && data.day) {
              const y = Number(data.year);
              const dayOfYear = Number(data.day);
              const base = new Date(Date.UTC(y, 0, 1));
              const d = new Date(base.getTime() + (dayOfYear - 1) * 24 * 60 * 60 * 1000);
              gameContext.updateGameState({ date: { day: d.getUTCDate(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear() } });
            } else if (data.current_time) {
              const d = new Date(data.current_time);
              gameContext.updateGameState({ date: { day: d.getUTCDate(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear() } });
            }
          }
          setIsModalOpen(true);
          setLastTurnDate(new Date());
        }
      } catch (err) {
        // network or server error; keep existing timer
      }
    };

    // initial fetch
    fetchState();
    const poll = setInterval(fetchState, 5000);
    return () => {
      mounted = false;
      clearInterval(poll);
    };
  }, [gameContext]);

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