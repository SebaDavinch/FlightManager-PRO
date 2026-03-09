import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ChevronDown, Check } from 'lucide-react';

const languages = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
];

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLanguage = languages.find(lang => lang.code === language) || languages[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleLanguageSelect = (langCode: string) => {
    setLanguage(langCode as 'en' | 'ru');
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Current Language Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-800/50 border border-gray-700/50 hover:border-cyan-500/30 hover:bg-gray-800/70 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
        aria-label="Change language"
      >
        <span className="text-xs flex items-center" style={{ height: '14px', lineHeight: '14px' }}>{currentLanguage.flag}</span>
        <span className="text-[11px] font-semibold text-gray-300 uppercase flex items-center" style={{ height: '14px', lineHeight: '14px' }}>
          {currentLanguage.code}
        </span>
        <ChevronDown 
          className={`w-2.5 h-2.5 text-gray-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 rounded-lg bg-[#1a1f2e] border border-gray-700/50 shadow-2xl shadow-black/50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {languages.map((lang) => {
            const isActive = lang.code === language;
            return (
              <button
                key={lang.code}
                onClick={() => handleLanguageSelect(lang.code)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 transition-colors ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-500'
                    : 'hover:bg-gray-800/50 text-gray-300 border-l-2 border-transparent'
                }`}
              >
                <span className="text-lg leading-none">{lang.flag}</span>
                <span className="flex-1 text-left text-sm font-medium">{lang.name}</span>
                {isActive && (
                  <Check className="w-3.5 h-3.5 text-cyan-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}