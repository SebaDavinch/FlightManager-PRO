import { useState, useEffect, useRef } from 'react';
import { Navigate } from 'react-router';
import { useGame } from '../contexts/GameContext';
import { servers } from '../data/servers';
import { GameLoadingScreen } from './GameLoadingScreen';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoggedIn, gameState } = useGame();
  const [showLoading, setShowLoading] = useState(false);
  const [loadingComplete, setLoadingComplete] = useState(false);
  const hasShownRef = useRef(false);

  // Show loading screen on first entry into the game per session
  useEffect(() => {
    if (isLoggedIn && !hasShownRef.current) {
      // Check if we already showed loading this session
      const sessionKey = `loadingShown_${gameState.airline?.icao || 'default'}`;
      const alreadyShown = sessionStorage.getItem(sessionKey);
      if (!alreadyShown) {
        setShowLoading(true);
        sessionStorage.setItem(sessionKey, 'true');
      } else {
        setLoadingComplete(true);
      }
      hasShownRef.current = true;
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return <Navigate to="/landing" replace />;
  }

  const currentServer = servers.find(s => s.id === gameState.server);

  if (showLoading && !loadingComplete) {
    return (
      <GameLoadingScreen
        airlineName={gameState.airline?.name}
        airlineLogo={gameState.airline?.logo}
        serverName={currentServer?.name}
        onComplete={() => {
          setLoadingComplete(true);
          setShowLoading(false);
        }}
      />
    );
  }

  return <>{children}</>;
}
