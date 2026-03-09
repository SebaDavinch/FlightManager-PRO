import { useState, useEffect, useContext } from 'react';
import { Bell, X, Plane, ShoppingBag, AlertTriangle, Package, CheckCircle, Sparkles, Calendar, CloudRain, Wrench, Flame, Users, UserPlus, Check, XCircle, Handshake, ThumbsUp, ThumbsDown, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { GameContext } from '../contexts/GameContext';
import { useNavigate } from 'react-router';

interface Notification {
  id: string;
  type: 'delivery' | 'market' | 'discontinued' | 'info' | 'event' | 'weather' | 'lifespan_warning' | 'lifespan_critical' | 'aircraft_emergency' | 'alliance_join_request' | 'alliance_invite' | 'alliance_codeshare' | 'alliance_member' | 'alliance_application_approved' | 'alliance_application_declined' | 'fuel_low';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  eventIcon?: string; // Emoji для события
  severity?: 'info' | 'warning' | 'critical' | 'emergency';
  costs?: {
    repair?: number;
    compensation?: number;
    fines?: number;
  };
  reputationImpact?: number;
  // Alliance-specific
  allianceData?: {
    allianceName: string;
    allianceTag: string;
    allianceColor: string;
    airlineName: string;
    airlineIata: string;
    type: 'join_request' | 'invite';
  };
  actionTaken?: 'accepted' | 'declined' | null;
}

const notificationIcons = {
  delivery: { icon: Package, color: 'text-green-500', bg: 'bg-green-500/10' },
  market: { icon: ShoppingBag, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  discontinued: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500/10' },
  info: { icon: CheckCircle, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
  event: { icon: Sparkles, color: 'text-amber-500', bg: 'bg-gradient-to-br from-amber-500/20 to-orange-500/20' },
  weather: { icon: CloudRain, color: 'text-blue-400', bg: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20' },
  lifespan_warning: { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-gradient-to-br from-amber-500/20 to-orange-500/20' },
  lifespan_critical: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-gradient-to-br from-red-500/20 to-orange-600/20' },
  aircraft_emergency: { icon: Flame, color: 'text-red-600', bg: 'bg-gradient-to-br from-red-600/30 to-red-500/30' },
  alliance_join_request: { icon: UserPlus, color: 'text-purple-400', bg: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20' },
  alliance_invite: { icon: Users, color: 'text-cyan-400', bg: 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20' },
  alliance_codeshare: { icon: Handshake, color: 'text-amber-400', bg: 'bg-gradient-to-br from-amber-500/20 to-yellow-500/20' },
  alliance_member: { icon: Users, color: 'text-emerald-400', bg: 'bg-gradient-to-br from-emerald-500/20 to-green-500/20' },
  fuel_low: { icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-gradient-to-br from-orange-500/20 to-red-500/20' },
  alliance_application_approved: { icon: ThumbsUp, color: 'text-emerald-400', bg: 'bg-gradient-to-br from-emerald-500/20 to-green-500/20' },
  alliance_application_declined: { icon: ThumbsDown, color: 'text-red-400', bg: 'bg-gradient-to-br from-red-500/20 to-rose-500/20' },
};

// Mock notifications
const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'weather',
    title: '⛈️ Severe Thunderstorms - Chicago',
    message: 'Multiple flight delays expected at ORD. 60% cancellation risk. Consider rerouting!',
    timestamp: 'Just now',
    read: false,
    eventIcon: '⛈️',
  },
  {
    id: '2',
    type: 'event',
    title: '🎭 Eurovision Song Contest Started!',
    message: 'Massive demand spike in Turin (TRN) - 15,000 additional passengers expected daily!',
    timestamp: '2 min ago',
    read: false,
    eventIcon: '🎭',
  },
  {
    id: '3',
    type: 'weather',
    title: '❄️ Heavy Snow - Moscow',
    message: 'Severe winter conditions at DME/SVO airports. +30% fuel costs, delays likely.',
    timestamp: '5 min ago',
    read: false,
    eventIcon: '❄️',
  },
  {
    id: '4',
    type: 'delivery',
    title: 'Aircraft Delivered',
    message: 'Boeing 737-800 (N12345) has been delivered to your fleet',
    timestamp: '10 min ago',
    read: false,
  },
  {
    id: '5',
    type: 'event',
    title: '🏆 FIFA World Cup Alert',
    message: 'Qatar Airways Cup in Doha (DOH) - Expect +250% passenger demand increase!',
    timestamp: '15 min ago',
    read: false,
    eventIcon: '🏆',
  },
  {
    id: '6',
    type: 'weather',
    title: '🌀 Hurricane Warning - Miami',
    message: 'EXTREME: Hurricane approaching MIA. 70% flight cancellations. Airport closure imminent!',
    timestamp: '20 min ago',
    read: false,
    eventIcon: '🌀',
  },
  {
    id: '7',
    type: 'market',
    title: 'New Aircraft Available',
    message: 'Airbus A350-1000 is now available in the market',
    timestamp: '30 min ago',
    read: false,
  },
  {
    id: '8',
    type: 'event',
    title: '🎨 Art Basel Miami',
    message: 'World-famous art fair in Miami (MIA) - Premium demand from Europe and South America!',
    timestamp: '45 min ago',
    read: true,
    eventIcon: '🎨',
  },
  {
    id: '9',
    type: 'discontinued',
    title: 'Aircraft Discontinued',
    message: 'Boeing 747-400 is no longer in production',
    timestamp: '1 hour ago',
    read: true,
  },
  {
    id: '10',
    type: 'weather',
    title: '🌫️ Dense Fog - London',
    message: 'Visibility under 100m at LHR. 35% cancellation risk. ILS Category III operations.',
    timestamp: '2 hours ago',
    read: true,
    eventIcon: '🌫️',
  },
  {
    id: '11',
    type: 'event',
    title: '🍺 Oktoberfest Munich',
    message: 'Annual beer festival at Munich (MUC) - High demand for European routes!',
    timestamp: '3 hours ago',
    read: true,
    eventIcon: '🍺',
  },
  {
    id: '12',
    type: 'info',
    title: 'Route Established',
    message: 'New route JFK → LHR has been activated',
    timestamp: '4 hours ago',
    read: true,
  },
  {
    id: '13',
    type: 'event',
    title: '🌸 Cherry Blossom Season',
    message: 'Peak bloom in Tokyo (NRT) and Osaka (KIX) - Japanese routes at +180% demand!',
    timestamp: '5 hours ago',
    read: true,
    eventIcon: '🌸',
  },
  {
    id: '14',
    type: 'weather',
    title: '🏜️ Sandstorm - Dubai',
    message: 'Severe sandstorm at DXB. +40% maintenance costs. Visibility critically reduced.',
    timestamp: '6 hours ago',
    read: true,
    eventIcon: '🏜️',
  },
  {
    id: '15',
    type: 'event',
    title: '⛷️ Winter Olympics - Beijing',
    message: 'Olympic Games in Beijing (PEK) - Premium pricing available on Asian routes!',
    timestamp: '1 day ago',
    read: true,
    eventIcon: '⛷️',
  },
  {
    id: '16',
    type: 'lifespan_warning',
    title: 'Aircraft Lifespan Warning',
    message: 'Boeing 737-800 (N12345) is approaching its lifespan. Consider replacement.',
    timestamp: '1 day ago',
    read: false,
    severity: 'warning',
  },
  {
    id: '17',
    type: 'lifespan_critical',
    title: 'Aircraft Lifespan Critical',
    message: 'Boeing 737-800 (N12345) is at critical lifespan. Immediate replacement required.',
    timestamp: '1 day ago',
    read: false,
    severity: 'critical',
  },
  {
    id: '18',
    type: 'aircraft_emergency',
    title: 'Aircraft Emergency',
    message: 'Boeing 737-800 (N12345) has experienced a critical failure. Immediate action required.',
    timestamp: '1 day ago',
    read: false,
    severity: 'emergency',
    costs: {
      repair: 500000,
      compensation: 1000000,
      fines: 200000,
    },
    reputationImpact: 50,
  },
  {
    id: '19',
    type: 'alliance_join_request',
    title: 'Alliance Join Request',
    message: 'Alliance "Sky High" (SH) has requested to join your airline "Delta Air"',
    timestamp: '1 day ago',
    read: false,
    allianceData: {
      allianceName: 'Sky High',
      allianceTag: 'SH',
      allianceColor: '#FF5733',
      airlineName: 'Delta Air',
      airlineIata: 'DL',
      type: 'join_request',
    },
    actionTaken: null,
  },
  {
    id: '20',
    type: 'alliance_invite',
    title: 'Alliance Invite',
    message: 'You have been invited to join the alliance "Star Alliance" (SA) by airline "Lufthansa"',
    timestamp: '1 day ago',
    read: false,
    allianceData: {
      allianceName: 'Star Alliance',
      allianceTag: 'SA',
      allianceColor: '#FFC300',
      airlineName: 'Lufthansa',
      airlineIata: 'LH',
      type: 'invite',
    },
    actionTaken: null,
  },
  {
    id: '21',
    type: 'alliance_application_approved',
    title: 'Alliance Application Approved!',
    message: 'Your application to join "OneWorld" [OW] has been approved! You are now a member of the alliance.',
    timestamp: '3 hours ago',
    read: false,
    allianceData: {
      allianceName: 'OneWorld',
      allianceTag: 'OW',
      allianceColor: '#E91E63',
      airlineName: '',
      airlineIata: '',
      type: 'join_request',
    },
  },
  {
    id: '22',
    type: 'alliance_application_declined',
    title: 'Alliance Application Declined',
    message: 'Your application to join "SkyTeam" [ST] has been declined. You can try again later or apply to another alliance.',
    timestamp: '5 hours ago',
    read: false,
    allianceData: {
      allianceName: 'SkyTeam',
      allianceTag: 'ST',
      allianceColor: '#2196F3',
      airlineName: '',
      airlineIata: '',
      type: 'join_request',
    },
  },
];

const mockNotificationsRu: Notification[] = [
  {
    id: '1',
    type: 'weather',
    title: '⛈️ Сильная гроза - Чикаго',
    message: 'Ожидаются многочисленные задержки в ORD. Риск отмен 60%. Рассмотрите перенаправление!',
    timestamp: 'Только что',
    read: false,
    eventIcon: '⛈️',
  },
  {
    id: '2',
    type: 'event',
    title: '🎭 Евровидение началось!',
    message: 'Массовый рост спроса в Турине (TRN) - ожидается 15,000 дополнительных пассажиров ежедневно!',
    timestamp: '2 мин назад',
    read: false,
    eventIcon: '🎭',
  },
  {
    id: '3',
    type: 'weather',
    title: '❄️ Сильный снег - Москва',
    message: 'Серьёзные зимние условия в DME/SVO. +30% расход топлива, вероятны задержки.',
    timestamp: '5 мин назад',
    read: false,
    eventIcon: '❄️',
  },
  {
    id: '4',
    type: 'delivery',
    title: 'Самолёт доставлен',
    message: 'Boeing 737-800 (N12345) был доставлен в ваш парк',
    timestamp: '10 мин назад',
    read: false,
  },
  {
    id: '5',
    type: 'event',
    title: '🏆 Чемпионат мира по футболу',
    message: 'Кубок в Дохе (DOH) - ожидается рост спроса на +250%!',
    timestamp: '15 мин назад',
    read: false,
    eventIcon: '🏆',
  },
  {
    id: '6',
    type: 'weather',
    title: '🌀 Предупреждение об урагане - Майами',
    message: 'КРИТИЧНО: Ураган приближается к MIA. 70% отмен рейсов. Возможно закрытие аэропорта!',
    timestamp: '20 мин назад',
    read: false,
    eventIcon: '🌀',
  },
  {
    id: '7',
    type: 'market',
    title: 'Новый самолёт доступен',
    message: 'Airbus A350-1000 теперь доступен на рынке',
    timestamp: '30 мин назад',
    read: false,
  },
  {
    id: '8',
    type: 'event',
    title: '🎨 Art Basel в Майами',
    message: 'Всемирно известная арт-ярмарка в Майами (MIA) - премиум спрос из Европы и Южной Америки!',
    timestamp: '45 мин назад',
    read: true,
    eventIcon: '🎨',
  },
  {
    id: '9',
    type: 'discontinued',
    title: 'Самолёт снят с производства',
    message: 'Boeing 747-400 больше не производится',
    timestamp: '1 час назад',
    read: true,
  },
  {
    id: '10',
    type: 'weather',
    title: '🌫️ Густой туман - Лондон',
    message: 'Видимость менее 100м в LHR. Риск отмен 35%. Операции по ILS категории III.',
    timestamp: '2 часа назад',
    read: true,
    eventIcon: '🌫️',
  },
  {
    id: '11',
    type: 'event',
    title: '🍺 Октоерфест в Мюнхене',
    message: 'Ежегодный пивной фестиваль в Мюнхене (MUC) - высокий спрос на европейских маршрутах!',
    timestamp: '3 часа назад',
    read: true,
    eventIcon: '🍺',
  },
  {
    id: '12',
    type: 'info',
    title: 'Маршрут открыт',
    message: 'Новый маршрут JFK → LHR был активирован',
    timestamp: '4 часа назад',
    read: true,
  },
  {
    id: '13',
    type: 'event',
    title: '🌸 Сезон цветения сакуры',
    message: 'Пик цветения в Токио (NRT) и Осаке (KIX) - японские маршруты +180% спроса!',
    timestamp: '5 часов назад',
    read: true,
    eventIcon: '🌸',
  },
  {
    id: '14',
    type: 'weather',
    title: '🏜️ Песчаная буря - Дубай',
    message: 'Сильная песчаная буря в DXB. +40% на обслуживание. Видимость критически снижена.',
    timestamp: '6 часов назад',
    read: true,
    eventIcon: '🏜️',
  },
  {
    id: '15',
    type: 'event',
    title: '⛷️ Зимняя Олимпиада - Пекин',
    message: 'Олимпийские игры в Пекине (PEK) - премиум цены на азиатских маршрутах!',
    timestamp: '1 день назад',
    read: true,
    eventIcon: '⛷️',
  },
  {
    id: '16',
    type: 'lifespan_warning',
    title: 'Предупреждение о сроке службы самолёта',
    message: 'Boeing 737-800 (N12345) подходит к концу срока службы. Рассмотрите замену.',
    timestamp: '1 день назад',
    read: false,
    severity: 'warning',
  },
  {
    id: '17',
    type: 'lifespan_critical',
    title: 'Критический срок службы самолёта',
    message: 'Boeing 737-800 (N12345) находится в критическом состоянии срока службы. Требуется немедленная замена.',
    timestamp: '1 день назад',
    read: false,
    severity: 'critical',
  },
  {
    id: '18',
    type: 'aircraft_emergency',
    title: 'Экстренная ситуация с самолётом',
    message: 'Boeing 737-800 (N12345) столкнулся с критической неисправностью. Требуется немедленное действие.',
    timestamp: '1 день назад',
    read: false,
    severity: 'emergency',
    costs: {
      repair: 500000,
      compensation: 1000000,
      fines: 200000,
    },
    reputationImpact: 50,
  },
  {
    id: '19',
    type: 'alliance_join_request',
    title: 'Запрос на вступление в альянс',
    message: 'Альянс "Sky High" (SH) запросил вступление в вашу авиакомпанию "Delta Air"',
    timestamp: '1 день назад',
    read: false,
    allianceData: {
      allianceName: 'Sky High',
      allianceTag: 'SH',
      allianceColor: '#FF5733',
      airlineName: 'Delta Air',
      airlineIata: 'DL',
      type: 'join_request',
    },
    actionTaken: null,
  },
  {
    id: '20',
    type: 'alliance_invite',
    title: 'Приглашение в альянс',
    message: 'Вы были приглашены вступить в альянс "Star Alliance" (SA) авиакомпанией "Lufthansa"',
    timestamp: '1 день назад',
    read: false,
    allianceData: {
      allianceName: 'Star Alliance',
      allianceTag: 'SA',
      allianceColor: '#FFC300',
      airlineName: 'Lufthansa',
      airlineIata: 'LH',
      type: 'invite',
    },
    actionTaken: null,
  },
  {
    id: '21',
    type: 'alliance_application_approved',
    title: 'Заявка в альянс одобрена!',
    message: 'Ваша заявка на вступление в альянс "OneWorld" [OW] была одобрена! Вы теперь участник альянса.',
    timestamp: '3 часа назад',
    read: false,
    allianceData: {
      allianceName: 'OneWorld',
      allianceTag: 'OW',
      allianceColor: '#E91E63',
      airlineName: '',
      airlineIata: '',
      type: 'join_request',
    },
  },
  {
    id: '22',
    type: 'alliance_application_declined',
    title: 'Заявка в альянс отклонена',
    message: 'Ваша заявка на вступление в альянс "SkyTeam" [ST] была отклонена. Вы можете попробовать снова или подать заявку в другой альянс.',
    timestamp: '5 часов назад',
    read: false,
    allianceData: {
      allianceName: 'SkyTeam',
      allianceTag: 'ST',
      allianceColor: '#2196F3',
      airlineName: '',
      airlineIata: '',
      type: 'join_request',
    },
  },
];

export function NotificationsModal() {
  const { language } = useLanguage();
  const gameContext = useContext(GameContext);
  const gameState = gameContext?.gameState;
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(
    language === 'ru' ? mockNotificationsRu : mockNotifications
  );
  const [lastFuelAlertDay, setLastFuelAlertDay] = useState<string>('');

  // Обновление уведомлений при смене языка
  useEffect(() => {
    setNotifications(language === 'ru' ? mockNotificationsRu : mockNotifications);
  }, [language]);

  // Inject fuel alert notifications based on gameState
  useEffect(() => {
    if (!gameState) return; // Not inside GameProvider yet
    const reserves = gameState.fuelReserves;
    if (!reserves || !reserves.totalCapacity || reserves.totalCapacity <= 0) return;
    
    const dayKey = `${gameState.date.year}-${gameState.date.month}-${gameState.date.day}`;
    if (dayKey === lastFuelAlertDay) return; // Already alerted this day

    const pct = (reserves.currentGallons / reserves.totalCapacity) * 100;
    const dailyConsumption = reserves.dailyFuelGallons || 0;
    
    if (dailyConsumption <= 0) return; // No active routes consuming fuel

    let fuelNotification: Notification | null = null;
    const daysRemaining = reserves.currentGallons > 0 
      ? Math.floor(reserves.currentGallons / dailyConsumption) 
      : 0;

    if (reserves.currentGallons <= 0) {
      fuelNotification = {
        id: `fuel-empty-${dayKey}`,
        type: 'fuel_low',
        title: language === 'ru' ? '🛢️ Топливные резервы исчерпаны!' : '🛢️ Fuel Reserves Depleted!',
        message: language === 'ru' 
          ? `Ваши топливные резервы полностью исчерпаны. Все топливо закупается по рыночной цене $${gameState.fuelPrice?.currentPrice?.toFixed(2) || '0.00'}/гал. Пополните запасы!`
          : `Your fuel reserves are empty. All fuel is now purchased at market price $${gameState.fuelPrice?.currentPrice?.toFixed(2) || '0.00'}/gal. Refill your depot!`,
        timestamp: language === 'ru' ? 'Только что' : 'Just now',
        read: false,
        severity: 'emergency',
        eventIcon: '🛢️',
      };
    } else if (pct <= 5) {
      fuelNotification = {
        id: `fuel-critical-${dayKey}`,
        type: 'fuel_low',
        title: language === 'ru' ? '⛽ КРИТИЧЕСКИЙ уровень топлива!' : '⛽ CRITICAL Fuel Level!',
        message: language === 'ru'
          ? `Осталось всего ${reserves.currentGallons.toLocaleString()} гал (${pct.toFixed(1)}%). Хватит на ~${daysRemaining} дней. Срочно пополните запасы!`
          : `Only ${reserves.currentGallons.toLocaleString()} gal remaining (${pct.toFixed(1)}%). ~${daysRemaining} days of reserves left. Refill immediately!`,
        timestamp: language === 'ru' ? 'Только что' : 'Just now',
        read: false,
        severity: 'critical',
        eventIcon: '⛽',
      };
    } else if (pct <= 10) {
      fuelNotification = {
        id: `fuel-low-${dayKey}`,
        type: 'fuel_low',
        title: language === 'ru' ? '⛽ Низкий уровень топлива' : '⛽ Low Fuel Reserves',
        message: language === 'ru'
          ? `Уровень резервов ${pct.toFixed(1)}% (${reserves.currentGallons.toLocaleString()} гал). Хватит на ~${daysRemaining} дней. Рекомендуется пополнить.`
          : `Reserve level at ${pct.toFixed(1)}% (${reserves.currentGallons.toLocaleString()} gal). ~${daysRemaining} days remaining. Consider refilling.`,
        timestamp: language === 'ru' ? 'Только что' : 'Just now',
        read: false,
        severity: 'warning',
        eventIcon: '⛽',
      };
    }

    if (fuelNotification) {
      setLastFuelAlertDay(dayKey);
      setNotifications(prev => {
        // Remove previous fuel alerts from same day to avoid duplication
        const filtered = prev.filter(n => !n.id.startsWith('fuel-'));
        return [fuelNotification!, ...filtered];
      });
      // Also show toast
      if (reserves.currentGallons <= 0) {
        toast.error(fuelNotification.title);
      } else if (pct <= 5) {
        toast.warning(fuelNotification.title);
      } else {
        toast.info(fuelNotification.title);
      }
    }
  }, [gameState?.date.day, gameState?.date.month, gameState?.date.year, gameState?.fuelReserves?.currentGallons]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleDelete = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
    setIsOpen(false);
  };

  const labels = {
    title: {
      en: 'Notifications',
      ru: 'Уведомления',
    },
    new: {
      en: 'new',
      ru: 'новых',
    },
    markAllRead: {
      en: 'Mark all as read',
      ru: 'Прочитать всё',
    },
    clearAll: {
      en: 'Clear all',
      ru: 'Очистить',
    },
    noNotifications: {
      en: 'No notifications',
      ru: 'Нет уведомлений',
    },
    allCaughtUp: {
      en: "You're all caught up!",
      ru: 'Всё прочитано!',
    },
  };

  const handleAllianceAction = (id: string, action: 'accepted' | 'declined') => {
    const updatedNotifications = notifications.map(n => {
      if (n.id === id && (n.type === 'alliance_join_request' || n.type === 'alliance_invite')) {
        return {
          ...n,
          actionTaken: action,
          read: true,
        };
      }
      return n;
    });
    setNotifications(updatedNotifications);
    toast.success(`Alliance ${action === 'accepted' ? 'accepted' : 'declined'}`);
  };

  const handleNotificationNavigate = (notification: Notification) => {
    // Mark as read
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    setIsOpen(false);

    if (notification.type === 'alliance_application_approved') {
      navigate('/my-alliance');
    } else if (notification.type === 'alliance_application_declined') {
      navigate('/alliances');
    }
  };

  const isNavigable = (type: Notification['type']) => 
    type === 'alliance_application_approved' || type === 'alliance_application_declined';

  return (
    <>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="relative p-2 text-gray-400 hover:text-gray-200 hover:bg-white/5 rounded-lg transition-all"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl bg-[#0f1420] border-[#2a2f3e] text-white max-h-[80vh] flex flex-col p-0">
          <DialogHeader className="px-6 py-4 border-b border-[#2a2f3e] pr-16">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                <Bell className="w-6 h-6 text-cyan-400" />
                {labels.title[language]}
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-bold rounded-full">
                    {unreadCount} {labels.new[language]}
                  </span>
                )}
              </DialogTitle>
              <DialogDescription className="sr-only">
                View and manage your game notifications
              </DialogDescription>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    {labels.markAllRead[language]}
                  </button>
                )}
                {notifications.length > 0 && (
                  <>
                    <div className="w-px h-4 bg-gray-700" />
                    <button
                      onClick={clearAll}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors"
                    >
                      {labels.clearAll[language]}
                    </button>
                  </>
                )}
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Bell className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-lg font-medium">{labels.noNotifications[language]}</p>
                <p className="text-sm text-gray-500">{labels.allCaughtUp[language]}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {notifications.map((notification) => {
                  const iconConfig = notificationIcons[notification.type];
                  const Icon = iconConfig.icon;
                  const isEvent = notification.type === 'event';
                  const isWeather = notification.type === 'weather';

                  return (
                    <div
                      key={notification.id}
                      className={`
                        relative flex items-start gap-3 p-4 rounded-lg border transition-all
                        ${notification.read 
                          ? 'bg-[#1a1f2e]/50 border-[#2a2f3e]' 
                          : isEvent
                            ? 'bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-amber-500/10 border-amber-500/30'
                            : isWeather
                              ? 'bg-gradient-to-br from-blue-500/10 via-cyan-500/10 to-blue-500/10 border-blue-500/30'
                              : 'bg-[#1a1f2e] border-cyan-500/20'
                        }
                        hover:border-cyan-500/50
                        ${isNavigable(notification.type) ? 'cursor-pointer' : ''}
                      `}
                      onClick={() => {
                        if (isNavigable(notification.type)) {
                          handleNotificationNavigate(notification);
                        }
                      }}
                    >
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-lg ${iconConfig.bg} flex items-center justify-center flex-shrink-0 ${(isEvent || isWeather) && !notification.read ? 'animate-pulse' : ''}`}>
                        {(isEvent || isWeather) && notification.eventIcon ? (
                          <span className="text-2xl">{notification.eventIcon}</span>
                        ) : (
                          <Icon className={`w-5 h-5 ${iconConfig.color}`} />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className={`font-bold text-sm ${notification.read ? 'text-gray-300' : isEvent ? 'text-amber-300' : isWeather ? 'text-blue-300' : 'text-white'}`}>
                            {notification.title}
                          </h4>
                          {!notification.read && !(notification.type === 'alliance_join_request' || notification.type === 'alliance_invite') && (
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${isEvent ? 'bg-amber-500 animate-pulse' : isWeather ? 'bg-blue-500 animate-pulse' : 'bg-cyan-500'}`} />
                          )}
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{notification.message}</p>

                        {/* Alliance action buttons (inline) */}
                        {(notification.type === 'alliance_join_request' || notification.type === 'alliance_invite') && (
                          <div className="mt-2 mb-1">
                            {notification.actionTaken === null ? (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleAllianceAction(notification.id, 'accepted'); }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs font-medium transition-all"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  {language === 'ru' ? 'Принять' : 'Accept'}
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleAllianceAction(notification.id, 'declined'); }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-lg text-red-400 text-xs font-medium transition-all"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  {language === 'ru' ? 'Отклонить' : 'Decline'}
                                </button>
                                {notification.allianceData && (
                                  <span
                                    className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded border"
                                    style={{ color: notification.allianceData.allianceColor, borderColor: `${notification.allianceData.allianceColor}30`, backgroundColor: `${notification.allianceData.allianceColor}10` }}
                                  >
                                    [{notification.allianceData.allianceTag}]
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className={`flex items-center gap-1.5 text-xs font-medium ${
                                notification.actionTaken === 'accepted' ? 'text-emerald-400' : 'text-red-400'
                              }`}>
                                {notification.actionTaken === 'accepted' ? (
                                  <><Check className="w-3.5 h-3.5" /> {language === 'ru' ? 'Принято' : 'Accepted'}</>
                                ) : (
                                  <><XCircle className="w-3.5 h-3.5" /> {language === 'ru' ? 'Отклонено' : 'Declined'}</>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Alliance application result badge */}
                        {(notification.type === 'alliance_application_approved' || notification.type === 'alliance_application_declined') && notification.allianceData && (
                          <div className="mt-1 mb-2 flex items-center gap-2 flex-wrap">
                            <span
                              className="text-[10px] font-mono px-1.5 py-0.5 rounded border"
                              style={{ color: notification.allianceData.allianceColor, borderColor: `${notification.allianceData.allianceColor}30`, backgroundColor: `${notification.allianceData.allianceColor}10` }}
                            >
                              [{notification.allianceData.allianceTag}] {notification.allianceData.allianceName}
                            </span>
                            <span className={`flex items-center gap-1 text-[10px] font-medium ${notification.type === 'alliance_application_approved' ? 'text-emerald-400' : 'text-red-400'}`}>
                              {notification.type === 'alliance_application_approved' ? (
                                <><Check className="w-3 h-3" /> {language === 'ru' ? 'Одобрено' : 'Approved'}</>
                              ) : (
                                <><XCircle className="w-3 h-3" /> {language === 'ru' ? 'Отклонено' : 'Declined'}</>
                              )}
                            </span>
                            <span className="ml-auto flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 transition-colors">
                              <ExternalLink className="w-3 h-3" />
                              {notification.type === 'alliance_application_approved'
                                ? (language === 'ru' ? 'Перейти в альянс' : 'Go to Alliance')
                                : (language === 'ru' ? 'Найти альянс' : 'Browse Alliances')
                              }
                            </span>
                          </div>
                        )}

                        <span className="text-xs text-gray-500">{notification.timestamp}</span>
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(notification.id); }}
                        className="text-gray-500 hover:text-red-400 transition-colors flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}