import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { AdminSystemStatus } from '../components/admin/AdminSystemStatus';
import { AdminWorlds } from '../components/admin/AdminWorlds';
import { AdminUsersPage } from '../components/admin/AdminUsersPage';
import { AdminAircraftPage } from '../components/admin/AdminAircraftPage';
import { AdminFinancesPage } from '../components/admin/AdminFinancesPage';
import { AdminDiscordPage } from '../components/admin/AdminDiscordPage';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminNewsPage } from '../components/admin/AdminNewsPage';
import { AdminPagesPage } from '../components/admin/AdminPagesPage';
import { AdminStaffPage } from '../components/admin/AdminStaffPage';
import { AdminRegistrationPage } from '../components/admin/AdminRegistrationPage';
import { AdminWikiPage } from '../components/admin/AdminWikiPage';
import {
  LayoutDashboard,
  Globe,
  Users,
  Plane,
  DollarSign,
  Bot,
  Activity,
  Shield,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Newspaper,
  FileText,
  UserCog,
  Key,
  BookOpen,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

type AdminSection = 'dashboard' | 'status' | 'worlds' | 'users' | 'aircraft' | 'finances' | 'discord' | 'news' | 'pages' | 'staff' | 'registration' | 'wiki';

const navItems: { id: AdminSection; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, color: 'cyan' },
  { id: 'status', label: 'System Status', icon: <Activity className="w-5 h-5" />, color: 'emerald' },
  { id: 'worlds', label: 'Worlds', icon: <Globe className="w-5 h-5" />, color: 'blue' },
  { id: 'users', label: 'Users', icon: <Users className="w-5 h-5" />, color: 'purple' },
  { id: 'staff', label: 'Staff', icon: <UserCog className="w-5 h-5" />, color: 'rose' },
  { id: 'registration', label: 'Registration', icon: <Key className="w-5 h-5" />, color: 'amber' },
  { id: 'aircraft', label: 'Aircraft', icon: <Plane className="w-5 h-5" />, color: 'orange' },
  { id: 'finances', label: 'Finances', icon: <DollarSign className="w-5 h-5" />, color: 'green' },
  { id: 'news', label: 'News', icon: <Newspaper className="w-5 h-5" />, color: 'red' },
  { id: 'pages', label: 'Pages', icon: <FileText className="w-5 h-5" />, color: 'teal' },
  { id: 'wiki', label: 'Wiki', icon: <BookOpen className="w-5 h-5" />, color: 'teal' },
  { id: 'discord', label: 'Discord', icon: <Bot className="w-5 h-5" />, color: 'indigo' },
];

export function Admin() {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard': return <AdminDashboard />;
      case 'status': return <AdminSystemStatus />;
      case 'worlds': return <AdminWorlds />;
      case 'users': return <AdminUsersPage />;
      case 'staff': return <AdminStaffPage />;
      case 'registration': return <AdminRegistrationPage />;
      case 'aircraft': return <AdminAircraftPage />;
      case 'finances': return <AdminFinancesPage />;
      case 'news': return <AdminNewsPage />;
      case 'pages': return <AdminPagesPage />;
      case 'wiki': return <AdminWikiPage />;
      case 'discord': return <AdminDiscordPage />;
      default: return <AdminDashboard />;
    }
  };

  const currentNav = navItems.find((n) => n.id === activeSection);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] flex">
      {/* Sidebar */}
      <motion.aside
        className="h-screen sticky top-0 flex flex-col bg-[#0c1018] border-r border-[#1a1f2e] z-20"
        animate={{ width: sidebarCollapsed ? 72 : 260 }}
        transition={{ duration: 0.3 }}
      >
        {/* Logo */}
        <div className="p-4 border-b border-[#1a1f2e]">
          <div className="flex items-center gap-3">
            <motion.div
              className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20 shrink-0"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <Shield className="w-5 h-5 text-white" />
            </motion.div>
            {!sidebarCollapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="text-sm font-bold text-white leading-tight">FM:PRO</div>
                <div className="text-xs text-gray-500">Admin Panel</div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-red-600/20 to-orange-600/20 border border-red-500/30 text-white'
                    : 'text-gray-400 hover:bg-[#141927]/50 hover:text-gray-200'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <div className={`shrink-0 ${isActive ? 'text-red-400' : ''}`}>{item.icon}</div>
                {!sidebarCollapsed && (
                  <span className="text-sm truncate">{item.label}</span>
                )}
                {!sidebarCollapsed && item.id === 'status' && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-[#1a1f2e] space-y-2">
          <button
            onClick={() => navigate('/login')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-[#141927]/50 hover:text-gray-200 transition-all"
            title={sidebarCollapsed ? 'Back to Login' : undefined}
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            {!sidebarCollapsed && <span className="text-sm">Back to Login</span>}
          </button>

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:bg-[#141927]/50 hover:text-gray-300 transition-all"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-5 h-5 shrink-0" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5 shrink-0" />
                <span className="text-sm">Collapse</span>
              </>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-10 bg-[#0a0d14]/80 backdrop-blur-xl border-b border-[#1a1f2e]">
          <div className="px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`text-${currentNav?.color || 'cyan'}-400`}>{currentNav?.icon}</div>
              <div>
                <h1 className="text-xl font-bold text-white">{currentNav?.label || 'Admin'}</h1>
                <p className="text-xs text-gray-500">Flight Manager: PRO — v0.1 Alpha</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Quick system status indicators */}
              <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-gray-400">PB</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-gray-400">API</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-gray-400">Bot</span>
                </div>
                <div className="h-4 w-px bg-[#1a1f2e]" />
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-xs">
                  All Systems OK
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                  A
                </div>
                {!sidebarCollapsed && (
                  <div className="hidden lg:block">
                    <div className="text-sm text-white font-medium">Admin</div>
                    <div className="text-xs text-gray-500">admin@fmpro.dev</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </div>
      </main>
    </div>
  );
}