import { motion } from 'motion/react';
import { Trophy, Plane, Users, DollarSign, TrendingUp, Award, Star, Crown, Sparkles, Download, Share2, ChevronRight, FileText, Printer, Copy, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { VisuallyHidden } from './ui/visually-hidden';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { EndGameCertificate } from './EndGameCertificate';
import { useRef, useState } from 'react';
import { 
  exportToImage, 
  copyToClipboard, 
  shareImage, 
  printCertificate 
} from '../utils/certificateExporter';
import { toast } from 'sonner';

interface EndGameStats {
  airlineName: string;
  airlineICAO: string;
  airlineIATA: string;
  airlineLogo?: string;
  playerName: string;
  rank: number;
  totalPlayers: number;
  
  // Financial Stats
  totalMoney: number;
  totalRevenue: number;
  totalProfit: number;
  netWorth: number;
  
  // Operations Stats
  totalPassengers: number;
  totalFlights: number;
  fleetSize: number;
  totalRoutes: number;
  
  // Performance Stats
  averageLoadFactor: number;
  customerSatisfaction: number;
  totalAirports: number;
  
  // Achievements
  achievements: Array<{
    id: string;
    name: string;
    icon: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
  }>;
  
  // Time Stats
  gameDuration: string;
  serverName: string;
  endDate: string;
}

interface EndGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: EndGameStats;
}

export function EndGameModal({ isOpen, onClose, stats }: EndGameModalProps) {
  const [showCertificate, setShowCertificate] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleDownload = async (format: 'png' | 'jpg' = 'png') => {
    if (!certificateRef.current) return;
    
    try {
      setIsDownloading(true);
      await exportToImage(certificateRef.current, {
        scale: 2,
        format,
        quality: format === 'jpg' ? 0.95 : 1,
        filename: `${stats.airlineName.replace(/\s+/g, '_')}_Certificate`,
      });
      toast.success(`Certificate downloaded as ${format.toUpperCase()}!`);
    } catch (error) {
      console.error('Failed to download certificate:', error);
      toast.error('Failed to download certificate');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyToClipboard = async () => {
    if (!certificateRef.current) return;
    
    try {
      await copyToClipboard(certificateRef.current);
      setIsCopied(true);
      toast.success('Certificate copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleShare = async () => {
    if (!certificateRef.current) return;
    
    try {
      await shareImage(certificateRef.current, {
        title: 'Flight Manager: PRO - Certificate of Achievement',
        text: `I completed ${stats.serverName} and ranked #${stats.rank} out of ${stats.totalPlayers} players!`,
        filename: `${stats.airlineName.replace(/\s+/g, '_')}_Certificate.png`,
      });
      toast.success('Certificate shared successfully!');
    } catch (error) {
      console.error('Failed to share certificate:', error);
      toast.info('Sharing not supported. Certificate downloaded instead.');
    }
  };

  const handlePrint = async () => {
    if (!certificateRef.current) return;
    
    try {
      await printCertificate(certificateRef.current);
    } catch (error) {
      console.error('Failed to print certificate:', error);
      toast.error('Failed to print certificate');
    }
  };

  const getRankMedal = (rank: number) => {
    if (rank === 1) return { icon: Crown, color: 'from-yellow-400 to-orange-500', glow: 'shadow-yellow-500/50' };
    if (rank === 2) return { icon: Award, color: 'from-gray-300 to-gray-400', glow: 'shadow-gray-400/50' };
    if (rank === 3) return { icon: Award, color: 'from-orange-400 to-orange-600', glow: 'shadow-orange-500/50' };
    return { icon: Trophy, color: 'from-cyan-400 to-purple-500', glow: 'shadow-purple-500/50' };
  };

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: 'from-gray-400 to-gray-500',
      rare: 'from-blue-400 to-blue-600',
      epic: 'from-purple-400 to-purple-600',
      legendary: 'from-yellow-400 to-orange-500',
    };
    return colors[rarity as keyof typeof colors] || colors.common;
  };

  const formatNumber = (num: number) => {
    if (num === undefined || num === null || isNaN(num)) return '0';
    if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(2)}K`;
    return num.toLocaleString();
  };

  const medal = getRankMedal(stats.rank);
  const MedalIcon = medal.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden bg-transparent border-0 p-0">
        <VisuallyHidden>
          <DialogTitle>Game Complete - {stats.airlineName}</DialogTitle>
          <DialogDescription>
            View your final statistics and achievements for {stats.airlineName}. 
            You ranked #{stats.rank} out of {stats.totalPlayers} players on {stats.serverName}.
          </DialogDescription>
        </VisuallyHidden>
        
        <div className="relative bg-gradient-to-br from-[#0a0e1a] via-[#0f1420] to-[#1a1f2e] rounded-2xl overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-br from-pink-500/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
          </div>

          {/* Content */}
          <div className="relative z-10 p-8">
            {/* Header with Confetti Animation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center mb-8"
            >
              <div className="relative inline-block mb-4">
                <motion.div
                  initial={{ rotate: -10, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className={`w-32 h-32 mx-auto bg-gradient-to-br ${medal.color} rounded-full flex items-center justify-center ${medal.glow} shadow-2xl`}
                >
                  <MedalIcon className="w-16 h-16 text-white" />
                </motion.div>
                {stats.rank <= 3 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="absolute -top-2 -right-2"
                  >
                    <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
                  </motion.div>
                )}
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2"
              >
                🎉 Congratulations! 🎉
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-gray-300 mb-4"
              >
                Game Completed on <span className="text-cyan-400 font-semibold">{stats.serverName}</span>
              </motion.p>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="inline-block"
              >
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 text-lg">
                  Rank #{stats.rank} of {stats.totalPlayers} Players
                </Badge>
              </motion.div>
            </motion.div>

            {/* Airline Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-2 border-purple-500/30 p-6 mb-6">
                <div className="flex items-center gap-6">
                  {/* Airline Logo */}
                  <div className="w-24 h-24 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/30 rounded-2xl flex items-center justify-center">
                    {stats.airlineLogo ? (
                      <img src={stats.airlineLogo} alt={stats.airlineName} className="w-20 h-20 object-contain" />
                    ) : (
                      <Plane className="w-12 h-12 text-cyan-400" />
                    )}
                  </div>

                  {/* Airline Details */}
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-white mb-2">{stats.airlineName}</h2>
                    <div className="flex items-center gap-4 text-gray-300">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
                          ICAO: {stats.airlineICAO}
                        </Badge>
                        <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                          IATA: {stats.airlineIATA}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-400 mt-2">
                      CEO: <span className="text-white font-semibold">{stats.playerName}</span>
                    </p>
                  </div>

                  {/* Rank Badge */}
                  <div className="text-right">
                    <div className={`text-6xl font-bold bg-gradient-to-br ${medal.color} bg-clip-text text-transparent`}>
                      #{stats.rank}
                    </div>
                    <p className="text-sm text-gray-400 mt-1">Final Rank</p>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {/* Total Money */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 p-4 hover:border-green-500 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <DollarSign className="w-8 h-8 text-green-400" />
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <p className="text-sm text-gray-400">Total Cash</p>
                  <p className="text-2xl font-bold text-green-400">${formatNumber(stats.totalMoney)}</p>
                </Card>
              </motion.div>

              {/* Net Worth */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.75 }}
              >
                <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 p-4 hover:border-purple-500 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <Star className="w-8 h-8 text-purple-400" />
                    <Sparkles className="w-4 h-4 text-purple-400" />
                  </div>
                  <p className="text-sm text-gray-400">Net Worth</p>
                  <p className="text-2xl font-bold text-purple-400">${formatNumber(stats.netWorth)}</p>
                </Card>
              </motion.div>

              {/* Total Passengers */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 p-4 hover:border-cyan-500 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="w-8 h-8 text-cyan-400" />
                  </div>
                  <p className="text-sm text-gray-400">Passengers</p>
                  <p className="text-2xl font-bold text-cyan-400">{formatNumber(stats.totalPassengers)}</p>
                </Card>
              </motion.div>

              {/* Fleet Size */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85 }}
              >
                <Card className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/30 p-4 hover:border-orange-500 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <Plane className="w-8 h-8 text-orange-400" />
                  </div>
                  <p className="text-sm text-gray-400">Fleet Size</p>
                  <p className="text-2xl font-bold text-orange-400">{stats.fleetSize} Aircraft</p>
                </Card>
              </motion.div>
            </div>

            {/* Detailed Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6"
            >
              {/* Financial Performance */}
              <Card className="bg-[#0f1420] border-cyan-500/30 p-6">
                <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Financial Performance
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Total Revenue</span>
                    <span className="text-white font-semibold">${formatNumber(stats.totalRevenue)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Total Profit</span>
                    <span className="text-green-400 font-semibold">${formatNumber(stats.totalProfit)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Net Worth</span>
                    <span className="text-purple-400 font-semibold">${formatNumber(stats.netWorth)}</span>
                  </div>
                </div>
              </Card>

              {/* Operational Stats */}
              <Card className="bg-[#0f1420] border-purple-500/30 p-6">
                <h3 className="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
                  <Plane className="w-5 h-5" />
                  Operations Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Total Flights</span>
                    <span className="text-white font-semibold">{formatNumber(stats.totalFlights)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Routes Operated</span>
                    <span className="text-white font-semibold">{stats.totalRoutes}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Airports Served</span>
                    <span className="text-white font-semibold">{stats.totalAirports}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Avg. Load Factor</span>
                    <span className="text-cyan-400 font-semibold">{stats.averageLoadFactor}%</span>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Achievements */}
            {stats.achievements.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
              >
                <Card className="bg-[#0f1420] border-yellow-500/30 p-6 mb-6">
                  <h3 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
                    <Trophy className="w-5 h-5" />
                    Achievements Unlocked ({stats.achievements.length})
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {stats.achievements.map((achievement, index) => (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.1 + index * 0.05 }}
                        className={`bg-gradient-to-br ${getRarityColor(achievement.rarity)} p-4 rounded-lg text-center hover:scale-105 transition-transform`}
                      >
                        <div className="text-3xl mb-2">{achievement.icon}</div>
                        <p className="text-xs text-white font-medium">{achievement.name}</p>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Game Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 text-sm text-gray-400"
            >
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-gray-500">Game Duration:</span>
                  <span className="text-white ml-2">{stats.gameDuration}</span>
                </div>
                <div>
                  <span className="text-gray-500">Completed:</span>
                  <span className="text-white ml-2">{stats.endDate}</span>
                </div>
              </div>
              <div>
                <span className="text-gray-500">Customer Satisfaction:</span>
                <span className="text-green-400 ml-2 font-semibold">{stats.customerSatisfaction}%</span>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <Button 
                className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white h-12"
                onClick={() => setShowCertificate(true)}
              >
                <FileText className="w-4 h-4 mr-2" />
                View Certificate
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white h-12">
                <Share2 className="w-4 h-4 mr-2" />
                Share Results
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white h-12"
                onClick={onClose}
              >
                New Game
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </DialogContent>

      {/* Certificate Modal */}
      <Dialog open={showCertificate} onOpenChange={setShowCertificate}>
        <DialogContent className="max-w-[95vw] w-[1300px] max-h-[95vh] bg-[#0f1420] border-cyan-500/30 overflow-y-auto overflow-x-hidden p-6">
          <VisuallyHidden>
            <DialogTitle>Certificate of Achievement - {stats.airlineName}</DialogTitle>
            <DialogDescription>
              Download, print, or share your certificate of achievement. 
              Certificate shows your rank #{stats.rank} and accomplishments on {stats.serverName}.
            </DialogDescription>
          </VisuallyHidden>
          
          <div className="space-y-4">
            {/* Certificate Preview */}
            <div className="flex justify-center w-full">
              <div className="w-full max-w-[1200px]">
                <EndGameCertificate
                  ref={certificateRef}
                  airlineName={stats.airlineName}
                  airlineICAO={stats.airlineICAO}
                  airlineIATA={stats.airlineIATA}
                  playerName={stats.playerName}
                  rank={stats.rank}
                  totalPlayers={stats.totalPlayers}
                  totalMoney={stats.totalMoney}
                  totalPassengers={stats.totalPassengers}
                  fleetSize={stats.fleetSize}
                  totalRoutes={stats.totalRoutes}
                  gameDuration={stats.gameDuration}
                  serverName={stats.serverName}
                  endDate={stats.endDate}
                  customerSatisfaction={stats.customerSatisfaction}
                  averageLoadFactor={stats.averageLoadFactor}
                />
              </div>
            </div>

            {/* Download Button */}
            <div className="flex flex-col gap-3 pb-4">
              {/* Primary Actions */}
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  onClick={() => handleDownload('png')}
                  disabled={isDownloading}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white h-12 px-8"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isDownloading ? 'Downloading...' : 'Download PNG'}
                </Button>
                <Button
                  onClick={() => handleDownload('jpg')}
                  disabled={isDownloading}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white h-12 px-8"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download JPG
                </Button>
                <Button
                  onClick={handlePrint}
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white h-12 px-8"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>

              {/* Secondary Actions */}
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  onClick={handleCopyToClipboard}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white h-10 px-6"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy to Clipboard
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleShare}
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white h-10 px-6"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
                <Button
                  onClick={() => setShowCertificate(false)}
                  className="bg-gray-600 hover:bg-gray-700 text-white h-10 px-6"
                >
                  Close
                </Button>
              </div>

              {/* Info Text */}
              <p className="text-center text-sm text-gray-400 mt-2">
                Certificate size: 1200x850px | High quality export
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}