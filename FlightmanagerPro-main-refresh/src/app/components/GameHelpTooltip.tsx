import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, X, Lightbulb, Info, ChevronRight } from 'lucide-react';

interface HelpSection {
  title: string;
  text: string;
}

interface GameHelpTooltipProps {
  title: string;
  sections: HelpSection[];
  icon?: React.ReactNode;
  variant?: 'default' | 'small';
}

const helpDatabase: Record<string, { title: string; sections: HelpSection[] }> = {
  market: {
    title: 'Aircraft Market',
    sections: [
      { title: 'Buying Aircraft', text: 'Browse available aircraft models. Each has unique specs: range, speed, fuel consumption, and passenger capacity. Compare models before purchasing.' },
      { title: 'Pricing', text: 'Aircraft prices vary by model and condition. New aircraft cost more but have higher reliability. Leasing is available for cash-strapped airlines.' },
      { title: 'Delivery Time', text: 'New aircraft orders take 1-3 game turns to deliver. Used aircraft are available immediately after purchase.' },
      { title: 'Tip', text: 'Start with smaller regional jets for short routes, then upgrade to widebodies as your network grows.' },
    ],
  },
  routes: {
    title: 'Route Management',
    sections: [
      { title: 'Creating Routes', text: 'Select origin and destination airports to create a route. The distance and demand determine profitability. Use Smart Pair to auto-create return routes.' },
      { title: 'Demand & Competition', text: 'Route demand is based on city size, tourism, and business travel. Other airlines on the same route reduce your share of passengers.' },
      { title: 'Pricing Strategy', text: 'Set ticket prices based on demand, distance, and competition. Too high loses passengers; too low loses profit. Check the sweet spot in route analytics.' },
      { title: 'Tip', text: 'Focus on hub-and-spoke networks. Connect your hub airport to multiple destinations for transfer passenger bonuses.' },
    ],
  },
  finances: {
    title: 'Financial Overview',
    sections: [
      { title: 'Revenue', text: 'Revenue comes from ticket sales, cargo, and ancillary services (IFE, food, etc). Revenue per flight depends on load factor, ticket price, and class mix.' },
      { title: 'Expenses', text: 'Key costs: fuel (varies by global price), maintenance, crew salaries, airport fees, and lease payments. Monitor your cost per seat-km.' },
      { title: 'Loans & Credit', text: 'Take loans to expand faster. Interest rates depend on your credit rating. Pay on time to maintain a good rating for lower rates.' },
      { title: 'Tip', text: 'Keep a cash reserve of at least 2 months of operating costs. Unexpected fuel spikes or maintenance costs can bankrupt unprepared airlines.' },
    ],
  },
  ifs: {
    title: 'In-Flight Service (IFS)',
    sections: [
      { title: 'What is IFS?', text: 'In-Flight Service defines what passengers receive during the flight: meals, drinks, amenity kits, and service quality for each cabin class.' },
      { title: 'Service Levels', text: 'Choose from Economy, Premium, Business, and First class configurations. Higher service levels increase satisfaction but also cost per passenger.' },
      { title: 'Impact', text: 'Better IFS improves your airline reputation and allows you to charge premium ticket prices. It also increases passenger loyalty and repeat bookings.' },
      { title: 'Tip', text: 'Match service level to your route: long-haul flights benefit more from premium IFS than short regional hops.' },
    ],
  },
  ife: {
    title: 'In-Flight Entertainment (IFE)',
    sections: [
      { title: 'What is IFE?', text: 'IFE systems provide entertainment options: personal screens, Wi-Fi, streaming, and USB charging. Different tiers offer different features.' },
      { title: 'Revenue Generation', text: 'IFE can generate additional revenue through premium content, Wi-Fi subscriptions, and advertising. Set IFE pricing in the seat configuration.' },
      { title: 'Installation Cost', text: 'IFE systems require upfront investment per seat. Higher-tier systems cost more but generate more revenue and satisfaction.' },
      { title: 'Tip', text: 'Wi-Fi is the highest ROI IFE investment. Most passengers value connectivity over entertainment on business routes.' },
    ],
  },
  fleet: {
    title: 'Fleet Management',
    sections: [
      { title: 'Fleet Overview', text: 'View all your aircraft, their status, age, and assigned routes. Monitor maintenance schedules to avoid unexpected groundings.' },
      { title: 'Aircraft Assignment', text: 'Assign aircraft to routes based on range and capacity. Matching the right aircraft to the right route maximizes efficiency.' },
      { title: 'Maintenance', text: 'Aircraft require regular maintenance. Skipping maintenance reduces reliability and increases the risk of cancellations. Older aircraft need more maintenance.' },
      { title: 'Tip', text: 'Keep a spare aircraft for backup during maintenance periods. Cancelled flights hurt reputation more than the cost of an extra plane.' },
    ],
  },
  alliances: {
    title: 'Alliance System',
    sections: [
      { title: 'Joining an Alliance', text: 'Alliances let airlines cooperate. Members share codeshare routes, transfer passengers, and benefit from combined network effects.' },
      { title: 'Benefits', text: 'Alliance members get: passenger transfer bonuses, shared lounge access revenue, coordinated schedules, and collective marketing benefits.' },
      { title: 'Requirements', text: 'To join, you need minimum reputation and fleet size. Some alliances have geographic requirements or invite-only policies.' },
      { title: 'Tip', text: 'Choose an alliance that complements your network. If you focus on Europe, join an alliance with strong Asian/American partners.' },
    ],
  },
  dashboard: {
    title: 'Dashboard',
    sections: [
      { title: 'Overview', text: 'Your dashboard shows a summary of airline performance: revenue, costs, fleet status, route health, and upcoming events.' },
      { title: 'Notifications', text: 'Check the news feed for game events, maintenance windows, market changes, and alliance communications.' },
      { title: 'Quick Actions', text: 'Use quick action buttons to jump directly to fleet management, route creation, or financial reports.' },
      { title: 'Tip', text: 'Check your dashboard at the start of each session. The daily summary highlights what needs your attention most.' },
    ],
  },
  seatconfig: {
    title: 'Seat Configuration',
    sections: [
      { title: 'Cabin Layout', text: 'Configure your aircraft cabin: choose the mix of Economy, Premium Economy, Business, and First class seats. More premium seats = fewer total passengers but higher revenue per seat.' },
      { title: 'Seat Pitch & Width', text: 'Adjust seat pitch (legroom) and width. More legroom improves satisfaction but reduces capacity. Find the balance for your market.' },
      { title: 'IFE per Seat', text: 'Each seat class can have different IFE levels. First class should have the best IFE; Economy can use basic or none.' },
      { title: 'Tip', text: 'For long-haul routes, invest in Business class. For short-haul, maximize Economy with decent pitch for quick turnarounds.' },
    ],
  },
};

export function GameHelpTooltip({ title, sections, icon, variant = 'default' }: GameHelpTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const size = variant === 'small' ? 'w-6 h-6' : 'w-7 h-7';
  const iconSize = variant === 'small' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <div className="relative inline-flex" ref={ref}>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`${size} rounded-full border border-[#1e2538] bg-[#141927] hover:bg-cyan-500/10 hover:border-cyan-500/30 flex items-center justify-center text-gray-500 hover:text-cyan-400 transition-all`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title={`Help: ${title}`}
      >
        {icon || <HelpCircle className={iconSize} />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 z-50"
          >
            <div className="bg-[#0c1018] border border-[#1e2538] rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-b border-[#1a1f2e] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                    <Info className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <span className="text-sm font-bold text-white">{title}</span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-white p-0.5 rounded-lg hover:bg-white/5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-4 space-y-3 max-h-72 overflow-y-auto">
                {sections.map((section, i) => {
                  const isTip = section.title.toLowerCase() === 'tip';
                  return (
                    <div
                      key={i}
                      className={`rounded-xl p-3 ${
                        isTip
                          ? 'bg-amber-500/5 border border-amber-500/15'
                          : 'bg-[#141927]/60'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        {isTip ? (
                          <Lightbulb className="w-3 h-3 text-amber-400" />
                        ) : (
                          <ChevronRight className="w-3 h-3 text-cyan-400/60" />
                        )}
                        <span className={`text-xs font-semibold ${isTip ? 'text-amber-400' : 'text-gray-300'}`}>
                          {section.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        {section.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Pre-built help buttons for common game mechanics
export function MarketHelp() {
  const data = helpDatabase.market;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function RoutesHelp() {
  const data = helpDatabase.routes;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function FinancesHelp() {
  const data = helpDatabase.finances;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function IFSHelp() {
  const data = helpDatabase.ifs;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function IFEHelp() {
  const data = helpDatabase.ife;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function FleetHelp() {
  const data = helpDatabase.fleet;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function AlliancesHelp() {
  const data = helpDatabase.alliances;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function DashboardHelp() {
  const data = helpDatabase.dashboard;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}

export function SeatConfigHelp() {
  const data = helpDatabase.seatconfig;
  return <GameHelpTooltip title={data.title} sections={data.sections} />;
}
