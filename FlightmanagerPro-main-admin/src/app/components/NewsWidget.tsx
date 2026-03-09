import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { NewsDetailModal } from './NewsDetailModal';
import { 
  Newspaper, 
  ChevronDown, 
  ChevronUp, 
  TrendingUp, 
  AlertCircle, 
  Megaphone,
  Sparkles,
  X,
  ExternalLink
} from 'lucide-react';

// Mock news data
const mockNews = [
  {
    id: 1,
    title: 'New Aircraft Added: Boeing 787-10 Dreamliner',
    content: 'We are excited to announce the addition of the Boeing 787-10 Dreamliner to our aircraft fleet! This aircraft offers improved fuel efficiency and range.',
    type: 'feature' as const,
    date: '2026-02-18',
    isNew: true,
    author: 'Flight Manager Team'
  },
  {
    id: 2,
    title: 'Economy Update: Fuel Prices Adjustment',
    content: 'Due to global market changes, fuel prices have been adjusted by +5%. Plan your routes accordingly to maintain profitability.',
    type: 'update' as const,
    date: '2026-02-17',
    isNew: true,
    author: 'Admin'
  },
  {
    id: 3,
    title: 'Server Maintenance: EU-West-2',
    content: 'Scheduled maintenance for EU-West-2 server on February 20th, 03:00-05:00 UTC. Expect brief downtime.',
    type: 'maintenance' as const,
    date: '2026-02-16',
    isNew: false,
    author: 'Server Team'
  },
];

export function NewsWidget() {
  const unreadCount = mockNews.filter(n => n.isNew).length;
  
  // Автоматически разворачиваем если есть непрочитанные
  const [isExpanded, setIsExpanded] = useState(unreadCount > 0);
  const [selectedNews, setSelectedNews] = useState<typeof mockNews[0] | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const handleNewsClick = (news: typeof mockNews[0]) => {
    setSelectedNews(news);
    setDetailModalOpen(true);
  };

  const getNewsIcon = (type: string) => {
    switch (type) {
      case 'feature': return <Sparkles className="w-4 h-4" />;
      case 'update': return <TrendingUp className="w-4 h-4" />;
      case 'maintenance': return <AlertCircle className="w-4 h-4" />;
      default: return <Newspaper className="w-4 h-4" />;
    }
  };

  const getNewsColor = (type: string) => {
    switch (type) {
      case 'feature': return {
        bg: 'from-purple-500/10 to-pink-500/10',
        border: 'border-purple-500/30',
        text: 'text-purple-400',
        badge: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      };
      case 'update': return {
        bg: 'from-cyan-500/10 to-blue-500/10',
        border: 'border-cyan-500/30',
        text: 'text-cyan-400',
        badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
      };
      case 'maintenance': return {
        bg: 'from-amber-500/10 to-orange-500/10',
        border: 'border-amber-500/30',
        text: 'text-amber-400',
        badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      };
      default: return {
        bg: 'from-gray-500/10 to-slate-500/10',
        border: 'border-gray-500/30',
        text: 'text-gray-400',
        badge: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
      };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Card 
        className={`bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden ${
          unreadCount > 0 ? 'ring-2 ring-red-500/30 ring-offset-2 ring-offset-[#0a0d14]' : ''
        }`}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-white" />
              {/* Пульсирующий индикатор непрочитанных */}
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 flex items-center justify-center">
                  <div className="absolute w-5 h-5 bg-red-500 rounded-full animate-ping opacity-75"></div>
                  <div className="relative w-5 h-5 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold border-2 border-[#0a0d14]">
                    {unreadCount}
                  </div>
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">News & Updates</h3>
                {unreadCount > 0 && (
                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs animate-pulse">
                    {unreadCount} new
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-400">Latest announcements from administration</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </Button>
        </div>

        {/* News List */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3">
                {mockNews.slice(0, 3).map((news, index) => {
                  const colors = getNewsColor(news.type);

                  return (
                    <motion.div
                      key={news.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div
                        className={`relative p-4 rounded-xl bg-gradient-to-r ${colors.bg} border ${colors.border} hover:border-opacity-50 transition-all cursor-pointer group`}
                        onClick={() => handleNewsClick(news)}
                      >
                        {/* New Badge */}
                        {news.isNew && (
                          <div className="absolute top-2 right-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                          </div>
                        )}

                        {/* Header */}
                        <div className="flex items-start gap-3">
                          <div className={`${colors.text} mt-0.5`}>
                            {getNewsIcon(news.type)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-white text-sm leading-tight group-hover:text-cyan-400 transition-colors">
                              {news.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge className={`${colors.badge} border text-xs capitalize`}>
                                {news.type}
                              </Badge>
                              <span className="text-xs text-gray-500">{news.date}</span>
                            </div>
                            <p className="text-sm text-gray-400 mt-2 line-clamp-2">
                              {news.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* View All Button */}
                <Button
                  variant="outline"
                  className="w-full border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-400"
                >
                  <Newspaper className="w-4 h-4 mr-2" />
                  View All News
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Detail Modal */}
      <NewsDetailModal
        news={selectedNews}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
      />
    </motion.div>
  );
}