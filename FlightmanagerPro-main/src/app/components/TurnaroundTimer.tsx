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
  const [tickIntervalMinutes, setTickIntervalMinutes] = useState<number>(30);
  const [modalRevenue, setModalRevenue] = useState(0);
  const [modalExpenses, setModalExpenses] = useState(0);
  const [modalPassengers, setModalPassengers] = useState(0);
  const previousWorldMarkerRef = useRef<string | null>(null);

  useEffect(() => {
    const syncFromDashboard = async () => {
      try {
        const userId = String(gameContext?.currentUser?.id || '');
        if (!userId) return;
        const currentServer = localStorage.getItem('currentServer') || '';
        const q = new URLSearchParams({ user_id: userId });
        if (currentServer) q.set('world_id', currentServer);

        const r = await fetch(`/api/v2/dashboard?${q.toString()}`);
        if (!r.ok) return;
        const data = await r.json();
        const world = data?.world || {};
        const stats = data?.stats || {};

        const interval = Number(world?.tick_interval_minutes);
        if (Number.isFinite(interval) && interval > 0) {
          setTickIntervalMinutes(interval);
        }

        const year = Number(world?.year);
        const month = Number(world?.month);
        const day = Number(world?.day);
        if (gameContext && Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day) && year > 0 && month > 0 && day > 0) {
          gameContext.updateGameState({
            cash: Number(stats?.cash ?? gameContext.gameState.cash ?? 0),
            date: { year, month, day },
          });
        }

        const marker = `${String(world?.id || '')}:${String(world?.year || '')}:${String(world?.world_day || world?.day || '')}`;
        if (previousWorldMarkerRef.current && previousWorldMarkerRef.current !== marker) {
          setModalRevenue(Math.max(0, Number(stats?.dailyIncome || stats?.dailyProfit || 0)));
          setModalExpenses(Math.max(0, Number(stats?.dailyExpenses || 0)));
          setModalPassengers(Math.max(0, Number(stats?.passengers || 0)));
          setIsModalOpen(true);
        }
        previousWorldMarkerRef.current = marker;
      } catch {
        // keep current values
      }
    };

    syncFromDashboard();
    const syncInterval = setInterval(syncFromDashboard, 15000);
    return () => clearInterval(syncInterval);
  }, [gameContext?.currentUser?.id]);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const intervalSeconds = Math.max(1, Math.floor(tickIntervalMinutes * 60));
      const nowSec = Math.floor(now.getTime() / 1000);
      const nextTickSec = Math.floor(nowSec / intervalSeconds) * intervalSeconds + intervalSeconds;
      const remaining = Math.max(0, nextTickSec - nowSec);
      const minutes = Math.floor(remaining / 60);
      const seconds = remaining % 60;

      setTimeRemaining({ minutes, seconds });
    };

    // Update immediately
    updateTimer();

    // Update every second
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [tickIntervalMinutes]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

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
          revenue={modalRevenue}
          expenses={modalExpenses}
          passengers={modalPassengers}
        />
      )}
    </>
  );
}