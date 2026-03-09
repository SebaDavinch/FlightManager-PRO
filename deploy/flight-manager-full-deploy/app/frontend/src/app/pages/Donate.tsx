import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Footer } from '../components/Footer';
import { usePages } from '../contexts/PagesContext';
import {
  Home,
  Heart,
  ExternalLink,
  Sparkles,
  Gift,
  Coffee,
  Crown,
  Rocket,
  Gem,
  CheckCircle2,
  Star,
} from 'lucide-react';

function PatreonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M14.82 2.41c3.96 0 7.18 3.24 7.18 7.21c0 3.96-3.22 7.18-7.18 7.18c-3.97 0-7.21-3.22-7.21-7.18c0-3.97 3.24-7.21 7.21-7.21M2 21.6h3.5V2.41H2V21.6z" />
    </svg>
  );
}

function BoostyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M2.93 4.626L7.584 2l3.328 6.986L14.24 2l3.328 6.986L20.896 2l.844 1.772-4.16 8.734h2.842L12.26 22l3.698-7.764h-2.77L17.42 4.626l-2.052 4.308-1.327-2.784-2.12 4.446 1.403 2.945h-2.77L14.252 22 6.09 12.506h2.842L4.773 3.772l-.844 1.772L2.93 4.626z" />
    </svg>
  );
}

const tierIcons: Record<string, React.ReactNode> = {
  cyan: <Coffee className="w-6 h-6" />,
  blue: <Star className="w-6 h-6" />,
  amber: <Crown className="w-6 h-6" />,
  orange: <Heart className="w-6 h-6" />,
  purple: <Rocket className="w-6 h-6" />,
  emerald: <Gem className="w-6 h-6" />,
};

function TierCard({ tier }: { tier: any }) {
  return (
    <Card
      className={`bg-[#0c1018]/80 border-[#1a1f2e] p-6 h-full relative overflow-hidden transition-all hover:border-${tier.color}-500/30 ${
        tier.popular ? `border-${tier.color}-500/30 ring-1 ring-${tier.color}-500/10` : ''
      }`}
    >
      {tier.popular && (
        <div className="absolute top-3 right-3">
          <Badge
            className={`bg-${tier.color}-500/15 text-${tier.color}-400 border-${tier.color}-500/25 border text-[10px] gap-1`}
          >
            <Sparkles className="w-3 h-3" />
            Popular
          </Badge>
        </div>
      )}

      <div
        className={`w-12 h-12 rounded-xl bg-${tier.color}-500/10 border border-${tier.color}-500/20 flex items-center justify-center text-${tier.color}-400 mb-4`}
      >
        {tierIcons[tier.color] || <Heart className="w-6 h-6" />}
      </div>

      <h3 className="text-white font-bold text-lg mb-1">{tier.name}</h3>
      <div className={`text-${tier.color}-400 font-bold text-xl mb-4`}>{tier.price}</div>

      <div className="space-y-2.5">
        {(tier.perks || []).map((perk: string, i: number) => (
          <div key={i} className="flex items-start gap-2">
            <CheckCircle2 className={`w-4 h-4 text-${tier.color}-400 shrink-0 mt-0.5`} />
            <span className="text-sm text-gray-400">{perk}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

const platformIcons: Record<string, (cls: string) => React.ReactNode> = {
  patreon: (cls) => <PatreonIcon className={cls} />,
  boosty: (cls) => <BoostyIcon className={cls} />,
};

export function Donate() {
  const navigate = useNavigate();
  const { getPage } = usePages();
  const page = getPage('donate');

  const tierBlocks = (page?.blocks || []).filter((b) => b.type === 'tiers').sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-[#060910] text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#060910]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
              <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-red-500 rounded-lg flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-tight">
                  {page?.title || 'Support Us'}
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            className="w-16 h-16 bg-gradient-to-br from-pink-500/10 to-red-500/10 border border-pink-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Heart className="w-8 h-8 text-pink-400" />
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Support{' '}
            <span className="bg-gradient-to-r from-pink-400 to-red-400 bg-clip-text text-transparent">
              Development
            </span>
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto">
            {page?.description ||
              'Flight Manager: PRO is a passion project built by a small team. Your support helps us dedicate more time to development, add new features, and keep the servers running.'}
          </p>
        </motion.div>

        {/* Optional note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <Card className="bg-cyan-500/5 border-cyan-500/15 p-5">
            <div className="flex items-start gap-3">
              <Gift className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-cyan-400 font-semibold mb-1">100% Optional</div>
                <p className="text-sm text-gray-400 leading-relaxed">
                  FM:PRO is and always will be free to play. Donations are entirely optional and
                  do not give any in-game competitive advantage. Perks are cosmetic and
                  community-based only.
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Tier Platforms */}
        {tierBlocks.map((block, bi) => {
          const d = block.data;
          const PlatformIcon = platformIcons[d.platform];
          return (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + bi * 0.2 }}
              className="mb-14"
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${d.color}15`, borderColor: `${d.color}30`, borderWidth: 1 }}
                >
                  {PlatformIcon ? PlatformIcon('w-5 h-5') : <Heart className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{d.label}</h2>
                  <p className="text-xs text-gray-500">{d.subtitle}</p>
                </div>
                <Button
                  size="sm"
                  className="ml-auto text-white gap-1.5 rounded-lg shadow-lg"
                  style={{ backgroundColor: d.color }}
                >
                  {PlatformIcon ? PlatformIcon('w-4 h-4') : null}
                  Open {d.label}
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {(d.tiers || []).map((tier: any, ti: number) => (
                  <motion.div
                    key={tier.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + bi * 0.2 + ti * 0.08 }}
                  >
                    <TierCard tier={tier} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          );
        })}

        {/* What your support funds */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-10"
        >
          <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-6 text-center">
              Where Does Your Support Go?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { icon: <Rocket className="w-6 h-6" />, label: 'Development', desc: 'New features, aircraft, and game systems', pct: '45%', color: 'cyan' },
                { icon: <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="2" y1="20" x2="22" y2="20" /></svg>, label: 'Servers', desc: 'Hosting, CDN, and infrastructure', pct: '30%', color: 'blue' },
                { icon: <Gift className="w-6 h-6" />, label: 'Community', desc: 'Events, prizes, and community rewards', pct: '15%', color: 'purple' },
                { icon: <Coffee className="w-6 h-6" />, label: 'Coffee', desc: 'Fuel for late-night coding sessions', pct: '10%', color: 'amber' },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div className={`w-12 h-12 rounded-xl bg-${item.color}-500/10 border border-${item.color}-500/20 flex items-center justify-center text-${item.color}-400 mx-auto mb-3`}>
                    {item.icon}
                  </div>
                  <div className={`text-${item.color}-400 font-bold text-lg mb-0.5`}>{item.pct}</div>
                  <div className="text-white font-semibold text-sm">{item.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Thank you */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center"
        >
          <p className="text-gray-500 text-sm mb-1">
            Thank you for being part of the Flight Manager: PRO journey.
          </p>
          <p className="text-gray-600 text-xs">
            Every supporter is listed in the game credits (unless you opt out).
          </p>
        </motion.div>
      </div>

      <div className="border-t border-[#1a1f2e]/50 max-w-6xl mx-auto mt-8">
        <Footer />
      </div>
    </div>
  );
}
