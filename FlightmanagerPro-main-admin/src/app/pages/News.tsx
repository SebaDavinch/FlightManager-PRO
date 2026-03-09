import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import {
  Newspaper,
  Search,
  Calendar,
  Eye,
  Pin,
  ArrowLeft,
  Sparkles,
  Wrench,
  Star,
  Megaphone,
  AlertTriangle,
  Globe,
  ChevronDown,
  ChevronUp,
  Clock,
  Plane,
  Filter,
  Home,
  X,
} from 'lucide-react';
import { Footer } from '../components/Footer';

type NewsCategory = 'update' | 'maintenance' | 'event' | 'announcement' | 'hotfix' | 'community';
type NewsPriority = 'normal' | 'important' | 'critical';

interface NewsArticle {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: NewsCategory;
  priority: NewsPriority;
  author: string;
  publishedAt: string;
  isPinned: boolean;
  views: number;
  tags: string[];
}

const categoryConfig: Record<NewsCategory, { label: string; color: string; icon: React.ReactNode; bg: string }> = {
  update: { label: 'Update', color: 'text-blue-400', icon: <Sparkles className="w-4 h-4" />, bg: 'bg-blue-500/10 border-blue-500/20' },
  maintenance: { label: 'Maintenance', color: 'text-amber-400', icon: <Wrench className="w-4 h-4" />, bg: 'bg-amber-500/10 border-amber-500/20' },
  event: { label: 'Event', color: 'text-purple-400', icon: <Star className="w-4 h-4" />, bg: 'bg-purple-500/10 border-purple-500/20' },
  announcement: { label: 'Announcement', color: 'text-cyan-400', icon: <Megaphone className="w-4 h-4" />, bg: 'bg-cyan-500/10 border-cyan-500/20' },
  hotfix: { label: 'Hotfix', color: 'text-red-400', icon: <AlertTriangle className="w-4 h-4" />, bg: 'bg-red-500/10 border-red-500/20' },
  community: { label: 'Community', color: 'text-green-400', icon: <Globe className="w-4 h-4" />, bg: 'bg-green-500/10 border-green-500/20' },
};

// Published news from admin — in a real app this would come from an API/Supabase
const publishedArticles: NewsArticle[] = [
  {
    id: '1',
    title: 'Flight Manager: PRO v0.1 Alpha - Early Access Launch',
    content: `We're excited to announce the launch of Flight Manager: PRO v0.1 Alpha!\n\n## What's New\n\n- **15 New Aircraft Models** including the A350-1000 and B777-9\n- **Smart Pair Routes** - Automatically create reverse routes\n- **Enhanced Seat Configuration** with IFE pricing\n- **Alliance System** improvements\n\n## Bug Fixes\n\n- Fixed fleet aircraft not propagating to route editor\n- Resolved LogoPicker overlay rendering issues\n- Performance improvements for large fleets\n\nThank you for playing Flight Manager: PRO!`,
    excerpt: 'Major update with 15 new aircraft, Smart Pair routes, and enhanced seat configuration.',
    category: 'update',
    priority: 'important',
    author: 'Admin',
    publishedAt: '2026-02-28T14:00:00Z',
    isPinned: true,
    views: 3847,
    tags: ['v0.1-alpha', 'aircraft', 'routes', 'seats'],
  },
  {
    id: '3',
    title: 'Community Challenge: Longest Route Network',
    content: 'Participate in our first community challenge! Build the longest route network by distance and win exclusive rewards.\n\nRules:\n- Routes must be operational with at least 1 flight per week\n- Only active airlines qualify\n- Challenge ends March 15th\n\nPrizes:\n- 1st: Exclusive airline livery + $10M in-game bonus\n- 2nd: $5M in-game bonus\n- 3rd: $2M in-game bonus',
    excerpt: 'Build the longest route network for exclusive rewards!',
    category: 'event',
    priority: 'normal',
    author: 'Admin',
    publishedAt: '2026-02-25T14:00:00Z',
    isPinned: false,
    views: 2156,
    tags: ['challenge', 'community', 'rewards'],
  },
  {
    id: '4',
    title: 'Hotfix v0.1.1 - Critical Bug Fix',
    content: 'Emergency hotfix deployed to address a critical issue with flight revenue calculations.\n\nFixed:\n- Revenue not calculating correctly for routes > 5000km\n- Passenger load factor display error\n\nNo downtime required.',
    excerpt: 'Critical fix for revenue calculation on long-haul routes.',
    category: 'hotfix',
    priority: 'critical',
    author: 'Admin',
    publishedAt: '2026-02-20T09:35:00Z',
    isPinned: false,
    views: 5210,
    tags: ['hotfix', 'bugfix', 'revenue'],
  },
  {
    id: '6',
    title: 'Welcome to Early Access!',
    content: 'Welcome to Flight Manager: PRO! We are thrilled to open our doors for early access testing.\n\nDuring the alpha phase you can expect:\n- Regular content updates every 1-2 weeks\n- Direct developer interaction on Discord\n- Your feedback shapes the game\n\nKnown limitations in v0.1 Alpha:\n- Some UI elements are placeholders\n- Economy balancing is ongoing\n- Multiplayer features are limited\n\nThank you for being part of this journey!',
    excerpt: 'Welcome to the early access program for Flight Manager: PRO.',
    category: 'announcement',
    priority: 'normal',
    author: 'Admin',
    publishedAt: '2026-02-15T10:00:00Z',
    isPinned: false,
    views: 8420,
    tags: ['welcome', 'early-access', 'alpha'],
  },
  {
    id: '7',
    title: 'Scheduled Maintenance Complete - Feb 18',
    content: 'The scheduled maintenance window has been completed successfully. All servers are back online.\n\nChanges applied:\n- Database optimization for faster load times\n- CDN improvements for asset delivery\n- Security patches\n\nThank you for your patience!',
    excerpt: 'Maintenance completed. All systems operational.',
    category: 'maintenance',
    priority: 'normal',
    author: 'Admin',
    publishedAt: '2026-02-18T06:00:00Z',
    isPinned: false,
    views: 1890,
    tags: ['maintenance', 'infrastructure'],
  },
  {
    id: '8',
    title: 'Community Spotlight: Top Airlines of February',
    content: 'Congratulations to the top performing airlines in February!\n\nHighlights:\n- **SkyBridge Airways** - Fastest growing fleet (32 aircraft)\n- **Horizon Pacific** - Most profitable route network\n- **Atlas Global** - Highest passenger satisfaction rating\n- **Nova Air** - Most creative route network design\n\nKeep up the great work, everyone!',
    excerpt: 'Celebrating the top airlines and players of February 2026.',
    category: 'community',
    priority: 'normal',
    author: 'Admin',
    publishedAt: '2026-02-28T18:00:00Z',
    isPinned: false,
    views: 3100,
    tags: ['community', 'spotlight', 'february'],
  },
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function formatRelative(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

// Simple markdown-ish renderer
function renderContent(content: string) {
  return content.split('\n').map((line, i) => {
    if (line.startsWith('## ')) {
      return <h3 key={i} className="text-lg font-bold text-white mt-5 mb-2">{line.slice(3)}</h3>;
    }
    if (line.startsWith('- **')) {
      const match = line.match(/^- \*\*(.+?)\*\*(.*)$/);
      if (match) {
        return (
          <div key={i} className="flex items-start gap-2 ml-2 mb-1">
            <span className="text-cyan-400 mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
            <span><span className="font-semibold text-white">{match[1]}</span><span className="text-gray-400">{match[2]}</span></span>
          </div>
        );
      }
    }
    if (line.startsWith('- ')) {
      return (
        <div key={i} className="flex items-start gap-2 ml-2 mb-1">
          <span className="text-gray-500 mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-500 shrink-0" />
          <span className="text-gray-400">{line.slice(2)}</span>
        </div>
      );
    }
    if (line.trim() === '') return <div key={i} className="h-2" />;
    return <p key={i} className="text-gray-400 leading-relaxed">{line}</p>;
  });
}

export function News() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<NewsCategory | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = publishedArticles
    .filter((a) => {
      if (filterCategory !== 'all' && a.category !== filterCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });

  return (
    <div className="min-h-screen bg-[#060910] text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#060910]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/landing')}
              className="text-gray-400 hover:text-white hover:bg-white/5 gap-1.5"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Button>
            <div className="h-5 w-px bg-[#1e2538]" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Newspaper className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-tight">Game News</div>
                <div className="text-[10px] text-gray-500">Flight Manager: PRO</div>
              </div>
            </div>
          </div>
          <Badge className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs">
            v0.1 Alpha
          </Badge>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Latest{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              News
            </span>
          </h1>
          <p className="text-gray-500">
            Stay up to date with the latest updates, events and announcements.
          </p>
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          className="mb-8 space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news..."
                className="w-full bg-[#0c1018] border border-[#1a1f2e] text-white rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-cyan-500/40 placeholder:text-gray-600 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className={`border-[#1a1f2e] text-gray-400 hover:text-white hover:bg-[#0c1018] gap-1.5 shrink-0 h-[42px] px-4 ${
                filterCategory !== 'all' ? 'border-cyan-500/40 text-cyan-400' : ''
              }`}
            >
              <Filter className="w-4 h-4" />
              Filter
            </Button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => setFilterCategory('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                      filterCategory === 'all'
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                        : 'bg-[#0c1018] text-gray-500 border border-[#1a1f2e] hover:text-gray-300'
                    }`}
                  >
                    All
                  </button>
                  {Object.entries(categoryConfig).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => setFilterCategory(key as NewsCategory)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 ${
                        filterCategory === key
                          ? `${cfg.bg} ${cfg.color} border`
                          : 'bg-[#0c1018] text-gray-500 border border-[#1a1f2e] hover:text-gray-300'
                      }`}
                    >
                      {cfg.icon}
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Articles */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <Newspaper className="w-16 h-16 text-gray-700 mx-auto mb-4" />
              <div className="text-gray-400 text-lg mb-1">No news found</div>
              <div className="text-gray-600 text-sm">
                {searchQuery || filterCategory !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Check back later for updates'}
              </div>
            </motion.div>
          ) : (
            filtered.map((article, i) => {
              const isExpanded = expandedId === article.id;
              const cfg = categoryConfig[article.category];
              return (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card
                    className={`bg-[#0c1018]/80 border-[#1a1f2e] overflow-hidden transition-all hover:border-[#252d42] ${
                      article.isPinned ? 'border-l-2 border-l-amber-500/60' : ''
                    } ${article.priority === 'critical' ? 'border-l-2 border-l-red-500/60' : ''}`}
                  >
                    {/* Article Header */}
                    <div
                      className="p-5 sm:p-6 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : article.id)}
                    >
                      <div className="flex items-start gap-3 sm:gap-4">
                        {/* Category Icon */}
                        <div
                          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${cfg.bg} border flex items-center justify-center shrink-0 ${cfg.color}`}
                        >
                          {cfg.icon}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          {/* Badges row */}
                          <div className="flex items-center gap-2 flex-wrap mb-1.5">
                            <Badge className={`${cfg.bg} ${cfg.color} border text-[10px] gap-1`}>
                              {cfg.label}
                            </Badge>
                            {article.isPinned && (
                              <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 border text-[10px] gap-1">
                                <Pin className="w-3 h-3" />
                                Pinned
                              </Badge>
                            )}
                            {article.priority === 'critical' && (
                              <Badge className="bg-red-500/10 text-red-400 border-red-500/20 border text-[10px] gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                Critical
                              </Badge>
                            )}
                            {article.priority === 'important' && (
                              <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 border text-[10px] gap-1">
                                Important
                              </Badge>
                            )}
                          </div>

                          {/* Title */}
                          <h2 className="text-white font-semibold text-base sm:text-lg leading-snug mb-1.5 group-hover:text-cyan-400 transition-colors">
                            {article.title}
                          </h2>

                          {/* Excerpt */}
                          {!isExpanded && (
                            <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                              {article.excerpt}
                            </p>
                          )}

                          {/* Meta */}
                          <div className="flex items-center gap-3 sm:gap-4 text-xs text-gray-600 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(article.publishedAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {formatRelative(article.publishedAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" />
                              {article.views.toLocaleString()}
                            </span>
                            {article.tags.length > 0 && (
                              <div className="hidden sm:flex items-center gap-1.5">
                                {article.tags.slice(0, 3).map((t) => (
                                  <span
                                    key={t}
                                    className="bg-[#141927] px-2 py-0.5 rounded text-gray-500 cursor-pointer hover:text-gray-300 transition-colors"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSearchQuery(t);
                                    }}
                                  >
                                    #{t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Expand toggle */}
                        <div className="shrink-0 mt-1">
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-600" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-600" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expanded content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-6 pb-6 pt-0">
                            <div className="border-t border-[#1a1f2e] pt-5">
                              <div className="bg-[#080c14] rounded-xl p-5 sm:p-6 border border-[#141927]">
                                {renderContent(article.content)}
                              </div>

                              {/* Tags full */}
                              {article.tags.length > 0 && (
                                <div className="flex items-center gap-2 mt-4 flex-wrap">
                                  {article.tags.map((t) => (
                                    <span
                                      key={t}
                                      className="bg-[#141927] px-2.5 py-1 rounded-lg text-xs text-gray-500 cursor-pointer hover:text-cyan-400 hover:bg-cyan-500/5 transition-all"
                                      onClick={() => setSearchQuery(t)}
                                    >
                                      #{t}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div className="text-xs text-gray-600 mt-3">
                                Published by {article.author}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Footer area */}
        <div className="mt-12 text-center text-xs text-gray-600">
          Showing {filtered.length} of {publishedArticles.length} articles
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[#1a1f2e]/50 max-w-5xl mx-auto mt-8">
        <Footer />
      </div>
    </div>
  );
}
