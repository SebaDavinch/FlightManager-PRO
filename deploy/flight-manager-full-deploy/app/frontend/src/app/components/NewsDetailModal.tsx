import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  X,
  Sparkles,
  TrendingUp,
  AlertCircle,
  Newspaper,
  Calendar,
  User,
  Eye,
  Share2,
  Bookmark,
  CheckCircle2
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface NewsItem {
  id: number;
  title: string;
  content: string;
  type: 'feature' | 'update' | 'maintenance';
  date: string;
  isNew: boolean;
  author: string;
  views?: number;
}

interface NewsDetailModalProps {
  news: NewsItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkAsRead?: (id: number) => void;
}

export function NewsDetailModal({ news, open, onOpenChange, onMarkAsRead }: NewsDetailModalProps) {
  if (!news) return null;

  const getNewsIcon = (type: string) => {
    switch (type) {
      case 'feature': return <Sparkles className="w-5 h-5" />;
      case 'update': return <TrendingUp className="w-5 h-5" />;
      case 'maintenance': return <AlertCircle className="w-5 h-5" />;
      default: return <Newspaper className="w-5 h-5" />;
    }
  };

  const getNewsColor = (type: string) => {
    switch (type) {
      case 'feature': return {
        bg: 'from-purple-500/20 to-pink-500/20',
        border: 'border-purple-500/50',
        text: 'text-purple-400',
        badge: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        glow: 'shadow-purple-500/20'
      };
      case 'update': return {
        bg: 'from-cyan-500/20 to-blue-500/20',
        border: 'border-cyan-500/50',
        text: 'text-cyan-400',
        badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
        glow: 'shadow-cyan-500/20'
      };
      case 'maintenance': return {
        bg: 'from-amber-500/20 to-orange-500/20',
        border: 'border-amber-500/50',
        text: 'text-amber-400',
        badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
        glow: 'shadow-amber-500/20'
      };
      default: return {
        bg: 'from-gray-500/20 to-slate-500/20',
        border: 'border-gray-500/50',
        text: 'text-gray-400',
        badge: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
        glow: 'shadow-gray-500/20'
      };
    }
  };

  const colors = getNewsColor(news.type);

  const handleMarkAsRead = () => {
    if (onMarkAsRead && news.isNew) {
      onMarkAsRead(news.id);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden p-0">
        {/* Header с градиентом */}
        <DialogHeader className={`relative p-6 border-b border-[#1a1f2e] bg-gradient-to-r ${colors.bg} overflow-hidden`}>
          {/* Decorative glow */}
          <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-50 blur-xl`}></div>
          
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-start gap-3 flex-1">
                <div className={`${colors.text} mt-1`}>
                  {getNewsIcon(news.type)}
                </div>
                <div className="flex-1">
                  <DialogTitle className="text-2xl font-bold text-white leading-tight mb-3">
                    {news.title}
                  </DialogTitle>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={`${colors.badge} border text-xs capitalize`}>
                      {news.type}
                    </Badge>
                    {news.isNew && (
                      <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs animate-pulse">
                        NEW
                      </Badge>
                    )}
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>{news.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <User className="w-3 h-3" />
                      <span>{news.author}</span>
                    </div>
                    {news.views && (
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Eye className="w-3 h-3" />
                        <span>{news.views.toLocaleString()} views</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-280px)] px-6 py-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="prose prose-invert max-w-none"
          >
            <p className="text-base text-gray-300 leading-relaxed whitespace-pre-wrap">
              {news.content}
            </p>
            
            {/* Extended content example */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <h3 className="text-lg font-bold text-white mb-3">Key Highlights</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Enhanced performance and stability</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Improved user experience across all platforms</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>New features based on community feedback</span>
                </li>
              </ul>
            </div>

            {/* Call to action */}
            {news.type === 'feature' && (
              <div className={`mt-6 p-4 rounded-xl bg-gradient-to-r ${colors.bg} border ${colors.border}`}>
                <p className="text-sm text-gray-300 mb-2">
                  <strong className="text-white">Ready to try it out?</strong>
                </p>
                <p className="text-sm text-gray-400">
                  Check out the new features in your dashboard or visit the help center for more information.
                </p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-[#1a1f2e] bg-[#0a0d14]/50">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {news.isNew && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAsRead}
                  className="border-green-500/30 hover:border-green-500/50 hover:bg-green-500/10 text-green-400"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Mark as Read
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-400"
              >
                <Bookmark className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-400"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                onClick={() => onOpenChange(false)}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
