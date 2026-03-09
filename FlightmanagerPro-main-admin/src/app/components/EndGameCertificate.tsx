import { forwardRef } from 'react';
import { Trophy, Award, Star, Plane } from 'lucide-react';

interface EndGameCertificateProps {
  airlineName: string;
  airlineICAO: string;
  airlineIATA: string;
  playerName: string;
  rank: number;
  totalPlayers: number;
  totalMoney: number;
  totalPassengers: number;
  fleetSize: number;
  totalRoutes: number;
  gameDuration: string;
  serverName: string;
  endDate: string;
  customerSatisfaction: number;
  averageLoadFactor: number;
}

export const EndGameCertificate = forwardRef<HTMLDivElement, EndGameCertificateProps>(
  (props, ref) => {
    const {
      airlineName,
      airlineICAO,
      airlineIATA,
      playerName,
      rank,
      totalPlayers,
      totalMoney,
      totalPassengers,
      fleetSize,
      totalRoutes,
      gameDuration,
      serverName,
      endDate,
      customerSatisfaction,
      averageLoadFactor,
    } = props;

    const formatNumber = (num: number) => {
      if (num === undefined || num === null || isNaN(num)) return '0';
      if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
      if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
      if (num >= 1_000) return `${(num / 1_000).toFixed(2)}K`;
      return num.toLocaleString();
    };

    const getRankTitle = (rank: number) => {
      if (rank === 1) return 'CHAMPION';
      if (rank <= 3) return 'MASTER';
      if (rank <= 10) return 'EXPERT';
      if (rank <= 50) return 'PROFESSIONAL';
      return 'GRADUATE';
    };

    return (
      <div
        ref={ref}
        className="w-[1200px] h-[850px] bg-white relative overflow-hidden"
        style={{ fontFamily: 'Georgia, serif' }}
      >
        {/* Decorative Border */}
        <div className="absolute inset-0 border-[20px] border-double border-[#8B4513]">
          <div className="absolute inset-0 border-[2px] border-[#DAA520] m-2"></div>
        </div>

        {/* Corner Ornaments */}
        <div className="absolute top-8 left-8 w-20 h-20">
          <svg viewBox="0 0 100 100" className="text-[#DAA520] opacity-30">
            <circle cx="50" cy="50" r="45" fill="currentColor" />
            <circle cx="50" cy="50" r="35" fill="white" />
            <circle cx="50" cy="50" r="25" fill="currentColor" />
          </svg>
        </div>
        <div className="absolute top-8 right-8 w-20 h-20">
          <svg viewBox="0 0 100 100" className="text-[#DAA520] opacity-30">
            <circle cx="50" cy="50" r="45" fill="currentColor" />
            <circle cx="50" cy="50" r="35" fill="white" />
            <circle cx="50" cy="50" r="25" fill="currentColor" />
          </svg>
        </div>
        <div className="absolute bottom-8 left-8 w-20 h-20">
          <svg viewBox="0 0 100 100" className="text-[#DAA520] opacity-30">
            <circle cx="50" cy="50" r="45" fill="currentColor" />
            <circle cx="50" cy="50" r="35" fill="white" />
            <circle cx="50" cy="50" r="25" fill="currentColor" />
          </svg>
        </div>
        <div className="absolute bottom-8 right-8 w-20 h-20">
          <svg viewBox="0 0 100 100" className="text-[#DAA520] opacity-30">
            <circle cx="50" cy="50" r="45" fill="currentColor" />
            <circle cx="50" cy="50" r="35" fill="white" />
            <circle cx="50" cy="50" r="25" fill="currentColor" />
          </svg>
        </div>

        {/* Background Watermark */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5">
          <Plane className="w-96 h-96 text-gray-900" strokeWidth={0.5} />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-between h-full px-20 py-16">
          {/* Header */}
          <div className="text-center">
            <div className="text-[#8B4513] text-sm font-semibold tracking-[0.3em] mb-2">
              FLIGHT MANAGER: PRO
            </div>
            <div className="text-5xl font-bold text-[#1a1f2e] mb-1" style={{ fontFamily: 'Palatino, serif' }}>
              Certificate of Achievement
            </div>
            <div className="w-64 h-[2px] bg-gradient-to-r from-transparent via-[#DAA520] to-transparent mx-auto mt-4"></div>
          </div>

          {/* Main Content */}
          <div className="text-center space-y-6 flex-1 flex flex-col justify-center">
            {/* Award Statement */}
            <div className="text-lg text-gray-700 italic">
              This certifies that
            </div>

            {/* Player Name */}
            <div className="text-6xl font-bold text-[#1a1f2e]" style={{ fontFamily: 'Brush Script MT, cursive' }}>
              {playerName}
            </div>

            {/* Achievement Description */}
            <div className="text-lg text-gray-700 leading-relaxed max-w-3xl mx-auto">
              has successfully completed the <span className="font-semibold text-[#8B4513]">{serverName}</span> campaign
              <br />
              and achieved the rank of <span className="font-bold text-[#DAA520] text-2xl">#{rank}</span> out of <span className="font-semibold">{totalPlayers}</span> airlines
              <br />
              earning the prestigious title of <span className="font-bold text-[#8B4513] text-xl">{getRankTitle(rank)}</span>
            </div>

            {/* Airline Info Box */}
            <div className="bg-gradient-to-br from-[#FFF8DC] to-[#F5DEB3] border-2 border-[#DAA520] rounded-lg p-6 max-w-2xl mx-auto mt-6">
              <div className="text-3xl font-bold text-[#1a1f2e] mb-3">
                {airlineName}
              </div>
              <div className="flex items-center justify-center gap-6 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">ICAO:</span>
                  <span className="font-mono font-bold text-[#8B4513]">{airlineICAO}</span>
                </div>
                <div className="w-px h-4 bg-gray-400"></div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">IATA:</span>
                  <span className="font-mono font-bold text-[#8B4513]">{airlineIATA}</span>
                </div>
              </div>
            </div>

            {/* Statistics Grid */}
            <div className="grid grid-cols-4 gap-6 max-w-4xl mx-auto mt-8">
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Total Assets</div>
                <div className="text-xl font-bold text-[#8B4513]">${formatNumber(totalMoney)}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Passengers</div>
                <div className="text-xl font-bold text-[#8B4513]">{formatNumber(totalPassengers)}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Fleet Size</div>
                <div className="text-xl font-bold text-[#8B4513]">{fleetSize}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Routes</div>
                <div className="text-xl font-bold text-[#8B4513]">{totalRoutes}</div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="flex items-center justify-center gap-8 text-sm text-gray-600 mt-6">
              <div>
                <span className="font-semibold">Customer Satisfaction:</span>{' '}
                <span className="font-bold text-green-700">{customerSatisfaction}%</span>
              </div>
              <div className="w-px h-4 bg-gray-400"></div>
              <div>
                <span className="font-semibold">Average Load Factor:</span>{' '}
                <span className="font-bold text-blue-700">{averageLoadFactor}%</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="w-full">
            {/* Date and Duration */}
            <div className="flex items-center justify-between mb-8 text-sm text-gray-600">
              <div>
                <span className="font-semibold">Duration:</span> {gameDuration}
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-500 mb-1">Date of Completion</div>
                <div className="font-bold text-[#8B4513]">{endDate}</div>
              </div>
              <div>
                <span className="font-semibold">Server:</span> {serverName}
              </div>
            </div>

            {/* Signatures and Seals */}
            <div className="flex items-end justify-between">
              {/* Left Signature */}
              <div className="text-center">
                <div className="mb-2">
                  <div className="w-64 h-[2px] bg-gray-800 mb-1"></div>
                  <div className="text-2xl font-bold text-[#1a1f2e]" style={{ fontFamily: 'Brush Script MT, cursive' }}>
                    Game Director
                  </div>
                  <div className="text-xs text-gray-600 mt-1">Flight Manager: PRO</div>
                </div>
              </div>

              {/* Center Seal */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-[#DAA520] bg-gradient-to-br from-[#FFD700] to-[#DAA520] flex items-center justify-center shadow-lg">
                  <div className="text-center">
                    <Trophy className="w-12 h-12 text-white mx-auto mb-1" strokeWidth={2.5} />
                    <div className="text-xs font-bold text-white">CERTIFIED</div>
                    <div className="text-[8px] text-white opacity-90">2026</div>
                  </div>
                </div>
                {/* Ribbon */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-1">
                  <div className="w-6 h-12 bg-gradient-to-b from-[#DC143C] to-[#8B0000] clip-ribbon"></div>
                  <div className="w-6 h-12 bg-gradient-to-b from-[#DC143C] to-[#8B0000] clip-ribbon"></div>
                </div>
              </div>

              {/* Right Signature */}
              <div className="text-center">
                <div className="mb-2">
                  <div className="w-64 h-[2px] bg-gray-800 mb-1"></div>
                  <div className="text-2xl font-bold text-[#1a1f2e]" style={{ fontFamily: 'Brush Script MT, cursive' }}>
                    Chief Operations Officer
                  </div>
                  <div className="text-xs text-gray-600 mt-1">Aviation Authority</div>
                </div>
              </div>
            </div>

            {/* Certificate ID */}
            <div className="text-center mt-8 text-xs text-gray-500">
              Certificate ID: FM-{serverName.substring(0, 3).toUpperCase()}-{airlineICAO}-{endDate.replace(/\//g, '')}
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <style>{`
          .clip-ribbon {
            clip-path: polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%);
          }
        `}</style>
      </div>
    );
  }
);

EndGameCertificate.displayName = 'EndGameCertificate';