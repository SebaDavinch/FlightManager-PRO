import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Copy, CheckCircle, ExternalLink, AlertCircle, Settings, Bell, DollarSign, Zap, Globe } from 'lucide-react';
import { toast } from 'sonner';

interface IntegrationSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  provider: 'telegram' | 'discord';
  isConnected: boolean;
  initialSettings?: {
    botToken?: string;
    chatId?: string;
    webhookUrl?: string;
    notifications?: {
      flights?: boolean;
      financial?: boolean;
      maintenance?: boolean;
      weather?: boolean;
    };
  };
  onSave: (settings: any) => void;
}

export function IntegrationSettingsModal({
  open,
  onOpenChange,
  provider,
  isConnected,
  initialSettings,
  onSave,
}: IntegrationSettingsModalProps) {
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  
  // Notification settings
  const [notifyFlights, setNotifyFlights] = useState(true);
  const [notifyFinancial, setNotifyFinancial] = useState(true);
  const [notifyMaintenance, setNotifyMaintenance] = useState(true);
  const [notifyWeather, setNotifyWeather] = useState(true);

  useEffect(() => {
    if (!open) return;
    setBotToken(initialSettings?.botToken || '');
    setChatId(initialSettings?.chatId || '');
    setWebhookUrl(initialSettings?.webhookUrl || '');
    setNotifyFlights(initialSettings?.notifications?.flights ?? true);
    setNotifyFinancial(initialSettings?.notifications?.financial ?? true);
    setNotifyMaintenance(initialSettings?.notifications?.maintenance ?? true);
    setNotifyWeather(initialSettings?.notifications?.weather ?? true);
  }, [open, provider, initialSettings]);

  const isTelegram = provider === 'telegram';
  const apiToken = isTelegram 
    ? 'FMP-' + Math.random().toString(36).substring(2, 15).toUpperCase()
    : 'https://discord.com/api/webhooks/' + Math.random().toString(36).substring(2, 15);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const handleSave = () => {
    const settings = {
      provider,
      botToken: isTelegram ? botToken : undefined,
      chatId: isTelegram ? chatId : undefined,
      webhookUrl: !isTelegram ? webhookUrl : undefined,
      notifications: {
        flights: notifyFlights,
        financial: notifyFinancial,
        maintenance: notifyMaintenance,
        weather: notifyWeather,
      },
    };
    
    onSave(settings);
    toast.success(`${isTelegram ? 'Telegram' : 'Discord'} settings saved!`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0a0e1a] border-cyan-500/20 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {isTelegram ? '🚀 Telegram' : '🎮 Discord'} Integration
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Configure notifications for your {isTelegram ? 'Telegram bot' : 'Discord webhook'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Connection Status */}
          {isConnected ? (
            <Card className="bg-green-500/10 border-green-500/30 p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-400" />
                <div>
                  <p className="font-medium text-green-400">Connected Successfully</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Your {isTelegram ? 'Telegram bot' : 'Discord webhook'} is active and receiving notifications
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="bg-amber-500/10 border-amber-500/30 p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-amber-400" />
                <div>
                  <p className="font-medium text-amber-400">Not Connected</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Complete the setup below to start receiving notifications
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Setup Instructions */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-cyan-400" />
              Setup Instructions
            </h3>

            {isTelegram ? (
              <div className="space-y-4">
                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-4">
                  <p className="text-sm font-medium text-white mb-2">Step 1: Create a Telegram Bot</p>
                  <ul className="text-xs text-gray-400 space-y-2 ml-4 list-disc">
                    <li>Open Telegram and search for <span className="text-cyan-400 font-mono">@BotFather</span></li>
                    <li>Send the command <span className="text-cyan-400 font-mono">/newbot</span></li>
                    <li>Follow the instructions to create your bot</li>
                    <li>Copy the bot token you receive</li>
                  </ul>
                </div>

                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-4">
                  <p className="text-sm font-medium text-white mb-2">Step 2: Get Your Chat ID</p>
                  <ul className="text-xs text-gray-400 space-y-2 ml-4 list-disc">
                    <li>Start a chat with your new bot</li>
                    <li>Send any message to the bot</li>
                    <li>Visit <span className="text-cyan-400 font-mono">https://api.telegram.org/bot[YOUR_TOKEN]/getUpdates</span></li>
                    <li>Find your <span className="text-cyan-400 font-mono">chat.id</span> in the response</li>
                  </ul>
                </div>

                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-4">
                  <p className="text-sm font-medium text-white mb-2">Step 3: Configure Below</p>
                  <p className="text-xs text-gray-400">
                    Enter your bot token and chat ID in the fields below
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-4">
                  <p className="text-sm font-medium text-white mb-2">Step 1: Create a Discord Webhook</p>
                  <ul className="text-xs text-gray-400 space-y-2 ml-4 list-disc">
                    <li>Open Discord and navigate to your server</li>
                    <li>Go to Server Settings → Integrations → Webhooks</li>
                    <li>Click "New Webhook" and choose a channel</li>
                    <li>Copy the webhook URL</li>
                  </ul>
                </div>

                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-4">
                  <p className="text-sm font-medium text-white mb-2">Step 2: Configure Below</p>
                  <p className="text-xs text-gray-400">
                    Paste your webhook URL in the field below to start receiving notifications
                  </p>
                </div>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              className="mt-4 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
              onClick={() => window.open(
                isTelegram 
                  ? 'https://core.telegram.org/bots#6-botfather' 
                  : 'https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks',
                '_blank'
              )}
            >
              <ExternalLink className="w-3 h-3 mr-2" />
              View Full Tutorial
            </Button>
          </Card>

          {/* Configuration Form */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-purple-400" />
              Configuration
            </h3>

            <div className="space-y-4">
              {isTelegram ? (
                <>
                  <div>
                    <Label htmlFor="botToken" className="text-sm font-medium text-gray-300 mb-2">
                      Bot Token
                    </Label>
                    <Input
                      id="botToken"
                      type="password"
                      placeholder="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
                      value={botToken}
                      onChange={(e) => setBotToken(e.target.value)}
                      className="bg-[#0a0e1a] border-[#1a1f2e] text-white font-mono"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your Telegram bot token from @BotFather
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="chatId" className="text-sm font-medium text-gray-300 mb-2">
                      Chat ID
                    </Label>
                    <Input
                      id="chatId"
                      placeholder="123456789"
                      value={chatId}
                      onChange={(e) => setChatId(e.target.value)}
                      className="bg-[#0a0e1a] border-[#1a1f2e] text-white font-mono"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your Telegram chat ID (numeric)
                    </p>
                  </div>
                </>
              ) : (
                <div>
                  <Label htmlFor="webhookUrl" className="text-sm font-medium text-gray-300 mb-2">
                    Webhook URL
                  </Label>
                  <Input
                    id="webhookUrl"
                    type="url"
                    placeholder="https://discord.com/api/webhooks/..."
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    className="bg-[#0a0e1a] border-[#1a1f2e] text-white font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Your Discord webhook URL from server settings
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* API Token (for advanced users) */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-5">
            <h3 className="font-bold text-white mb-2 flex items-center gap-2">
              <Settings className="w-5 h-5 text-pink-400" />
              API Token
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Use this token for custom integrations or third-party tools
            </p>

            <div className="flex items-center gap-2">
              <Input
                value={apiToken}
                readOnly
                className="bg-[#0a0e1a] border-[#1a1f2e] text-gray-400 font-mono text-sm"
              />
              <Button
                onClick={() => handleCopy(apiToken)}
                variant="outline"
                size="icon"
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 shrink-0"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </Card>

          {/* Notification Preferences */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-400" />
              Notification Preferences
            </h3>

            <div className="space-y-3">
              <NotificationToggle
                icon={<Bell className="w-4 h-4" />}
                label="Flight Events"
                description="Departures, arrivals, delays, cancellations"
                checked={notifyFlights}
                onChange={setNotifyFlights}
              />

              <NotificationToggle
                icon={<DollarSign className="w-4 h-4" />}
                label="Financial Alerts"
                description="Profit milestones, revenue updates"
                checked={notifyFinancial}
                onChange={setNotifyFinancial}
              />

              <NotificationToggle
                icon={<Zap className="w-4 h-4" />}
                label="Maintenance Reminders"
                description="Aircraft service due, inspections"
                checked={notifyMaintenance}
                onChange={setNotifyMaintenance}
              />

              <NotificationToggle
                icon={<Globe className="w-4 h-4" />}
                label="Weather Alerts"
                description="Storms, severe weather conditions"
                checked={notifyWeather}
                onChange={setNotifyWeather}
              />
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1 border-[#1a1f2e] text-gray-400 hover:text-white"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
              onClick={handleSave}
            >
              Save Settings
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function NotificationToggle({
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
    <div
      onClick={() => onChange(!checked)}
      className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
        checked
          ? 'bg-cyan-500/10 border-cyan-500/50'
          : 'bg-[#0a0e1a] border-[#1a1f2e] hover:border-cyan-500/30'
      }`}
    >
      <div className="mt-1">
        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
          checked ? 'bg-cyan-500 border-cyan-500' : 'border-gray-600'
        }`}>
          {checked && <CheckCircle className="w-3 h-3 text-white" />}
        </div>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <div className="text-gray-400">{icon}</div>
          <p className="font-medium text-white">{label}</p>
        </div>
        <p className="text-xs text-gray-400 mt-1">{description}</p>
      </div>
      {checked && (
        <Badge className="bg-green-500/20 text-green-400 border-green-500/50 text-xs">
          Active
        </Badge>
      )}
    </div>
  );
}
