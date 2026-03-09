import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useLanguage } from '../contexts/LanguageContext';
import {
  wikiCategories,
  wikiArticles,
  WikiCategory,
  WikiArticle,
  WikiSection,
} from '../data/wikiData';
import {
  Search,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Clock,
  Eye,
  ThumbsUp,
  Tag,
  ArrowLeft,
  Home,
  Plane,
  Route,
  DollarSign,
  Users,
  Briefcase,
  Building2,
  Brain,
  Rocket,
  Hash,
  ExternalLink,
  List,
  X,
  Sparkles,
  TrendingUp,
  Star,
  FileText,
  AlertTriangle,
  Info,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// ===== Icon Map =====
const iconMap: Record<string, any> = {
  Rocket, Plane, Route, DollarSign, Users, Briefcase, Building2, Brain,
};

// ===== Rich Text Renderer =====
function RichText({
  text,
  onWikiLink,
}: {
  text: string;
  onWikiLink: (slug: string) => void;
}) {
  // Parse the markdown-like text into React nodes
  const lines = text.split('\n');

  return (
    <div className="space-y-3">
      {lines.map((line, i) => {
        if (line.trim() === '') return <div key={i} className="h-2" />;

        // Callout blocks: {{type|text}}
        const calloutMatch = line.match(/^\{\{(info|warning|tip)\|(.+)\}\}$/);
        if (calloutMatch) {
          const [, type, content] = calloutMatch;
          const styles = {
            info: { bg: 'bg-blue-500/10', border: 'border-blue-500/25', icon: <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />, text: 'text-blue-300' },
            warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/25', icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />, text: 'text-amber-300' },
            tip: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', icon: <Lightbulb className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />, text: 'text-emerald-300' },
          };
          const s = styles[type as keyof typeof styles] || styles.info;
          return (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${s.bg} ${s.border}`}>
              {s.icon}
              <span className={`text-sm ${s.text}`}>
                <InlineRich text={content} onWikiLink={onWikiLink} />
              </span>
            </div>
          );
        }

        // Numbered list items
        const numberedMatch = line.match(/^(\d+)\.\s\*\*(.+?)\*\*:?\s*(.*)$/);
        if (numberedMatch) {
          const [, num, bold, rest] = numberedMatch;
          return (
            <div key={i} className="flex items-start gap-3 pl-1">
              <span className="text-cyan-500/60 text-sm font-mono w-5 shrink-0 text-right">{num}.</span>
              <span className="text-sm text-gray-300">
                <strong className="text-white">{bold}</strong>
                {rest && ': '}
                <InlineRich text={rest || ''} onWikiLink={onWikiLink} />
              </span>
            </div>
          );
        }

        // Numbered list without bold
        const numberedPlainMatch = line.match(/^(\d+)\.\s(.+)$/);
        if (numberedPlainMatch) {
          const [, num, content] = numberedPlainMatch;
          return (
            <div key={i} className="flex items-start gap-3 pl-1">
              <span className="text-cyan-500/60 text-sm font-mono w-5 shrink-0 text-right">{num}.</span>
              <span className="text-sm text-gray-300">
                <InlineRich text={content} onWikiLink={onWikiLink} />
              </span>
            </div>
          );
        }

        // Bullet list items with bold
        const bulletBoldMatch = line.match(/^-\s\*\*(.+?)\*\*:?\s*(.*)$/);
        if (bulletBoldMatch) {
          const [, bold, rest] = bulletBoldMatch;
          return (
            <div key={i} className="flex items-start gap-3 pl-1">
              <span className="text-cyan-400/40 mt-2">•</span>
              <span className="text-sm text-gray-300">
                <strong className="text-white">{bold}</strong>
                {rest && ': '}
                <InlineRich text={rest || ''} onWikiLink={onWikiLink} />
              </span>
            </div>
          );
        }

        // Simple bullet list
        const bulletMatch = line.match(/^-\s(.+)$/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex items-start gap-3 pl-1">
              <span className="text-cyan-400/40 mt-2">•</span>
              <span className="text-sm text-gray-300">
                <InlineRich text={bulletMatch[1]} onWikiLink={onWikiLink} />
              </span>
            </div>
          );
        }

        // Regular paragraph
        return (
          <p key={i} className="text-sm text-gray-300 leading-relaxed">
            <InlineRich text={line} onWikiLink={onWikiLink} />
          </p>
        );
      })}
    </div>
  );
}

// ===== Inline Rich Text (bold, italic, code, wiki links) =====
function InlineRich({
  text,
  onWikiLink,
}: {
  text: string;
  onWikiLink: (slug: string) => void;
}) {
  // Pattern: **bold**, *italic*, `code`, [[slug|display]]
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Wiki link [[slug|display]]
    const wikiMatch = remaining.match(/\[\[([^|\]]+)\|([^\]]+)\]\]/);
    // Bold **text**
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    // Italic *text*
    const italicMatch = remaining.match(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/);
    // Code `text`
    const codeMatch = remaining.match(/`(.+?)`/);

    // Find earliest match
    const matches = [
      wikiMatch && { type: 'wiki', match: wikiMatch },
      boldMatch && { type: 'bold', match: boldMatch },
      italicMatch && { type: 'italic', match: italicMatch },
      codeMatch && { type: 'code', match: codeMatch },
    ].filter(Boolean) as { type: string; match: RegExpMatchArray }[];

    if (matches.length === 0) {
      parts.push(<span key={key++}>{remaining}</span>);
      break;
    }

    // Sort by index
    matches.sort((a, b) => (a.match.index || 0) - (b.match.index || 0));
    const earliest = matches[0];
    const idx = earliest.match.index || 0;

    // Text before match
    if (idx > 0) {
      parts.push(<span key={key++}>{remaining.slice(0, idx)}</span>);
    }

    switch (earliest.type) {
      case 'wiki': {
        const slug = earliest.match[1];
        const display = earliest.match[2];
        parts.push(
          <button
            key={key++}
            onClick={() => onWikiLink(slug)}
            className="text-cyan-400 hover:text-cyan-300 hover:underline underline-offset-2 transition-colors inline"
          >
            {display}
          </button>
        );
        break;
      }
      case 'bold':
        parts.push(<strong key={key++} className="text-white">{earliest.match[1]}</strong>);
        break;
      case 'italic':
        parts.push(<em key={key++} className="text-gray-200">{earliest.match[1]}</em>);
        break;
      case 'code':
        parts.push(
          <code key={key++} className="bg-[#1a1f2e] text-cyan-300 px-1.5 py-0.5 rounded text-xs font-mono">
            {earliest.match[1]}
          </code>
        );
        break;
    }

    remaining = remaining.slice(idx + earliest.match[0].length);
  }

  return <>{parts}</>;
}

// ===== Main Wiki Page =====
export function Wiki() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  const lang = language as 'en' | 'ru';

  const activeArticleSlug = searchParams.get('article');
  const activeCategoryId = searchParams.get('category');

  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);

  const activeArticle = activeArticleSlug
    ? wikiArticles.find((a) => a.slug === activeArticleSlug)
    : null;

  const activeCategory = activeCategoryId
    ? wikiCategories.find((c) => c.id === activeCategoryId)
    : activeArticle
    ? wikiCategories.find((c) => c.id === activeArticle.categoryId)
    : null;

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return wikiArticles.filter(
      (a) =>
        a.title[lang].toLowerCase().includes(q) ||
        a.summary[lang].toLowerCase().includes(q) ||
        a.tags.some((t) => t.includes(q)) ||
        a.content[lang].some(
          (s) => s.heading.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)
        )
    );
  }, [searchQuery, lang]);

  // Articles in current category
  const categoryArticles = useMemo(() => {
    const catId = activeCategoryId || activeArticle?.categoryId;
    if (!catId) return [];
    return wikiArticles.filter((a) => a.categoryId === catId);
  }, [activeCategoryId, activeArticle]);

  // Navigate to article
  const navigateToArticle = useCallback(
    (slug: string) => {
      setSearchParams({ article: slug });
      setSearchQuery('');
      setMobileSidebarOpen(false);
      contentRef.current?.scrollTo(0, 0);
    },
    [setSearchParams]
  );

  // Navigate to category
  const navigateToCategory = useCallback(
    (catId: string) => {
      setSearchParams({ category: catId });
      setSearchQuery('');
      setMobileSidebarOpen(false);
    },
    [setSearchParams]
  );

  // Navigate to home
  const navigateHome = useCallback(() => {
    setSearchParams({});
    setSearchQuery('');
    setMobileSidebarOpen(false);
  }, [setSearchParams]);

  // Popular articles
  const popularArticles = useMemo(
    () => [...wikiArticles].sort((a, b) => b.views - a.views).slice(0, 5),
    []
  );

  // Recently updated
  const recentArticles = useMemo(
    () => [...wikiArticles].sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated)).slice(0, 5),
    []
  );

  // Scroll to section
  const scrollToSection = (heading: string) => {
    const el = document.getElementById(`section-${heading.replace(/\s+/g, '-').toLowerCase()}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Breadcrumbs
  const breadcrumbs = useMemo(() => {
    const crumbs: { label: string; onClick: () => void }[] = [
      { label: lang === 'ru' ? 'Вики' : 'Wiki', onClick: navigateHome },
    ];
    if (activeCategory) {
      crumbs.push({
        label: activeCategory.name[lang],
        onClick: () => navigateToCategory(activeCategory.id),
      });
    }
    if (activeArticle) {
      crumbs.push({ label: activeArticle.title[lang], onClick: () => {} });
    }
    return crumbs;
  }, [activeCategory, activeArticle, lang, navigateHome, navigateToCategory]);

  // ===== SIDEBAR =====
  const renderSidebar = (isMobile = false) => (
    <div className={`flex flex-col h-full ${isMobile ? '' : ''}`}>
      {/* Search */}
      <div className="p-3 border-b border-[#1a1f2e]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder={lang === 'ru' ? 'Поиск статей...' : 'Search articles...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-[#0a0d14] border border-[#1a1f2e] rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchQuery ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="text-[10px] text-gray-600 mb-2 px-1">
            {searchResults.length} {lang === 'ru' ? 'результатов' : 'results'}
          </div>
          {searchResults.map((article) => (
            <button
              key={article.slug}
              onClick={() => navigateToArticle(article.slug)}
              className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#141927] transition-all group"
            >
              <div className="text-sm text-white group-hover:text-cyan-400 transition-colors truncate">
                {article.title[lang]}
              </div>
              <div className="text-[10px] text-gray-600 truncate mt-0.5">
                {article.summary[lang]}
              </div>
            </button>
          ))}
          {searchResults.length === 0 && (
            <div className="text-center py-8 text-gray-600 text-sm">
              {lang === 'ru' ? 'Ничего не найдено' : 'No results found'}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {/* Home link */}
          <button
            onClick={navigateHome}
            className={`w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all text-sm ${
              !activeArticleSlug && !activeCategoryId
                ? 'bg-cyan-500/10 text-cyan-400'
                : 'text-gray-400 hover:text-white hover:bg-[#141927]'
            }`}
          >
            <Home className="w-4 h-4" />
            {lang === 'ru' ? 'Главная' : 'Home'}
          </button>

          {/* Categories */}
          {wikiCategories.map((cat) => {
            const Icon = iconMap[cat.icon] || FileText;
            const isActive = activeCategoryId === cat.id || activeArticle?.categoryId === cat.id;
            const catArticles = wikiArticles.filter((a) => a.categoryId === cat.id);

            return (
              <div key={cat.id}>
                <button
                  onClick={() => navigateToCategory(cat.id)}
                  className={`w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all text-sm ${
                    isActive
                      ? 'bg-white/5 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-[#141927]'
                  }`}
                >
                  <Icon className="w-4 h-4" style={{ color: isActive ? cat.color : undefined }} />
                  <span className="flex-1 truncate">{cat.name[lang]}</span>
                  <span className="text-[10px] text-gray-600">{catArticles.length}</span>
                </button>

                {/* Show articles in active category */}
                {isActive && (
                  <div className="ml-6 mt-1 space-y-0.5 border-l border-[#1a1f2e] pl-3">
                    {catArticles.map((article) => (
                      <button
                        key={article.slug}
                        onClick={() => navigateToArticle(article.slug)}
                        className={`w-full text-left text-xs px-2 py-1.5 rounded transition-all truncate ${
                          activeArticleSlug === article.slug
                            ? 'text-cyan-400 bg-cyan-500/10'
                            : 'text-gray-500 hover:text-gray-300 hover:bg-[#141927]'
                        }`}
                      >
                        {article.title[lang]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // ===== ARTICLE VIEW =====
  const renderArticle = (article: WikiArticle) => {
    const sections = article.content[lang];
    const category = wikiCategories.find((c) => c.id === article.categoryId);
    const related = (article.relatedArticles || [])
      .map((slug) => wikiArticles.find((a) => a.slug === slug))
      .filter(Boolean) as WikiArticle[];

    return (
      <motion.div
        key={article.slug}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="space-y-6"
      >
        {/* Article Header */}
        <div>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {category && (
              <Badge
                className="text-[10px] border cursor-pointer hover:opacity-80"
                style={{
                  backgroundColor: `${category.color}15`,
                  color: category.color,
                  borderColor: `${category.color}30`,
                }}
                onClick={() => navigateToCategory(category.id)}
              >
                {category.name[lang]}
              </Badge>
            )}
            {article.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} className="text-[10px] bg-white/5 text-gray-500 border-white/10 border">
                <Hash className="w-2.5 h-2.5 mr-0.5" />
                {tag}
              </Badge>
            ))}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{article.title[lang]}</h1>
          <p className="text-gray-400 text-sm mb-4">{article.summary[lang]}</p>

          <div className="flex items-center gap-4 text-xs text-gray-600 flex-wrap">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {lang === 'ru' ? 'Обновлено' : 'Updated'} {article.lastUpdated}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              {article.views.toLocaleString()} {lang === 'ru' ? 'просмотров' : 'views'}
            </span>
            <span className="flex items-center gap-1.5">
              <ThumbsUp className="w-3.5 h-3.5" />
              {article.helpful} {lang === 'ru' ? 'полезно' : 'helpful'}
            </span>
          </div>
        </div>

        {/* Table of Contents */}
        {sections.length > 1 && (
          <Card className="bg-[#0c1018] border-[#1a1f2e] overflow-hidden">
            <button
              onClick={() => setTocOpen(!tocOpen)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] transition-all"
            >
              <span className="text-sm font-medium text-gray-400 flex items-center gap-2">
                <List className="w-4 h-4" />
                {lang === 'ru' ? 'Содержание' : 'Table of Contents'}
              </span>
              {tocOpen ? (
                <ChevronUp className="w-4 h-4 text-gray-600" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-600" />
              )}
            </button>
            <AnimatePresence>
              {tocOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-3 space-y-1 border-t border-[#141927] pt-2">
                    {sections.map((section, i) => (
                      <button
                        key={i}
                        onClick={() => scrollToSection(section.heading)}
                        className="w-full text-left flex items-center gap-2 px-2 py-1.5 rounded text-xs text-gray-500 hover:text-cyan-400 hover:bg-cyan-500/5 transition-all"
                      >
                        <span className="text-cyan-500/40 font-mono text-[10px] w-4">{i + 1}.</span>
                        {section.heading}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        )}

        {/* Article Content */}
        <div className="space-y-8">
          {sections.map((section, i) => (
            <div key={i} id={`section-${section.heading.replace(/\s+/g, '-').toLowerCase()}`}>
              <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2 scroll-mt-20">
                <span className="w-1 h-5 bg-cyan-500 rounded-full" />
                {section.heading}
              </h2>
              <RichText text={section.body} onWikiLink={navigateToArticle} />
            </div>
          ))}
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-cyan-400" />
              {lang === 'ru' ? 'Связанные статьи' : 'Related Articles'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {related.map((r) => (
                <button
                  key={r.slug}
                  onClick={() => navigateToArticle(r.slug)}
                  className="flex items-center gap-3 p-3 rounded-lg bg-[#0a0d14] border border-[#141927] hover:border-cyan-500/30 transition-all text-left group"
                >
                  <BookOpen className="w-4 h-4 text-gray-600 group-hover:text-cyan-400 shrink-0 transition-colors" />
                  <div className="min-w-0">
                    <div className="text-sm text-gray-300 group-hover:text-white truncate transition-colors">
                      {r.title[lang]}
                    </div>
                    <div className="text-[10px] text-gray-600 truncate">{r.summary[lang]}</div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-700 group-hover:text-cyan-400 shrink-0 transition-colors" />
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Helpful? */}
        <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-sm text-gray-400">
              {lang === 'ru' ? 'Эта статья была полезной?' : 'Was this article helpful?'}
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 gap-1.5"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                {lang === 'ru' ? 'Да' : 'Yes'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-[#1a1f2e] text-gray-500 hover:text-gray-300 gap-1.5"
              >
                {lang === 'ru' ? 'Нет' : 'No'}
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  // ===== CATEGORY VIEW =====
  const renderCategory = (category: WikiCategory) => {
    const articles = wikiArticles.filter((a) => a.categoryId === category.id);
    const Icon = iconMap[category.icon] || FileText;

    return (
      <motion.div
        key={category.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="space-y-6"
      >
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center border"
            style={{ backgroundColor: `${category.color}15`, borderColor: `${category.color}30` }}
          >
            <Icon className="w-6 h-6" style={{ color: category.color }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{category.name[lang]}</h1>
            <p className="text-sm text-gray-500">{category.description[lang]}</p>
          </div>
        </div>

        <div className="space-y-2">
          {articles.map((article) => (
            <Card
              key={article.slug}
              className="bg-[#0c1018] border-[#1a1f2e] hover:border-cyan-500/20 transition-all cursor-pointer group"
              onClick={() => navigateToArticle(article.slug)}
            >
              <div className="p-4 flex items-center gap-4">
                <BookOpen className="w-5 h-5 text-gray-600 group-hover:text-cyan-400 shrink-0 transition-colors" />
                <div className="flex-1 min-w-0">
                  <div className="text-white font-medium group-hover:text-cyan-400 transition-colors truncate">
                    {article.title[lang]}
                  </div>
                  <div className="text-xs text-gray-500 truncate mt-0.5">{article.summary[lang]}</div>
                </div>
                <div className="hidden sm:flex items-center gap-3 text-[10px] text-gray-600 shrink-0">
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{article.views.toLocaleString()}</span>
                  <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" />{article.helpful}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-700 group-hover:text-cyan-400 shrink-0 transition-colors" />
              </div>
            </Card>
          ))}
        </div>
      </motion.div>
    );
  };

  // ===== HOME VIEW =====
  const renderHome = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      {/* Hero */}
      <div className="text-center py-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-14 h-14 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-2xl flex items-center justify-center">
            <BookOpen className="w-7 h-7 text-cyan-400" />
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
          Flight Manager <span className="text-cyan-400">Wiki</span>
        </h1>
        <p className="text-gray-500 max-w-lg mx-auto">
          {lang === 'ru'
            ? 'Полная база знаний по игре. Руководства, стратегии и справочная информация.'
            : 'Complete game knowledge base. Guides, strategies and reference information.'}
        </p>
      </div>

      {/* Categories Grid */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          {lang === 'ru' ? 'Категории' : 'Categories'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {wikiCategories.map((cat) => {
            const Icon = iconMap[cat.icon] || FileText;
            const count = wikiArticles.filter((a) => a.categoryId === cat.id).length;
            return (
              <Card
                key={cat.id}
                className="bg-[#0c1018] border-[#1a1f2e] hover:border-cyan-500/20 transition-all cursor-pointer group p-4"
                onClick={() => navigateToCategory(cat.id)}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-3 border transition-all group-hover:scale-110"
                  style={{ backgroundColor: `${cat.color}10`, borderColor: `${cat.color}25` }}
                >
                  <Icon className="w-5 h-5 transition-colors" style={{ color: cat.color }} />
                </div>
                <h3 className="text-white font-medium text-sm mb-1 group-hover:text-cyan-400 transition-colors">
                  {cat.name[lang]}
                </h3>
                <p className="text-[11px] text-gray-600 line-clamp-2 mb-2">{cat.description[lang]}</p>
                <span className="text-[10px] text-gray-500">
                  {count} {lang === 'ru' ? 'статей' : 'articles'}
                </span>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Popular & Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular */}
        <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            {lang === 'ru' ? 'Популярные статьи' : 'Popular Articles'}
          </h3>
          <div className="space-y-1">
            {popularArticles.map((article, i) => (
              <button
                key={article.slug}
                onClick={() => navigateToArticle(article.slug)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#141927] transition-all text-left group"
              >
                <span className="text-xs font-mono text-gray-600 w-5 shrink-0">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-300 group-hover:text-white truncate transition-colors">
                    {article.title[lang]}
                  </div>
                </div>
                <span className="text-[10px] text-gray-600 flex items-center gap-1 shrink-0">
                  <Eye className="w-3 h-3" />
                  {(article.views / 1000).toFixed(1)}K
                </span>
              </button>
            ))}
          </div>
        </Card>

        {/* Recent */}
        <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            {lang === 'ru' ? 'Недавно обновлённые' : 'Recently Updated'}
          </h3>
          <div className="space-y-1">
            {recentArticles.map((article) => (
              <button
                key={article.slug}
                onClick={() => navigateToArticle(article.slug)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#141927] transition-all text-left group"
              >
                <FileText className="w-4 h-4 text-gray-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-300 group-hover:text-white truncate transition-colors">
                    {article.title[lang]}
                  </div>
                </div>
                <span className="text-[10px] text-gray-600 shrink-0">{article.lastUpdated}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: lang === 'ru' ? 'Статей' : 'Articles', value: wikiArticles.length, icon: <FileText className="w-4 h-4" />, color: 'text-cyan-400' },
          { label: lang === 'ru' ? 'Категорий' : 'Categories', value: wikiCategories.length, icon: <BookOpen className="w-4 h-4" />, color: 'text-purple-400' },
          {
            label: lang === 'ru' ? 'Просмотров' : 'Total Views',
            value: `${(wikiArticles.reduce((s, a) => s + a.views, 0) / 1000).toFixed(0)}K`,
            icon: <Eye className="w-4 h-4" />,
            color: 'text-amber-400',
          },
          {
            label: lang === 'ru' ? 'Полезно' : 'Helpful',
            value: wikiArticles.reduce((s, a) => s + a.helpful, 0).toLocaleString(),
            icon: <ThumbsUp className="w-4 h-4" />,
            color: 'text-emerald-400',
          },
        ].map((stat) => (
          <Card key={stat.label} className="bg-[#0c1018] border-[#1a1f2e] p-4 text-center">
            <div className={`flex items-center justify-center mb-2 ${stat.color}`}>{stat.icon}</div>
            <div className="text-xl font-bold text-white">{stat.value}</div>
            <div className="text-[10px] text-gray-600">{stat.label}</div>
          </Card>
        ))}
      </div>
    </motion.div>
  );

  return (
    <div className="flex gap-0 -mx-3 sm:-mx-4 md:-mx-6 -mt-4 md:-mt-6 min-h-[calc(100vh-120px)]">
      {/* Desktop Sidebar */}
      <div
        className={`hidden lg:flex flex-col border-r border-[#1a1f2e] bg-[#0a0e14] transition-all duration-300 shrink-0 ${
          sidebarOpen ? 'w-[280px]' : 'w-0 overflow-hidden'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1f2e]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-bold text-white">Wiki</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-600 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
        {renderSidebar()}
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[100] lg:hidden"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-[280px] bg-[#0a0e14] border-r border-[#1a1f2e] z-[101] flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1f2e]">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-bold text-white">Wiki</span>
                </div>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="text-gray-600 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderSidebar(true)}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col" ref={contentRef}>
        {/* Top Bar */}
        <div className="flex items-center gap-2 px-4 sm:px-6 py-3 border-b border-[#1a1f2e] bg-[#0a0e14]/50 sticky top-[57px] md:top-[65px] z-50 backdrop-blur-sm">
          {/* Toggle sidebar button */}
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[#141927] text-gray-500 hover:text-white transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[#141927] text-gray-500 hover:text-white transition-all"
          >
            <List className="w-4 h-4" />
          </button>

          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 text-xs min-w-0 overflow-hidden flex-1">
            {breadcrumbs.map((crumb, i) => (
              <div key={i} className="flex items-center gap-1.5 min-w-0">
                {i > 0 && <ChevronRight className="w-3 h-3 text-gray-700 shrink-0" />}
                <button
                  onClick={crumb.onClick}
                  className={`truncate transition-colors ${
                    i === breadcrumbs.length - 1
                      ? 'text-white font-medium cursor-default'
                      : 'text-gray-500 hover:text-cyan-400'
                  }`}
                  disabled={i === breadcrumbs.length - 1}
                >
                  {crumb.label}
                </button>
              </div>
            ))}
          </div>

          {/* Back to Game */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-500/40 transition-all text-[11px] font-medium whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3 h-3" />
            <span className="hidden sm:inline">{lang === 'ru' ? 'Вернуться в игру' : 'Back to Game'}</span>
            <span className="sm:hidden">{lang === 'ru' ? 'Игра' : 'Game'}</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 px-4 sm:px-6 py-6 max-w-4xl mx-auto w-full">
          {activeArticle
            ? renderArticle(activeArticle)
            : activeCategory
            ? renderCategory(activeCategory)
            : renderHome()}
        </div>
      </div>
    </div>
  );
}