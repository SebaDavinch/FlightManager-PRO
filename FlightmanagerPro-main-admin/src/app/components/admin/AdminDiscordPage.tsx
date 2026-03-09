import { useState } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  Bot,
  Users,
  MessageSquare,
  Hash,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Settings,
  Terminal,
  Activity,
  Zap,
  Shield,
  ArrowUp,
  Server,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';

interface BotLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source: string;
}

const mockLogs: BotLog[] = [
  { id: '1', timestamp: '2026-03-01 14:32:15', level: 'info', message: 'Bot connected to Discord gateway (shard 0)', source: 'Gateway' },
  { id: '2', timestamp: '2026-03-01 14:31:58', level: 'info', message: 'Slash commands registered: 24 commands across 3 guilds', source: 'Commands' },
  { id: '3', timestamp: '2026-03-01 14:30:22', level: 'warn', message: 'Rate limit hit on /airline command (user: 284719283712)', source: 'RateLimit' },
  { id: '4', timestamp: '2026-03-01 14:28:45', level: 'info', message: 'Notification sent: Route profit alert for SkyWings Intl', source: 'Notifications' },
  { id: '5', timestamp: '2026-03-01 14:25:10', level: 'error', message: 'Failed to fetch leaderboard data: timeout after 5000ms', source: 'API' },
  { id: '6', timestamp: '2026-03-01 14:22:33', level: 'info', message: 'User linked Discord account: AviatorPro#5678 -> user_u2', source: 'Auth' },
  { id: '7', timestamp: '2026-03-01 14:20:01', level: 'debug', message: 'Heartbeat ACK received (latency: 42ms)', source: 'Gateway' },
  { id: '8', timestamp: '2026-03-01 14:15:44', level: 'info', message: 'World status embed updated for #server-status channel', source: 'Status' },
  { id: '9', timestamp: '2026-03-01 14:12:18', level: 'warn', message: 'Duplicate interaction response attempt (interaction: 9384712)', source: 'Interactions' },
  { id: '10', timestamp: '2026-03-01 14:10:05', level: 'info', message: 'Scheduled task: Daily leaderboard posted to #leaderboard', source: 'Scheduler' },
];

const botCommands = [
  { name: '/airline', description: 'View airline info & stats', uses: 1245, category: 'Game' },
  { name: '/fleet', description: 'View airline fleet', uses: 892, category: 'Game' },
  { name: '/routes', description: 'View airline routes', uses: 756, category: 'Game' },
  { name: '/leaderboard', description: 'Server leaderboard', uses: 2340, category: 'Game' },
  { name: '/market', description: 'Aircraft market prices', uses: 534, category: 'Game' },
  { name: '/link', description: 'Link Discord to game account', uses: 312, category: 'Account' },
  { name: '/notify', description: 'Configure notifications', uses: 445, category: 'Account' },
  { name: '/status', description: 'Server status', uses: 1890, category: 'Utility' },
  { name: '/help', description: 'Bot help', uses: 3210, category: 'Utility' },
  { name: '/admin', description: 'Admin commands', uses: 156, category: 'Admin' },
];

const categoryColors: Record<string, string> = {
  Game: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  Account: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  Utility: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Admin: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export function AdminDiscordPage() {
  const [logFilter, setLogFilter] = useState<string>('all');
  const [showToken, setShowToken] = useState(false);
  const [showLogs, setShowLogs] = useState(true);

  const filteredLogs = mockLogs.filter((log) => logFilter === 'all' || log.level === logFilter);

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'info': return 'text-blue-400 bg-blue-500/10';
      case 'warn': return 'text-amber-400 bg-amber-500/10';
      case 'error': return 'text-red-400 bg-red-500/10';
      case 'debug': return 'text-gray-400 bg-gray-500/10';
      default: return 'text-gray-400 bg-gray-500/10';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      {/* Bot Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Bot Status', value: 'Online', sub: 'Shard 0/1', icon: <Bot className="w-5 h-5" />, color: 'emerald', isStatus: true },
          { label: 'Guilds', value: '3', sub: 'Connected servers', icon: <Server className="w-5 h-5" />, color: 'purple' },
          { label: 'Total Users', value: '4,521', sub: 'Unique interactions', icon: <Users className="w-5 h-5" />, color: 'cyan' },
          { label: 'Commands/Day', value: '1,247', sub: 'Avg last 7 days', icon: <Terminal className="w-5 h-5" />, color: 'orange' },
        ].map((stat) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 bg-${stat.color}-500/20 rounded-xl flex items-center justify-center text-${stat.color}-400`}>
                  {stat.icon}
                </div>
                <span className="text-sm text-gray-400">{stat.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-white">{stat.value}</span>
                {stat.isStatus && (
                  <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 border text-[10px] flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Bot
                  </Badge>
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1">{stat.sub}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Bot Info Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-[#5865F2] rounded-2xl flex items-center justify-center shadow-lg shadow-[#5865F2]/30">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">FM:PRO Bot</h3>
                <p className="text-sm text-gray-400">Flight Manager: PRO Discord Bot</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-amber-500/50 hover:bg-amber-500/10">
                <RefreshCw className="w-4 h-4 mr-2" />
                Restart Bot
              </Button>
              <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Bot Token */}
            <div className="p-4 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl col-span-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">Bot Token</span>
                <div className="flex gap-2">
                  <button onClick={() => setShowToken(!showToken)} className="text-gray-500 hover:text-gray-300">
                    {showToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => copyToClipboard('MTIz...')} className="text-gray-500 hover:text-gray-300">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="font-mono text-sm text-white">
                {showToken ? 'MTIzNDU2Nzg5MDEyMzQ1Njc4OQ.GH8kPl.abcdefghijklmnopqrstuvwxyz' : '••••••••••••••••••••••••••••••••••••••••••••••••••••'}
              </div>
            </div>

            {/* Connection Info */}
            <div className="p-4 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl">
              <div className="space-y-3">
                <div>
                  <span className="text-xs text-gray-500">Gateway Latency</span>
                  <div className="text-lg font-bold text-emerald-400">42ms</div>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Uptime</span>
                  <div className="text-lg font-bold text-white">14d 6h 32m</div>
                </div>
                <div>
                  <span className="text-xs text-gray-500">API Version</span>
                  <div className="text-sm font-bold text-gray-300">v10</div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Commands */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Slash Commands</h3>
              <p className="text-sm text-gray-400">{botCommands.length} registered commands</p>
            </div>
            <Terminal className="w-5 h-5 text-cyan-400" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {botCommands.map((cmd) => (
              <div key={cmd.name} className="flex items-center justify-between p-3 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl hover:border-cyan-500/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="text-cyan-400 font-mono text-sm font-bold">{cmd.name}</div>
                  <span className="text-xs text-gray-500">{cmd.description}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={`${categoryColors[cmd.category] || 'border-gray-700 text-gray-400'} border text-xs`}>{cmd.category}</Badge>
                  <span className="text-xs text-gray-400">{cmd.uses.toLocaleString()} uses</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Logs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Bot Logs</h3>
                <p className="text-sm text-gray-400">Real-time event log</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {['all', 'info', 'warn', 'error', 'debug'].map((level) => (
                <Button
                  key={level}
                  variant="outline"
                  size="sm"
                  onClick={() => setLogFilter(level)}
                  className={`border-[#1a1f2e] capitalize text-xs ${logFilter === level ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'text-gray-400 hover:border-gray-600'}`}
                >
                  {level}
                </Button>
              ))}
            </div>
          </div>

          <div className="bg-[#0a0d14] rounded-xl border border-[#1a1f2e] overflow-hidden">
            <div className="max-h-[400px] overflow-y-auto">
              {filteredLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 px-4 py-2.5 border-b border-[#1a1f2e]/50 last:border-0 hover:bg-[#141927]/30 transition-colors font-mono text-xs">
                  <span className="text-gray-600 shrink-0 w-36">{log.timestamp}</span>
                  <span className={`px-2 py-0.5 rounded text-xs uppercase shrink-0 ${getLogLevelColor(log.level)}`}>
                    {log.level}
                  </span>
                  <span className="text-gray-500 shrink-0 w-24">[{log.source}]</span>
                  <span className="text-gray-300 break-all">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-gray-500">Showing {filteredLogs.length} entries</span>
            <Button variant="outline" size="sm" className="border-[#1a1f2e] text-gray-400 text-xs hover:border-gray-600">
              Load More
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}