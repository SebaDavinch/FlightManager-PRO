export interface Server {
  id: string;
  name: string;
  region: string;
  currentYear: number;
  startYear: number;
  playerCount: number;
  maxPlayers: number;
  status: 'online' | 'maintenance' | 'full';
  difficulty: 'easy' | 'medium' | 'hard';
  speed: '1x' | '2x' | '4x';
  description: string;
  openedDate: string;
}

export const servers: Server[] = [
  {
    id: 'server-eu-01',
    name: 'Europe Express',
    region: 'Europe',
    currentYear: 2024,
    startYear: 1990,
    playerCount: 1247,
    maxPlayers: 2000,
    status: 'online',
    difficulty: 'medium',
    speed: '2x',
    description: 'European focused server with balanced economy',
    openedDate: '2023-01-15',
  },
  {
    id: 'server-us-01',
    name: 'American Airlines Hub',
    region: 'North America',
    currentYear: 2024,
    startYear: 1980,
    playerCount: 1856,
    maxPlayers: 2000,
    status: 'online',
    difficulty: 'hard',
    speed: '1x',
    description: 'Competitive North American market with realistic economics',
    openedDate: '2022-11-20',
  },
  {
    id: 'server-asia-01',
    name: 'Asia Pacific Sky',
    region: 'Asia Pacific',
    currentYear: 2024,
    startYear: 2000,
    playerCount: 892,
    maxPlayers: 1500,
    status: 'online',
    difficulty: 'easy',
    speed: '4x',
    description: 'Fast-paced server perfect for beginners',
    openedDate: '2024-01-10',
  },
  {
    id: 'server-global-01',
    name: 'Global Aviation',
    region: 'Global',
    currentYear: 2024,
    startYear: 1970,
    playerCount: 1999,
    maxPlayers: 2000,
    status: 'online',
    difficulty: 'medium',
    speed: '2x',
    description: 'Worldwide server with all regions available',
    openedDate: '2022-06-01',
  },
  {
    id: 'server-legacy-01',
    name: 'Legacy Aviation',
    region: 'Global',
    currentYear: 2024,
    startYear: 1960,
    playerCount: 734,
    maxPlayers: 1000,
    status: 'online',
    difficulty: 'hard',
    speed: '1x',
    description: 'Classic aviation experience from the golden age',
    openedDate: '2023-03-15',
  },
];
