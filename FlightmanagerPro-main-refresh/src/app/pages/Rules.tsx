import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Footer } from '../components/Footer';
import { usePages } from '../contexts/PagesContext';
import {
  Home,
  ScrollText,
  Shield,
  Users,
  AlertTriangle,
  Scale,
  Handshake,
  MessageSquareWarning,
  Plane,
  Banknote,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Shield: <Shield className="w-5 h-5" />,
  Plane: <Plane className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  Banknote: <Banknote className="w-5 h-5" />,
  MessageSquareWarning: <MessageSquareWarning className="w-5 h-5" />,
  Scale: <Scale className="w-5 h-5" />,
};

const severityDot: Record<string, string> = {
  info: 'bg-gray-500',
  warning: 'bg-amber-500',
  critical: 'bg-red-500',
};

const severityColors: Record<string, string> = {
  info: 'text-gray-400',
  warning: 'text-amber-400',
  critical: 'text-red-400',
};

export function Rules() {
  const navigate = useNavigate();
  const { getPage } = usePages();
  const page = getPage('rules');

  // Extract data from context blocks
  const alertBlock = page?.blocks.find((b) => b.type === 'alert');
  const rulesBlock = page?.blocks.find((b) => b.type === 'rules');
  const sections = rulesBlock?.data?.sections || [];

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
                <ScrollText className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-tight">
                  {page?.title || 'Game Rules'}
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
            Game{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Rules
            </span>
          </h1>
          <p className="text-gray-500 max-w-2xl">
            {page?.description ||
              'Flight Manager: PRO is built on fair play and mutual respect. Please read and follow these rules to ensure a great experience for everyone.'}
          </p>
        </motion.div>

        {/* Alert */}
        {alertBlock && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <Card className="bg-amber-500/5 border-amber-500/20 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-amber-400 font-semibold mb-1">{alertBlock.data.title}</div>
                  <p className="text-sm text-gray-400 leading-relaxed">{alertBlock.data.text}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Severity legend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8 flex flex-wrap items-center gap-4 text-xs text-gray-500"
        >
          <span className="text-gray-600">Severity:</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-gray-500" />
            Standard
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Warning-worthy
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Ban-worthy
          </span>
        </motion.div>

        {/* Rule Sections */}
        <div className="space-y-6">
          {sections.map((section: any, si: number) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + si * 0.05 }}
            >
              <Card className="bg-[#0c1018]/80 border-[#1a1f2e] overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-[#141927]">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl bg-${section.color}-500/10 border border-${section.color}-500/20 flex items-center justify-center text-${section.color}-400`}
                    >
                      {iconMap[section.icon] || <Shield className="w-5 h-5" />}
                    </div>
                    <div>
                      <h2 className="text-white font-semibold text-lg">{section.title}</h2>
                      <div className="text-xs text-gray-600">{section.rules.length} rules</div>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-3">
                  {section.rules.map((rule: any, ri: number) => {
                    const sev = rule.severity || 'info';
                    return (
                      <div key={ri} className="flex items-start gap-3">
                        <span
                          className={`w-2 h-2 rounded-full ${severityDot[sev]} shrink-0 mt-2`}
                        />
                        <span className={`text-sm leading-relaxed ${severityColors[sev]}`}>
                          {rule.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Bottom */}
        <motion.div
          className="mt-10 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-sm text-gray-600 mb-4">
            Have questions about the rules? Ask in our Discord server.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => navigate('/support')}
              className="border-[#1e2538] bg-white/5 hover:bg-white/10 text-gray-300 gap-2"
            >
              <Handshake className="w-4 h-4" />
              Support & Contact
            </Button>
          </div>
        </motion.div>
      </div>

      <div className="border-t border-[#1a1f2e]/50 max-w-5xl mx-auto mt-8">
        <Footer />
      </div>
    </div>
  );
}
