import { useEffect, useRef, useState } from 'react';
import { airports, countryFlags } from '../data/gameData';

interface RouteMapProps {
  routes?: Array<{
    from: string;
    to: string;
    status: 'active' | 'inactive';
  }>;
}

export function RouteMap({ routes = [] }: RouteMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredAirport, setHoveredAirport] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw world map background (simplified continents)
    ctx.fillStyle = '#1a1f2e';
    ctx.fillRect(0, 0, width, height);

    // Convert lat/lng to canvas coordinates
    const projectPoint = (lat: number, lng: number) => {
      const x = ((lng + 180) * width) / 360;
      const y = ((90 - lat) * height) / 180;
      return { x, y };
    };

    // Draw routes
    routes.forEach((route) => {
      const fromAirport = airports.find(a => a.code === route.from);
      const toAirport = airports.find(a => a.code === route.to);

      if (!fromAirport || !toAirport) return;

      const from = projectPoint(fromAirport.lat, fromAirport.lng);
      const to = projectPoint(toAirport.lat, toAirport.lng);

      // Draw curved line
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);

      // Calculate control point for bezier curve
      const controlX = (from.x + to.x) / 2;
      const controlY = Math.min(from.y, to.y) - 50;

      ctx.quadraticCurveTo(controlX, controlY, to.x, to.y);
      ctx.strokeStyle = route.status === 'active' ? '#06b6d4' : '#6b7280';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Draw airports
    airports.forEach((airport) => {
      const point = projectPoint(airport.lat, airport.lng);
      
      // Check if this airport is used in routes
      const isHub = routes.some(r => r.from === airport.code);
      const isDestination = routes.some(r => r.to === airport.code);
      const isUsed = isHub || isDestination;

      if (!isUsed) return;

      ctx.beginPath();
      ctx.arc(point.x, point.y, isHub ? 8 : 6, 0, 2 * Math.PI);
      
      if (isHub) {
        ctx.fillStyle = '#10b981';
      } else if (isDestination) {
        ctx.fillStyle = '#06b6d4';
      } else {
        ctx.fillStyle = '#ef4444';
      }
      
      ctx.fill();

      // Glow effect
      ctx.beginPath();
      ctx.arc(point.x, point.y, isHub ? 12 : 9, 0, 2 * Math.PI);
      const gradient = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, isHub ? 12 : 9);
      gradient.addColorStop(0, isHub ? '#10b98133' : '#06b6d433');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fill();
    });
  }, [routes]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Route Network</h3>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-gray-400">Hub</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-500" />
            <span className="text-gray-400">Active</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-gray-400">Available</span>
          </div>
        </div>
      </div>
      
      <div className="relative rounded-lg overflow-hidden border border-[#1a1f2e] bg-[#0f1420]">
        <canvas
          ref={canvasRef}
          width={950}
          height={500}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {airports.slice(0, 8).map((airport) => {
          const isUsed = routes.some(r => r.from === airport.code || r.to === airport.code);
          return (
            <button
              key={airport.code}
              className={`text-left p-2 rounded-lg transition-all ${
                isUsed 
                  ? 'bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20' 
                  : 'bg-[#1a1f2e] hover:bg-[#2a2f3e]'
              }`}
              onMouseEnter={() => setHoveredAirport(airport.code)}
              onMouseLeave={() => setHoveredAirport(null)}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{countryFlags[airport.countryCode]}</span>
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-bold ${isUsed ? 'text-cyan-400' : 'text-white'}`}>
                    {airport.code}
                  </div>
                  <div className="text-xs text-gray-400 truncate">{airport.city}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}