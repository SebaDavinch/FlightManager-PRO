import { Navigate } from 'react-router';
import { useGame } from '../contexts/GameContext';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

export function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const { isAuthenticated, currentUser } = useGame();

  // Not authenticated at all → redirect to login
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated but not admin → redirect to landing
  if (currentUser.role !== 'admin' && !currentUser.isAdmin) {
    return <Navigate to="/landing" replace />;
  }

  return <>{children}</>;
}
