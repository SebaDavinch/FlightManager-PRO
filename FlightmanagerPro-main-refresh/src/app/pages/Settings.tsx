import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Switch } from '../components/ui/switch';
import { Slider } from '../components/ui/slider';
import {
  ArrowLeft,
  Settings as SettingsIcon,
  Globe,
  Palette,
  Volume2,
  Bell,
  Zap,
  Shield,
  User,
  Save,
  RotateCcw,
  Monitor,
  Moon,
  Sun,
  Languages,
  DollarSign,
  Clock,
  Gauge,
  Eye,
  EyeOff,
  Accessibility,
  Keyboard,
  Sparkles,
  Upload,
  Camera,
  X,
  Image as ImageIcon,
  Link,
  CheckCircle,
  XCircle,
  MessageCircle,
  Send,
  Copy,
  Rocket,
  Gamepad2,
} from 'lucide-react';
import { toast } from 'sonner';
import { IntegrationSettingsModal } from '../components/IntegrationSettingsModal';

interface SettingsState {
  // General
  language: 'en' | 'ru';
  timezone: string;
  currency: 'USD' | 'EUR' | 'RUB';
  distanceUnit: 'km' | 'mi';
  timeFormat: '24h' | '12h';
  
  // Gameplay
  gameSpeed: number; // 1x, 2x, 5x
  autoProgress: boolean;
  pauseOnEvents: boolean;
  difficultyAssist: boolean;
  
  // Interface
  theme: 'dark' | 'light' | 'auto';
  density: 'compact' | 'comfortable' | 'spacious';
  fontSize: number; // 90-120%
  showTutorials: boolean;
  enableAnimations: boolean;
  
  // Notifications
  notifyFlightEvents: boolean;
  notifyFinancial: boolean;
  notifyMaintenance: boolean;
  notifyCompetition: boolean;
  notifyWeather: boolean;
  soundEffects: boolean;
  soundVolume: number;
  
  // Privacy
  profileVisibility: 'public' | 'friends' | 'private';
  showStatistics: boolean;
  allowFriendRequests: boolean;
  
  // Accessibility
  reducedMotion: boolean;
  highContrast: boolean;
  screenReader: boolean;
  keyboardShortcuts: boolean;
}

const defaultSettings: SettingsState = {
  language: 'ru',
  timezone: 'Europe/Moscow',
  currency: 'USD',
  distanceUnit: 'km',
  timeFormat: '24h',
  gameSpeed: 1,
  autoProgress: true,
  pauseOnEvents: true,
  difficultyAssist: true,
  theme: 'dark',
  density: 'comfortable',
  fontSize: 100,
  showTutorials: true,
  enableAnimations: true,
  notifyFlightEvents: true,
  notifyFinancial: true,
  notifyMaintenance: true,
  notifyCompetition: false,
  notifyWeather: true,
  soundEffects: true,
  soundVolume: 70,
  profileVisibility: 'public',
  showStatistics: true,
  allowFriendRequests: true,
  reducedMotion: false,
  highContrast: false,
  screenReader: false,
  keyboardShortcuts: true,
};

export function Settings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [activeSection, setActiveSection] = useState<string>('general');
  const [hasChanges, setHasChanges] = useState(false);

  const updateSetting = <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K]
  ) => {
    setSettings({ ...settings, [key]: value });
    setHasChanges(true);
  };

  const handleSave = () => {
    // Save to localStorage or backend
    localStorage.setItem('gameSettings', JSON.stringify(settings));
    toast.success('Settings saved successfully');
    setHasChanges(false);
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    setHasChanges(true);
    toast.info('Settings reset to defaults');
  };

  const sections = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'interface', label: 'Interface', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
    { id: 'account', label: 'Account', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e1a] p-6">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          className="mb-4 text-gray-400 hover:text-white"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-cyan-500/20 p-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Settings
          </h1>
          <p className="text-gray-400 mt-2">
            Customize your Flight Manager: PRO experience
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-4 h-fit lg:sticky lg:top-6">
          <div className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-600/20 to-purple-600/20 border border-cyan-500/30 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-[#1a1f2e]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{section.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="mt-6 pt-6 border-t border-[#1a1f2e] space-y-2">
            <Button
              onClick={handleSave}
              disabled={!hasChanges}
              className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full border-[#1a1f2e] text-gray-400 hover:text-white"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset to Defaults
            </Button>
          </div>
        </Card>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* General Settings */}
          {activeSection === 'general' && (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center gap-3 mb-6">
                <Globe className="w-6 h-6 text-cyan-400" />
                <h2 className="text-xl font-bold text-white">General Settings</h2>
              </div>

              <div className="space-y-6">
                {/* Language */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                    <Languages className="w-4 h-4" />
                    Language
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => updateSetting('language', 'en')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        settings.language === 'en'
                          ? 'bg-cyan-500/20 border-cyan-500 text-white'
                          : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="font-bold">🇬🇧 English</div>
                      <div className="text-xs mt-1">Default</div>
                    </button>
                    <button
                      onClick={() => updateSetting('language', 'ru')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        settings.language === 'ru'
                          ? 'bg-cyan-500/20 border-cyan-500 text-white'
                          : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="font-bold">🇷🇺 Русский</div>
                      <div className="text-xs mt-1">Родной язык</div>
                    </button>
                  </div>
                </div>

                {/* Currency */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                    <DollarSign className="w-4 h-4" />
                    Currency Display
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['USD', 'EUR', 'RUB'] as const).map((curr) => (
                      <button
                        key={curr}
                        onClick={() => updateSetting('currency', curr)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          settings.currency === curr
                            ? 'bg-purple-500/20 border-purple-500 text-white'
                            : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-purple-500/50'
                        }`}
                      >
                        <div className="font-bold text-lg">
                          {curr === 'USD' ? '$' : curr === 'EUR' ? '€' : '₽'}
                        </div>
                        <div className="text-xs mt-1">{curr}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Distance Unit */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                    <Gauge className="w-4 h-4" />
                    Distance Unit
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => updateSetting('distanceUnit', 'km')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        settings.distanceUnit === 'km'
                          ? 'bg-pink-500/20 border-pink-500 text-white'
                          : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-pink-500/50'
                      }`}
                    >
                      <div className="font-bold">Kilometers</div>
                      <div className="text-xs mt-1">Metric (km)</div>
                    </button>
                    <button
                      onClick={() => updateSetting('distanceUnit', 'mi')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        settings.distanceUnit === 'mi'
                          ? 'bg-pink-500/20 border-pink-500 text-white'
                          : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-pink-500/50'
                      }`}
                    >
                      <div className="font-bold">Miles</div>
                      <div className="text-xs mt-1">Imperial (mi)</div>
                    </button>
                  </div>
                </div>

                {/* Time Format */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                    <Clock className="w-4 h-4" />
                    Time Format
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => updateSetting('timeFormat', '24h')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        settings.timeFormat === '24h'
                          ? 'bg-cyan-500/20 border-cyan-500 text-white'
                          : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="font-bold">14:30</div>
                      <div className="text-xs mt-1">24-hour</div>
                    </button>
                    <button
                      onClick={() => updateSetting('timeFormat', '12h')}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        settings.timeFormat === '12h'
                          ? 'bg-cyan-500/20 border-cyan-500 text-white'
                          : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="font-bold">2:30 PM</div>
                      <div className="text-xs mt-1">12-hour</div>
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Interface Settings */}
          {activeSection === 'interface' && (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center gap-3 mb-6">
                <Palette className="w-6 h-6 text-pink-400" />
                <h2 className="text-xl font-bold text-white">Interface Settings</h2>
              </div>

              <div className="space-y-6">
                {/* Density */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                    <Monitor className="w-4 h-4" />
                    Interface Density
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['compact', 'comfortable', 'spacious'] as const).map((density) => (
                      <button
                        key={density}
                        onClick={() => updateSetting('density', density)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          settings.density === density
                            ? 'bg-cyan-500/20 border-cyan-500 text-white'
                            : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-cyan-500/50'
                        }`}
                      >
                        <div className="font-bold capitalize">{density}</div>
                        <div className="text-xs mt-1">
                          {density === 'compact' && 'More info'}
                          {density === 'comfortable' && 'Balanced'}
                          {density === 'spacious' && 'More space'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size */}
                <div>
                  <label className="flex items-center justify-between text-sm font-medium text-gray-300 mb-3">
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Font Size: {settings.fontSize}%
                    </span>
                  </label>
                  <Slider
                    value={[settings.fontSize]}
                    onValueChange={([value]) => updateSetting('fontSize', value)}
                    min={80}
                    max={120}
                    step={5}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>80%</span>
                    <span>100%</span>
                    <span>120%</span>
                  </div>
                </div>

                {/* Toggle Settings */}
                <div className="space-y-4">
                  <SettingToggle
                    icon={<Sparkles className="w-4 h-4" />}
                    label="Enable Animations"
                    description="Smooth transitions and visual effects"
                    checked={settings.enableAnimations}
                    onChange={(checked) => updateSetting('enableAnimations', checked)}
                  />

                  <SettingToggle
                    icon={<Bell className="w-4 h-4" />}
                    label="Show Tutorial Hints"
                    description="Display helpful tooltips and guides"
                    checked={settings.showTutorials}
                    onChange={(checked) => updateSetting('showTutorials', checked)}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* Notifications */}
          {activeSection === 'notifications' && (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center gap-3 mb-6">
                <Bell className="w-6 h-6 text-cyan-400" />
                <h2 className="text-xl font-bold text-white">Notification Settings</h2>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  <SettingToggle
                    icon={<Bell className="w-4 h-4" />}
                    label="Flight Events"
                    description="Departures, arrivals, delays, cancellations"
                    checked={settings.notifyFlightEvents}
                    onChange={(checked) => updateSetting('notifyFlightEvents', checked)}
                  />

                  <SettingToggle
                    icon={<DollarSign className="w-4 h-4" />}
                    label="Financial Alerts"
                    description="Profit/loss milestones, expenses, revenue"
                    checked={settings.notifyFinancial}
                    onChange={(checked) => updateSetting('notifyFinancial', checked)}
                  />

                  <SettingToggle
                    icon={<Zap className="w-4 h-4" />}
                    label="Maintenance Reminders"
                    description="Aircraft service due, inspections needed"
                    checked={settings.notifyMaintenance}
                    onChange={(checked) => updateSetting('notifyMaintenance', checked)}
                  />

                  <SettingToggle
                    icon={<Globe className="w-4 h-4" />}
                    label="Competition Updates"
                    description="Competitor actions, market changes"
                    checked={settings.notifyCompetition}
                    onChange={(checked) => updateSetting('notifyCompetition', checked)}
                  />

                  <SettingToggle
                    icon={<Globe className="w-4 h-4" />}
                    label="Weather Alerts"
                    description="Storms, delays due to weather"
                    checked={settings.notifyWeather}
                    onChange={(checked) => updateSetting('notifyWeather', checked)}
                  />
                </div>

                {/* External Integrations */}
                <div className="pt-6 border-t border-[#1a1f2e]">
                  <div className="flex items-center gap-2 mb-4">
                    <MessageCircle className="w-4 h-4 text-gray-400" />
                    <h3 className="text-base font-bold text-white">External Integrations</h3>
                  </div>
                  <p className="text-xs text-gray-500 mb-4">
                    Receive notifications directly to your favorite messaging apps
                  </p>

                  <div className="space-y-3">
                    {/* Telegram Integration */}
                    <TelegramIntegrationCard />

                    {/* Discord Integration */}
                    <DiscordIntegrationCard />
                  </div>
                </div>

                {/* Sound */}
                <div className="pt-6 border-t border-[#1a1f2e]">
                  <SettingToggle
                    icon={<Volume2 className="w-4 h-4" />}
                    label="Sound Effects"
                    description="Play sounds for notifications and events"
                    checked={settings.soundEffects}
                    onChange={(checked) => updateSetting('soundEffects', checked)}
                  />

                  {settings.soundEffects && (
                    <div className="mt-4">
                      <label className="flex items-center justify-between text-sm font-medium text-gray-300 mb-3">
                        <span className="flex items-center gap-2">
                          <Volume2 className="w-4 h-4" />
                          Volume: {settings.soundVolume}%
                        </span>
                      </label>
                      <Slider
                        value={[settings.soundVolume]}
                        onValueChange={([value]) => updateSetting('soundVolume', value)}
                        min={0}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Privacy */}
          {activeSection === 'privacy' && (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-6 h-6 text-green-400" />
                <h2 className="text-xl font-bold text-white">Privacy Settings</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                    <Eye className="w-4 h-4" />
                    Profile Visibility
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['public', 'friends', 'private'] as const).map((visibility) => (
                      <button
                        key={visibility}
                        onClick={() => updateSetting('profileVisibility', visibility)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          settings.profileVisibility === visibility
                            ? 'bg-green-500/20 border-green-500 text-white'
                            : 'bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 hover:border-green-500/50'
                        }`}
                      >
                        <div className="font-bold capitalize">{visibility}</div>
                        <div className="text-xs mt-1">
                          {visibility === 'public' && 'Everyone'}
                          {visibility === 'friends' && 'Friends only'}
                          {visibility === 'private' && 'Only me'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <SettingToggle
                    icon={<Eye className="w-4 h-4" />}
                    label="Show Statistics Publicly"
                    description="Allow others to see your airline statistics"
                    checked={settings.showStatistics}
                    onChange={(checked) => updateSetting('showStatistics', checked)}
                  />

                  <SettingToggle
                    icon={<User className="w-4 h-4" />}
                    label="Allow Friend Requests"
                    description="Let other players send you friend requests"
                    checked={settings.allowFriendRequests}
                    onChange={(checked) => updateSetting('allowFriendRequests', checked)}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* Accessibility */}
          {activeSection === 'accessibility' && (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center gap-3 mb-6">
                <Accessibility className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-bold text-white">Accessibility Settings</h2>
              </div>

              <div className="space-y-4">
                <SettingToggle
                  icon={<Zap className="w-4 h-4" />}
                  label="Reduced Motion"
                  description="Minimize animations and transitions"
                  checked={settings.reducedMotion}
                  onChange={(checked) => updateSetting('reducedMotion', checked)}
                />

                <SettingToggle
                  icon={<Eye className="w-4 h-4" />}
                  label="High Contrast Mode"
                  description="Increase contrast for better visibility"
                  checked={settings.highContrast}
                  onChange={(checked) => updateSetting('highContrast', checked)}
                />

                <SettingToggle
                  icon={<Volume2 className="w-4 h-4" />}
                  label="Screen Reader Support"
                  description="Optimize for screen reading software"
                  checked={settings.screenReader}
                  onChange={(checked) => updateSetting('screenReader', checked)}
                />

                <SettingToggle
                  icon={<Keyboard className="w-4 h-4" />}
                  label="Keyboard Shortcuts"
                  description="Enable keyboard navigation shortcuts"
                  checked={settings.keyboardShortcuts}
                  onChange={(checked) => updateSetting('keyboardShortcuts', checked)}
                />
              </div>
            </Card>
          )}

          {/* Account */}
          {activeSection === 'account' && (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-bold text-white">Account Settings</h2>
              </div>

              <div className="space-y-6">
                {/* Avatar Upload */}
                <AvatarUpload />

                {/* OAuth Connections */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Link className="w-4 h-4 text-gray-400" />
                    <label className="text-sm font-medium text-gray-300">
                      Connected Accounts
                    </label>
                  </div>
                  <p className="text-xs text-gray-500">
                    Link external services to your Flight Manager: PRO account
                  </p>

                  <div className="grid grid-cols-1 gap-3">
                    <OAuthConnectionCard
                      provider="Google"
                      icon="🔵"
                      description="Sign in with Google account"
                      connected={false}
                    />
                    <OAuthConnectionCard
                      provider="Telegram"
                      icon="✈️"
                      description="Receive notifications via Telegram"
                      connected={false}
                    />
                    <OAuthConnectionCard
                      provider="Discord"
                      icon="🎮"
                      description="Connect with Discord community"
                      connected={false}
                    />
                  </div>
                </div>

                {/* Profile Info */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Display Name
                  </label>
                  <Input
                    placeholder="Your name"
                    defaultValue="Sky Captain"
                    className="bg-[#0a0e1a] border-[#1a1f2e] text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email
                  </label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    defaultValue="captain@flightmanager.pro"
                    className="bg-[#0a0e1a] border-[#1a1f2e] text-white"
                  />
                </div>

                {/* Danger Zone */}
                <div className="pt-6 border-t border-red-500/30">
                  <h3 className="text-lg font-bold text-red-400 mb-4">⚠️ Danger Zone</h3>
                  <div className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10"
                    >
                      Change Password
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10"
                    >
                      Delete Account
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Save Bar (sticky at bottom on mobile) */}
          {hasChanges && (
            <div className="fixed bottom-0 left-0 right-0 lg:relative p-4 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-t border-cyan-500/30 backdrop-blur-xl">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="text-sm text-white">
                  <div className="font-bold">Unsaved Changes</div>
                  <div className="text-xs text-gray-400">
                    Don't forget to save your settings
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="border-[#1a1f2e] text-gray-400"
                  >
                    Reset
                  </Button>
                  <Button
                    onClick={handleSave}
                    className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper Component
function SettingToggle({
  icon,
  label,
  description,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
      <div className="flex items-start gap-3 flex-1">
        <div className="text-gray-400 mt-1">{icon}</div>
        <div>
          <div className="font-medium text-white">{label}</div>
          <div className="text-sm text-gray-400 mt-1">{description}</div>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

// Avatar Upload Component
function AvatarUpload() {
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setAvatar(e.target?.result as string);
      toast.success('Avatar uploaded successfully');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemove = () => {
    setAvatar(null);
    toast.info('Avatar removed');
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-300 mb-3">
        Profile Picture
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Preview */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/30 flex items-center justify-center">
              {avatar ? (
                <img 
                  src={avatar} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-16 h-16 text-gray-500" />
              )}
            </div>
            
            {avatar && (
              <button
                onClick={handleRemove}
                className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            )}
          </div>

          <div className="text-center">
            <div className="text-sm font-medium text-white">
              {avatar ? 'Current Avatar' : 'No Avatar'}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Recommended: 256x256px
            </div>
          </div>
        </div>

        {/* Upload Area */}
        <div className="flex flex-col gap-3">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`relative border-2 border-dashed rounded-lg p-8 transition-all ${
              isDragging
                ? 'border-cyan-500 bg-cyan-500/10'
                : 'border-[#1a1f2e] bg-[#0a0e1a] hover:border-cyan-500/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="flex flex-col items-center text-center">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center mb-4 ${
                isDragging ? 'scale-110' : ''
              } transition-transform`}>
                <Upload className="w-6 h-6 text-cyan-400" />
              </div>

              <div className="text-sm font-medium text-white mb-2">
                {isDragging ? 'Drop image here' : 'Drag & drop image'}
              </div>

              <div className="text-xs text-gray-500 mb-4">
                or click to browse
              </div>

              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
              >
                <Camera className="w-4 h-4 mr-2" />
                Choose File
              </Button>
            </div>
          </div>

          {/* File Requirements */}
          <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-4">
            <div className="text-xs text-gray-400 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-cyan-400"></div>
                <span>Supported: JPG, PNG, GIF, WebP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-purple-400"></div>
                <span>Maximum size: 5MB</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-pink-400"></div>
                <span>Recommended: Square format</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// OAuth Connection Card Component
function OAuthConnectionCard({
  provider,
  icon,
  description,
  connected,
}: {
  provider: string;
  icon: string;
  description: string;
  connected: boolean;
}) {
  const [isConnected, setIsConnected] = useState(connected);
  const [isLoading, setIsLoading] = useState(false);

  const handleConnect = async () => {
    setIsLoading(true);
    // Simulate OAuth flow
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (isConnected) {
      toast.success(`${provider} disconnected successfully`);
      setIsConnected(false);
    } else {
      toast.success(`${provider} connected successfully!`);
      setIsConnected(true);
    }
    setIsLoading(false);
  };

  return (
    <div className={`bg-[#0a0e1a] border rounded-lg p-4 transition-all ${
      isConnected ? 'border-green-500/30 bg-green-500/5' : 'border-[#1a1f2e]'
    }`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center text-2xl">
            {icon}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-white">{provider}</span>
              {isConnected && <CheckCircle className="w-4 h-4 text-green-400" />}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{description}</div>
          </div>
        </div>
        
        <Button
          onClick={handleConnect}
          disabled={isLoading}
          variant="outline"
          className={`min-w-[100px] ${
            isConnected
              ? 'border-green-500/50 text-green-400 hover:bg-green-500/10 hover:border-green-500'
              : 'border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-500'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
              <span>...</span>
            </div>
          ) : (
            <span>{isConnected ? 'Disconnect' : 'Connect'}</span>
          )}
        </Button>
      </div>
    </div>
  );
}

// Telegram Integration Card Component
function TelegramIntegrationCard() {
  const [isConnected, setIsConnected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleSave = (settings: any) => {
    console.log('Telegram settings saved:', settings);
    setIsConnected(true);
  };

  return (
    <>
      <div className={`bg-[#0a0e1a] border rounded-lg p-4 transition-all ${
        isConnected ? 'border-green-500/30 bg-green-500/5' : 'border-[#1a1f2e]'
      }`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center">
              <Rocket className="w-5 h-5 text-pink-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">Telegram</span>
                {isConnected && <CheckCircle className="w-4 h-4 text-green-400" />}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">Receive notifications via Telegram</div>
            </div>
          </div>
          
          <Button
            onClick={() => setIsSettingsOpen(true)}
            variant="outline"
            className={`min-w-[100px] ${
              isConnected
                ? 'border-green-500/50 text-green-400 hover:bg-green-500/10 hover:border-green-500'
                : 'border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-500'
            }`}
          >
            {isConnected ? 'Configure' : 'Setup'}
          </Button>
        </div>
      </div>

      <IntegrationSettingsModal
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        provider="telegram"
        isConnected={isConnected}
        onSave={handleSave}
      />
    </>
  );
}

// Discord Integration Card Component
function DiscordIntegrationCard() {
  const [isConnected, setIsConnected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleSave = (settings: any) => {
    console.log('Discord settings saved:', settings);
    setIsConnected(true);
  };

  return (
    <>
      <div className={`bg-[#0a0e1a] border rounded-lg p-4 transition-all ${
        isConnected ? 'border-green-500/30 bg-green-500/5' : 'border-[#1a1f2e]'
      }`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">Discord</span>
                {isConnected && <CheckCircle className="w-4 h-4 text-green-400" />}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">Connect with Discord community</div>
            </div>
          </div>
          
          <Button
            onClick={() => setIsSettingsOpen(true)}
            variant="outline"
            className={`min-w-[100px] ${
              isConnected
                ? 'border-green-500/50 text-green-400 hover:bg-green-500/10 hover:border-green-500'
                : 'border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-500'
            }`}
          >
            {isConnected ? 'Configure' : 'Setup'}
          </Button>
        </div>
      </div>

      <IntegrationSettingsModal
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        provider="discord"
        isConnected={isConnected}
        onSave={handleSave}
      />
    </>
  );
}