import { Plane, DollarSign, Users, TrendingUp, Handshake } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { RouteDisplay } from './RouteDisplay';

interface AllianceBonusInfo {
  totalBonusPct: number;
  memberHubCode: string | null;
  memberHubAirline: string | null;
  codeshareBonusPct: number;
  codeshareEnabled: boolean;
  allianceName: string;
}

interface RouteListItemProps {
  route: {
    id: string;
    from: string;
    to: string;
    distance: number;
    aircraftModel: string;
    pricing: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
    };
    demand: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
    };
    dailyProfit: number;
    status: 'active' | 'inactive';
    isNewRoute?: boolean;
  };
  fromAirport: {
    code: string;
    city: string;
    country: string;
    countryCode?: string;
    name: string;
  };
  toAirport: {
    code: string;
    city: string;
    country: string;
    countryCode?: string;
    name: string;
  };
  onViewDetails: () => void;
  onOptimize: () => void;
  allianceBonus?: AllianceBonusInfo;
}

export function RouteListItem({ route, fromAirport, toAirport, onViewDetails, onOptimize, allianceBonus }: RouteListItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="group"
    >
      <div className="relative bg-[#0f1420] border border-[#1a1f2e] rounded-xl p-6 hover:border-cyan-500/30 transition-all hover:shadow-lg hover:shadow-cyan-500/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6 flex-1">
            {/* Route Display */}
            <RouteDisplay origin={route.from} destination={route.to} showArrow={false} />

            {/* Arrow & Distance */}
            <div className="flex items-center gap-3 px-4">
              <Plane className="w-5 h-5 text-cyan-400 rotate-90" />
              <div className="text-center">
                <div className="text-xs text-gray-400">Distance</div>
                <div className="text-sm font-bold text-cyan-400">{route.distance.toLocaleString()} km</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-xs text-gray-400">Ticket Price</div>
              <div className="text-lg font-bold text-white">${route.pricing.economy}</div>
            </div>

            <div className="text-center">
              <div className="text-xs text-gray-400">Daily Demand</div>
              <div className="text-lg font-bold text-purple-400">{route.demand.economy}</div>
            </div>

            <div className="text-center">
              <div className="text-xs text-gray-400">Daily Profit</div>
              <div className="text-lg font-bold text-green-500">+${route.dailyProfit.toLocaleString()}</div>
            </div>

            {allianceBonus && allianceBonus.totalBonusPct > 0 && (
              <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30 border gap-1 text-[10px] px-2 py-0.5" title={`${allianceBonus.allianceName}: +${allianceBonus.totalBonusPct}% via ${allianceBonus.memberHubAirline} (${allianceBonus.memberHubCode})`}>
                <Handshake className="w-3 h-3" />
                +{allianceBonus.totalBonusPct}%
              </Badge>
            )}

            <Badge 
              className={`${
                route.status === 'active' 
                  ? 'bg-green-500/20 text-green-400 border-green-500/50' 
                  : 'bg-gray-500/20 text-gray-400 border-gray-500/50'
              }`}
            >
              {route.status}
            </Badge>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#1a1f2e] flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Plane className="w-4 h-4" />
            <span>Assigned: <span className="text-white font-medium">{route.aircraftModel}</span></span>
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="outline"
              size="sm"
              className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-500/50"
              onClick={onViewDetails}
            >
              Edit Route
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20 hover:border-purple-500/50"
              onClick={onOptimize}
            >
              Optimize
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}