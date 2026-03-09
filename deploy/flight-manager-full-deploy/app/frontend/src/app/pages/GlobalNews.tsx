import { useState } from 'react';
import { Newspaper, Filter, Search, Calendar, TrendingUp, X, Grid, FileText } from 'lucide-react';
import { WorldNewsItem, WorldNewsCategory } from '../utils/worldNewsSystem';
import { useLanguage } from '../contexts/LanguageContext';
import { useGame } from '../contexts/GameContext';
import { Button } from '../components/ui/button';
import { NewspaperView } from '../components/NewspaperView';

export function GlobalNews() {
  const { language } = useLanguage();
  const { gameState } = useGame();
  const [selectedCategory, setSelectedCategory] = useState<WorldNewsCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<'all' | 'breaking' | 'high'>('all');
  const [selectedNews, setSelectedNews] = useState<WorldNewsItem | null>(null);
  const [viewMode, setViewMode] = useState<'newspaper' | 'modern'>('newspaper');
  
  // Mock data - будет заменено на реальные данные из GameContext
  const mockNews: WorldNewsItem[] = [
    {
      id: '1',
      category: 'aircraft_incident',
      priority: 'breaking',
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      date: gameState.date,
      turn: 150,
      headline: '���� BREAKING: SkyHigh Airlines flight makes emergency landing',
      content: 'A Boeing 737-800 operated by SkyHigh Airlines, which exceeded its recommended service life by 8 months, experienced technical difficulties forcing an emergency landing at Chicago O\'Hare. All 165 passengers are safe. Aviation authorities have launched an investigation into the incident. Industry experts cite aircraft age as a potential contributing factor.',
      emoji: '🚨',
      affectedAirline: 'SkyHigh Airlines',
      affectedAirport: 'ORD',
      affectedRoute: 'JFK-LAX',
      financialImpact: -425000,
      reputationImpact: -18,
      isGlobal: true,
    },
    {
      id: '2',
      category: 'weather',
      priority: 'high',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      date: gameState.date,
      turn: 150,
      headline: '⛈️ Severe thunderstorms disrupt operations at JFK',
      content: 'John F. Kennedy International Airport (JFK) is experiencing severe thunderstorms. 45 flights cancelled, 120 delayed. 8 airlines affected. Passengers are advised to check flight status.',
      emoji: '⛈️',
      affectedAirport: 'JFK',
      playerCount: 8,
      isGlobal: true,
    },
    {
      id: '3',
      category: 'competition',
      priority: 'medium',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      date: gameState.date,
      turn: 149,
      headline: '✈️ Global Wings launches new route: LAX-SYD',
      content: 'Global Wings has launched operations on the LAX-SYD route, intensifying competition in the trans-Pacific market. The carrier promises competitive pricing and improved service quality with their new A350-900 aircraft.',
      emoji: '✈️',
      affectedAirline: 'Global Wings',
      affectedRoute: 'LAX-SYD',
      isGlobal: true,
    },
    {
      id: '4',
      category: 'achievement',
      priority: 'low',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      date: gameState.date,
      turn: 148,
      headline: '🏆 Pacific Airlines reaches 1 million passengers milestone!',
      content: 'Congratulations to Pacific Airlines for achieving 1 million passengers carried! This remarkable accomplishment demonstrates their commitment to excellence and growth in the aviation industry.',
      emoji: '🏆',
      affectedAirline: 'Pacific Airlines',
      isGlobal: true,
    },
    {
      id: '5',
      category: 'market',
      priority: 'medium',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      date: { ...gameState.date, day: gameState.date.day - 1 },
      turn: 146,
      headline: '💰 Fuel prices increase by 8%',
      content: 'Global fuel markets see significant price increase due to geopolitical tensions. Airlines expected to face higher operational costs. Ticket prices may increase in coming weeks.',
      emoji: '💰',
      isGlobal: true,
    },
  ];
  
  const categoryConfig = {
    all: { label: { en: 'All News', ru: 'Все новости' }, color: 'gray', icon: '📰' },
    aircraft_incident: { label: { en: 'Incidents', ru: 'Инциденты' }, color: 'red', icon: '🚨' },
    weather: { label: { en: 'Weather', ru: 'Погода' }, color: 'blue', icon: '⛈️' },
    competition: { label: { en: 'Competition', ru: 'Конкуренция' }, color: 'purple', icon: '🏢' },
    market: { label: { en: 'Market', ru: 'Рынок' }, color: 'green', icon: '💰' },
    regulation: { label: { en: 'Regulations', ru: 'Регулирование' }, color: 'amber', icon: '📋' },
    achievement: { label: { en: 'Achievements', ru: 'Достижения' }, color: 'cyan', icon: '🏆' },
    economy: { label: { en: 'Economy', ru: 'Экономика' }, color: 'yellow', icon: '📈' },
    alliance: { label: { en: 'Alliances', ru: 'Альянсы' }, color: 'indigo', icon: '🤝' },
  };
  
  const labels = {
    title: { en: 'Global Aviation News', ru: 'Мировые авиацио��ные новости' },
    subtitle: { en: 'Live updates from the aviation world', ru: 'Актуальные новости из мира авиации' },
    search: { en: 'Search news...', ru: 'Поиск новостей...' },
    filters: { en: 'Filters', ru: 'Фильтры' },
    priority: { en: 'Priority', ru: 'Приоритет' },
    allPriorities: { en: 'All', ru: 'Все' },
    breaking: { en: 'Breaking', ru: 'Срочно' },
    high: { en: 'High', ru: 'Важно' },
    noResults: { en: 'No news found', ru: 'Новостей не найдено' },
    tryDifferent: { en: 'Try adjusting your filters', ru: 'Попробуйте изменить фильтры' },
    readMore: { en: 'Read More', ru: 'Подробнее' },
    close: { en: 'Close', ru: 'Закрыть' },
    details: { en: 'Details', ru: 'Детали' },
    affectedAirline: { en: 'Affected Airline', ru: 'Затронутая авиакомпания' },
    affectedAirport: { en: 'Affected Airport', ru: 'Затронутый аэропорт' },
    route: { en: 'Route', ru: 'Маршрут' },
    financialImpact: { en: 'Financial Impact', ru: 'Финансовое влияние' },
    reputationImpact: { en: 'Reputation Impact', ru: 'Влияние на репутацию' },
    turn: { en: 'Turn', ru: 'Ход' },
  };
  
  // Filter news
  let filteredNews = mockNews;
  
  if (selectedCategory !== 'all') {
    filteredNews = filteredNews.filter(n => n.category === selectedCategory);
  }
  
  if (selectedPriority !== 'all') {
    filteredNews = filteredNews.filter(n => n.priority === selectedPriority);
  }
  
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filteredNews = filteredNews.filter(n => 
      n.headline.toLowerCase().includes(query) ||
      n.content.toLowerCase().includes(query) ||
      n.affectedAirline?.toLowerCase().includes(query)
    );
  }
  
  const getTimeAgo = (timestamp: string): string => {
    const now = new Date().getTime();
    const newsTime = new Date(timestamp).getTime();
    const diffMinutes = (now - newsTime) / 1000 / 60;
    
    if (language === 'en') {
      if (diffMinutes < 1) return 'Just now';
      if (diffMinutes < 60) return `${Math.floor(diffMinutes)}m ago`;
      if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
      return `${Math.floor(diffMinutes / 1440)}d ago`;
    } else {
      if (diffMinutes < 1) return 'Только что';
      if (diffMinutes < 60) return `${Math.floor(diffMinutes)} мин назад`;
      if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} ч назад`;
      return `${Math.floor(diffMinutes / 1440)} дн назад`;
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e1a] via-[#0f1420] to-[#1a1f2e] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <Newspaper className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">
                {labels.title[language]}
              </h1>
              <p className="text-gray-400">
                {labels.subtitle[language]}
              </p>
            </div>
          </div>
          
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.search[language]}
                className="w-full pl-12 pr-4 py-3 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50"
              />
            </div>
            
            {/* Priority Filter */}
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as any)}
              className="px-4 py-3 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-white focus:outline-none focus:border-purple-500/50"
            >
              <option value="all">{labels.allPriorities[language]}</option>
              <option value="breaking">{labels.breaking[language]}</option>
              <option value="high">{labels.high[language]}</option>
            </select>
            
            {/* View Mode Toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('newspaper')}
                className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-all ${
                  viewMode === 'newspaper'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'bg-[#1a1f2e] text-gray-400 border border-[#2a2f3e] hover:border-purple-500/30'
                }`}
                title={language === 'en' ? 'Newspaper View' : 'Вид газеты'}
              >
                <FileText className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('modern')}
                className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-all ${
                  viewMode === 'modern'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'bg-[#1a1f2e] text-gray-400 border border-[#2a2f3e] hover:border-purple-500/30'
                }`}
                title={language === 'en' ? 'Modern View' : 'Современный вид'}
              >
                <Grid className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        {/* Category Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {Object.entries(categoryConfig).map(([key, config]) => {
            const categoryKey = key as WorldNewsCategory | 'all';
            const count = key === 'all' 
              ? mockNews.length 
              : mockNews.filter(n => n.category === key).length;
            
            return (
              <button
                key={key}
                onClick={() => setSelectedCategory(categoryKey)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
                  selectedCategory === key
                    ? `bg-${config.color}-500/20 text-${config.color}-300 border border-${config.color}-500/30`
                    : 'bg-gray-700/30 text-gray-400 border border-transparent hover:bg-gray-700/50'
                }`}
              >
                <span>{config.icon}</span>
                {config.label[language]}
                <span className="text-xs opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
        
        {/* News Grid */}
        {filteredNews.length === 0 ? (
          <div className="text-center py-20">
            <Newspaper className="w-20 h-20 mx-auto mb-4 text-gray-600" />
            <h3 className="text-xl font-bold text-white mb-2">{labels.noResults[language]}</h3>
            <p className="text-gray-500">{labels.tryDifferent[language]}</p>
          </div>
        ) : viewMode === 'newspaper' ? (
          <NewspaperView news={filteredNews} onArticleClick={setSelectedNews} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredNews.map((item) => {
              const categoryStyle = categoryConfig[item.category];
              
              return (
                <div
                  key={item.id}
                  className={`
                    group p-6 rounded-xl border transition-all duration-300 cursor-pointer
                    hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10
                    ${item.priority === 'breaking'
                      ? 'border-red-500/30 bg-gradient-to-br from-red-500/5 to-orange-500/5'
                      : 'border-[#2a2f3e] bg-gradient-to-br from-[#1a1f2e] to-[#141824]'
                    }
                  `}
                  onClick={() => setSelectedNews(item)}
                >
                  {/* Priority Badge */}
                  {item.priority === 'breaking' && (
                    <div className="flex items-center gap-2 mb-3">
                      <div className="px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-red-400 animate-pulse" />
                        <span className="text-red-400 text-xs font-bold">
                          {labels.breaking[language].toUpperCase()}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">{getTimeAgo(item.timestamp)}</span>
                    </div>
                  )}
                  
                  {/* Emoji and Headline */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className="text-4xl flex-shrink-0">
                      {item.emoji}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-300 transition-colors line-clamp-2">
                        {item.headline}
                      </h3>
                      <p className="text-gray-400 text-sm line-clamp-3 mb-3">
                        {item.content}
                      </p>
                    </div>
                  </div>
                  
                  {/* Meta Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs">
                      <span className={`px-2 py-1 rounded bg-${categoryStyle.color}-500/10 text-${categoryStyle.color}-400 font-medium`}>
                        {categoryStyle.label[language]}
                      </span>
                      {item.affectedAirline && (
                        <>
                          <span className="text-gray-600">•</span>
                          <span className="text-gray-500">{item.affectedAirline}</span>
                        </>
                      )}
                      {!item.priority || item.priority !== 'breaking' && (
                        <>
                          <span className="text-gray-600">•</span>
                          <span className="text-gray-500">{getTimeAgo(item.timestamp)}</span>
                        </>
                      )}
                    </div>
                    
                    <button className="text-purple-400 hover:text-purple-300 text-xs font-medium transition-colors">
                      {labels.readMore[language]} →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* News Detail Modal */}
      {selectedNews && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-6 z-50" onClick={() => setSelectedNews(null)}>
          <div 
            className="bg-gradient-to-br from-[#1a1f2e] to-[#141824] rounded-xl border border-[#2a2f3e] max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-start gap-4 flex-1">
                  <div className="text-5xl">{selectedNews.emoji}</div>
                  <div className="flex-1">
                    {selectedNews.priority === 'breaking' && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 mb-3">
                        <TrendingUp className="w-4 h-4 text-red-400 animate-pulse" />
                        <span className="text-red-400 text-xs font-bold">
                          {labels.breaking[language].toUpperCase()}
                        </span>
                      </div>
                    )}
                    <h2 className="text-2xl font-bold text-white mb-2">{selectedNews.headline}</h2>
                    <p className="text-gray-400 text-sm">{getTimeAgo(selectedNews.timestamp)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedNews(null)}
                  className="w-8 h-8 rounded-lg bg-gray-700/30 hover:bg-gray-700/50 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              {/* Content */}
              <div className="prose prose-invert max-w-none mb-6">
                <p className="text-gray-300 leading-relaxed">{selectedNews.content}</p>
              </div>
              
              {/* Details */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-[#0f1420] border border-[#2a2f3e]">
                <div>
                  <div className="text-xs text-gray-500 mb-1">{labels.turn[language]}</div>
                  <div className="text-white font-medium">#{selectedNews.turn}</div>
                </div>
                {selectedNews.affectedAirline && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{labels.affectedAirline[language]}</div>
                    <div className="text-white font-medium">{selectedNews.affectedAirline}</div>
                  </div>
                )}
                {selectedNews.affectedAirport && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{labels.affectedAirport[language]}</div>
                    <div className="text-white font-medium">{selectedNews.affectedAirport}</div>
                  </div>
                )}
                {selectedNews.affectedRoute && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{labels.route[language]}</div>
                    <div className="text-cyan-400 font-medium">{selectedNews.affectedRoute}</div>
                  </div>
                )}
                {selectedNews.financialImpact && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{labels.financialImpact[language]}</div>
                    <div className={`font-bold ${selectedNews.financialImpact < 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {selectedNews.financialImpact < 0 ? '-' : '+'}${Math.abs(selectedNews.financialImpact).toLocaleString()}
                    </div>
                  </div>
                )}
                {selectedNews.reputationImpact && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">{labels.reputationImpact[language]}</div>
                    <div className={`font-bold ${selectedNews.reputationImpact < 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {selectedNews.reputationImpact > 0 ? '+' : ''}{selectedNews.reputationImpact}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}