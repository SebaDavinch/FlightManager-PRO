import { useState } from 'react';
import { Newspaper, ExternalLink, Filter, TrendingUp } from 'lucide-react';
import { WorldNewsItem, WorldNewsCategory } from '../utils/worldNewsSystem';
import { useLanguage } from '../contexts/LanguageContext';
import { Link } from 'react-router';

interface WorldNewsWidgetProps {
  news: WorldNewsItem[];
  maxItems?: number;
  showFilters?: boolean;
}

export function WorldNewsWidget({ 
  news, 
  maxItems = 5,
  showFilters = false 
}: WorldNewsWidgetProps) {
  const { language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<WorldNewsCategory | 'all'>('all');
  
  const categoryConfig = {
    all: {
      label: { en: 'All News', ru: 'Все новости' },
      color: 'text-gray-400',
      bg: 'bg-gray-500/10',
    },
    aircraft_incident: {
      label: { en: 'Incidents', ru: 'Инциденты' },
      color: 'text-red-400',
      bg: 'bg-red-500/10',
    },
    weather: {
      label: { en: 'Weather', ru: 'Погода' },
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    competition: {
      label: { en: 'Competition', ru: 'Конкуренция' },
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
    },
    market: {
      label: { en: 'Market', ru: 'Рынок' },
      color: 'text-green-400',
      bg: 'bg-green-500/10',
    },
    regulation: {
      label: { en: 'Regulations', ru: 'Регулирование' },
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
    },
    achievement: {
      label: { en: 'Achievements', ru: 'Достижения' },
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
    },
    economy: {
      label: { en: 'Economy', ru: 'Экономика' },
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
    },
    alliance: {
      label: { en: 'Alliances', ru: 'Альянсы' },
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
    },
  };
  
  const priorityConfig = {
    breaking: {
      label: { en: 'BREAKING', ru: 'СРОЧНО' },
      color: 'text-red-500',
      bg: 'bg-red-500/20',
      animate: true,
    },
    high: {
      label: { en: 'HIGH', ru: 'ВАЖНО' },
      color: 'text-orange-500',
      bg: 'bg-orange-500/20',
      animate: false,
    },
    medium: {
      label: { en: '', ru: '' },
      color: '',
      bg: '',
      animate: false,
    },
    low: {
      label: { en: '', ru: '' },
      color: '',
      bg: '',
      animate: false,
    },
  };
  
  const labels = {
    title: {
      en: 'World News',
      ru: 'Мировые новости',
    },
    viewAll: {
      en: 'View All News',
      ru: 'Все новости',
    },
    noNews: {
      en: 'No news at the moment',
      ru: 'Новостей пока нет',
    },
    timeAgo: {
      en: (minutes: number) => {
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${Math.floor(minutes)}m ago`;
        if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
        return `${Math.floor(minutes / 1440)}d ago`;
      },
      ru: (minutes: number) => {
        if (minutes < 1) return 'Только что';
        if (minutes < 60) return `${Math.floor(minutes)} мин назад`;
        if (minutes < 1440) return `${Math.floor(minutes / 60)} ч назад`;
        return `${Math.floor(minutes / 1440)} дн назад`;
      },
    },
  };
  
  const filteredNews = selectedCategory === 'all' 
    ? news 
    : news.filter(item => item.category === selectedCategory);
  
  const displayNews = filteredNews.slice(0, maxItems);
  
  const getTimeAgo = (timestamp: string): string => {
    const now = new Date().getTime();
    const newsTime = new Date(timestamp).getTime();
    const diffMinutes = (now - newsTime) / 1000 / 60;
    return labels.timeAgo[language](diffMinutes);
  };
  
  return (
    <div className="bg-gradient-to-br from-[#1a1f2e] to-[#141824] rounded-xl border border-[#2a2f3e] p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
            <Newspaper className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{labels.title[language]}</h3>
            <p className="text-xs text-gray-500">
              {displayNews.length} {language === 'en' ? 'recent updates' : 'последних обновлений'}
            </p>
          </div>
        </div>
        <Link 
          to="/global-news"
          className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center gap-1 transition-colors"
        >
          {labels.viewAll[language]}
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>
      
      {/* Filters (optional) */}
      {showFilters && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : 'bg-gray-700/30 text-gray-400 border border-transparent hover:bg-gray-700/50'
            }`}
          >
            <Filter className="w-3 h-3 inline mr-1" />
            {categoryConfig.all.label[language]}
          </button>
          {Object.entries(categoryConfig).map(([key, config]) => {
            if (key === 'all') return null;
            const categoryKey = key as WorldNewsCategory;
            const count = news.filter(n => n.category === categoryKey).length;
            if (count === 0) return null;
            
            return (
              <button
                key={key}
                onClick={() => setSelectedCategory(categoryKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  selectedCategory === key
                    ? `${config.bg} ${config.color} border border-${config.color.replace('text-', '')}/30`
                    : 'bg-gray-700/30 text-gray-400 border border-transparent hover:bg-gray-700/50'
                }`}
              >
                {config.label[language]} ({count})
              </button>
            );
          })}
        </div>
      )}
      
      {/* News List */}
      <div className="space-y-3">
        {displayNews.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Newspaper className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{labels.noNews[language]}</p>
          </div>
        ) : (
          displayNews.map((item, index) => {
            const categoryStyle = categoryConfig[item.category];
            const priorityStyle = priorityConfig[item.priority];
            
            return (
              <div
                key={item.id}
                className={`
                  group p-4 rounded-lg border transition-all duration-300
                  hover:border-purple-500/30 hover:bg-purple-500/5
                  ${index === 0 && item.priority === 'breaking' 
                    ? 'border-red-500/30 bg-red-500/5' 
                    : 'border-[#2a2f3e] bg-[#0f1420]'
                  }
                  ${priorityStyle.animate ? 'animate-pulse' : ''}
                `}
              >
                <div className="flex items-start gap-3">
                  {/* Emoji Icon */}
                  <div className="text-2xl flex-shrink-0 mt-0.5">
                    {item.emoji}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Priority Badge */}
                    {(item.priority === 'breaking' || item.priority === 'high') && (
                      <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold mb-2 ${priorityStyle.bg} ${priorityStyle.color}`}>
                        {item.priority === 'breaking' && <TrendingUp className="w-3 h-3" />}
                        {priorityStyle.label[language]}
                      </div>
                    )}
                    
                    {/* Headline */}
                    <h4 className="text-white font-semibold mb-1 line-clamp-2 group-hover:text-purple-300 transition-colors">
                      {item.headline}
                    </h4>
                    
                    {/* Content Preview */}
                    <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                      {item.content}
                    </p>
                    
                    {/* Meta */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className={`px-2 py-0.5 rounded ${categoryStyle.bg} ${categoryStyle.color} font-medium`}>
                        {categoryStyle.label[language]}
                      </span>
                      {item.affectedAirline && (
                        <span className="text-gray-500">
                          {item.affectedAirline}
                        </span>
                      )}
                      <span className="text-gray-600">•</span>
                      <span className="text-gray-500">
                        {getTimeAgo(item.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* Breaking News Ticker (if any) */}
      {displayNews.some(n => n.priority === 'breaking') && (
        <div className="mt-4 p-3 rounded-lg bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30">
          <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span>{language === 'en' ? 'BREAKING NEWS UPDATES' : 'СРОЧНЫЕ НОВОСТИ'}</span>
          </div>
        </div>
      )}
    </div>
  );
}
