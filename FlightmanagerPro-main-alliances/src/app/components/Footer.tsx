import { useNavigate } from 'react-router';
import { usePages } from '../contexts/PagesContext';

export function Footer({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const { getFooterPages } = usePages();

  const footerPages = getFooterPages();

  // Always include News as a static link, plus dynamic pages from context
  const staticLinks = [{ label: 'News', path: '/news' }];

  return (
    <footer className={`py-6 mt-12 text-center border-t transition-colors ${className}`} style={{ borderColor: 'var(--border-primary)' }}>
      <div className="flex items-center justify-center gap-4 mb-3 flex-wrap">
        {staticLinks.map((link) => (
          <button
            key={link.path}
            onClick={() => navigate(link.path)}
            className="text-xs transition-colors cursor-pointer hover:text-cyan-400"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {link.label}
          </button>
        ))}
        {footerPages.map((page) => (
          <button
            key={page.id}
            onClick={() => navigate(`/${page.slug}`)}
            className="text-xs transition-colors cursor-pointer hover:text-cyan-400"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {page.title}
          </button>
        ))}
      </div>
      <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        <div className="font-semibold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent inline">
          FlightManager: Pro
        </div>
        <span style={{ color: 'var(--text-tertiary)' }}> © 2026 • v0.1 Alpha</span>
      </div>
      <div className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
        Created by <span className="text-cyan-400 font-medium">sebadavinch</span>
      </div>
    </footer>
  );
}
