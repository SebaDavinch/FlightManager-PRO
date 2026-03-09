import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

// ===== Types =====

export type PageBlockType =
  | 'hero'
  | 'text'
  | 'rules'
  | 'faq'
  | 'cta'
  | 'cards'
  | 'alert'
  | 'discord'
  | 'tiers';

export interface PageBlock {
  id: string;
  type: PageBlockType;
  data: Record<string, any>;
  order: number;
}

export type PageStatus = 'published' | 'draft' | 'archived';

export interface SitePage {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  status: PageStatus;
  showInNavbar: boolean;
  showInFooter: boolean;
  navbarOrder: number;
  footerOrder: number;
  isSystem: boolean; // system pages can't be deleted (rules, support, donate)
  blocks: PageBlock[];
  createdAt: string;
  updatedAt: string;
}

// ===== Default data =====

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const defaultPages: SitePage[] = [
  {
    id: 'page-rules',
    slug: 'rules',
    title: 'Game Rules',
    description: 'Community rules and guidelines for Flight Manager: PRO',
    icon: 'ScrollText',
    status: 'published',
    showInNavbar: true,
    showInFooter: true,
    navbarOrder: 3,
    footerOrder: 2,
    isSystem: true,
    blocks: [
      {
        id: 'b1',
        type: 'alert',
        order: 0,
        data: {
          variant: 'warning',
          title: 'Important',
          text: 'By playing Flight Manager: PRO you agree to follow these rules. Violations may result in warnings, temporary suspensions, or permanent bans.',
        },
      },
      {
        id: 'b2',
        type: 'rules',
        order: 1,
        data: {
          sections: [
            {
              id: 'general',
              title: 'General Rules',
              icon: 'Shield',
              color: 'cyan',
              rules: [
                { text: 'Respect all players. Harassment, hate speech, discrimination, and toxicity will not be tolerated.', severity: 'critical' },
                { text: 'Use appropriate language in all public chats, airline names, and IATA/ICAO codes.', severity: 'info' },
                { text: 'Do not impersonate other players, real airlines, or game administrators.', severity: 'info' },
                { text: 'One account per player. Multi-accounting is strictly prohibited and will result in a ban.', severity: 'critical' },
                { text: 'Do not share your account credentials with anyone.', severity: 'info' },
                { text: 'Report bugs through proper channels (Discord). Do not exploit them.', severity: 'warning' },
              ],
            },
            {
              id: 'gameplay',
              title: 'Gameplay Rules',
              icon: 'Plane',
              color: 'blue',
              rules: [
                { text: 'Play fair. Using exploits, bugs, or third-party tools to gain an unfair advantage is prohibited.', severity: 'critical' },
                { text: 'Route dumping (setting unrealistically low prices to force competitors out) is not allowed.', severity: 'warning' },
                { text: 'Do not create airlines solely to funnel money or resources to your main airline.', severity: 'info' },
                { text: "Alliances must operate within the game's intended mechanics. No collusion to manipulate markets.", severity: 'info' },
                { text: 'Respect the in-game economy. Attempts to manipulate prices or markets will be investigated.', severity: 'info' },
              ],
            },
            {
              id: 'alliances',
              title: 'Alliance & Competition',
              icon: 'Users',
              color: 'purple',
              rules: [
                { text: 'Alliance names and descriptions must follow the same conduct rules as airline names.', severity: 'info' },
                { text: "Alliance leaders are responsible for their members' behavior within the alliance.", severity: 'info' },
                { text: 'Coordinate fairly. Secret agreements between alliances to dominate regions are discouraged.', severity: 'warning' },
                { text: 'Healthy competition is encouraged! Compete fiercely but fairly.', severity: 'info' },
              ],
            },
            {
              id: 'trading',
              title: 'Trading & Economy',
              icon: 'Banknote',
              color: 'emerald',
              rules: [
                { text: 'Real-money trading (RMT) of in-game assets, accounts, or currency is strictly prohibited.', severity: 'critical' },
                { text: 'Do not attempt to manipulate the in-game stock market or fuel prices.', severity: 'info' },
                { text: 'Aircraft leasing agreements must be honored once accepted by both parties.', severity: 'info' },
                { text: 'Slot trading and airport gate manipulation are monitored by admins.', severity: 'info' },
              ],
            },
            {
              id: 'communication',
              title: 'Communication',
              icon: 'MessageSquareWarning',
              color: 'orange',
              rules: [
                { text: 'Keep in-game chat and Discord discussions civil and constructive.', severity: 'info' },
                { text: 'No spamming, flooding, or advertising in any communication channels.', severity: 'info' },
                { text: 'Constructive feedback is always welcome. Destructive criticism is not.', severity: 'info' },
                { text: 'Do not share personal information of other players without their consent.', severity: 'warning' },
              ],
            },
            {
              id: 'moderation',
              title: 'Moderation & Enforcement',
              icon: 'Scale',
              color: 'red',
              rules: [
                { text: 'Admins and moderators have final say in rule interpretation and enforcement.', severity: 'info' },
                { text: 'Punishments range from warnings to temporary bans to permanent bans depending on severity.', severity: 'info' },
                { text: 'You may appeal a ban through Discord by contacting a moderator directly.', severity: 'info' },
                { text: 'False reports or abuse of the reporting system will result in action against the reporter.', severity: 'warning' },
                { text: 'Rules may be updated at any time. Players will be notified of significant changes.', severity: 'info' },
              ],
            },
          ],
        },
      },
    ],
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-28T00:00:00Z',
  },
  {
    id: 'page-support',
    slug: 'support',
    title: 'Player Support',
    description: 'All support is provided through our Discord community',
    icon: 'Headphones',
    status: 'published',
    showInNavbar: true,
    showInFooter: true,
    navbarOrder: 4,
    footerOrder: 3,
    isSystem: true,
    blocks: [
      {
        id: 's1',
        type: 'discord',
        order: 0,
        data: {
          inviteUrl: 'https://discord.gg/fmpro',
          memberCount: '3,200+',
          channels: [
            { name: '#support', desc: 'General support questions, account issues, and gameplay help.', icon: 'Headphones', color: 'cyan' },
            { name: '#bug-reports', desc: 'Report bugs with detailed descriptions and screenshots.', icon: 'Bug', color: 'red' },
            { name: '#suggestions', desc: 'Share your ideas for new features and improvements.', icon: 'Lightbulb', color: 'amber' },
            { name: '#general-chat', desc: 'Chat with other players, share strategies and have fun.', icon: 'MessageCircle', color: 'green' },
          ],
        },
      },
      {
        id: 's2',
        type: 'faq',
        order: 1,
        data: {
          items: [
            { q: 'How do I get help with my account?', a: 'Join our Discord server and post in the #support channel.' },
            { q: 'I found a bug. Where do I report it?', a: 'Head to the #bug-reports channel on Discord.' },
            { q: 'Can I suggest new features?', a: 'Absolutely! Use the #suggestions channel on Discord.' },
            { q: 'What are the typical response times?', a: 'Most questions are answered within a few hours.' },
            { q: 'Is there email support?', a: 'Currently, all support is handled through Discord.' },
            { q: 'How do I appeal a ban?', a: 'Contact a moderator directly on Discord via DM.' },
          ],
        },
      },
    ],
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-28T00:00:00Z',
  },
  {
    id: 'page-donate',
    slug: 'donate',
    title: 'Support Us',
    description: 'Support the development of Flight Manager: PRO',
    icon: 'Heart',
    status: 'published',
    showInNavbar: true,
    showInFooter: true,
    navbarOrder: 5,
    footerOrder: 4,
    isSystem: true,
    blocks: [
      {
        id: 'd1',
        type: 'tiers',
        order: 0,
        data: {
          platform: 'patreon',
          label: 'Patreon',
          subtitle: 'International payments (USD)',
          url: 'https://patreon.com/fmpro',
          color: '#FF424D',
          tiers: [
            { name: 'Supporter', price: '$3/mo', color: 'cyan', perks: ['Supporter role on Discord', 'Access to dev update previews', 'Name in game credits', 'Early access to patch notes'] },
            { name: 'Pilot', price: '$7/mo', color: 'blue', popular: true, perks: ['All Supporter perks', 'Exclusive Pilot Discord channel', 'Vote on upcoming features', 'Monthly Q&A with developers', 'Exclusive in-game badge'] },
            { name: 'Captain', price: '$15/mo', color: 'amber', perks: ['All Pilot perks', 'Beta access to new features', 'Custom airline livery request', 'Direct feedback line to devs', 'Captain role on Discord', 'Priority bug fix reports'] },
          ],
        },
      },
      {
        id: 'd2',
        type: 'tiers',
        order: 1,
        data: {
          platform: 'boosty',
          label: 'Boosty',
          subtitle: 'Payments for Russia & CIS (RUB)',
          url: 'https://boosty.to/fmpro',
          color: '#F15F2C',
          tiers: [
            { name: 'Fan', price: '199 RUB/mo', color: 'orange', perks: ['Supporter role on Discord', 'Access to dev previews', 'Name in credits', 'Early patch notes access'] },
            { name: 'Aviator', price: '499 RUB/mo', color: 'purple', popular: true, perks: ['All Fan perks', 'Exclusive Discord channel', 'Feature voting rights', 'Monthly dev Q&A', 'In-game badge'] },
            { name: 'Commander', price: '999 RUB/mo', color: 'emerald', perks: ['All Aviator perks', 'Early beta access', 'Custom livery request', 'Direct dev contact', 'Commander Discord role', 'Priority support'] },
          ],
        },
      },
    ],
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-28T00:00:00Z',
  },
];

// ===== Context =====

interface PagesContextType {
  pages: SitePage[];
  getPage: (slug: string) => SitePage | undefined;
  getNavbarPages: () => SitePage[];
  getFooterPages: () => SitePage[];
  createPage: (page: Omit<SitePage, 'id' | 'createdAt' | 'updatedAt'>) => SitePage;
  updatePage: (id: string, updates: Partial<SitePage>) => void;
  deletePage: (id: string) => boolean;
  duplicatePage: (id: string) => SitePage | null;
  addBlock: (pageId: string, block: Omit<PageBlock, 'id' | 'order'>) => void;
  updateBlock: (pageId: string, blockId: string, data: Record<string, any>) => void;
  removeBlock: (pageId: string, blockId: string) => void;
  reorderBlocks: (pageId: string, blockIds: string[]) => void;
}

const PagesContext = createContext<PagesContextType | null>(null);

export function PagesProvider({ children }: { children: ReactNode }) {
  const [pages, setPages] = useState<SitePage[]>(() => {
    try {
      const saved = localStorage.getItem('fmpro_pages');
      if (saved) return JSON.parse(saved);
    } catch {}
    return defaultPages;
  });

  const persist = useCallback((next: SitePage[]) => {
    setPages(next);
    localStorage.setItem('fmpro_pages', JSON.stringify(next));
  }, []);

  const getPage = useCallback((slug: string) => pages.find((p) => p.slug === slug), [pages]);

  const getNavbarPages = useCallback(
    () =>
      pages
        .filter((p) => p.showInNavbar && p.status === 'published')
        .sort((a, b) => a.navbarOrder - b.navbarOrder),
    [pages],
  );

  const getFooterPages = useCallback(
    () =>
      pages
        .filter((p) => p.showInFooter && p.status === 'published')
        .sort((a, b) => a.footerOrder - b.footerOrder),
    [pages],
  );

  const createPage = useCallback(
    (page: Omit<SitePage, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newPage: SitePage = {
        ...page,
        id: `page-${uid()}`,
        createdAt: now,
        updatedAt: now,
      };
      persist([...pages, newPage]);
      return newPage;
    },
    [pages, persist],
  );

  const updatePage = useCallback(
    (id: string, updates: Partial<SitePage>) => {
      persist(
        pages.map((p) =>
          p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p,
        ),
      );
    },
    [pages, persist],
  );

  const deletePage = useCallback(
    (id: string) => {
      const page = pages.find((p) => p.id === id);
      if (!page || page.isSystem) return false;
      persist(pages.filter((p) => p.id !== id));
      return true;
    },
    [pages, persist],
  );

  const duplicatePage = useCallback(
    (id: string) => {
      const page = pages.find((p) => p.id === id);
      if (!page) return null;
      const now = new Date().toISOString();
      const dup: SitePage = {
        ...page,
        id: `page-${uid()}`,
        slug: `${page.slug}-copy-${uid().slice(0, 4)}`,
        title: `${page.title} (Copy)`,
        isSystem: false,
        status: 'draft',
        showInNavbar: false,
        showInFooter: false,
        blocks: page.blocks.map((b) => ({ ...b, id: uid() })),
        createdAt: now,
        updatedAt: now,
      };
      persist([...pages, dup]);
      return dup;
    },
    [pages, persist],
  );

  const addBlock = useCallback(
    (pageId: string, block: Omit<PageBlock, 'id' | 'order'>) => {
      persist(
        pages.map((p) => {
          if (p.id !== pageId) return p;
          const newBlock: PageBlock = {
            ...block,
            id: uid(),
            order: p.blocks.length,
          };
          return { ...p, blocks: [...p.blocks, newBlock], updatedAt: new Date().toISOString() };
        }),
      );
    },
    [pages, persist],
  );

  const updateBlock = useCallback(
    (pageId: string, blockId: string, data: Record<string, any>) => {
      persist(
        pages.map((p) => {
          if (p.id !== pageId) return p;
          return {
            ...p,
            blocks: p.blocks.map((b) => (b.id === blockId ? { ...b, data: { ...b.data, ...data } } : b)),
            updatedAt: new Date().toISOString(),
          };
        }),
      );
    },
    [pages, persist],
  );

  const removeBlock = useCallback(
    (pageId: string, blockId: string) => {
      persist(
        pages.map((p) => {
          if (p.id !== pageId) return p;
          return {
            ...p,
            blocks: p.blocks.filter((b) => b.id !== blockId).map((b, i) => ({ ...b, order: i })),
            updatedAt: new Date().toISOString(),
          };
        }),
      );
    },
    [pages, persist],
  );

  const reorderBlocks = useCallback(
    (pageId: string, blockIds: string[]) => {
      persist(
        pages.map((p) => {
          if (p.id !== pageId) return p;
          const map = new Map(p.blocks.map((b) => [b.id, b]));
          return {
            ...p,
            blocks: blockIds.map((id, i) => ({ ...map.get(id)!, order: i })),
            updatedAt: new Date().toISOString(),
          };
        }),
      );
    },
    [pages, persist],
  );

  return (
    <PagesContext.Provider
      value={{
        pages,
        getPage,
        getNavbarPages,
        getFooterPages,
        createPage,
        updatePage,
        deletePage,
        duplicatePage,
        addBlock,
        updateBlock,
        removeBlock,
        reorderBlocks,
      }}
    >
      {children}
    </PagesContext.Provider>
  );
}

export function usePages() {
  const ctx = useContext(PagesContext);
  if (!ctx) throw new Error('usePages must be used within PagesProvider');
  return ctx;
}
