import { useState, useRef, useEffect, useCallback, type LucideIcon } from 'react';
import { Link } from 'react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface NavItem {
  path: string;
  icon: LucideIcon;
  label: string;
}

interface NavCarouselProps {
  navItems: NavItem[];
  currentPath: string;
}

export function NavCarousel({ navItems, currentPath }: NavCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const threshold = 2;
    setCanScrollLeft(el.scrollLeft > threshold);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - threshold);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    checkScroll();
    el.addEventListener('scroll', checkScroll, { passive: true });
    
    const resizeObserver = new ResizeObserver(checkScroll);
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener('scroll', checkScroll);
      resizeObserver.disconnect();
    };
  }, [checkScroll]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = 120;
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="hidden md:flex items-center flex-1 min-w-0 relative">
      {/* Left arrow */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 z-10 w-6 h-6 flex items-center justify-center rounded-md bg-[#0f1420]/90 border border-[#1e2538] text-gray-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-all shadow-lg shadow-black/30 backdrop-blur-sm"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Scrollable nav */}
      <div
        ref={scrollRef}
        className="flex items-center gap-0.5 lg:gap-1 xl:gap-1.5 overflow-x-auto scrollbar-hide flex-1 min-w-0 scroll-smooth"
        style={{
          maskImage: `linear-gradient(to right, ${canScrollLeft ? 'transparent 0px, black 24px' : 'black 0px'}, ${canScrollRight ? 'black calc(100% - 24px), transparent 100%' : 'black 100%'})`,
          WebkitMaskImage: `linear-gradient(to right, ${canScrollLeft ? 'transparent 0px, black 24px' : 'black 0px'}, ${canScrollRight ? 'black calc(100% - 24px), transparent 100%' : 'black 100%'})`,
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              title={item.label}
              className={`
                flex items-center gap-1.5 xl:gap-2 px-2 xl:px-3 py-1.5 xl:py-2 rounded-lg transition-all text-xs xl:text-sm font-medium whitespace-nowrap flex-shrink-0
                ${isActive
                  ? 'bg-cyan-500/10 text-cyan-400'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }
              `}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden xl:inline">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Right arrow */}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 z-10 w-6 h-6 flex items-center justify-center rounded-md bg-[#0f1420]/90 border border-[#1e2538] text-gray-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-all shadow-lg shadow-black/30 backdrop-blur-sm"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
