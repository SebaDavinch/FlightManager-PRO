import { WorldNewsItem } from '../utils/worldNewsSystem';
import { useLanguage } from '../contexts/LanguageContext';

interface NewspaperViewProps {
  news: WorldNewsItem[];
  onArticleClick?: (item: WorldNewsItem) => void;
}

export function NewspaperView({ news, onArticleClick }: NewspaperViewProps) {
  const { language } = useLanguage();
  
  // Helper function: Clean text from emojis and special characters
  const cleanText = (text: string) => {
    return text
      .replace(/\uFFFD/g, '') // Remove replacement characters
      .replace(/[\u2600-\u27BF]/g, '') // Remove misc symbols
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '') // Remove emoji pairs
      .replace(/\s+/g, ' ') // Clean extra spaces
      .trim();
  };
  
  // Get news photo based on category
  const getNewsPhoto = (category: string, index: number = 0) => {
    const photos = {
      aircraft_incident: [
        'https://images.unsplash.com/photo-1645299023517-ada166ebc559?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwb3J0JTIwcnVud2F5JTIwYWlyY3JhZnQlMjBsYW5kaW5nfGVufDF8fHx8MTc3MTYxMjMzOXww&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1681157405318-165c6c3a087b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZSUyMGNvY2twaXQlMjBpbnN0cnVtZW50c3xlbnwxfHx8fDE3NzE1MDQ4MjN8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      weather: [
        'https://images.unsplash.com/photo-1594937113195-27f8b9046013?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZSUyMHdpbmRvdyUyMHZpZXd8ZW58MXx8fHwxNzcxNTgzOTAzfDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      market: [
        'https://images.unsplash.com/photo-1606336783080-15e2bacd9cd2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqZXQlMjBlbmdpbmUlMjB0dXJiaW5lfGVufDF8fHx8MTc3MTYxMjM0MXww&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      competition: [
        'https://images.unsplash.com/photo-1760573541397-09dcfd69fb7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZSUyMGNhYmluJTIwcGFzc2VuZ2Vyc3xlbnwxfHx8fDE3NzE2MTIzNDB8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
    };
    
    const categoryPhotos = photos[category as keyof typeof photos] || photos.aircraft_incident;
    return categoryPhotos[index % categoryPhotos.length];
  };
  
  const monthNames = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ru: ['Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня', 'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря']
  };
  
  const formatDate = (date: { day: number; month: number; year: number }) => {
    if (language === 'en') {
      return `${monthNames.en[date.month - 1]} ${date.day}, ${date.year}`;
    } else {
      return `${date.day} ${monthNames.ru[date.month - 1]} ${date.year}`;
    }
  };
  
  const getDayOfWeek = (date: { day: number; month: number; year: number }) => {
    const days = {
      en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятниа', 'Суббота']
    };
    const d = new Date(date.year, date.month - 1, date.day);
    return days[language][d.getDay()];
  };
  
  const masthead = {
    title: { en: 'THE AVIATION TRIBUNE', ru: 'АВИАЦИОННАЯ ТРИБУНА' },
    subtitle: { en: 'All the News Fit to Fly', ru: 'Все новости авиации' },
    price: { en: '$2.50', ru: '150₽' },
    edition: { en: 'INTERNATIONAL EDITION', ru: 'МЕЖДУНАРОДНОЕ ИЗДАНИЕ' }
  };
  
  // Split news into featured (breaking/high priority) and regular
  const featuredNews = news.filter(n => n.priority === 'breaking' || n.priority === 'high');
  const regularNews = news.filter(n => n.priority !== 'breaking' && n.priority !== 'high');
  
  // Default date if no news available
  const displayDate = news[0]?.date || { day: 1, month: 1, year: 2020 };
  
  return (
    <div 
      className="relative max-w-[1400px] mx-auto"
      style={{
        background: '#f5f3ed',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      }}
    >
      {/* Subtle texture overlay */}
      <div 
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
        }}
      />
      
      <div className="relative">
        {/* Top Bar */}
        <div className="px-8 pt-6 pb-2 flex items-center justify-between text-[10px] tracking-wide" style={{ fontFamily: 'Georgia, serif', color: '#1a1a1a', borderBottom: '1px solid #1a1a1a' }}>
          <div>{getDayOfWeek(displayDate)}, {formatDate(displayDate)}</div>
          <div className="font-bold">{masthead.edition[language]}</div>
          <div>{masthead.price[language]}</div>
        </div>
        
        {/* Masthead */}
        <div className="px-8 py-6" style={{ borderBottom: '4px double #1a1a1a' }}>
          {/* Ornamental top border */}
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="flex-1 h-px" style={{ background: 'linear-gradient(to right, transparent, #1a1a1a, transparent)' }} />
            <div style={{ fontFamily: 'Georgia, serif', fontSize: '10px', color: '#666', letterSpacing: '2px' }}>EST. 2020</div>
            <div className="flex-1 h-px" style={{ background: 'linear-gradient(to right, transparent, #1a1a1a, transparent)' }} />
          </div>
          
          <h1 
            className="text-center mb-2"
            style={{ 
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 'clamp(2.5rem, 6vw, 5rem)',
              fontWeight: 900,
              color: '#1a1a1a',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              lineHeight: 0.9
            }}
          >
            {masthead.title[language]}
          </h1>
          
          <div className="text-center italic text-sm" style={{ fontFamily: 'Georgia, serif', color: '#666', letterSpacing: '1px' }}>
            {masthead.subtitle[language]}
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-8">
          {/* Featured Story - Full Width */}
          {featuredNews[0] && (
            <div className="mb-8 pb-8" style={{ borderBottom: '3px solid #1a1a1a' }}>
              <div className="grid md:grid-cols-3 gap-6">
                {/* Main Story - 2 columns */}
                <div className="md:col-span-2 cursor-pointer group" onClick={() => onArticleClick?.(featuredNews[0])}>
                  {/* Breaking Badge */}
                  {featuredNews[0].priority === 'breaking' && (
                    <div className="inline-block mb-3 px-3 py-1 text-[10px] font-bold tracking-widest" style={{ backgroundColor: '#1a1a1a', color: '#f5f3ed', letterSpacing: '2px' }}>
                      {language === 'en' ? 'BREAKING NEWS' : 'СРОЧНЫЕ НОВОСТИ'}
                    </div>
                  )}
                  
                  {/* Headline */}
                  <h2 
                    className="mb-4 group-hover:opacity-70 transition-opacity"
                    style={{ 
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontSize: 'clamp(1.75rem, 4vw, 3rem)',
                      fontWeight: 900,
                      color: '#1a1a1a',
                      lineHeight: 1.1,
                      letterSpacing: '-0.02em'
                    }}
                  >
                    {cleanText(featuredNews[0].headline)}
                  </h2>
                  
                  {/* Photo placeholder */}
                  <div 
                    className="mb-4 aspect-[16/9] flex items-center justify-center relative overflow-hidden" 
                    style={{ 
                      border: '1px solid #1a1a1a',
                      backgroundImage: `url(${getNewsPhoto(featuredNews[0].category)})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      filter: 'grayscale(100%) contrast(1.1)'
                    }}
                  >
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                      <div className="text-xs uppercase tracking-wider text-white/90" style={{ fontFamily: 'Georgia, serif' }}>
                        Photo Illustration
                      </div>
                    </div>
                  </div>
                  
                  {/* Caption */}
                  <div className="text-xs italic mb-4 pb-3" style={{ fontFamily: 'Georgia, serif', color: '#666', borderBottom: '1px solid rgba(26,26,26,0.2)' }}>
                    {featuredNews[0].affectedAirline && `${featuredNews[0].affectedAirline} - `}
                    {featuredNews[0].affectedAirport && `${featuredNews[0].affectedAirport} - `}
                    Turn #{featuredNews[0].turn}
                  </div>
                  
                  {/* Lead paragraph with drop cap */}
                  <div style={{ fontFamily: 'Georgia, serif', color: '#2a2a2a', fontSize: '15px', lineHeight: 1.7 }}>
                    <span style={{ 
                      float: 'left', 
                      fontSize: '4em', 
                      lineHeight: 0.85, 
                      fontWeight: 'bold',
                      marginRight: '8px',
                      marginTop: '4px',
                      fontFamily: '"Playfair Display", Georgia, serif'
                    }}>
                      {featuredNews[0].content.charAt(0)}
                    </span>
                    {featuredNews[0].content.substring(1, 300)}...
                    <span className="ml-1 font-bold cursor-pointer hover:underline" style={{ color: '#1a1a1a' }}>
                      {language === 'en' ? 'Continue reading →' : 'Читать далее →'}
                    </span>
                  </div>
                </div>
                
                {/* Sidebar - 1 column */}
                <div className="space-y-6" style={{ borderLeft: '1px solid #ccc', paddingLeft: '24px' }}>
                  {/* Index */}
                  <div>
                    <div className="text-xs font-bold mb-3 pb-2" style={{ fontFamily: 'Georgia, serif', color: '#1a1a1a', borderBottom: '2px solid #1a1a1a', letterSpacing: '1px' }}>
                      {language === 'en' ? 'IN THIS ISSUE' : 'В ЭТОМ ВЫПУСКЕ'}
                    </div>
                    <div className="space-y-2 text-xs" style={{ fontFamily: 'Georgia, serif', color: '#2a2a2a' }}>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'World News' : 'Мировые новости'}</span>
                        <span className="font-bold">A1</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Business' : 'Бизнес'}</span>
                        <span className="font-bold">B1</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Aviation' : 'Авиация'}</span>
                        <span className="font-bold">C1</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Market Watch' : 'Обзор рынка'}</span>
                        <span className="font-bold">D1</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Technology' : 'Технологии'}</span>
                        <span className="font-bold">E1</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Opinion' : 'Мнения'}</span>
                        <span className="font-bold">F1</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* News Statistics */}
                  <div className="pt-4" style={{ borderTop: '1px solid #ccc' }}>
                    <div className="text-xs font-bold mb-3" style={{ fontFamily: 'Georgia, serif', color: '#1a1a1a', letterSpacing: '1px' }}>
                      {language === 'en' ? 'THIS EDITION' : 'В ЭТОМ ВЫПУСКЕ'}
                    </div>
                    <div className="space-y-2 text-xs" style={{ fontFamily: 'Georgia, serif', color: '#2a2a2a' }}>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Total Stories' : 'Всего новостей'}</span>
                        <span className="font-bold">{news.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Breaking News' : 'Срочные новости'}</span>
                        <span className="font-bold">{news.filter(n => n.priority === 'breaking').length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{language === 'en' ? 'Turn' : 'Ход'}</span>
                        <span className="font-bold">#{news[0]?.turn || 1}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* 6-Column Grid for smaller stories */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-6" style={{ columnGap: '24px' }}>
            {/* Story 1 - 2 columns */}
            {featuredNews[1] && (
              <article 
                className="md:col-span-2 cursor-pointer group pb-6"
                style={{ borderRight: '1px solid #ccc', paddingRight: '24px', borderBottom: '1px solid #e0e0e0' }}
                onClick={() => onArticleClick?.(featuredNews[1])}
              >
                <div 
                  className="mb-2 aspect-video relative overflow-hidden" 
                  style={{ 
                    border: '1px solid #1a1a1a',
                    backgroundImage: `url(${getNewsPhoto(featuredNews[1].category)})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'grayscale(100%) contrast(1.1)'
                  }}
                />
                <h3 
                  className="mb-2 group-hover:opacity-70 transition-opacity"
                  style={{ 
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: '1.4rem',
                    fontWeight: 'bold',
                    color: '#1a1a1a',
                    lineHeight: 1.2
                  }}
                >
                  {cleanText(featuredNews[1].headline)}
                </h3>
                <div className="text-xs mb-2 italic" style={{ fontFamily: 'Georgia, serif', color: '#666' }}>
                  {featuredNews[1].affectedAirline || featuredNews[1].affectedAirport}
                </div>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: '13px', lineHeight: 1.6, color: '#2a2a2a' }}>
                  {featuredNews[1].content.substring(0, 180)}...
                </p>
              </article>
            )}
            
            {/* Story 2 - 2 columns */}
            {regularNews[0] && (
              <article 
                className="md:col-span-2 cursor-pointer group pb-6"
                style={{ borderRight: '1px solid #ccc', paddingRight: '24px', borderBottom: '1px solid #e0e0e0' }}
                onClick={() => onArticleClick?.(regularNews[0])}
              >
                <h3 
                  className="mb-2 group-hover:opacity-70 transition-opacity"
                  style={{ 
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: '1.3rem',
                    fontWeight: 'bold',
                    color: '#1a1a1a',
                    lineHeight: 1.2
                  }}
                >
                  {cleanText(regularNews[0].headline)}
                </h3>
                <div className="text-xs mb-2 italic" style={{ fontFamily: 'Georgia, serif', color: '#666' }}>
                  {regularNews[0].affectedAirline || regularNews[0].affectedAirport}
                </div>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: '13px', lineHeight: 1.6, color: '#2a2a2a' }}>
                  {regularNews[0].content.substring(0, 220)}...
                </p>
              </article>
            )}
            
            {/* Story 3 - 2 columns */}
            {regularNews[1] && (
              <article 
                className="md:col-span-2 cursor-pointer group pb-6"
                style={{ borderBottom: '1px solid #e0e0e0' }}
                onClick={() => onArticleClick?.(regularNews[1])}
              >
                <h3 
                  className="mb-2 group-hover:opacity-70 transition-opacity"
                  style={{ 
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: '1.3rem',
                    fontWeight: 'bold',
                    color: '#1a1a1a',
                    lineHeight: 1.2
                  }}
                >
                  {cleanText(regularNews[1].headline)}
                </h3>
                <div className="text-xs mb-2 italic" style={{ fontFamily: 'Georgia, serif', color: '#666' }}>
                  {regularNews[1].affectedAirline || regularNews[1].affectedAirport}
                </div>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: '13px', lineHeight: 1.6, color: '#2a2a2a' }}>
                  {regularNews[1].content.substring(0, 220)}...
                </p>
              </article>
            )}
            
            {/* Remaining stories - 2 columns each */}
            {regularNews.slice(2, 8).map((item, idx) => (
              <article 
                key={item.id}
                className="md:col-span-2 cursor-pointer group pb-6 pt-6"
                style={{ 
                  borderRight: idx % 3 !== 2 ? '1px solid #ccc' : 'none',
                  paddingRight: idx % 3 !== 2 ? '24px' : '0',
                  borderTop: '1px solid #e0e0e0'
                }}
                onClick={() => onArticleClick?.(item)}
              >
                <h3 
                  className="mb-2 group-hover:opacity-70 transition-opacity"
                  style={{ 
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    color: '#1a1a1a',
                    lineHeight: 1.25
                  }}
                >
                  {cleanText(item.headline)}
                </h3>
                <div className="text-xs mb-2 italic" style={{ fontFamily: 'Georgia, serif', color: '#666' }}>
                  {item.affectedAirline || item.affectedAirport}
                </div>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: '13px', lineHeight: 1.6, color: '#2a2a2a' }}>
                  {item.content.substring(0, 150)}...
                </p>
              </article>
            ))}
          </div>
          
          {/* Advertisement Section */}
          <div className="mt-8 pt-6 border-t-4" style={{ borderColor: '#1a1a1a', borderStyle: 'double' }}>
            <div className="bg-gradient-to-r from-blue-900 to-cyan-800 p-8 text-center" style={{ border: '3px solid #1a1a1a' }}>
              <div className="flex items-center justify-center gap-3 mb-3">
                <svg className="w-10 h-10" fill="#f5f3ed" viewBox="0 0 24 24">
                  <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                </svg>
                <svg className="w-10 h-10" fill="#f5f3ed" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                </svg>
              </div>
              <div className="text-2xl font-bold mb-2" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#f5f3ed' }}>
                {language === 'en' ? 'EXPAND YOUR FLEET TODAY' : 'РАСШИРЬТЕ СВОЙ ФЛОТ СЕГОДНЯ'}
              </div>
              <div className="text-sm mb-4" style={{ fontFamily: 'Georgia, serif', color: '#e0e0e0' }}>
                {language === 'en' 
                  ? 'New Boeing & Airbus aircraft available. Special financing rates for qualified operators.'
                  : 'Новые самолеты Boeing и Airbus. Специальные условия финансирования для квалифицированных операторов.'
                }
              </div>
              <div className="inline-block px-6 py-2 text-sm font-bold cursor-pointer hover:bg-opacity-90 transition-all" style={{ backgroundColor: '#f5f3ed', color: '#1a1a1a', fontFamily: 'Georgia, serif' }}>
                {language === 'en' ? 'VISIT MARKET →' : 'ПОСЕТИТЬ РЫНОК →'}
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="px-8 py-4 text-center text-xs" style={{ borderTop: '4px double #1a1a1a', fontFamily: 'Georgia, serif', color: '#666', backgroundColor: '#ebe9e0' }}>
          <div className="mb-1 font-bold" style={{ color: '#1a1a1a', letterSpacing: '1px' }}>
            {masthead.title[language]}
          </div>
          <div>
            {language === 'en' 
              ? 'Published daily for aviation professionals worldwide - Established 2020'
              : 'Издается ежедневно для аиационных профессионалов по всему миру - Основана в 2020'
            }
          </div>
        </div>
      </div>
    </div>
  );
}