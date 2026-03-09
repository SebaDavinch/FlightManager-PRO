import { useState } from 'react';

// IATA → Clearbit domain map (real airlines only)
const IATA_DOMAINS: Record<string, string> = {
  // North America
  UA:  'united.com',
  AA:  'aa.com',
  DL:  'delta.com',
  WN:  'southwest.com',
  AS:  'alaskaair.com',
  B6:  'jetblue.com',
  NK:  'spirit.com',
  F9:  'flyfrontier.com',
  G4:  'allegiantair.com',
  SY:  'sunairlines.com',
  AC:  'aircanada.com',
  WS:  'westjet.com',
  // Europe
  BA:  'britishairways.com',
  LH:  'lufthansa.com',
  AF:  'airfrance.fr',
  KL:  'klm.com',
  IB:  'iberia.com',
  AZ:  'ita-airways.com',
  SK:  'sas.se',
  AY:  'finnair.com',
  OS:  'austrian.com',
  LX:  'swiss.com',
  TP:  'tap.pt',
  VY:  'vueling.com',
  U2:  'easyjet.com',
  FR:  'ryanair.com',
  W6:  'wizzair.com',
  TK:  'turkishairlines.com',
  PC:  'pegasusairlines.com',
  // Middle East
  EK:  'emirates.com',
  EY:  'etihad.com',
  QR:  'qatarairways.com',
  GF:  'gulfair.com',
  WY:  'oman-air.com',
  FZ:  'flydubai.com',
  // Asia-Pacific
  SQ:  'singaporeair.com',
  CX:  'cathaypacific.com',
  NH:  'ana.co.jp',
  JL:  'jal.com',
  KE:  'koreanair.com',
  OZ:  'flyasiana.com',
  TG:  'thaiairways.com',
  MH:  'malaysiaairlines.com',
  GA:  'garuda-indonesia.com',
  PR:  'philippineairlines.com',
  VN:  'vietnamairlines.com',
  AI:  'airindia.in',
  '6E': 'indigo.in',
  QF:  'qantas.com',
  NZ:  'airnewzealand.com',
  // China
  CA:  'airchina.com.cn',
  MU:  'ceair.com',
  CZ:  'csair.com',
  HU:  'hainanairlines.com',
  // Africa / Latin America
  ET:  'ethiopianairlines.com',
  KQ:  'kenya-airways.com',
  MS:  'egyptair.com',
  SA:  'flysaa.com',
  LA:  'latam.com',
  G3:  'voegol.com.br',
  AV:  'avianca.com',
  CM:  'copa.com',
};

function stringToColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 60%, 38%)`;
}

function getInitials(name: string): string {
  return name
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
}

const SIZE_MAP = {
  sm:  { outer: 'w-6 h-6',  text: 'text-[9px]' },
  md:  { outer: 'w-7 h-7',  text: 'text-[10px]' },
  lg:  { outer: 'w-10 h-10', text: 'text-xs' },
  xl:  { outer: 'w-14 h-14', text: 'text-sm' },
};

interface AirlineLogoProps {
  iata?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function AirlineLogo({ iata, name, size = 'md', className = '' }: AirlineLogoProps) {
  const [imgError, setImgError] = useState(false);
  const { outer, text } = SIZE_MAP[size];

  const domain = iata ? IATA_DOMAINS[iata] : null;
  const logoUrl = domain && !imgError
    ? `https://logo.clearbit.com/${domain}`
    : null;

  const bg    = stringToColor(name);
  const initials = getInitials(name);

  return (
    <div
      className={`${outer} rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center ${className}`}
      style={logoUrl ? {} : { backgroundColor: bg }}
      title={name}
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={name}
          className="w-full h-full object-contain p-0.5 bg-white"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className={`${text} font-bold text-white leading-none`}>
          {initials}
        </span>
      )}
    </div>
  );
}
