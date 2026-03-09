import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Database,
  Server,
  Cpu,
  HardDrive,
  MemoryStick,
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Activity,
  Zap,
} from 'lucide-react';

interface ServiceStatus {
  name: string;
  status: 'online' | 'degraded' | 'offline';
  latency: number;
  uptime: string;
  icon: React.ReactNode;
  description: string;
}

interface SystemMetric {
  label: string;
  value: number;
  max: number;
  unit: string;
  icon: React.ReactNode;
  color: string;
}

export function AdminSystemStatus() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState(new Date());
  const [services, setServices] = useState<ServiceStatus[]>([
    {
      name: 'PocketBase',
      status: 'online',
      latency: 12,
      uptime: '99.98%',
      icon: <Database className="w-5 h-5" />,
      description: 'Primary database & auth',
    },
    {
      name: 'Game API',
      status: 'online',
      latency: 45,
      uptime: '99.95%',
      icon: <Server className="w-5 h-5" />,
      description: 'REST API endpoints',
    },
    {
      name: 'WebSocket Gateway',
      status: 'online',
      latency: 8,
      uptime: '99.90%',
      icon: <Wifi className="w-5 h-5" />,
      description: 'Real-time connections',
    },
    {
      name: 'CDN / Assets',
      status: 'online',
      latency: 3,
      uptime: '100%',
      icon: <Zap className="w-5 h-5" />,
      description: 'Static files & images',
    },
    {
      name: 'Discord Bot',
      status: 'online',
      latency: 78,
      uptime: '99.80%',
      icon: <Activity className="w-5 h-5" />,
      description: 'Bot gateway connection',
    },
  ]);

  const [metrics, setMetrics] = useState<SystemMetric[]>([
    {
      label: 'CPU Usage',
      value: 34,
      max: 100,
      unit: '%',
      icon: <Cpu className="w-5 h-5" />,
      color: 'cyan',
    },
    {
      label: 'RAM Usage',
      value: 6.2,
      max: 16,
      unit: 'GB',
      icon: <MemoryStick className="w-5 h-5" />,
      color: 'purple',
    },
    {
      label: 'Disk (Game Data)',
      value: 42,
      max: 200,
      unit: 'GB',
      icon: <HardDrive className="w-5 h-5" />,
      color: 'orange',
    },
    {
      label: 'Network I/O',
      value: 120,
      max: 1000,
      unit: 'Mbps',
      icon: <Wifi className="w-5 h-5" />,
      color: 'emerald',
    },
  ]);

  // Simulate live metrics updating
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) =>
        prev.map((m) => ({
          ...m,
          value:
            m.label === 'CPU Usage'
              ? Math.min(100, Math.max(15, m.value + (Math.random() - 0.5) * 8))
              : m.label === 'RAM Usage'
              ? Math.min(16, Math.max(3, m.value + (Math.random() - 0.5) * 0.3))
              : m.label === 'Network I/O'
              ? Math.min(1000, Math.max(50, m.value + (Math.random() - 0.5) * 30))
              : m.value,
        }))
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      // Simulate updating latencies
      setServices((prev) =>
        prev.map((s) => ({
          ...s,
          latency: Math.max(1, s.latency + Math.floor((Math.random() - 0.5) * 10)),
        }))
      );
      setLastChecked(new Date());
      setIsRefreshing(false);
    }, 1500);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'degraded':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'offline':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'degraded':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'offline':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getMetricColor = (color: string) => {
    const colors: Record<string, { gradient: string; text: string; bg: string }> = {
      cyan: {
        gradient: 'from-cyan-500 to-blue-500',
        text: 'text-cyan-400',
        bg: 'bg-cyan-500/20',
      },
      purple: {
        gradient: 'from-purple-500 to-pink-500',
        text: 'text-purple-400',
        bg: 'bg-purple-500/20',
      },
      orange: {
        gradient: 'from-orange-500 to-red-500',
        text: 'text-orange-400',
        bg: 'bg-orange-500/20',
      },
      emerald: {
        gradient: 'from-emerald-500 to-green-500',
        text: 'text-emerald-400',
        bg: 'bg-emerald-500/20',
      },
    };
    return colors[color] || colors.cyan;
  };

  const allOnline = services.every((s) => s.status === 'online');

  return (
    <div className="space-y-6">
      {/* Overall status banner */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card
          className={`p-5 border ${
            allOnline
              ? 'bg-emerald-500/5 border-emerald-500/20'
              : 'bg-amber-500/5 border-amber-500/20'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  allOnline
                    ? 'bg-emerald-500/20'
                    : 'bg-amber-500/20'
                }`}
              >
                {allOnline ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-400" />
                )}
              </div>
              <div>
                <h3 className="text-white font-bold">
                  {allOnline ? 'All Systems Operational' : 'Some Systems Degraded'}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-400 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Last checked: {lastChecked.toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Services Grid */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4">Service Connections</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {services.map((service, index) => (
            <motion.div
              key={service.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-cyan-500/20 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#141927] rounded-xl flex items-center justify-center text-gray-400">
                      {service.icon}
                    </div>
                    <div>
                      <h4 className="text-white font-medium">{service.name}</h4>
                      <p className="text-xs text-gray-500">{service.description}</p>
                    </div>
                  </div>
                  {getStatusIcon(service.status)}
                </div>

                <div className="flex items-center gap-3">
                  <Badge className={`${getStatusColor(service.status)} border text-xs`}>
                    {service.status}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    {service.latency}ms latency
                  </span>
                  <span className="text-xs text-gray-500">
                    {service.uptime} uptime
                  </span>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Hardware Metrics */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4">Hardware Resources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metrics.map((metric, index) => {
            const pct = (metric.value / metric.max) * 100;
            const colors = getMetricColor(metric.color);
            const isHigh = pct > 80;
            const isMedium = pct > 60;

            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
              >
                <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 ${colors.bg} rounded-xl flex items-center justify-center ${colors.text}`}>
                        {metric.icon}
                      </div>
                      <div>
                        <h4 className="text-white font-medium">{metric.label}</h4>
                        <p className="text-xs text-gray-500">
                          {metric.value.toFixed(metric.unit === 'GB' ? 1 : 0)} / {metric.max}{' '}
                          {metric.unit}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-2xl font-bold ${
                        isHigh ? 'text-red-400' : isMedium ? 'text-amber-400' : colors.text
                      }`}
                    >
                      {pct.toFixed(0)}%
                    </span>
                  </div>

                  <div className="h-3 bg-[#0a0d14] rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${
                        isHigh
                          ? 'from-red-500 to-rose-600'
                          : isMedium
                          ? 'from-amber-500 to-orange-600'
                          : colors.gradient
                      } rounded-full`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Process Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
          <h3 className="text-lg font-bold text-white mb-4">Game Process Details</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Active Connections', value: '1,247', sub: 'WebSocket' },
              { label: 'DB Queries/sec', value: '3,450', sub: 'PocketBase' },
              { label: 'API Requests/min', value: '12,800', sub: 'Game API' },
              { label: 'Memory (Game)', value: '4.8 GB', sub: 'of 6.2 GB total' },
            ].map((item) => (
              <div
                key={item.label}
                className="p-4 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl"
              >
                <div className="text-xs text-gray-500 mb-1">{item.label}</div>
                <div className="text-xl font-bold text-white">{item.value}</div>
                <div className="text-xs text-gray-500 mt-1">{item.sub}</div>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
