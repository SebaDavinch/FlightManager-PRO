/**
 * Генератор данных других авиакомпаний для Live World Map
 * Создает иллюзию живой многопользовательской игры
 */

import { airports } from './airports';

export interface MockAirline {
  id: string;
  name: string;
  iata: string;
  icao: string;
  country: string;
  hubAirport: string;
  color: string;
  logo: string;
}

export interface LiveRoute {
  id: string;
  airlineId: string;
  airlineName: string;
  airlineIata: string;
  airlineColor: string;
  from: string;
  to: string;
  fromCoords: [number, number];
  toCoords: [number, number];
  aircraftType: string;
  distance: number;
  status: 'active' | 'scheduled';
}

const airlineColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
  '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
  '#E63946', '#457B9D', '#E9C46A', '#2A9D8F', '#F4A261',
  '#E76F51', '#264653', '#8338EC', '#FF006E', '#06FFA5',
];

// Генерация фейковых авиакомпаний
export const mockAirlines: MockAirline[] = [
  { id: 'al1', name: 'SkyWings International', iata: 'SW', icao: 'SWI', country: 'US', hubAirport: 'JFK', color: '#FF6B6B', logo: '🦅' },
  { id: 'al2', name: 'Pacific Express', iata: 'PE', icao: 'PEX', country: 'US', hubAirport: 'LAX', color: '#4ECDC4', logo: '🌊' },
  { id: 'al3', name: 'EuroJet Airlines', iata: 'EJ', icao: 'EJA', country: 'GB', hubAirport: 'LHR', color: '#45B7D1', logo: '⭐' },
  { id: 'al4', name: 'Asian Airways', iata: 'AA', icao: 'ASA', country: 'SG', hubAirport: 'SIN', color: '#FFA07A', logo: '🐉' },
  { id: 'al5', name: 'TransWorld Air', iata: 'TW', icao: 'TWA', country: 'DE', hubAirport: 'FRA', color: '#98D8C8', logo: '🌍' },
  { id: 'al6', name: 'Arabian Sky', iata: 'AS', icao: 'ARS', country: 'AE', hubAirport: 'DXB', color: '#F7DC6F', logo: '🌙' },
  { id: 'al7', name: 'Nordic Air', iata: 'NA', icao: 'NDA', country: 'SE', hubAirport: 'ARN', color: '#BB8FCE', logo: '❄️' },
  { id: 'al8', name: 'Southern Cross', iata: 'SC', icao: 'SCR', country: 'AU', hubAirport: 'SYD', color: '#85C1E2', logo: '🦘' },
  { id: 'al9', name: 'Rising Sun Airways', iata: 'RS', icao: 'RSA', country: 'JP', hubAirport: 'NRT', color: '#F8B739', logo: '🗾' },
  { id: 'al10', name: 'Amazon Air', iata: 'AZ', icao: 'AMZ', country: 'BR', hubAirport: 'GRU', color: '#52B788', logo: '🦜' },
  { id: 'al11', name: 'Maple Leaf Airlines', iata: 'ML', icao: 'MLA', country: 'CA', hubAirport: 'YYZ', color: '#E63946', logo: '🍁' },
  { id: 'al12', name: 'Dragon Wings', iata: 'DW', icao: 'DRW', country: 'CN', hubAirport: 'PEK', color: '#457B9D', logo: '🐲' },
  { id: 'al13', name: 'Alpine Air', iata: 'AL', icao: 'ALP', country: 'CH', hubAirport: 'ZRH', color: '#E9C46A', logo: '🏔️' },
  { id: 'al14', name: 'Mediterranean Express', iata: 'ME', icao: 'MDX', country: 'IT', hubAirport: 'FCO', color: '#2A9D8F', logo: '🏛️' },
  { id: 'al15', name: 'African Sky', iata: 'AF', icao: 'AFS', country: 'ZA', hubAirport: 'JNB', color: '#F4A261', logo: '🦁' },
  { id: 'al16', name: 'Iberian Wings', iata: 'IW', icao: 'IBW', country: 'ES', hubAirport: 'MAD', color: '#E76F51', logo: '🇪🇸' },
  { id: 'al17', name: 'Turkish Sky', iata: 'TS', icao: 'TKS', country: 'TR', hubAirport: 'IST', color: '#264653', logo: '🕌' },
  { id: 'al18', name: 'Viking Airlines', iata: 'VA', icao: 'VKA', country: 'NO', hubAirport: 'OSL', color: '#8338EC', logo: '⚔️' },
  { id: 'al19', name: 'Eastern Star', iata: 'ES', icao: 'EST', country: 'IN', hubAirport: 'DEL', color: '#FF006E', logo: '🪔' },
  { id: 'al20', name: 'Pacific Rim Air', iata: 'PR', icao: 'PRA', country: 'KR', hubAirport: 'ICN', color: '#06FFA5', logo: '🎋' },
  { id: 'al21', name: 'Siberia Wings', iata: 'S7', icao: 'SBI', country: 'RU', hubAirport: 'OVB', color: '#9ACD32', logo: '🌲' },
];

const aircraftTypes = [
  'B737-800', 'B737-900', 'A320neo', 'A321neo',
  'B787-9', 'B787-10', 'A350-900', 'A350-1000',
  'B777-300ER', 'B777-9', 'A330-900', 'A380-800',
];

/**
 * Генерация маршрутов для всех авиакомпаний
 */
export function generateMockRoutes(): LiveRoute[] {
  const routes: LiveRoute[] = [];
  let routeId = 1;

  // Получаем список основных аэропортов (топ 100)
  const majorAirports = airports.slice(0, 100);

  mockAirlines.forEach(airline => {
    // Каждая авиакомпания имеет 5-15 маршрутов
    const routeCount = Math.floor(Math.random() * 11) + 5;
    
    const hub = airports.find(a => a.code === airline.hubAirport);
    if (!hub) return;

    for (let i = 0; i < routeCount; i++) {
      // 70% маршрутов из хаба, 30% между другими городами
      const fromHub = Math.random() < 0.7;
      
      let from, to;
      
      if (fromHub) {
        from = hub;
        // Выбираем случайный аэропорт назначения
        to = majorAirports[Math.floor(Math.random() * majorAirports.length)];
      } else {
        // Маршрут между двумя случайными городами
        from = majorAirports[Math.floor(Math.random() * majorAirports.length)];
        to = majorAirports[Math.floor(Math.random() * majorAirports.length)];
      }

      // Не создаем маршруты в тот же город
      if (from.code === to.code) continue;

      const distance = calculateDistance(
        from.lat, from.lng,
        to.lat, to.lng
      );

      // Выбираем подходящий тип самолета в зависимости от расстояния
      let aircraftType;
      if (distance < 2000) {
        aircraftType = ['B737-800', 'B737-900', 'A320neo', 'A321neo'][Math.floor(Math.random() * 4)];
      } else if (distance < 6000) {
        aircraftType = ['B787-9', 'B787-10', 'A350-900', 'A330-900'][Math.floor(Math.random() * 4)];
      } else {
        aircraftType = ['B787-10', 'A350-1000', 'B777-300ER', 'B777-9'][Math.floor(Math.random() * 4)];
      }

      routes.push({
        id: `route-${routeId++}`,
        airlineId: airline.id,
        airlineName: airline.name,
        airlineIata: airline.iata,
        airlineColor: airline.color,
        from: from.code,
        to: to.code,
        fromCoords: [from.lat, from.lng],
        toCoords: [to.lat, to.lng],
        aircraftType,
        distance,
        status: 'active',
      });
    }
  });

  // Manually add guaranteed example routes
  const guaranteedRoutes = [
    { airlineId: 'al21', from: 'OVB', to: 'LED' },
    { airlineId: 'al21', from: 'OVB', to: 'SVO' },
    { airlineId: 'al3', from: 'LHR', to: 'JFK' },
    { airlineId: 'al1', from: 'JFK', to: 'LHR' },
    { airlineId: 'al6', from: 'DXB', to: 'LHR' },
  ];

  guaranteedRoutes.forEach(gr => {
    const airline = mockAirlines.find(a => a.id === gr.airlineId);
    const from = airports.find(a => a.code === gr.from);
    const to = airports.find(a => a.code === gr.to);

    if (airline && from && to) {
      // Check if already exists
      const exists = routes.some(r => r.airlineId === gr.airlineId && r.from === gr.from && r.to === gr.to);
      if (!exists) {
        const distance = calculateDistance(
          from.lat, from.lng,
          to.lat, to.lng
        );

        routes.push({
          id: `route-guaranteed-${gr.from}-${gr.to}`,
          airlineId: airline.id,
          airlineName: airline.name,
          airlineIata: airline.iata,
          airlineColor: airline.color,
          from: from.code,
          to: to.code,
          fromCoords: [from.lat, from.lng],
          toCoords: [to.lat, to.lng],
          aircraftType: distance > 5000 ? 'B777-300ER' : 'A320neo',
          distance,
          status: 'active',
        });
      }
    }
  });

  return routes;
}

/**
 * Вычисление расстояния между двумя точками (формула гаверсинуса)
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Радиус Земли в км
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Получить статистику
 */
export function getWorldStats(routes: LiveRoute[]) {
  const uniqueAirlines = new Set(routes.map(r => r.airlineId)).size;
  const uniqueAirports = new Set([...routes.map(r => r.from), ...routes.map(r => r.to)]).size;
  const totalDistance = routes.reduce((sum, r) => sum + r.distance, 0);

  return {
    airlines: uniqueAirlines,
    routes: routes.length,
    airports: uniqueAirports,
    totalDistance: Math.round(totalDistance),
  };
}
