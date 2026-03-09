import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Search,
  ChevronRight,
  ChevronDown,
  Save,
  X,
  Eye,
  ThumbsUp,
  Clock,
  Tag,
  Hash,
  FileText,
  FolderOpen,
  GripVertical,
  Bold,
  Italic,
  Code,
  Link2,
  AlertTriangle,
  Info,
  Lightbulb,
  ArrowLeft,
  Copy,
  Layers,
  Palette,
  Type,
  List,
  LayoutList,
  Check,
  Undo2,
} from 'lucide-react';
import {
  wikiCategories as initialCategories,
  wikiArticles as initialArticles,
  WikiCategory,
  WikiArticle,
  WikiSection,
} from '../../data/wikiData';

// ===== Types =====
type Tab = 'articles' | 'categories';
type EditorMode = 'list' | 'edit-article' | 'create-article' | 'edit-category' | 'create-category';
type Lang = 'en' | 'ru';

// ===== Rich Text Preview Renderer =====
function PreviewRichText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        if (line.trim() === '') return <div key={i} className="h-1.5" />;

        // Callout blocks
        const calloutMatch = line.match(/^\{\{(info|warning|tip)\|(.+)\}\}$/);
        if (calloutMatch) {
          const [, type, content] = calloutMatch;
          const styles: Record<string, { bg: string; border: string; text: string; label: string }> = {
            info: { bg: 'bg-blue-500/10', border: 'border-blue-500/25', text: 'text-blue-300', label: 'ℹ️' },
            warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/25', text: 'text-amber-300', label: '⚠️' },
            tip: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', text: 'text-emerald-300', label: '💡' },
          };
          const s = styles[type] || styles.info;
          return (
            <div key={i} className={`flex items-start gap-2 p-2.5 rounded-lg border ${s.bg} ${s.border}`}>
              <span>{s.label}</span>
              <span className={`text-xs ${s.text}`}>
                <PreviewInline text={content} />
              </span>
            </div>
          );
        }

        // Numbered list with bold
        const numberedMatch = line.match(/^(\d+)\.\s\*\*(.+?)\*\*:?\s*(.*)$/);
        if (numberedMatch) {
          const [, num, bold, rest] = numberedMatch;
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-cyan-500/60 text-xs font-mono w-4 shrink-0 text-right">{num}.</span>
              <span className="text-xs text-gray-300">
                <strong className="text-white">{bold}</strong>
                {rest && ': '}
                <PreviewInline text={rest || ''} />
              </span>
            </div>
          );
        }

        // Bullet list with bold
        const bulletBoldMatch = line.match(/^-\s\*\*(.+?)\*\*:?\s*(.*)$/);
        if (bulletBoldMatch) {
          const [, bold, rest] = bulletBoldMatch;
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-cyan-400/40 mt-1">•</span>
              <span className="text-xs text-gray-300">
                <strong className="text-white">{bold}</strong>
                {rest && ': '}
                <PreviewInline text={rest || ''} />
              </span>
            </div>
          );
        }

        // Simple bullet
        const bulletMatch = line.match(/^-\s(.+)$/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-cyan-400/40 mt-1">•</span>
              <span className="text-xs text-gray-300">
                <PreviewInline text={bulletMatch[1]} />
              </span>
            </div>
          );
        }

        // Plain numbered list
        const numberedPlainMatch = line.match(/^(\d+)\.\s(.+)$/);
        if (numberedPlainMatch) {
          const [, num, content] = numberedPlainMatch;
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-cyan-500/60 text-xs font-mono w-4 shrink-0 text-right">{num}.</span>
              <span className="text-xs text-gray-300">
                <PreviewInline text={content} />
              </span>
            </div>
          );
        }

        return (
          <p key={i} className="text-xs text-gray-300 leading-relaxed">
            <PreviewInline text={line} />
          </p>
        );
      })}
    </div>
  );
}

function PreviewInline({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const wikiMatch = remaining.match(/\[\[([^|\]]+)\|([^\]]+)\]\]/);
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const italicMatch = remaining.match(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/);
    const codeMatch = remaining.match(/`(.+?)`/);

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

    matches.sort((a, b) => (a.match.index || 0) - (b.match.index || 0));
    const earliest = matches[0];
    const idx = earliest.match.index || 0;

    if (idx > 0) parts.push(<span key={key++}>{remaining.slice(0, idx)}</span>);

    switch (earliest.type) {
      case 'wiki':
        parts.push(
          <span key={key++} className="text-cyan-400 underline underline-offset-2 cursor-pointer">
            {earliest.match[2]}
          </span>
        );
        break;
      case 'bold':
        parts.push(<strong key={key++} className="text-white">{earliest.match[1]}</strong>);
        break;
      case 'italic':
        parts.push(<em key={key++} className="text-gray-200">{earliest.match[1]}</em>);
        break;
      case 'code':
        parts.push(
          <code key={key++} className="bg-[#1a1f2e] text-cyan-300 px-1 py-0.5 rounded text-[10px] font-mono">
            {earliest.match[1]}
          </code>
        );
        break;
    }

    remaining = remaining.slice(idx + earliest.match[0].length);
  }

  return <>{parts}</>;
}

// ===== Section Editor =====
function SectionEditor({
  sections,
  onChange,
  lang,
  idPrefix,
}: {
  sections: WikiSection[];
  onChange: (sections: WikiSection[]) => void;
  lang: Lang;
  idPrefix: string;
}) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  const updateSection = (idx: number, field: 'heading' | 'body', value: string) => {
    const updated = [...sections];
    updated[idx] = { ...updated[idx], [field]: value };
    onChange(updated);
  };

  const addSection = () => {
    onChange([...sections, { heading: lang === 'ru' ? 'Новый раздел' : 'New Section', body: '' }]);
    setExpandedIdx(sections.length);
  };

  const removeSection = (idx: number) => {
    onChange(sections.filter((_, i) => i !== idx));
    if (expandedIdx === idx) setExpandedIdx(null);
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= sections.length) return;
    const updated = [...sections];
    [updated[idx], updated[newIdx]] = [updated[newIdx], updated[idx]];
    onChange(updated);
    setExpandedIdx(newIdx);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs text-gray-400">
          {lang === 'ru' ? 'Разделы (RU)' : 'Sections (EN)'} ({sections.length})
        </label>
        <Button type="button" size="sm" variant="outline" onClick={addSection} className="h-7 text-xs border-[#1a1f2e] text-gray-400 hover:text-white gap-1">
          <Plus className="w-3 h-3" /> Add
        </Button>
      </div>
      <div className="space-y-1.5">
        {sections.map((section, idx) => (
          <div key={idx} className="border border-[#1a1f2e] rounded-lg overflow-hidden bg-[#0c1018]">
            {/* Section Header */}
            <div
              className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-white/[0.02] transition-all"
              onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
            >
              <GripVertical className="w-3.5 h-3.5 text-gray-700 shrink-0" />
              <span className="text-[10px] text-gray-600 font-mono w-5 shrink-0">{idx + 1}.</span>
              <span className="text-sm text-white flex-1 truncate">{section.heading || '(empty)'}</span>
              <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-1 rounded hover:bg-white/10 text-gray-600 hover:text-white disabled:opacity-30 transition-all"
                >
                  <ChevronRight className="w-3 h-3 -rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === sections.length - 1}
                  className="p-1 rounded hover:bg-white/10 text-gray-600 hover:text-white disabled:opacity-30 transition-all"
                >
                  <ChevronRight className="w-3 h-3 rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => removeSection(idx)}
                  className="p-1 rounded hover:bg-red-500/20 text-gray-600 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              {expandedIdx === idx ? (
                <ChevronDown className="w-4 h-4 text-gray-600 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-600 shrink-0" />
              )}
            </div>

            {/* Section Body */}
            <AnimatePresence>
              {expandedIdx === idx && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 pt-1 border-t border-[#141927] space-y-3">
                    <div>
                      <label className="text-[10px] text-gray-500 mb-1 block">Heading</label>
                      <Input
                        value={section.heading}
                        onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm h-8"
                        placeholder="Section heading..."
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 mb-1 block">Body (Markup)</label>
                      <MarkupToolbar textareaId={`${idPrefix}-section-${idx}`} />
                      <Textarea
                        id={`${idPrefix}-section-${idx}`}
                        value={section.body}
                        onChange={(e) => updateSection(idx, 'body', e.target.value)}
                        className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm font-mono min-h-[160px] rounded-t-none border-t-0 resize-y"
                        placeholder="Write content using markup..."
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== Main Component =====
export function AdminWikiPage() {
  const [tab, setTab] = useState<Tab>('articles');
  const [mode, setMode] = useState<EditorMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [editLang, setEditLang] = useState<Lang>('en');

  // Data state (mock — in real app this would be API-driven)
  const [categories, setCategories] = useState<WikiCategory[]>([...initialCategories]);
  const [articles, setArticles] = useState<WikiArticle[]>([...initialArticles]);

  // Edit state
  const [editingArticle, setEditingArticle] = useState<WikiArticle | null>(null);
  const [editingCategory, setEditingCategory] = useState<WikiCategory | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Filtered articles
  const filteredArticles = useMemo(() => {
    if (!searchQuery.trim()) return articles;
    const q = searchQuery.toLowerCase();
    return articles.filter(
      (a) =>
        a.title.en.toLowerCase().includes(q) ||
        a.title.ru.toLowerCase().includes(q) ||
        a.slug.includes(q) ||
        a.tags.some((t) => t.includes(q))
    );
  }, [articles, searchQuery]);

  // Filtered categories
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const q = searchQuery.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.en.toLowerCase().includes(q) ||
        c.name.ru.toLowerCase().includes(q) ||
        c.id.includes(q)
    );
  }, [categories, searchQuery]);

  // ===== Article CRUD =====
  const startCreateArticle = () => {
    setEditingArticle({
      slug: '',
      categoryId: categories[0]?.id || '',
      title: { en: '', ru: '' },
      summary: { en: '', ru: '' },
      content: { en: [{ heading: 'Introduction', body: '' }], ru: [{ heading: 'Введение', body: '' }] },
      tags: [],
      lastUpdated: new Date().toISOString().slice(0, 10),
      views: 0,
      helpful: 0,
      relatedArticles: [],
    });
    setMode('create-article');
  };

  const startEditArticle = (article: WikiArticle) => {
    setEditingArticle({ ...article, content: { en: [...article.content.en.map(s => ({...s}))], ru: [...article.content.ru.map(s => ({...s}))] }, tags: [...article.tags], relatedArticles: [...(article.relatedArticles || [])] });
    setMode('edit-article');
  };

  const saveArticle = () => {
    if (!editingArticle) return;
    const updated = { ...editingArticle, lastUpdated: new Date().toISOString().slice(0, 10) };
    if (mode === 'create-article') {
      setArticles((prev) => [...prev, updated]);
    } else {
      setArticles((prev) => prev.map((a) => (a.slug === updated.slug ? updated : a)));
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
    setMode('list');
    setEditingArticle(null);
  };

  const deleteArticle = (slug: string) => {
    setArticles((prev) => prev.filter((a) => a.slug !== slug));
  };

  const duplicateArticle = (article: WikiArticle) => {
    const newSlug = `${article.slug}-copy-${Date.now().toString(36)}`;
    const copy: WikiArticle = {
      ...article,
      slug: newSlug,
      title: { en: `${article.title.en} (Copy)`, ru: `${article.title.ru} (Копия)` },
      content: { en: article.content.en.map(s => ({...s})), ru: article.content.ru.map(s => ({...s})) },
      tags: [...article.tags],
      relatedArticles: [...(article.relatedArticles || [])],
      views: 0,
      helpful: 0,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    setArticles((prev) => [...prev, copy]);
  };

  // ===== Category CRUD =====
  const startCreateCategory = () => {
    setEditingCategory({
      id: '',
      name: { en: '', ru: '' },
      icon: 'FileText',
      description: { en: '', ru: '' },
      color: '#06b6d4',
    });
    setMode('create-category');
  };

  const startEditCategory = (cat: WikiCategory) => {
    setEditingCategory({ ...cat });
    setMode('edit-category');
  };

  const saveCategory = () => {
    if (!editingCategory) return;
    if (mode === 'create-category') {
      setCategories((prev) => [...prev, editingCategory]);
    } else {
      setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? editingCategory : c)));
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
    setMode('list');
    setEditingCategory(null);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const backToList = () => {
    setMode('list');
    setEditingArticle(null);
    setEditingCategory(null);
  };

  // Tag editing helper
  const [tagInput, setTagInput] = useState('');
  const addTag = () => {
    if (!editingArticle || !tagInput.trim()) return;
    if (!editingArticle.tags.includes(tagInput.trim().toLowerCase())) {
      setEditingArticle({ ...editingArticle, tags: [...editingArticle.tags, tagInput.trim().toLowerCase()] });
    }
    setTagInput('');
  };

  // Related articles input
  const [relatedInput, setRelatedInput] = useState('');
  const addRelated = () => {
    if (!editingArticle || !relatedInput.trim()) return;
    const slug = relatedInput.trim();
    if (!editingArticle.relatedArticles?.includes(slug)) {
      setEditingArticle({ ...editingArticle, relatedArticles: [...(editingArticle.relatedArticles || []), slug] });
    }
    setRelatedInput('');
  };

  // Available icons for categories
  const iconOptions = ['Rocket', 'Plane', 'Route', 'DollarSign', 'Users', 'Briefcase', 'Building2', 'Brain', 'FileText', 'BookOpen', 'Star', 'Shield'];

  // ===== Render Article Editor =====
  const renderArticleEditor = () => {
    if (!editingArticle) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Editor Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={backToList} className="p-2 rounded-lg hover:bg-[#141927] text-gray-400 hover:text-white transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg text-white">
                {mode === 'create-article' ? 'New Article' : 'Edit Article'}
              </h2>
              <p className="text-xs text-gray-500">
                {editingArticle.slug || 'new-article'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <div className="flex bg-[#0c1018] border border-[#1a1f2e] rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setEditLang('en')}
                className={`px-3 py-1.5 text-xs transition-all ${editLang === 'en' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-white'}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setEditLang('ru')}
                className={`px-3 py-1.5 text-xs transition-all ${editLang === 'ru' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-white'}`}
              >
                RU
              </button>
            </div>
            <Button
              onClick={() => setShowPreview(!showPreview)}
              variant="outline"
              size="sm"
              className={`gap-1.5 ${showPreview ? 'border-purple-500/40 bg-purple-500/10 text-purple-400' : 'border-[#1a1f2e] text-gray-400'}`}
            >
              <Eye className="w-3.5 h-3.5" /> Preview
            </Button>
            <Button onClick={backToList} variant="outline" size="sm" className="border-[#1a1f2e] text-gray-400 gap-1.5">
              <X className="w-3.5 h-3.5" /> Cancel
            </Button>
            <Button onClick={saveArticle} size="sm" className="bg-cyan-600 hover:bg-cyan-500 text-white gap-1.5">
              <Save className="w-3.5 h-3.5" /> Save
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Editor (left 2/3) */}
          <div className="xl:col-span-2 space-y-5">
            {/* Title & Summary */}
            <Card className="bg-[#0c1018] border-[#1a1f2e] p-5 space-y-4">
              <h3 className="text-sm text-white flex items-center gap-2">
                <Type className="w-4 h-4 text-cyan-400" />
                Content ({editLang.toUpperCase()})
              </h3>

              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Title</label>
                <Input
                  value={editingArticle.title[editLang]}
                  onChange={(e) => setEditingArticle({
                    ...editingArticle,
                    title: { ...editingArticle.title, [editLang]: e.target.value },
                  })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white"
                  placeholder="Article title..."
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Summary</label>
                <Textarea
                  value={editingArticle.summary[editLang]}
                  onChange={(e) => setEditingArticle({
                    ...editingArticle,
                    summary: { ...editingArticle.summary, [editLang]: e.target.value },
                  })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm min-h-[60px] resize-y"
                  placeholder="Brief summary..."
                />
              </div>
            </Card>

            {/* Sections Editor */}
            <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
              <h3 className="text-sm text-white flex items-center gap-2 mb-4">
                <Layers className="w-4 h-4 text-purple-400" />
                Sections ({editLang.toUpperCase()})
              </h3>
              <SectionEditor
                sections={editingArticle.content[editLang]}
                onChange={(newSections) =>
                  setEditingArticle({
                    ...editingArticle,
                    content: { ...editingArticle.content, [editLang]: newSections },
                  })
                }
                lang={editLang}
                idPrefix={`article-${editLang}`}
              />
            </Card>

            {/* Markup Reference */}
            <Card className="bg-[#0c1018] border-[#1a1f2e] p-4">
              <h3 className="text-xs text-gray-400 mb-3">Markup Reference</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                {[
                  { syntax: '**bold**', desc: 'Bold text' },
                  { syntax: '*italic*', desc: 'Italic text' },
                  { syntax: '`code`', desc: 'Inline code' },
                  { syntax: '[[slug|display]]', desc: 'Wiki link' },
                  { syntax: '- item', desc: 'Bullet list' },
                  { syntax: '1. item', desc: 'Numbered list' },
                  { syntax: '{{tip|text}}', desc: 'Tip callout' },
                  { syntax: '{{info|text}}', desc: 'Info callout' },
                  { syntax: '{{warning|text}}', desc: 'Warning callout' },
                ].map((item) => (
                  <div key={item.syntax} className="flex items-center gap-2 bg-[#0a0d14] px-2 py-1.5 rounded border border-[#141927]">
                    <code className="text-cyan-300 font-mono text-[10px] truncate">{item.syntax}</code>
                    <span className="text-gray-600 hidden sm:inline">— {item.desc}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar (right 1/3) */}
          <div className="space-y-5">
            {/* Slug & Category */}
            <Card className="bg-[#0c1018] border-[#1a1f2e] p-5 space-y-4">
              <h3 className="text-sm text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                Properties
              </h3>

              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Slug (URL)</label>
                <Input
                  value={editingArticle.slug}
                  onChange={(e) => setEditingArticle({
                    ...editingArticle,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm font-mono"
                  placeholder="article-slug"
                  disabled={mode === 'edit-article'}
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Category</label>
                <select
                  value={editingArticle.categoryId}
                  onChange={(e) => setEditingArticle({ ...editingArticle, categoryId: e.target.value })}
                  className="w-full bg-[#0a0d14] border border-[#1a1f2e] text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500/50"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name.en} / {cat.name.ru}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Last Updated</label>
                <Input
                  type="date"
                  value={editingArticle.lastUpdated}
                  onChange={(e) => setEditingArticle({ ...editingArticle, lastUpdated: e.target.value })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm"
                />
              </div>
            </Card>

            {/* Tags */}
            <Card className="bg-[#0c1018] border-[#1a1f2e] p-5 space-y-3">
              <h3 className="text-sm text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-400" />
                Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {editingArticle.tags.map((tag) => (
                  <Badge key={tag} className="text-[10px] bg-white/5 text-gray-400 border border-white/10 gap-1 pr-1">
                    <Hash className="w-2.5 h-2.5" />
                    {tag}
                    <button
                      type="button"
                      onClick={() => setEditingArticle({ ...editingArticle, tags: editingArticle.tags.filter((t) => t !== tag) })}
                      className="ml-0.5 hover:text-red-400 transition-colors"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-1.5">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-xs h-7 flex-1"
                  placeholder="Add tag..."
                />
                <Button type="button" size="sm" variant="outline" onClick={addTag} className="h-7 px-2 border-[#1a1f2e] text-gray-400">
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            </Card>

            {/* Related Articles */}
            <Card className="bg-[#0c1018] border-[#1a1f2e] p-5 space-y-3">
              <h3 className="text-sm text-white flex items-center gap-2">
                <Link2 className="w-4 h-4 text-blue-400" />
                Related Articles
              </h3>
              <div className="space-y-1">
                {(editingArticle.relatedArticles || []).map((slug) => {
                  const relArticle = articles.find((a) => a.slug === slug);
                  return (
                    <div key={slug} className="flex items-center gap-2 bg-[#0a0d14] px-2.5 py-1.5 rounded border border-[#141927] text-xs">
                      <FileText className="w-3 h-3 text-gray-600 shrink-0" />
                      <span className="text-gray-300 flex-1 truncate">{relArticle?.title.en || slug}</span>
                      <button
                        type="button"
                        onClick={() => setEditingArticle({
                          ...editingArticle,
                          relatedArticles: (editingArticle.relatedArticles || []).filter((s) => s !== slug),
                        })}
                        className="text-gray-600 hover:text-red-400 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-1.5">
                <select
                  value={relatedInput}
                  onChange={(e) => setRelatedInput(e.target.value)}
                  className="flex-1 bg-[#0a0d14] border border-[#1a1f2e] text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="">Select article...</option>
                  {articles
                    .filter((a) => a.slug !== editingArticle.slug && !(editingArticle.relatedArticles || []).includes(a.slug))
                    .map((a) => (
                      <option key={a.slug} value={a.slug}>
                        {a.title.en}
                      </option>
                    ))}
                </select>
                <Button type="button" size="sm" variant="outline" onClick={addRelated} className="h-7 px-2 border-[#1a1f2e] text-gray-400">
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            </Card>

            {/* Stats (edit mode only) */}
            {mode === 'edit-article' && (
              <Card className="bg-[#0c1018] border-[#1a1f2e] p-5 space-y-3">
                <h3 className="text-sm text-white flex items-center gap-2">
                  <Eye className="w-4 h-4 text-gray-400" />
                  Stats
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center bg-[#0a0d14] rounded-lg p-3 border border-[#141927]">
                    <div className="text-lg text-white">{editingArticle.views.toLocaleString()}</div>
                    <div className="text-[10px] text-gray-600">Views</div>
                  </div>
                  <div className="text-center bg-[#0a0d14] rounded-lg p-3 border border-[#141927]">
                    <div className="text-lg text-white">{editingArticle.helpful.toLocaleString()}</div>
                    <div className="text-[10px] text-gray-600">Helpful</div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Live Preview Panel */}
        <AnimatePresence>
          {showPreview && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <Card className="bg-[#0c1018] border-purple-500/30 p-6">
                <div className="flex items-center gap-2 mb-5 pb-4 border-b border-[#1a1f2e]">
                  <Eye className="w-4 h-4 text-purple-400" />
                  <h3 className="text-sm text-white">Live Preview ({editLang.toUpperCase()})</h3>
                  <Badge className="text-[9px] bg-purple-500/10 text-purple-400 border border-purple-500/25 ml-auto">
                    {editingArticle.content[editLang].length} sections
                  </Badge>
                </div>

                {/* Preview Header */}
                <div className="max-w-3xl">
                  <div className="mb-6">
                    <h1 className="text-2xl text-white mb-2">
                      {editingArticle.title[editLang] || <span className="text-gray-600 italic">Untitled</span>}
                    </h1>
                    <p className="text-gray-400 text-sm mb-3">
                      {editingArticle.summary[editLang] || <span className="text-gray-600 italic">No summary</span>}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {editingArticle.tags.map((tag) => (
                        <Badge key={tag} className="text-[10px] bg-white/5 text-gray-500 border-white/10 border">
                          <Hash className="w-2.5 h-2.5 mr-0.5" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Preview Sections */}
                  <div className="space-y-6">
                    {editingArticle.content[editLang].map((section, i) => (
                      <div key={i}>
                        <h2 className="text-lg text-white mb-3 flex items-center gap-2">
                          <span className="w-1 h-5 bg-cyan-500 rounded-full" />
                          {section.heading || <span className="text-gray-600 italic">Untitled section</span>}
                        </h2>
                        {section.body ? (
                          <PreviewRichText text={section.body} />
                        ) : (
                          <p className="text-xs text-gray-600 italic">Empty section body</p>
                        )}
                      </div>
                    ))}
                    {editingArticle.content[editLang].length === 0 && (
                      <p className="text-sm text-gray-600 italic py-4">No sections yet. Add a section above to see the preview.</p>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  // ===== Render Category Editor =====
  const renderCategoryEditor = () => {
    if (!editingCategory) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={backToList} className="p-2 rounded-lg hover:bg-[#141927] text-gray-400 hover:text-white transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg text-white">
              {mode === 'create-category' ? 'New Category' : 'Edit Category'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={backToList} variant="outline" size="sm" className="border-[#1a1f2e] text-gray-400 gap-1.5">
              <X className="w-3.5 h-3.5" /> Cancel
            </Button>
            <Button onClick={saveCategory} size="sm" className="bg-cyan-600 hover:bg-cyan-500 text-white gap-1.5">
              <Save className="w-3.5 h-3.5" /> Save
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#0c1018] border-[#1a1f2e] p-5 space-y-4">
            <h3 className="text-sm text-white">General</h3>

            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">ID (slug)</label>
              <Input
                value={editingCategory.id}
                onChange={(e) => setEditingCategory({ ...editingCategory, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm font-mono"
                placeholder="category-id"
                disabled={mode === 'edit-category'}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Name (EN)</label>
                <Input
                  value={editingCategory.name.en}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: { ...editingCategory.name, en: e.target.value } })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm"
                  placeholder="English name"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Name (RU)</label>
                <Input
                  value={editingCategory.name.ru}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: { ...editingCategory.name, ru: e.target.value } })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm"
                  placeholder="Русское имя"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Description (EN)</label>
                <Textarea
                  value={editingCategory.description.en}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: { ...editingCategory.description, en: e.target.value } })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm min-h-[60px] resize-y"
                  placeholder="English description"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Description (RU)</label>
                <Textarea
                  value={editingCategory.description.ru}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: { ...editingCategory.description, ru: e.target.value } })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm min-h-[60px] resize-y"
                  placeholder="Описание на русском"
                />
              </div>
            </div>
          </Card>

          <Card className="bg-[#0c1018] border-[#1a1f2e] p-5 space-y-4">
            <h3 className="text-sm text-white">Appearance</h3>

            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">Icon</label>
              <div className="grid grid-cols-6 gap-1.5">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setEditingCategory({ ...editingCategory, icon })}
                    className={`p-2.5 rounded-lg border text-xs text-center transition-all ${
                      editingCategory.icon === icon
                        ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400'
                        : 'border-[#1a1f2e] text-gray-500 hover:text-white hover:border-white/20'
                    }`}
                  >
                    {icon.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={editingCategory.color}
                  onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
                  className="w-10 h-10 rounded-lg border border-[#1a1f2e] bg-transparent cursor-pointer"
                />
                <Input
                  value={editingCategory.color}
                  onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
                  className="bg-[#0a0d14] border-[#1a1f2e] text-white text-sm font-mono flex-1"
                  placeholder="#06b6d4"
                />
              </div>
            </div>

            {/* Preview */}
            <div>
              <label className="text-[10px] text-gray-500 mb-2 block">Preview</label>
              <div className="bg-[#0a0d14] border border-[#141927] rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center border"
                    style={{ backgroundColor: `${editingCategory.color}15`, borderColor: `${editingCategory.color}30` }}
                  >
                    <FolderOpen className="w-5 h-5" style={{ color: editingCategory.color }} />
                  </div>
                  <div>
                    <div className="text-white text-sm">{editingCategory.name.en || 'Category Name'}</div>
                    <div className="text-[10px] text-gray-500">{editingCategory.description.en || 'Category description'}</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </motion.div>
    );
  };

  // ===== Render Articles List =====
  const renderArticlesList = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">{filteredArticles.length} articles</span>
        <Button onClick={startCreateArticle} size="sm" className="bg-cyan-600 hover:bg-cyan-500 text-white gap-1.5">
          <Plus className="w-3.5 h-3.5" /> New Article
        </Button>
      </div>

      <div className="space-y-1.5">
        {filteredArticles.map((article) => {
          const category = categories.find((c) => c.id === article.categoryId);
          return (
            <div
              key={article.slug}
              className="flex items-center gap-3 px-4 py-3 bg-[#0c1018] border border-[#1a1f2e] rounded-xl hover:border-white/10 transition-all group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white text-sm truncate">{article.title.en}</span>
                  {category && (
                    <Badge
                      className="text-[9px] border shrink-0"
                      style={{
                        backgroundColor: `${category.color}15`,
                        color: category.color,
                        borderColor: `${category.color}30`,
                      }}
                    >
                      {category.name.en}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 text-[10px] text-gray-600">
                  <span className="font-mono text-gray-500">{article.slug}</span>
                  <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{article.lastUpdated}</span>
                  <span className="flex items-center gap-1"><Eye className="w-2.5 h-2.5" />{article.views.toLocaleString()}</span>
                  <span className="flex items-center gap-1"><ThumbsUp className="w-2.5 h-2.5" />{article.helpful}</span>
                  <span className="hidden sm:flex items-center gap-1">
                    <Layers className="w-2.5 h-2.5" />{article.content.en.length}s
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  onClick={() => startEditArticle(article)}
                  className="p-1.5 rounded-lg hover:bg-cyan-500/20 text-gray-500 hover:text-cyan-400 transition-all"
                  title="Edit"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => duplicateArticle(article)}
                  className="p-1.5 rounded-lg hover:bg-purple-500/20 text-gray-500 hover:text-purple-400 transition-all"
                  title="Duplicate"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteArticle(article.slug)}
                  className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-all"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
        {filteredArticles.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <FileText className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No articles found</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  // ===== Render Categories List =====
  const renderCategoriesList = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">{filteredCategories.length} categories</span>
        <Button onClick={startCreateCategory} size="sm" className="bg-cyan-600 hover:bg-cyan-500 text-white gap-1.5">
          <Plus className="w-3.5 h-3.5" /> New Category
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredCategories.map((cat) => {
          const articleCount = articles.filter((a) => a.categoryId === cat.id).length;
          return (
            <Card
              key={cat.id}
              className="bg-[#0c1018] border-[#1a1f2e] hover:border-white/10 transition-all group overflow-hidden"
            >
              <div className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0"
                    style={{ backgroundColor: `${cat.color}15`, borderColor: `${cat.color}30` }}
                  >
                    <FolderOpen className="w-5 h-5" style={{ color: cat.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm truncate">{cat.name.en}</div>
                    <div className="text-[10px] text-gray-500 truncate">{cat.name.ru}</div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      onClick={() => startEditCategory(cat)}
                      className="p-1.5 rounded-lg hover:bg-cyan-500/20 text-gray-500 hover:text-cyan-400 transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-gray-500 mb-3 line-clamp-2">{cat.description.en}</p>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-gray-600 font-mono">id: {cat.id}</span>
                  <span className="text-gray-500">{articleCount} articles</span>
                </div>
              </div>
            </Card>
          );
        })}
        {filteredCategories.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-600">
            <FolderOpen className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No categories found</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  // ===== Main Render =====
  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Saved Notice */}
      <AnimatePresence>
        {savedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-sm shadow-2xl"
          >
            <Check className="w-4 h-4" />
            Saved successfully
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header — only show in list mode */}
      {mode === 'list' && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500/20 to-cyan-500/20 border border-teal-500/30 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h1 className="text-lg text-white">Wiki Management</h1>
              <p className="text-xs text-gray-500">
                {articles.length} articles in {categories.length} categories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-[#0c1018] border-[#1a1f2e] text-white text-sm w-full sm:w-[240px]"
                placeholder="Search..."
              />
            </div>

            {/* Tabs */}
            <div className="flex bg-[#0c1018] border border-[#1a1f2e] rounded-lg overflow-hidden shrink-0">
              <button
                onClick={() => setTab('articles')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs transition-all ${
                  tab === 'articles' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Articles
              </button>
              <button
                onClick={() => setTab('categories')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs transition-all ${
                  tab === 'categories' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-white'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                Categories
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {mode === 'list' && tab === 'articles' && renderArticlesList()}
      {mode === 'list' && tab === 'categories' && renderCategoriesList()}
      {(mode === 'edit-article' || mode === 'create-article') && renderArticleEditor()}
      {(mode === 'edit-category' || mode === 'create-category') && renderCategoryEditor()}
    </div>
  );
}