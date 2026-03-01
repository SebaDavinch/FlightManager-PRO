export function Footer({ className = '' }: { className?: string }) {
  return (
    <footer className={`py-6 mt-12 text-center border-t transition-colors ${className}`} style={{ borderColor: 'var(--border-primary)' }}>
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