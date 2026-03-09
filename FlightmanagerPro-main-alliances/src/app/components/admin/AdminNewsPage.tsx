import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  Newspaper,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Send,
  Clock,
  Pin,
  Star,
  Filter,
  Calendar,
  ChevronDown,
  ChevronUp,
  X,
  Save,
  Image as ImageIcon,
  FileText,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Globe,
  Megaphone,
  Wrench,
  Sparkles,
  ArrowUp,
  MoreVertical,
  Copy,
  ExternalLink,
  Gamepad2,
  MonitorPlay,
  ToggleLeft,
  ToggleRight,
  Hash,
  Info,
  Flame,
  MessageSquare,
} from 'lucide-react';
import { DiscordIcon } from '../icons/DiscordIcon';
import { toast } from 'sonner';

// ===== Types =====

type NewsCategory = 'update' | 'maintenance' | 'event' | 'announcement' | 'hotfix' | 'community' | 'devlog';
type NewsStatus = 'draft' | 'scheduled' | 'published' | 'archived';
type NewsPriority = 'normal' | 'important' | 'critical';

interface NewsArticle {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  category: NewsCategory;
  status: NewsStatus;
  priority: NewsPriority;
  author: string;
  createdAt: string;
  publishedAt: string | null;
  scheduledAt: string | null;
  updatedAt: string;
  isPinned: boolean;
  views: number;
  tags: string[];
  coverImage: string | null;
  // Distribution channels
  publishToWebsite: boolean;
  publishToDiscord: boolean;
  publishToGame: boolean;
  // Discord embed config
  discordEmbedColor: string;
  discordChannelId: string;
  discordMentionEveryone: boolean;
}

// ===== Config =====

const categoryConfig: Record<NewsCategory, { label: string; color: string; icon: React.ReactNode; emoji: string }> = {
  update: { label: 'Update', color: 'blue', icon: <Sparkles className="w-3.5 h-3.5" />, emoji: '🚀' },
  maintenance: { label: 'Maintenance', color: 'amber', icon: <Wrench className="w-3.5 h-3.5" />, emoji: '🔧' },
  event: { label: 'Event', color: 'purple', icon: <Star className="w-3.5 h-3.5" />, emoji: '🎉' },
  announcement: { label: 'Announcement', color: 'cyan', icon: <Megaphone className="w-3.5 h-3.5" />, emoji: '📢' },
  hotfix: { label: 'Hotfix', color: 'red', icon: <Flame className="w-3.5 h-3.5" />, emoji: '🔥' },
  community: { label: 'Community', color: 'green', icon: <Globe className="w-3.5 h-3.5" />, emoji: '🌍' },
  devlog: { label: 'Devlog', color: 'orange', icon: <FileText className="w-3.5 h-3.5" />, emoji: '📝' },
};

const statusConfig: Record<NewsStatus, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'gray' },
  scheduled: { label: 'Scheduled', color: 'amber' },
  published: { label: 'Published', color: 'emerald' },
  archived: { label: 'Archived', color: 'slate' },
};

const priorityConfig: Record<NewsPriority, { label: string; color: string; icon: React.ReactNode; badgeClass: string }> = {
  normal: {
    label: 'Information',
    color: 'blue',
    icon: <Newspaper className="w-3.5 h-3.5" />,
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  },
  important: {
    label: 'Important',
    color: 'amber',
    icon: <Info className="w-3.5 h-3.5" />,
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  critical: {
    label: 'IMPORTANT',
    color: 'red',
    icon: <AlertCircle className="w-3.5 h-3.5" />,
    badgeClass: 'bg-red-500/10 text-red-400 border-red-500/20',
  },
};

const discordEmbedColors: Record<string, string> = {
  '#5865F2': 'Discord Blue',
  '#57F287': 'Green',
  '#FEE75C': 'Yellow',
  '#ED4245': 'Red',
  '#EB459E': 'Pink',
  '#F47B67': 'Orange',
  '#00D4AA': 'Teal',
};

const discordChannels = [
  { id: 'announcements', name: '#announcements' },
  { id: 'updates', name: '#updates' },
  { id: 'events', name: '#events' },
  { id: 'maintenance', name: '#maintenance-alerts' },
];

// ===== Mock Data =====

const mockArticles: NewsArticle[] = [
  {
    id: '1',
    title: 'Flight Manager: PRO v0.1 Alpha - Early Access Launch',
    content: `We're excited to announce the launch of Flight Manager: PRO v0.1 Alpha!\n\n## What's New\n\n- **15 New Aircraft Models** including the A350-1000 and B777-9\n- **Smart Pair Routes** - Automatically create reverse routes\n- **Enhanced Seat Configuration** with IFE pricing\n- **Alliance System** improvements\n\n## Bug Fixes\n\n- Fixed fleet aircraft not propagating to route editor\n- Resolved LogoPicker overlay rendering issues\n- Performance improvements for large fleets\n\nThank you for playing Flight Manager: PRO!`,
    excerpt: 'Major update with 15 new aircraft, Smart Pair routes, and enhanced seat configuration.',
    category: 'update',
    status: 'published',
    priority: 'important',
    author: 'sebadavinch',
    createdAt: '2026-02-28T10:00:00Z',
    publishedAt: '2026-02-28T14:00:00Z',
    scheduledAt: null,
    updatedAt: '2026-02-28T14:00:00Z',
    isPinned: true,
    views: 3847,
    tags: ['v0.1-alpha', 'aircraft', 'routes', 'seats'],
    coverImage: null,
    publishToWebsite: true,
    publishToDiscord: true,
    publishToGame: true,
    discordEmbedColor: '#5865F2',
    discordChannelId: 'announcements',
    discordMentionEveryone: true,
  },
  {
    id: '2',
    title: 'Scheduled Maintenance - March 3rd, 2026',
    content: 'We will be performing scheduled server maintenance on March 3rd from 02:00 to 06:00 UTC.\n\nDuring this time, all game servers will be temporarily unavailable.\n\nWhat to expect:\n- Server downtime: ~4 hours\n- Database migrations for new features\n- CDN cache purge\n\nPlease plan accordingly.',
    excerpt: 'Server maintenance scheduled for March 3rd, 02:00-06:00 UTC.',
    category: 'maintenance',
    status: 'scheduled',
    priority: 'critical',
    author: 'sebadavinch',
    createdAt: '2026-03-01T08:00:00Z',
    publishedAt: null,
    scheduledAt: '2026-03-02T18:00:00Z',
    updatedAt: '2026-03-01T08:00:00Z',
    isPinned: false,
    views: 0,
    tags: ['maintenance', 'downtime'],
    coverImage: null,
    publishToWebsite: true,
    publishToDiscord: true,
    publishToGame: true,
    discordEmbedColor: '#FEE75C',
    discordChannelId: 'maintenance',
    discordMentionEveryone: true,
  },
  {
    id: '3',
    title: 'Community Challenge: Longest Route Network',
    content: 'Participate in our first community challenge!\n\nBuild the longest route network by distance and win exclusive rewards.\n\nRules:\n- Routes must be operational with at least 1 flight per week\n- Only active airlines qualify\n- Challenge ends March 15th\n\nPrizes:\n- 1st: Exclusive airline livery + $10M in-game bonus\n- 2nd: $5M in-game bonus\n- 3rd: $2M in-game bonus',
    excerpt: 'Build the longest route network for exclusive rewards!',
    category: 'event',
    status: 'published',
    priority: 'normal',
    author: 'sebadavinch',
    createdAt: '2026-02-25T12:00:00Z',
    publishedAt: '2026-02-25T14:00:00Z',
    scheduledAt: null,
    updatedAt: '2026-02-25T14:00:00Z',
    isPinned: false,
    views: 2156,
    tags: ['challenge', 'community', 'rewards'],
    coverImage: null,
    publishToWebsite: true,
    publishToDiscord: true,
    publishToGame: false,
    discordEmbedColor: '#EB459E',
    discordChannelId: 'events',
    discordMentionEveryone: false,
  },
  {
    id: '4',
    title: 'Hotfix v0.1.1 - Critical Revenue Bug Fix',
    content: 'Emergency hotfix deployed to address a critical issue with flight revenue calculations.\n\nFixed:\n- Revenue not calculating correctly for routes > 5000km\n- Passenger load factor display error\n\nNo downtime required.',
    excerpt: 'Critical fix for revenue calculation on long-haul routes.',
    category: 'hotfix',
    status: 'published',
    priority: 'critical',
    author: 'sebadavinch',
    createdAt: '2026-02-20T09:30:00Z',
    publishedAt: '2026-02-20T09:35:00Z',
    scheduledAt: null,
    updatedAt: '2026-02-20T09:35:00Z',
    isPinned: false,
    views: 5210,
    tags: ['hotfix', 'bugfix', 'revenue'],
    coverImage: null,
    publishToWebsite: true,
    publishToDiscord: true,
    publishToGame: true,
    discordEmbedColor: '#ED4245',
    discordChannelId: 'announcements',
    discordMentionEveryone: true,
  },
  {
    id: '5',
    title: 'Welcome Message Draft',
    content: 'Welcome to Flight Manager: PRO! Start your aviation empire today...',
    excerpt: 'Draft welcome message for new players.',
    category: 'announcement',
    status: 'draft',
    priority: 'normal',
    author: 'sebadavinch',
    createdAt: '2026-03-01T06:00:00Z',
    publishedAt: null,
    scheduledAt: null,
    updatedAt: '2026-03-01T06:00:00Z',
    isPinned: false,
    views: 0,
    tags: ['welcome', 'onboarding'],
    coverImage: null,
    publishToWebsite: true,
    publishToDiscord: false,
    publishToGame: false,
    discordEmbedColor: '#5865F2',
    discordChannelId: 'announcements',
    discordMentionEveryone: false,
  },
];

// ===== Sub-components =====

function CategoryBadge({ category }: { category: NewsCategory }) {
  const cfg = categoryConfig[category];
  return (
    <Badge className={`bg-${cfg.color}-500/10 text-${cfg.color}-400 border-${cfg.color}-500/20 border gap-1 text-[10px]`}>
      {cfg.icon}
      {cfg.label}
    </Badge>
  );
}

function StatusBadge({ status }: { status: NewsStatus }) {
  const cfg = statusConfig[status];
  return (
    <Badge className={`bg-${cfg.color}-500/10 text-${cfg.color}-400 border-${cfg.color}-500/20 border text-[10px]`}>
      {cfg.label}
    </Badge>
  );
}

function PriorityIndicator({ priority }: { priority: NewsPriority }) {
  const cfg = priorityConfig[priority];
  return (
    <Badge className={`${cfg.badgeClass} border gap-1 text-[10px]`}>
      {cfg.icon}
      {cfg.label}
    </Badge>
  );
}

// ===== Discord Embed Preview =====

function DiscordEmbedPreview({
  title,
  excerpt,
  category,
  priority,
  embedColor,
  channelId,
  mentionEveryone,
}: {
  title: string;
  excerpt: string;
  category: NewsCategory;
  priority: NewsPriority;
  embedColor: string;
  channelId: string;
  mentionEveryone: boolean;
}) {
  const catCfg = categoryConfig[category];
  const priCfg = priorityConfig[priority];
  const channel = discordChannels.find((c) => c.id === channelId);

  return (
    <div className="bg-[#313338] rounded-lg overflow-hidden border border-[#3f4147]">
      {/* Channel header */}
      <div className="px-4 py-2 bg-[#2b2d31] flex items-center gap-2 border-b border-[#3f4147]">
        <Hash className="w-4 h-4 text-[#80848e]" />
        <span className="text-sm text-[#f2f3f5] font-medium">{channel?.name.replace('#', '') || 'announcements'}</span>
      </div>

      <div className="p-4">
        {/* Bot message */}
        <div className="flex gap-3">
          {/* Bot avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">FM</span>
          </div>

          <div className="flex-1 min-w-0">
            {/* Bot name + timestamp */}
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[#f2f3f5] font-medium text-sm">FM:PRO News</span>
              <Badge className="bg-[#5865F2] text-white text-[9px] px-1 py-0 border-0 rounded-sm">BOT</Badge>
              <span className="text-[#80848e] text-[11px]">Today at {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>

            {/* @everyone mention */}
            {mentionEveryone && (
              <div className="mb-2">
                <span className="bg-[#5865F2]/20 text-[#dee0fc] px-0.5 rounded-sm text-sm">@everyone</span>
              </div>
            )}

            {/* Embed */}
            <div className="flex rounded overflow-hidden max-w-[520px]">
              {/* Left color bar */}
              <div className="w-1 shrink-0" style={{ backgroundColor: embedColor }} />

              {/* Embed content */}
              <div className="bg-[#2b2d31] p-3 flex-1 min-w-0">
                {/* Author line */}
                <div className="flex items-center gap-1.5 mb-1.5">
                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <span className="text-white text-[8px] font-bold">FM</span>
                  </div>
                  <span className="text-[#f2f3f5] text-xs font-medium">Flight Manager: PRO</span>
                </div>

                {/* Title */}
                <div className="text-[#00a8fc] text-sm font-medium mb-1 hover:underline cursor-pointer leading-snug">
                  {catCfg.emoji} {title || 'Article Title'}
                </div>

                {/* Description */}
                <div className="text-[#dcddde] text-[13px] leading-relaxed line-clamp-3">
                  {excerpt || 'Article description will appear here...'}
                </div>

                {/* Fields */}
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div>
                    <div className="text-[#dcddde] text-[11px] font-medium">Category</div>
                    <div className="text-[#b5bac1] text-[11px]">{catCfg.label}</div>
                  </div>
                  <div>
                    <div className="text-[#dcddde] text-[11px] font-medium">Priority</div>
                    <div className="text-[#b5bac1] text-[11px]">{priCfg.label}</div>
                  </div>
                  <div>
                    <div className="text-[#dcddde] text-[11px] font-medium">Version</div>
                    <div className="text-[#b5bac1] text-[11px]">v0.1 Alpha</div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-[#3f4147]">
                  <div className="w-4 h-4 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <span className="text-white text-[6px] font-bold">FM</span>
                  </div>
                  <span className="text-[#80848e] text-[11px]">
                    FM:PRO • {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Reactions */}
            <div className="flex items-center gap-1.5 mt-2">
              <div className="bg-[#2b2d31] border border-[#3f4147] rounded-full px-2 py-0.5 flex items-center gap-1 text-xs">
                <span>👍</span>
                <span className="text-[#b5bac1]">12</span>
              </div>
              <div className="bg-[#2b2d31] border border-[#3f4147] rounded-full px-2 py-0.5 flex items-center gap-1 text-xs">
                <span>🚀</span>
                <span className="text-[#b5bac1]">8</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== In-Game News Preview =====

function InGameNewsPreview({
  title,
  excerpt,
  category,
  priority,
}: {
  title: string;
  excerpt: string;
  category: NewsCategory;
  priority: NewsPriority;
}) {
  const catCfg = categoryConfig[category];
  const priCfg = priorityConfig[priority];

  return (
    <div className="bg-[#0a0d14] rounded-xl border border-[#1a1f2e] overflow-hidden max-w-md">
      {/* Simulated game header bar */}
      <div className="bg-[#0c1018] px-4 py-2 border-b border-[#141927] flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500/60" />
        <div className="w-3 h-3 rounded-full bg-amber-500/60" />
        <div className="w-3 h-3 rounded-full bg-green-500/60" />
        <span className="text-[10px] text-gray-600 ml-2">FM:PRO — Dashboard</span>
      </div>

      {/* News widget */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Newspaper className="w-4 h-4 text-gray-500" />
          <span className="text-xs text-gray-500 font-medium">Latest News</span>
        </div>

        {/* News card */}
        <div
          className={`rounded-lg border p-3.5 transition-all ${
            priority === 'critical'
              ? 'bg-red-500/5 border-red-500/20'
              : priority === 'important'
              ? 'bg-amber-500/5 border-amber-500/15'
              : 'bg-[#0c1018] border-[#1e2538]'
          }`}
        >
          {/* Priority + Category */}
          <div className="flex items-center gap-2 mb-2">
            {priority === 'critical' && (
              <div className="flex items-center gap-1 text-red-400">
                <AlertCircle className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wide">IMPORTANT</span>
              </div>
            )}
            {priority === 'important' && (
              <div className="flex items-center gap-1 text-amber-400">
                <Info className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wide">Important</span>
              </div>
            )}
            {priority === 'normal' && (
              <div className="flex items-center gap-1 text-blue-400">
                <Newspaper className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wide">Information</span>
              </div>
            )}
            <Badge className={`bg-${catCfg.color}-500/10 text-${catCfg.color}-400 border-${catCfg.color}-500/20 border text-[9px] gap-0.5 ml-auto`}>
              {catCfg.icon}
              {catCfg.label}
            </Badge>
          </div>

          {/* Title */}
          <h4 className="text-white text-sm font-semibold mb-1.5 leading-snug">
            {title || 'Article Title'}
          </h4>

          {/* Excerpt */}
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-2">
            {excerpt || 'Article description here...'}
          </p>

          {/* Meta */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] text-gray-600">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Just now
              </span>
              <span>•</span>
              <span>sebadavinch</span>
            </div>
            <button className="text-[10px] text-cyan-400 hover:text-cyan-300">
              Read more →
            </button>
          </div>
        </div>

        {/* Older news items (dimmed) */}
        <div className="mt-2 space-y-1.5 opacity-40 pointer-events-none">
          <div className="bg-[#0c1018] border border-[#1e2538] rounded-lg p-2.5 flex items-center gap-2">
            <Newspaper className="w-3 h-3 text-blue-400/60" />
            <span className="text-[11px] text-gray-500 truncate">Community Challenge: Longest Route...</span>
            <span className="text-[9px] text-gray-700 ml-auto shrink-0">4d ago</span>
          </div>
          <div className="bg-[#0c1018] border border-[#1e2538] rounded-lg p-2.5 flex items-center gap-2">
            <AlertCircle className="w-3 h-3 text-red-400/60" />
            <span className="text-[11px] text-gray-500 truncate">Hotfix v0.1.1 - Critical Bug Fix</span>
            <span className="text-[9px] text-gray-700 ml-auto shrink-0">9d ago</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== Toggle Switch =====

function ChannelToggle({
  icon,
  label,
  sublabel,
  active,
  onToggle,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  active: boolean;
  onToggle: () => void;
  color: string;
}) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-3 p-3 rounded-xl border transition-all w-full ${
        active
          ? `bg-${color}-500/10 border-${color}-500/30`
          : 'bg-[#0a0d14] border-[#1e2538] hover:border-[#2a3148]'
      }`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
        active ? `bg-${color}-500/20 text-${color}-400` : 'bg-[#141927] text-gray-600'
      }`}>
        {icon}
      </div>
      <div className="text-left flex-1 min-w-0">
        <div className={`text-xs font-medium ${active ? 'text-white' : 'text-gray-400'}`}>{label}</div>
        <div className="text-[10px] text-gray-600">{sublabel}</div>
      </div>
      {active ? (
        <ToggleRight className={`w-6 h-6 text-${color}-400 shrink-0`} />
      ) : (
        <ToggleLeft className="w-6 h-6 text-gray-700 shrink-0" />
      )}
    </button>
  );
}

// ===== Main Component =====

export function AdminNewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>(mockArticles);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<NewsStatus | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<NewsCategory | 'all'>('all');
  const [showEditor, setShowEditor] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsArticle | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Editor state
  const [editorTitle, setEditorTitle] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [editorExcerpt, setEditorExcerpt] = useState('');
  const [editorCategory, setEditorCategory] = useState<NewsCategory>('announcement');
  const [editorPriority, setEditorPriority] = useState<NewsPriority>('normal');
  const [editorTags, setEditorTags] = useState('');
  const [editorScheduleDate, setEditorScheduleDate] = useState('');
  // Distribution
  const [editorPublishWebsite, setEditorPublishWebsite] = useState(true);
  const [editorPublishDiscord, setEditorPublishDiscord] = useState(false);
  const [editorPublishGame, setEditorPublishGame] = useState(false);
  // Discord settings
  const [editorDiscordColor, setEditorDiscordColor] = useState('#5865F2');
  const [editorDiscordChannel, setEditorDiscordChannel] = useState('announcements');
  const [editorDiscordMention, setEditorDiscordMention] = useState(false);
  // Preview tab
  const [previewTab, setPreviewTab] = useState<'discord' | 'game' | null>(null);

  const filteredArticles = articles
    .filter((a) => {
      if (filterStatus !== 'all' && a.status !== filterStatus) return false;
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
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const stats = {
    total: articles.length,
    published: articles.filter((a) => a.status === 'published').length,
    drafts: articles.filter((a) => a.status === 'draft').length,
    scheduled: articles.filter((a) => a.status === 'scheduled').length,
    totalViews: articles.reduce((sum, a) => sum + a.views, 0),
  };

  const openEditor = (article?: NewsArticle) => {
    if (article) {
      setEditingArticle(article);
      setEditorTitle(article.title);
      setEditorContent(article.content);
      setEditorExcerpt(article.excerpt);
      setEditorCategory(article.category);
      setEditorPriority(article.priority);
      setEditorTags(article.tags.join(', '));
      setEditorScheduleDate(article.scheduledAt || '');
      setEditorPublishWebsite(article.publishToWebsite);
      setEditorPublishDiscord(article.publishToDiscord);
      setEditorPublishGame(article.publishToGame);
      setEditorDiscordColor(article.discordEmbedColor);
      setEditorDiscordChannel(article.discordChannelId);
      setEditorDiscordMention(article.discordMentionEveryone);
    } else {
      setEditingArticle(null);
      setEditorTitle('');
      setEditorContent('');
      setEditorExcerpt('');
      setEditorCategory('announcement');
      setEditorPriority('normal');
      setEditorTags('');
      setEditorScheduleDate('');
      setEditorPublishWebsite(true);
      setEditorPublishDiscord(false);
      setEditorPublishGame(false);
      setEditorDiscordColor('#5865F2');
      setEditorDiscordChannel('announcements');
      setEditorDiscordMention(false);
    }
    setPreviewTab(null);
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setEditingArticle(null);
  };

  const saveArticle = (status: NewsStatus) => {
    if (!editorTitle.trim()) { toast.error('Title is required'); return; }
    if (!editorContent.trim()) { toast.error('Content is required'); return; }

    const now = new Date().toISOString();
    const tags = editorTags.split(',').map((t) => t.trim()).filter(Boolean);

    if (editingArticle) {
      setArticles((prev) =>
        prev.map((a) =>
          a.id === editingArticle.id
            ? {
                ...a,
                title: editorTitle,
                content: editorContent,
                excerpt: editorExcerpt || editorContent.slice(0, 120) + '...',
                category: editorCategory,
                priority: editorPriority,
                status,
                tags,
                publishToWebsite: editorPublishWebsite,
                publishToDiscord: editorPublishDiscord,
                publishToGame: editorPublishGame,
                discordEmbedColor: editorDiscordColor,
                discordChannelId: editorDiscordChannel,
                discordMentionEveryone: editorDiscordMention,
                publishedAt: status === 'published' ? now : a.publishedAt,
                scheduledAt: status === 'scheduled' ? editorScheduleDate || null : null,
                updatedAt: now,
              }
            : a
        )
      );
      toast.success(`Article updated${status === 'published' ? ' and published' : ''}`);
    } else {
      const newArticle: NewsArticle = {
        id: Date.now().toString(),
        title: editorTitle,
        content: editorContent,
        excerpt: editorExcerpt || editorContent.slice(0, 120) + '...',
        category: editorCategory,
        status,
        priority: editorPriority,
        author: 'sebadavinch',
        createdAt: now,
        publishedAt: status === 'published' ? now : null,
        scheduledAt: status === 'scheduled' ? editorScheduleDate || null : null,
        updatedAt: now,
        isPinned: false,
        views: 0,
        tags,
        coverImage: null,
        publishToWebsite: editorPublishWebsite,
        publishToDiscord: editorPublishDiscord,
        publishToGame: editorPublishGame,
        discordEmbedColor: editorDiscordColor,
        discordChannelId: editorDiscordChannel,
        discordMentionEveryone: editorDiscordMention,
      };
      setArticles((prev) => [newArticle, ...prev]);

      // Show what channels it was published to
      if (status === 'published') {
        const channels = [];
        if (editorPublishWebsite) channels.push('Website');
        if (editorPublishDiscord) channels.push('Discord');
        if (editorPublishGame) channels.push('In-Game');
        toast.success(`Published to: ${channels.join(', ') || 'nowhere'}`);
      } else {
        toast.success(status === 'scheduled' ? 'Article scheduled!' : 'Draft saved!');
      }
    }
    closeEditor();
  };

  const deleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
    toast.success('Article deleted');
  };

  const togglePin = (id: string) => {
    setArticles((prev) => prev.map((a) => (a.id === id ? { ...a, isPinned: !a.isPinned } : a)));
  };

  const archiveArticle = (id: string) => {
    setArticles((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'archived' as NewsStatus } : a)));
    toast.success('Article archived');
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Articles', value: stats.total, icon: <FileText className="w-4 h-4" />, color: 'cyan' },
          { label: 'Published', value: stats.published, icon: <CheckCircle2 className="w-4 h-4" />, color: 'emerald' },
          { label: 'Drafts', value: stats.drafts, icon: <Edit3 className="w-4 h-4" />, color: 'gray' },
          { label: 'Scheduled', value: stats.scheduled, icon: <Clock className="w-4 h-4" />, color: 'amber' },
          { label: 'Total Views', value: stats.totalViews.toLocaleString(), icon: <Eye className="w-4 h-4" />, color: 'blue' },
        ].map((s) => (
          <motion.div key={s.label} whileHover={{ scale: 1.02 }}>
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-${s.color}-400`}>{s.icon}</span>
              </div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-1 gap-3 items-center flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="pl-10 bg-[#141927] border-[#1e2538] text-white placeholder:text-gray-600"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as NewsStatus | 'all')}
              className="bg-[#141927] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as NewsCategory | 'all')}
              className="bg-[#141927] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none"
            >
              <option value="all">All Categories</option>
              {Object.entries(categoryConfig).map(([key, cfg]) => (
                <option key={key} value={key}>{cfg.label}</option>
              ))}
            </select>
          </div>

          <Button
            onClick={() => openEditor()}
            className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Article
          </Button>
        </div>
      </Card>

      {/* Editor Modal */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeEditor}
          >
            <motion.div
              className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#0f1420] border border-[#1a1f2e] rounded-2xl shadow-2xl"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Editor Header */}
              <div className="sticky top-0 bg-[#0f1420]/95 backdrop-blur-xl border-b border-[#1a1f2e] p-5 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Newspaper className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {editingArticle ? 'Edit Article' : 'New Article'}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {editingArticle ? `Last updated: ${formatDate(editingArticle.updatedAt)}` : 'Create and distribute a news article'}
                    </p>
                  </div>
                </div>
                <button onClick={closeEditor} className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Editor Body — 2-column layout */}
              <div className="p-5 flex flex-col lg:flex-row gap-5">
                {/* Left: Content */}
                <div className="flex-1 min-w-0 space-y-5">
                  {/* Title */}
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Title *</label>
                    <Input
                      value={editorTitle}
                      onChange={(e) => setEditorTitle(e.target.value)}
                      placeholder="Article title..."
                      className="bg-[#141927] border-[#1e2538] text-white text-lg placeholder:text-gray-600"
                    />
                  </div>

                  {/* Category + Priority */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-gray-400 mb-1.5 block">Category</label>
                      <select
                        value={editorCategory}
                        onChange={(e) => setEditorCategory(e.target.value as NewsCategory)}
                        className="w-full bg-[#141927] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2.5 outline-none"
                      >
                        {Object.entries(categoryConfig).map(([key, cfg]) => (
                          <option key={key} value={key}>{cfg.emoji} {cfg.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1.5 block">Priority</label>
                      <div className="flex items-center gap-2">
                        {(['normal', 'important', 'critical'] as NewsPriority[]).map((p) => {
                          const cfg = priorityConfig[p];
                          return (
                            <button
                              key={p}
                              onClick={() => setEditorPriority(p)}
                              className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg border text-xs transition-all ${
                                editorPriority === p
                                  ? `${cfg.badgeClass} border`
                                  : 'border-[#1e2538] bg-[#0a0d14] text-gray-600 hover:text-gray-400'
                              }`}
                            >
                              {cfg.icon}
                              <span className="hidden sm:inline">{cfg.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Excerpt */}
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Excerpt</label>
                    <Input
                      value={editorExcerpt}
                      onChange={(e) => setEditorExcerpt(e.target.value)}
                      placeholder="Brief description for previews..."
                      className="bg-[#141927] border-[#1e2538] text-white placeholder:text-gray-600"
                    />
                  </div>

                  {/* Content */}
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Content * (Markdown)</label>
                    <textarea
                      value={editorContent}
                      onChange={(e) => setEditorContent(e.target.value)}
                      rows={10}
                      placeholder="Write your article content here..."
                      className="w-full bg-[#141927] border border-[#1e2538] text-white rounded-lg px-4 py-3 text-sm resize-y outline-none focus:border-red-500/50 placeholder:text-gray-600 font-mono"
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Tags (comma-separated)</label>
                    <Input
                      value={editorTags}
                      onChange={(e) => setEditorTags(e.target.value)}
                      placeholder="e.g. update, v0.1-alpha, aircraft"
                      className="bg-[#141927] border-[#1e2538] text-white placeholder:text-gray-600"
                    />
                  </div>

                  {/* Schedule */}
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Schedule (optional)</label>
                    <Input
                      type="datetime-local"
                      value={editorScheduleDate}
                      onChange={(e) => setEditorScheduleDate(e.target.value)}
                      className="bg-[#141927] border-[#1e2538] text-white max-w-xs"
                    />
                  </div>
                </div>

                {/* Right: Distribution + Previews */}
                <div className="lg:w-[380px] shrink-0 space-y-5">
                  {/* Distribution Channels */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block font-medium">Distribution Channels</label>
                    <div className="space-y-2">
                      <ChannelToggle
                        icon={<Globe className="w-4 h-4" />}
                        label="Website"
                        sublabel="Publish to /news page"
                        active={editorPublishWebsite}
                        onToggle={() => setEditorPublishWebsite(!editorPublishWebsite)}
                        color="cyan"
                      />
                      <ChannelToggle
                        icon={<DiscordIcon className="w-4 h-4" />}
                        label="Discord"
                        sublabel="Send embed to Discord channel"
                        active={editorPublishDiscord}
                        onToggle={() => {
                          setEditorPublishDiscord(!editorPublishDiscord);
                          if (!editorPublishDiscord) setPreviewTab('discord');
                        }}
                        color="indigo"
                      />
                      <ChannelToggle
                        icon={<Gamepad2 className="w-4 h-4" />}
                        label="In-Game"
                        sublabel="Show on dashboard news feed"
                        active={editorPublishGame}
                        onToggle={() => {
                          setEditorPublishGame(!editorPublishGame);
                          if (!editorPublishGame) setPreviewTab('game');
                        }}
                        color="emerald"
                      />
                    </div>
                  </div>

                  {/* Discord Settings (when enabled) */}
                  <AnimatePresence>
                    {editorPublishDiscord && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="bg-[#0a0d14] border border-[#1e2538] rounded-xl p-4 space-y-3">
                          <div className="text-xs text-gray-400 font-medium flex items-center gap-1.5">
                            <DiscordIcon className="w-3.5 h-3.5 text-[#5865F2]" />
                            Discord Settings
                          </div>

                          <div>
                            <label className="text-[10px] text-gray-500 mb-1 block">Channel</label>
                            <select
                              value={editorDiscordChannel}
                              onChange={(e) => setEditorDiscordChannel(e.target.value)}
                              className="w-full bg-[#141927] border border-[#1e2538] text-gray-300 text-xs rounded-lg px-2.5 py-2 outline-none"
                            >
                              {discordChannels.map((ch) => (
                                <option key={ch.id} value={ch.id}>{ch.name}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] text-gray-500 mb-1 block">Embed Color</label>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {Object.entries(discordEmbedColors).map(([hex, name]) => (
                                <button
                                  key={hex}
                                  onClick={() => setEditorDiscordColor(hex)}
                                  className={`w-7 h-7 rounded-lg border-2 transition-all ${
                                    editorDiscordColor === hex
                                      ? 'border-white scale-110'
                                      : 'border-transparent hover:border-gray-600'
                                  }`}
                                  style={{ backgroundColor: hex }}
                                  title={name}
                                />
                              ))}
                            </div>
                          </div>

                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editorDiscordMention}
                              onChange={(e) => setEditorDiscordMention(e.target.checked)}
                              className="w-3.5 h-3.5 rounded accent-[#5865F2]"
                            />
                            <span className="text-[11px] text-gray-400">Mention @everyone</span>
                          </label>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Preview Tabs */}
                  {(editorPublishDiscord || editorPublishGame) && (
                    <div>
                      <div className="flex items-center gap-1 mb-3">
                        <span className="text-xs text-gray-400 font-medium mr-2">Preview</span>
                        {editorPublishDiscord && (
                          <button
                            onClick={() => setPreviewTab('discord')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] transition-all ${
                              previewTab === 'discord'
                                ? 'bg-[#5865F2]/15 text-[#5865F2] border border-[#5865F2]/30'
                                : 'text-gray-500 hover:text-gray-300 border border-transparent'
                            }`}
                          >
                            Discord
                          </button>
                        )}
                        {editorPublishGame && (
                          <button
                            onClick={() => setPreviewTab('game')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] transition-all ${
                              previewTab === 'game'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'text-gray-500 hover:text-gray-300 border border-transparent'
                            }`}
                          >
                            In-Game
                          </button>
                        )}
                      </div>

                      <AnimatePresence mode="wait">
                        {previewTab === 'discord' && editorPublishDiscord && (
                          <motion.div
                            key="discord-preview"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                          >
                            <DiscordEmbedPreview
                              title={editorTitle}
                              excerpt={editorExcerpt || editorContent.slice(0, 150)}
                              category={editorCategory}
                              priority={editorPriority}
                              embedColor={editorDiscordColor}
                              channelId={editorDiscordChannel}
                              mentionEveryone={editorDiscordMention}
                            />
                          </motion.div>
                        )}
                        {previewTab === 'game' && editorPublishGame && (
                          <motion.div
                            key="game-preview"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                          >
                            <InGameNewsPreview
                              title={editorTitle}
                              excerpt={editorExcerpt || editorContent.slice(0, 150)}
                              category={editorCategory}
                              priority={editorPriority}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>

              {/* Editor Footer */}
              <div className="sticky bottom-0 bg-[#0f1420]/95 backdrop-blur-xl border-t border-[#1a1f2e] p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button variant="ghost" onClick={closeEditor} className="text-gray-400 hover:text-white">
                    Cancel
                  </Button>
                  {/* Channel indicators */}
                  <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-gray-600">
                    {editorPublishWebsite && (
                      <span className="flex items-center gap-1 bg-cyan-500/10 text-cyan-400/60 px-2 py-0.5 rounded">
                        <Globe className="w-3 h-3" /> Web
                      </span>
                    )}
                    {editorPublishDiscord && (
                      <span className="flex items-center gap-1 bg-indigo-500/10 text-indigo-400/60 px-2 py-0.5 rounded">
                        <DiscordIcon className="w-3 h-3" /> Discord
                      </span>
                    )}
                    {editorPublishGame && (
                      <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400/60 px-2 py-0.5 rounded">
                        <Gamepad2 className="w-3 h-3" /> Game
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => saveArticle('draft')}
                    className="border-[#1e2538] text-gray-300 hover:bg-[#141927] gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Draft
                  </Button>
                  {editorScheduleDate && (
                    <Button
                      onClick={() => saveArticle('scheduled')}
                      className="bg-amber-600/20 text-amber-400 border border-amber-500/30 hover:bg-amber-600/30 gap-2"
                    >
                      <Clock className="w-4 h-4" />
                      Schedule
                    </Button>
                  )}
                  <Button
                    onClick={() => saveArticle('published')}
                    className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Publish Now
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Articles List */}
      <div className="space-y-3">
        {filteredArticles.length === 0 ? (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-12 text-center">
            <Newspaper className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <div className="text-gray-400 text-lg mb-2">No articles found</div>
            <div className="text-gray-600 text-sm">
              {searchQuery || filterStatus !== 'all' || filterCategory !== 'all'
                ? 'Try adjusting your filters'
                : 'Create your first news article'}
            </div>
          </Card>
        ) : (
          filteredArticles.map((article) => {
            const isExpanded = expandedId === article.id;
            return (
              <motion.div key={article.id} layout>
                <Card
                  className={`bg-[#0f1420] border-[#1a1f2e] overflow-hidden transition-all ${
                    article.isPinned ? 'border-l-2 border-l-amber-500/60' : ''
                  }`}
                >
                  {/* Article Row */}
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      {/* Priority icon */}
                      <div className="shrink-0 mt-1">
                        {article.priority === 'critical' ? (
                          <AlertCircle className="w-4.5 h-4.5 text-red-400" />
                        ) : article.priority === 'important' ? (
                          <Info className="w-4.5 h-4.5 text-amber-400" />
                        ) : (
                          <Newspaper className="w-4.5 h-4.5 text-blue-400/60" />
                        )}
                      </div>

                      {/* Main content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <PriorityIndicator priority={article.priority} />
                          <CategoryBadge category={article.category} />
                          <StatusBadge status={article.status} />
                          {article.isPinned && (
                            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 border text-[9px] gap-0.5">
                              <Pin className="w-2.5 h-2.5" /> Pinned
                            </Badge>
                          )}
                        </div>
                        <h3
                          className="text-white font-semibold truncate cursor-pointer hover:text-red-400 transition-colors"
                          onClick={() => setExpandedId(isExpanded ? null : article.id)}
                        >
                          {article.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">{article.excerpt}</p>

                        <div className="flex items-center gap-3 mt-3 text-xs text-gray-600 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(article.createdAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            {article.views.toLocaleString()}
                          </span>

                          {/* Distribution badges */}
                          <div className="flex items-center gap-1.5 ml-1">
                            {article.publishToWebsite && (
                              <span className="flex items-center gap-0.5 text-cyan-400/50" title="Published to website">
                                <Globe className="w-3 h-3" />
                              </span>
                            )}
                            {article.publishToDiscord && (
                              <span className="flex items-center gap-0.5 text-[#5865F2]/50" title="Sent to Discord">
                                <DiscordIcon className="w-3 h-3" />
                              </span>
                            )}
                            {article.publishToGame && (
                              <span className="flex items-center gap-0.5 text-emerald-400/50" title="Shown in-game">
                                <Gamepad2 className="w-3 h-3" />
                              </span>
                            )}
                          </div>

                          {article.tags.length > 0 && (
                            <div className="hidden lg:flex items-center gap-1.5">
                              {article.tags.slice(0, 3).map((t) => (
                                <span key={t} className="bg-[#141927] px-2 py-0.5 rounded text-gray-500">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="shrink-0 flex items-center gap-1">
                        <button
                          onClick={() => openEditor(article)}
                          className="p-2 text-gray-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => togglePin(article.id)}
                          className={`p-2 rounded-lg transition-all ${
                            article.isPinned
                              ? 'text-amber-400 hover:bg-amber-500/10'
                              : 'text-gray-500 hover:text-amber-400 hover:bg-amber-500/10'
                          }`}
                          title={article.isPinned ? 'Unpin' : 'Pin'}
                        >
                          <Pin className="w-4 h-4" />
                        </button>
                        {article.status === 'published' && (
                          <button
                            onClick={() => archiveArticle(article.id)}
                            className="p-2 text-gray-500 hover:text-gray-300 hover:bg-gray-500/10 rounded-lg transition-all"
                            title="Archive"
                          >
                            <EyeOff className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteArticle(article.id)}
                          className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : article.id)}
                          className="p-2 text-gray-500 hover:text-gray-300 hover:bg-[#141927] rounded-lg transition-all"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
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
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-0 border-t border-[#1a1f2e]">
                          <div className="mt-4 bg-[#141927] rounded-xl p-5 text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                            {article.content}
                          </div>
                          <div className="flex items-center gap-3 mt-4 flex-wrap">
                            {article.publishToWebsite && (
                              <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 border text-xs gap-1">
                                <Globe className="w-3 h-3" /> Website
                              </Badge>
                            )}
                            {article.publishToDiscord && (
                              <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 border text-xs gap-1">
                                <DiscordIcon className="w-3 h-3" /> Discord ({discordChannels.find((c) => c.id === article.discordChannelId)?.name || '#unknown'})
                              </Badge>
                            )}
                            {article.publishToGame && (
                              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-xs gap-1">
                                <Gamepad2 className="w-3 h-3" /> In-Game
                              </Badge>
                            )}
                            <span className="text-xs text-gray-600 ml-auto">
                              Author: {article.author}
                            </span>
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
    </div>
  );
}
