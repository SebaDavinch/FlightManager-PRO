import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { NewsDetailModal } from './NewsDetailModal';
import { 
  Newspaper, 
  X, 
  Search,
  Sparkles,
  TrendingUp,
  AlertCircle,
  Filter
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';

// Mock news data - расширенный список
const allNews = [
  {
    id: 1,
    title: 'New Aircraft Added: Boeing 787-10 Dreamliner',
    content: 'We are excited to announce the addition of the Boeing 787-10 Dreamliner to our aircraft fleet! This aircraft offers improved fuel efficiency and range. The 787-10 is the longest variant of the Dreamliner family, featuring advanced composite materials and state-of-the-art avionics. It can carry up to 330 passengers in a typical two-class configuration and has a range of 6,430 nautical miles.',
    type: 'feature' as const,
    date: '2026-02-18',
    isNew: true,
    author: 'Flight Manager Team',
    views: 1234
  },
  {
    id: 2,
    title: 'Economy Update: Fuel Prices Adjustment',
    content: 'Due to global market changes, fuel prices have been adjusted by +5%. Plan your routes accordingly to maintain profitability. This adjustment reflects current market conditions and will affect all servers. Consider optimizing your routes and aircraft selection to minimize the impact on your operations.',
    type: 'update' as const,
    date: '2026-02-17',
    isNew: true,
    author: 'Admin',
    views: 892
  },
  {
    id: 3,
    title: 'Server Maintenance: EU-West-2',
    content: 'Scheduled maintenance for EU-West-2 server on February 20th, 03:00-05:00 UTC. Expect brief downtime. During this time, we will be upgrading server hardware and implementing performance improvements. All data will be preserved.',
    type: 'maintenance' as const,
    date: '2026-02-16',
    isNew: false,
    author: 'Server Team',
    views: 567
  },
  {
    id: 4,
    title: 'Alliance System Improvements',
    content: 'We have enhanced the Alliance system with new features including alliance tournaments, shared revenue pools, and improved member management tools. Check out the Alliance page for more details!',
    type: 'feature' as const,
    date: '2026-02-15',
    isNew: false,
    author: 'Development Team',
    views: 2341
  },
  {
    id: 5,
    title: 'Weather System 2.0 Released',
    content: 'The new weather system is now live! Experience 18 different weather conditions affecting your flights in real-time. Dynamic weather patterns will now impact fuel consumption, flight times, and passenger satisfaction.',
    type: 'feature' as const,
    date: '2026-02-14',
    isNew: false,
    author: 'Flight Manager Team',
    views: 3456
  },
  {
    id: 6,
    title: 'Premium Subscription Sale - 30% Off',
    content: 'For a limited time, get 30% off on all premium subscription plans! Upgrade now to unlock exclusive features, priority support, and bonus starting capital. Offer valid until February 28th.',
    type: 'update' as const,
    date: '2026-02-13',
    isNew: false,
    author: 'Marketing Team',
    views: 1876
  },
];

export function NewsModal() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [selectedNews, setSelectedNews] = useState<typeof allNews[0] | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const unreadCount = allNews.filter(n => n.isNew).length;

  const filteredNews = allNews.filter(news => {
    const matchesSearch = news.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         news.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = !filterType || news.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleNewsClick = (news: typeof allNews[0]) => {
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="relative p-2 text-gray-400 hover:text-cyan-400 transition-colors">
          <Newspaper className="w-5 h-5" />
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-[#0a0d14]">
              {unreadCount}
            </div>
          )}
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-4xl max-h-[85vh] bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden p-0">
        {/* Header */}
        <DialogHeader className="p-6 border-b border-[#1a1f2e] bg-gradient-to-r from-orange-500/10 to-red-500/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                <Newspaper className="w-6 h-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-white">
                  News & Updates
                </DialogTitle>
                <p className="text-sm text-gray-400 mt-1">
                  {allNews.length} announcements • {unreadCount} unread
                </p>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Search & Filter */}
        <div className="px-6 py-4 border-b border-[#1a1f2e] space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search news..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[#141927]/50 border-[#1a1f2e] text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <Button
              variant={filterType === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType(null)}
              className={filterType === null ? 'bg-cyan-500 hover:bg-cyan-600' : 'border-[#1a1f2e]'}
            >
              All
            </Button>
            <Button
              variant={filterType === 'feature' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('feature')}
              className={filterType === 'feature' ? 'bg-purple-500 hover:bg-purple-600' : 'border-[#1a1f2e]'}
            >
              Features
            </Button>
            <Button
              variant={filterType === 'update' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('update')}
              className={filterType === 'update' ? 'bg-cyan-500 hover:bg-cyan-600' : 'border-[#1a1f2e]'}
            >
              Updates
            </Button>
            <Button
              variant={filterType === 'maintenance' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterType('maintenance')}
              className={filterType === 'maintenance' ? 'bg-amber-500 hover:bg-amber-600' : 'border-[#1a1f2e]'}
            >
              Maintenance
            </Button>
          </div>
        </div>

        {/* News List */}
        <div className="overflow-y-auto max-h-[calc(85vh-240px)] px-6 py-4">
          <div className="space-y-3">
            {filteredNews.map((news, index) => {
              const colors = getNewsColor(news.type);
              const isSelected = selectedNews === news.id;

              return (
                <motion.div
                  key={news.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div
                    className={`relative p-4 rounded-xl bg-gradient-to-r ${colors.bg} border ${colors.border} hover:border-opacity-50 transition-all cursor-pointer group`}
                    onClick={() => handleNewsClick(news)}
                  >
                    {/* New Badge */}
                    {news.isNew && (
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                          NEW
                        </Badge>
                      </div>
                    )}

                    {/* Header */}
                    <div className="flex items-start gap-3">
                      <div className={`${colors.text} mt-0.5`}>
                        {getNewsIcon(news.type)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-white text-base leading-tight pr-12 group-hover:text-cyan-400 transition-colors">
                          {news.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={`${colors.badge} border text-xs capitalize`}>
                            {news.type}
                          </Badge>
                          <span className="text-xs text-gray-500">{news.date}</span>
                          <span className="text-xs text-gray-500">• {news.views} views</span>
                        </div>

                        {/* Preview */}
                        <p className="text-sm text-gray-400 mt-2 line-clamp-2">
                          {news.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {filteredNews.length === 0 && (
              <div className="text-center py-12">
                <Newspaper className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No news found</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>

      {/* Detail Modal */}
      <NewsDetailModal
        news={selectedNews}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
      />
    </Dialog>
  );
}