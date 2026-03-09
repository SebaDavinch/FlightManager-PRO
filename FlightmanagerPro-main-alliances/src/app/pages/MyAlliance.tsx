import { Navigate } from 'react-router';

// MyAlliance is now merged into the main Alliances page
// If user is in an alliance, Alliances.tsx shows the management view
export function MyAlliance() {
  return <Navigate to="/alliances" replace />;
}
