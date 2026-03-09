import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Footer } from '../components/Footer';
import { DiscordIcon } from '../components/icons/DiscordIcon';
import { usePages } from '../contexts/PagesContext';
import {
  Home,
  Headphones,
  MessageCircle,
  Bug,
  Lightbulb,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  Clock,
  Users,
  Shield,
  BookOpen,
  Hash,
} from 'lucide-react';

const channelIconMap: Record<string, React.ReactNode> = {
  Headphones: <Headphones className="w-4 h-4" />,
  Bug: <Bug className="w-4 h-4" />,
  Lightbulb: <Lightbulb className="w-4 h-4" />,
  MessageCircle: <MessageCircle className="w-4 h-4" />,
};

export function Support() {
  const navigate = useNavigate();
  const { getPage } = usePages();
  const page = getPage('support');

  const discordBlock = page?.blocks.find((b) => b.type === 'discord');
  const faqBlock = page?.blocks.find((b) => b.type === 'faq');
  const channels = discordBlock?.data?.channels || [];
  const faqItems = faqBlock?.data?.items || [];
  const memberCount = discordBlock?.data?.memberCount || '3,200+';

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
              <div className="w-8 h-8 bg-gradient-to-br from-[#5865F2] to-[#4752C4] rounded-lg flex items-center justify-center">
                <Headphones className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-tight">
                  {page?.title || 'Support'}
                </div>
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
          className="mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Player{' '}
            <span className="bg-gradient-to-r from-[#5865F2] to-[#7289DA] bg-clip-text text-transparent">
              Support
            </span>
          </h1>
          <p className="text-gray-500 max-w-2xl">
            {page?.description ||
              'Need help? Have a question? All support for Flight Manager: PRO is provided through our Discord community.'}
          </p>
        </motion.div>

        {/* Main Discord CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10"
        >
          <Card className="bg-gradient-to-br from-[#5865F2]/10 to-[#4752C4]/5 border-[#5865F2]/20 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#5865F2]/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="relative p-8 sm:p-10 flex flex-col sm:flex-row items-center gap-8">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#5865F2]/15 border border-[#5865F2]/25 rounded-3xl flex items-center justify-center shrink-0">
                <DiscordIcon className="w-10 h-10 sm:w-12 sm:h-12 text-[#5865F2]" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  Join Our Discord Server
                </h2>
                <p className="text-gray-400 mb-5 max-w-lg">
                  Our Discord server is the central hub for all support, community discussions,
                  bug reports, and feature suggestions. Join {memberCount} players and get help directly
                  from the dev team and community.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <Button
                    size="lg"
                    className="bg-[#5865F2] hover:bg-[#4752C4] text-white px-8 py-5 rounded-xl gap-2 shadow-xl shadow-[#5865F2]/20"
                  >
                    <DiscordIcon className="w-5 h-5" />
                    Join Discord
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#5865F2]" />
                      <span className="text-[#5865F2] font-medium">{memberCount}</span> members
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-green-400" />
                      <span className="text-green-400 font-medium">24/7</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Discord Channels */}
        {channels.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-10"
          >
            <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
              <Hash className="w-5 h-5 text-gray-600" />
              Key Channels
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {channels.map((ch: any, i: number) => (
                <motion.div
                  key={ch.name}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.05 }}
                >
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5 hover:border-[#5865F2]/30 transition-all cursor-default h-full">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg bg-${ch.color}-500/10 border border-${ch.color}-500/20 flex items-center justify-center text-${ch.color}-400 shrink-0`}
                      >
                        {channelIconMap[ch.icon] || <MessageCircle className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="text-white font-semibold text-sm mb-1">{ch.name}</div>
                        <div className="text-xs text-gray-500 leading-relaxed">{ch.desc}</div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Why Discord */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-10"
        >
          <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-cyan-400" />
              Why Discord?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  icon: <Clock className="w-6 h-6" />,
                  title: 'Fast Responses',
                  desc: 'Get answers within minutes from the community or hours from the dev team.',
                  color: 'cyan',
                },
                {
                  icon: <Users className="w-6 h-6" />,
                  title: 'Community Help',
                  desc: 'Experienced players often answer questions before the team even sees them.',
                  color: 'purple',
                },
                {
                  icon: <Shield className="w-6 h-6" />,
                  title: 'Direct Dev Access',
                  desc: 'Talk directly to the developers. Give feedback and shape the future of FM:PRO.',
                  color: 'emerald',
                },
              ].map((item) => (
                <div key={item.title} className="text-center sm:text-left">
                  <div
                    className={`w-12 h-12 rounded-xl bg-${item.color}-500/10 border border-${item.color}-500/20 flex items-center justify-center text-${item.color}-400 mb-3 mx-auto sm:mx-0`}
                  >
                    {item.icon}
                  </div>
                  <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* FAQ */}
        {faqItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-10"
          >
            <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {faqItems.map((item: any, i: number) => (
                <Card key={i} className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5 text-xs font-bold">
                      ?
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-sm mb-1.5">{item.q}</h3>
                      <p className="text-sm text-gray-500 leading-relaxed">{item.a}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* Emergency */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="bg-red-500/5 border-red-500/15 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-red-400 font-semibold mb-1">Critical Issues</div>
                <p className="text-sm text-gray-400 leading-relaxed">
                  If you encounter a critical security vulnerability or exploit, please DM a
                  moderator or admin directly on Discord. Do not share exploit details publicly.
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="border-t border-[#1a1f2e]/50 max-w-5xl mx-auto mt-8">
        <Footer />
      </div>
    </div>
  );
}
