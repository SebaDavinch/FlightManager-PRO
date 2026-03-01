import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Upload, Check, X } from 'lucide-react';

// Предустановленные логотипы авиакомпаний
export const defaultLogos = [
  {
    id: 'logo-1',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#0EA5E9"/><path d="M60 100 L140 80 L140 90 L100 100 L140 110 L140 120 Z" fill="white"/></svg>`,
    name: 'Modern Wing'
  },
  {
    id: 'logo-2',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#8B5CF6"/><path d="M100 60 L140 100 L100 100 L100 140 L60 100 L100 100 Z" fill="white"/></svg>`,
    name: 'Arrow Flight'
  },
  {
    id: 'logo-3',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#10B981"/><circle cx="80" cy="90" r="15" fill="white"/><circle cx="120" cy="90" r="15" fill="white"/><path d="M70 120 Q100 140 130 120" stroke="white" stroke-width="6" fill="none"/></svg>`,
    name: 'Happy Sky'
  },
  {
    id: 'logo-4',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#EF4444"/><path d="M60 100 L100 70 L140 100 L100 130 Z" fill="white"/></svg>`,
    name: 'Diamond Air'
  },
  {
    id: 'logo-5',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#F59E0B"/><path d="M100 60 L120 90 L150 90 L130 110 L140 140 L100 120 L60 140 L70 110 L50 90 L80 90 Z" fill="white"/></svg>`,
    name: 'Star Aviation'
  },
  {
    id: 'logo-6',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#06B6D4"/><path d="M80 80 L120 80 L140 100 L120 120 L80 120 L60 100 Z" fill="white"/></svg>`,
    name: 'Hexagon Wings'
  },
  {
    id: 'logo-7',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#EC4899"/><path d="M70 110 Q100 70 130 110" stroke="white" stroke-width="8" fill="none"/><circle cx="100" cy="100" r="8" fill="white"/></svg>`,
    name: 'Smile Airways'
  },
  {
    id: 'logo-8',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#6366F1"/><rect x="60" y="85" width="80" height="30" rx="5" fill="white"/><rect x="90" y="70" width="20" height="15" fill="white"/></svg>`,
    name: 'Jet Stream'
  },
  {
    id: 'logo-9',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#14B8A6"/><path d="M100 60 L70 140 L100 120 L130 140 Z" fill="white"/></svg>`,
    name: 'Phoenix Air'
  },
  {
    id: 'logo-10',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#A855F7"/><circle cx="100" cy="100" r="50" fill="none" stroke="white" stroke-width="8"/><circle cx="100" cy="100" r="10" fill="white"/></svg>`,
    name: 'Global Routes'
  },
  {
    id: 'logo-11',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#3B82F6"/><path d="M50 100 L100 60 L150 100 L100 90 Z M100 90 L100 140" stroke="white" stroke-width="8" fill="none"/></svg>`,
    name: 'Sky Voyager'
  },
  {
    id: 'logo-12',
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="90" fill="#F97316"/><path d="M60 100 L100 60 L140 100 M60 100 L100 140 L140 100" stroke="white" stroke-width="8" fill="none"/></svg>`,
    name: 'Double Wings'
  },
];

interface LogoPickerProps {
  currentLogo?: string;
  onLogoSelect: (logo: string) => void;
  onFileUpload?: (file: File, preview: string) => void;
}

export function LogoPicker({ currentLogo, onLogoSelect, onFileUpload }: LogoPickerProps) {
  const [selectedLogo, setSelectedLogo] = useState<string>(currentLogo || '');

  const handleLogoClick = (logoSvg: string) => {
    setSelectedLogo(logoSvg);
    onLogoSelect(logoSvg);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onFileUpload) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const preview = e.target?.result as string;
        setSelectedLogo(preview);
        onFileUpload(file, preview);
      };
      reader.readAsDataURL(file);
    }
  };

  const isBase64Logo = selectedLogo && (selectedLogo.startsWith('data:image') || selectedLogo.length > 500);
  const isSvgLogo = selectedLogo && selectedLogo.startsWith('<svg');

  return (
    <div className="space-y-6">
      {/* Centered Large Circular Avatar / Logo */}
      <div className="flex flex-col items-center justify-center gap-4">
        <div className="relative group">
          {/* Main Avatar Circle */}
          <div className={`
            w-32 h-32 rounded-full overflow-hidden flex items-center justify-center
            border-4 shadow-[0_0_30px_rgba(6,182,212,0.15)] transition-all duration-300
            ${selectedLogo ? 'border-cyan-500 bg-[#0a0d14]' : 'border-[#2a2f3e] bg-[#1a1f2e]'}
          `}>
            {selectedLogo ? (
              isBase64Logo ? (
                <img src={selectedLogo} alt="Airline logo" className="w-full h-full object-cover" />
              ) : isSvgLogo ? (
                <div 
                  className="w-full h-full p-2"
                  dangerouslySetInnerHTML={{ __html: selectedLogo }}
                />
              ) : (
                <span className="text-6xl">{selectedLogo}</span>
              )
            ) : (
              <div className="flex flex-col items-center text-gray-500">
                <Upload className="w-8 h-8 mb-1 opacity-50" />
                <span className="text-[10px] font-medium uppercase tracking-wider">No Logo</span>
              </div>
            )}

            {/* Hover Overlay for Upload (if upload enabled) */}
            {onFileUpload && (
              <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-opacity duration-200">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload className="w-6 h-6 text-white mb-1" />
                <span className="text-xs font-bold text-white">Upload</span>
              </label>
            )}
          </div>
          
          {/* Remove Button (small X near top right of circle) */}
          {selectedLogo && (
            <button
              onClick={() => {
                setSelectedLogo('');
                onLogoSelect('');
              }}
              className="absolute top-0 right-0 w-8 h-8 bg-[#1e2330] border border-[#2a2f3e] rounded-full flex items-center justify-center text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-all shadow-lg z-10"
              title="Remove Logo"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="text-center">
          <h3 className="text-sm font-bold text-white">
            {isBase64Logo ? 'Custom Upload' : selectedLogo ? 'Selected Logo' : 'Select a Logo'}
          </h3>
          <p className="text-xs text-gray-400 mt-1 max-w-[200px] mx-auto">
            {selectedLogo 
              ? 'This logo will represent your airline worldwide' 
              : 'Choose a preset below or upload your own'
            }
          </p>
        </div>
      </div>

      {/* Preset Logos Grid */}
      <div className="bg-[#151925] rounded-xl border border-[#2a2f3e] p-4">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 block text-center">
          Choose a Preset Design
        </label>
        <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
          {defaultLogos.map((logo) => {
            const isSelected = selectedLogo === logo.svg;
            return (
              <button
                key={logo.id}
                onClick={() => handleLogoClick(logo.svg)}
                className={`
                  relative aspect-square rounded-full p-2 transition-all duration-300
                  ${isSelected 
                    ? 'bg-cyan-500/10 border-2 border-cyan-500 scale-105 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                    : 'bg-[#1a1f2e] border border-[#2a2f3e] hover:border-cyan-500/50 hover:scale-105'
                  }
                `}
                title={logo.name}
              >
                <div 
                  className="w-full h-full"
                  dangerouslySetInnerHTML={{ __html: logo.svg }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
