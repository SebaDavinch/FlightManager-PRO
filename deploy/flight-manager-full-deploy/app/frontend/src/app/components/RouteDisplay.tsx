import { ArrowRight } from 'lucide-react';
import { airports } from '../data/airports';
import { getCountryFlag } from '../utils/countryFlags';

interface RouteDisplayProps {
  origin: string;
  destination: string;
  className?: string;
  showArrow?: boolean;
}

export function RouteDisplay({ origin, destination, className = '', showArrow = true }: RouteDisplayProps) {
  const originAirport = airports.find(a => a.code === origin);
  const destAirport = airports.find(a => a.code === destination);

  if (!originAirport || !destAirport) {
    return (
      <div className={className}>
        {origin} → {destination}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Origin */}
      <div className="flex items-center gap-1.5">
        <span className="text-lg">{getCountryFlag(originAirport.country)}</span>
        <span className="font-medium">{originAirport.city}</span>
        <span className="text-gray-400 text-sm">({origin})</span>
      </div>

      {/* Arrow */}
      {showArrow && <ArrowRight className="w-4 h-4 text-gray-500 flex-shrink-0" />}

      {/* Destination */}
      <div className="flex items-center gap-1.5">
        <span className="text-lg">{getCountryFlag(destAirport.country)}</span>
        <span className="font-medium">{destAirport.city}</span>
        <span className="text-gray-400 text-sm">({destination})</span>
      </div>
    </div>
  );
}
