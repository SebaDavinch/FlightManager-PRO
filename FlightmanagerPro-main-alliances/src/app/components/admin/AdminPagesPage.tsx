import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { usePages, type SitePage, type PageStatus } from '../../contexts/PagesContext';
import { toast } from 'sonner';
import {
  FileText,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  X,
  Save,
  Globe,
  Navigation,
  PanelBottom,
  Settings2,
  ScrollText,
  Headphones,
  Heart,
  LayoutDashboard,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  AlertTriangle,
  Archive,
  MoreVertical,
  Grip,
  Lock,
  Unlock,
  ChevronDown,
  ChevronRight,
  Hash,
  Type,
  AlignLeft,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

// ===== Icon map for display =====
const iconMap: Record<string, React.ReactNode> = {
  ScrollText: <ScrollText className="w-4 h-4" />,
  Headphones: <Headphones className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  FileText: <FileText className="w-4 h-4" />,
  Globe: <Globe className="w-4 h-4" />,
  LayoutDashboard: <LayoutDashboard className="w-4 h-4" />,
};

const iconOptions = ['ScrollText', 'Headphones', 'Heart', 'FileText', 'Globe', 'LayoutDashboard'];

const statusConfig: Record<PageStatus, { label: string; color: string; icon: React.ReactNode }> = {
  published: { label: 'Published', color: 'emerald', icon: <CheckCircle2 className="w-3 h-3" /> },
  draft: { label: 'Draft', color: 'amber', icon: <Edit3 className="w-3 h-3" /> },
  archived: { label: 'Archived', color: 'gray', icon: <Archive className="w-3 h-3" /> },
};

// ===== Create / Edit dialog =====

interface PageFormData {
  title: string;
  slug: string;
  description: string;
  icon: string;
  status: PageStatus;
  showInNavbar: boolean;
  showInFooter: boolean;
  navbarOrder: number;
  footerOrder: number;
}

function PageFormDialog({
  page,
  onSave,
  onCancel,
}: {
  page?: SitePage;
  onSave: (data: PageFormData) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<PageFormData>({
    title: page?.title || '',
    slug: page?.slug || '',
    description: page?.description || '',
    icon: page?.icon || 'FileText',
    status: page?.status || 'draft',
    showInNavbar: page?.showInNavbar ?? false,
    showInFooter: page?.showInFooter ?? false,
    navbarOrder: page?.navbarOrder ?? 10,
    footerOrder: page?.footerOrder ?? 10,
  });

  const autoSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40);

  const isEditing = !!page;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="w-full max-w-lg bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl overflow-hidden"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#1a1f2e] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400">
              {isEditing ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-white font-semibold">
                {isEditing ? 'Edit Page' : 'Create New Page'}
              </h2>
              <p className="text-xs text-gray-500">
                {isEditing ? `Editing "${page.title}"` : 'Add a new public page to the site'}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1.5">
              <Type className="w-3 h-3" /> Title
            </label>
            <Input
              value={form.title}
              onChange={(e) => {
                setForm((f) => ({
                  ...f,
                  title: e.target.value,
                  ...(isEditing ? {} : { slug: autoSlug(e.target.value) }),
                }));
              }}
              placeholder="Page Title"
              className="bg-[#0a0d14] border-[#1e2538] text-white"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1.5">
              <Hash className="w-3 h-3" /> URL Slug
              {page?.isSystem && (
                <Badge className="bg-red-500/10 text-red-400 border-red-500/20 border text-[9px] ml-1">
                  <Lock className="w-2.5 h-2.5 mr-0.5" /> System
                </Badge>
              )}
            </label>
            <div className="flex items-center gap-0">
              <div className="bg-[#141927] border border-r-0 border-[#1e2538] rounded-l-md px-3 py-1.5 text-xs text-gray-500 h-9 flex items-center">
                /
              </div>
              <Input
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))
                }
                placeholder="page-slug"
                disabled={page?.isSystem}
                className="bg-[#0a0d14] border-[#1e2538] text-white rounded-l-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1.5">
              <AlignLeft className="w-3 h-3" /> Description
            </label>
            <Input
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Brief description"
              className="bg-[#0a0d14] border-[#1e2538] text-white"
            />
          </div>

          {/* Icon selector */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Icon</label>
            <div className="flex items-center gap-2 flex-wrap">
              {iconOptions.map((ico) => (
                <button
                  key={ico}
                  onClick={() => setForm((f) => ({ ...f, icon: ico }))}
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all ${
                    form.icon === ico
                      ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400'
                      : 'border-[#1e2538] bg-[#0a0d14] text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {iconMap[ico]}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Status</label>
            <div className="flex items-center gap-2">
              {(['published', 'draft', 'archived'] as PageStatus[]).map((s) => {
                const cfg = statusConfig[s];
                return (
                  <button
                    key={s}
                    onClick={() => setForm((f) => ({ ...f, status: s }))}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-all ${
                      form.status === s
                        ? `border-${cfg.color}-500/40 bg-${cfg.color}-500/10 text-${cfg.color}-400`
                        : 'border-[#1e2538] bg-[#0a0d14] text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {cfg.icon}
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation toggles */}
          <div className="grid grid-cols-2 gap-4">
            {/* Navbar */}
            <div className="bg-[#0a0d14] border border-[#1e2538] rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-xs text-gray-300">Navbar</span>
                </div>
                <button
                  onClick={() => setForm((f) => ({ ...f, showInNavbar: !f.showInNavbar }))}
                  className="text-gray-500 hover:text-white"
                >
                  {form.showInNavbar ? (
                    <ToggleRight className="w-6 h-6 text-cyan-400" />
                  ) : (
                    <ToggleLeft className="w-6 h-6" />
                  )}
                </button>
              </div>
              {form.showInNavbar && (
                <div>
                  <label className="text-[10px] text-gray-500">Order</label>
                  <Input
                    type="number"
                    value={form.navbarOrder}
                    onChange={(e) => setForm((f) => ({ ...f, navbarOrder: Number(e.target.value) }))}
                    className="bg-[#060910] border-[#1e2538] text-white h-7 text-xs mt-0.5"
                  />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-[#0a0d14] border border-[#1e2538] rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <PanelBottom className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-xs text-gray-300">Footer</span>
                </div>
                <button
                  onClick={() => setForm((f) => ({ ...f, showInFooter: !f.showInFooter }))}
                  className="text-gray-500 hover:text-white"
                >
                  {form.showInFooter ? (
                    <ToggleRight className="w-6 h-6 text-cyan-400" />
                  ) : (
                    <ToggleLeft className="w-6 h-6" />
                  )}
                </button>
              </div>
              {form.showInFooter && (
                <div>
                  <label className="text-[10px] text-gray-500">Order</label>
                  <Input
                    type="number"
                    value={form.footerOrder}
                    onChange={(e) => setForm((f) => ({ ...f, footerOrder: Number(e.target.value) }))}
                    className="bg-[#060910] border-[#1e2538] text-white h-7 text-xs mt-0.5"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#1a1f2e] flex items-center justify-end gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-gray-400 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => {
              if (!form.title.trim() || !form.slug.trim()) {
                toast.error('Title and slug are required');
                return;
              }
              onSave(form);
            }}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            {isEditing ? 'Save Changes' : 'Create Page'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ===== Content Editor Dialog (simplified block editor for rules/faq/tiers/discord) =====

function ContentEditorDialog({
  page,
  onClose,
}: {
  page: SitePage;
  onClose: () => void;
}) {
  const { updateBlock, addBlock, removeBlock } = usePages();
  const [editingBlock, setEditingBlock] = useState<string | null>(null);
  const [editJson, setEditJson] = useState('');

  const handleEditBlock = (blockId: string) => {
    const block = page.blocks.find((b) => b.id === blockId);
    if (!block) return;
    setEditingBlock(blockId);
    setEditJson(JSON.stringify(block.data, null, 2));
  };

  const handleSaveBlock = () => {
    if (!editingBlock) return;
    try {
      const parsed = JSON.parse(editJson);
      updateBlock(page.id, editingBlock, parsed);
      setEditingBlock(null);
      toast.success('Block updated');
    } catch {
      toast.error('Invalid JSON');
    }
  };

  const blockTypeLabels: Record<string, { label: string; color: string }> = {
    hero: { label: 'Hero', color: 'cyan' },
    text: { label: 'Text', color: 'gray' },
    rules: { label: 'Rules', color: 'blue' },
    faq: { label: 'FAQ', color: 'amber' },
    cta: { label: 'CTA', color: 'purple' },
    cards: { label: 'Cards', color: 'emerald' },
    alert: { label: 'Alert', color: 'red' },
    discord: { label: 'Discord', color: 'indigo' },
    tiers: { label: 'Tiers', color: 'orange' },
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-2xl bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#1a1f2e] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
              <Settings2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-white font-semibold">Content Editor</h2>
              <p className="text-xs text-gray-500">{page.title} — {page.blocks.length} blocks</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Blocks */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {page.blocks.length === 0 && (
            <div className="text-center py-10 text-gray-600">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No content blocks yet</p>
            </div>
          )}

          {page.blocks
            .sort((a, b) => a.order - b.order)
            .map((block, idx) => {
              const cfg = blockTypeLabels[block.type] || { label: block.type, color: 'gray' };
              const isEditing = editingBlock === block.id;

              return (
                <div key={block.id}>
                  <Card className="bg-[#0a0d14] border-[#1a1f2e] overflow-hidden">
                    {/* Block header */}
                    <div className="p-4 flex items-center gap-3">
                      <div className="text-gray-600">
                        <Grip className="w-4 h-4" />
                      </div>
                      <Badge className={`bg-${cfg.color}-500/10 text-${cfg.color}-400 border-${cfg.color}-500/20 border text-[10px]`}>
                        {cfg.label}
                      </Badge>
                      <span className="text-xs text-gray-500">Block #{idx + 1}</span>
                      <div className="ml-auto flex items-center gap-1">
                        <button
                          onClick={() => (isEditing ? setEditingBlock(null) : handleEditBlock(block.id))}
                          className={`p-1.5 rounded-lg transition-all ${
                            isEditing
                              ? 'bg-cyan-500/10 text-cyan-400'
                              : 'text-gray-600 hover:text-gray-300 hover:bg-white/5'
                          }`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            removeBlock(page.id, block.id);
                            toast.success('Block removed');
                          }}
                          className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* JSON editor */}
                    {isEditing && (
                      <div className="border-t border-[#1a1f2e] p-4">
                        <textarea
                          value={editJson}
                          onChange={(e) => setEditJson(e.target.value)}
                          className="w-full h-48 bg-[#060910] border border-[#1e2538] rounded-lg p-3 text-xs text-gray-300 font-mono resize-y focus:outline-none focus:border-cyan-500/30"
                          spellCheck={false}
                        />
                        <div className="flex justify-end gap-2 mt-3">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingBlock(null)}
                            className="text-gray-400 text-xs"
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={handleSaveBlock}
                            className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs gap-1"
                          >
                            <Save className="w-3 h-3" />
                            Save Block
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Preview summary */}
                    {!isEditing && (
                      <div className="px-4 pb-3">
                        <p className="text-[11px] text-gray-600 truncate">
                          {block.type === 'rules' && `${block.data.sections?.length || 0} sections`}
                          {block.type === 'faq' && `${block.data.items?.length || 0} questions`}
                          {block.type === 'tiers' && `${block.data.platform} — ${block.data.tiers?.length || 0} tiers`}
                          {block.type === 'discord' && `Discord invite: ${block.data.inviteUrl || 'not set'}`}
                          {block.type === 'alert' && (block.data.title || 'Alert')}
                          {block.type === 'text' && (block.data.text?.slice(0, 80) || 'Empty text block')}
                          {block.type === 'hero' && (block.data.title || 'Hero block')}
                          {block.type === 'cta' && (block.data.title || 'CTA block')}
                          {block.type === 'cards' && `${block.data.items?.length || 0} cards`}
                        </p>
                      </div>
                    )}
                  </Card>
                </div>
              );
            })}
        </div>

        {/* Add block */}
        <div className="p-5 border-t border-[#1a1f2e] shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-500 mr-1">Add block:</span>
            {Object.entries(blockTypeLabels).map(([type, cfg]) => (
              <button
                key={type}
                onClick={() => {
                  addBlock(page.id, { type: type as any, data: {} });
                  toast.success(`${cfg.label} block added`);
                }}
                className={`px-2.5 py-1 rounded-lg border border-[#1e2538] bg-[#0a0d14] text-[11px] text-gray-500 hover:text-${cfg.color}-400 hover:border-${cfg.color}-500/30 transition-all`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ===== Main Component =====

export function AdminPagesPage() {
  const { pages, createPage, updatePage, deletePage, duplicatePage } = usePages();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPage, setEditingPage] = useState<SitePage | null>(null);
  const [contentPage, setContentPage] = useState<SitePage | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | PageStatus>('all');

  const filteredPages = pages.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase()) && !p.slug.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleCreate = (data: PageFormData) => {
    const existing = pages.find((p) => p.slug === data.slug);
    if (existing) {
      toast.error('A page with this slug already exists');
      return;
    }
    createPage({
      ...data,
      isSystem: false,
      blocks: [],
    });
    setShowForm(false);
    toast.success('Page created');
  };

  const handleEdit = (data: PageFormData) => {
    if (!editingPage) return;
    const conflict = pages.find((p) => p.slug === data.slug && p.id !== editingPage.id);
    if (conflict) {
      toast.error('A page with this slug already exists');
      return;
    }
    updatePage(editingPage.id, data);
    setEditingPage(null);
    toast.success('Page updated');
  };

  const handleDelete = (id: string) => {
    const ok = deletePage(id);
    if (ok) {
      toast.success('Page deleted');
    } else {
      toast.error('System pages cannot be deleted');
    }
    setConfirmDelete(null);
  };

  const handleDuplicate = (id: string) => {
    const dup = duplicatePage(id);
    if (dup) {
      toast.success(`Duplicated as "${dup.title}"`);
    }
  };

  const handleToggleStatus = (page: SitePage) => {
    const next: PageStatus = page.status === 'published' ? 'draft' : 'published';
    updatePage(page.id, { status: next });
    toast.success(`Page ${next === 'published' ? 'published' : 'unpublished'}`);
  };

  const counts = {
    all: pages.length,
    published: pages.filter((p) => p.status === 'published').length,
    draft: pages.filter((p) => p.status === 'draft').length,
    archived: pages.filter((p) => p.status === 'archived').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Pages Manager</h2>
          <p className="text-sm text-gray-500 mt-1">
            Create, edit, and manage public pages. Control navbar & footer visibility.
          </p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5"
        >
          <Plus className="w-4 h-4" />
          New Page
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {([['all', 'All Pages', 'cyan'], ['published', 'Published', 'emerald'], ['draft', 'Drafts', 'amber'], ['archived', 'Archived', 'gray']] as const).map(
          ([key, label, color]) => (
            <Card
              key={key}
              onClick={() => setStatusFilter(key as any)}
              className={`p-4 cursor-pointer transition-all ${
                statusFilter === key
                  ? `bg-${color}-500/10 border-${color}-500/30`
                  : 'bg-[#0c1018]/80 border-[#1a1f2e] hover:border-[#2a3148]'
              }`}
            >
              <div className={`text-2xl font-bold ${statusFilter === key ? `text-${color}-400` : 'text-white'}`}>
                {counts[key]}
              </div>
              <div className="text-xs text-gray-500">{label}</div>
            </Card>
          ),
        )}
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pages..."
            className="pl-10 bg-[#0c1018] border-[#1e2538] text-white"
          />
        </div>
      </div>

      {/* Pages list */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredPages.map((page) => {
            const sCfg = statusConfig[page.status];

            return (
              <motion.div
                key={page.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card className="bg-[#0c1018]/80 border-[#1a1f2e] hover:border-[#2a3148] transition-all">
                  <div className="p-4 sm:p-5 flex items-center gap-4">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-xl bg-[#141927] border border-[#1e2538] flex items-center justify-center text-gray-400 shrink-0">
                      {iconMap[page.icon] || <FileText className="w-4 h-4" />}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-white font-semibold text-sm">{page.title}</span>
                        {page.isSystem && (
                          <Badge className="bg-red-500/10 text-red-400 border-red-500/20 border text-[9px]">
                            <Lock className="w-2.5 h-2.5 mr-0.5" /> System
                          </Badge>
                        )}
                        <Badge className={`bg-${sCfg.color}-500/10 text-${sCfg.color}-400 border-${sCfg.color}-500/20 border text-[9px] gap-0.5`}>
                          {sCfg.icon}
                          {sCfg.label}
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-600 flex items-center gap-3 flex-wrap">
                        <span className="font-mono text-gray-500">/{page.slug}</span>
                        <span>{page.blocks.length} blocks</span>
                        {page.showInNavbar && (
                          <span className="flex items-center gap-1 text-blue-400/60">
                            <Navigation className="w-3 h-3" /> Navbar
                          </span>
                        )}
                        {page.showInFooter && (
                          <span className="flex items-center gap-1 text-purple-400/60">
                            <PanelBottom className="w-3 h-3" /> Footer
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleToggleStatus(page)}
                        className="p-2 rounded-lg text-gray-600 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all"
                        title={page.status === 'published' ? 'Unpublish' : 'Publish'}
                      >
                        {page.status === 'published' ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => setContentPage(page)}
                        className="p-2 rounded-lg text-gray-600 hover:text-purple-400 hover:bg-purple-500/10 transition-all"
                        title="Edit Content"
                      >
                        <Settings2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingPage(page)}
                        className="p-2 rounded-lg text-gray-600 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all"
                        title="Edit Settings"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDuplicate(page.id)}
                        className="p-2 rounded-lg text-gray-600 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                        title="Duplicate"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      {!page.isSystem && (
                        <button
                          onClick={() => setConfirmDelete(page.id)}
                          className="p-2 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <a
                        href={`/${page.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg text-gray-600 hover:text-white hover:bg-white/5 transition-all"
                        title="Open in new tab"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredPages.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No pages found</p>
          </div>
        )}
      </div>

      {/* ===== Dialogs ===== */}
      <AnimatePresence>
        {showForm && (
          <PageFormDialog
            onSave={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        )}

        {editingPage && (
          <PageFormDialog
            page={editingPage}
            onSave={handleEdit}
            onCancel={() => setEditingPage(null)}
          />
        )}

        {contentPage && (
          <ContentEditorDialog
            page={contentPage}
            onClose={() => {
              // refresh from context
              setContentPage(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              className="w-full max-w-sm bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl p-6"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Delete Page?</h3>
                  <p className="text-xs text-gray-500">This action cannot be undone</p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmDelete(null)}
                  className="text-gray-400"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleDelete(confirmDelete)}
                  className="bg-red-600 hover:bg-red-500 text-white gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
