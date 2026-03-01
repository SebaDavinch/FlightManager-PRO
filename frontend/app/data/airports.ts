export interface Airport {
  id?: string;
  code: string;
  name: string;
  city: string;
  country: string;
  continent: string;
  lat: number;
  lng: number;
}

export const airports: Airport[] = [
  // North America
  { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'USA', continent: 'North America', lat: 40.6413, lng: -73.7781 },
  { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'USA', continent: 'North America', lat: 33.9416, lng: -118.4085 },
  { code: 'ORD', name: "O'Hare International", city: 'Chicago', country: 'USA', continent: 'North America', lat: 41.9742, lng: -87.9073 },
  { code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas', country: 'USA', continent: 'North America', lat: 32.8998, lng: -97.0403 },
  { code: 'ATL', name: 'Hartsfield-Jackson Atlanta International', city: 'Atlanta', country: 'USA', continent: 'North America', lat: 33.6407, lng: -84.4277 },
  { code: 'MIA', name: 'Miami International', city: 'Miami', country: 'USA', continent: 'North America', lat: 25.7959, lng: -80.2870 },
  { code: 'YYZ', name: 'Toronto Pearson International', city: 'Toronto', country: 'Canada', continent: 'North America', lat: 43.6777, lng: -79.6248 },
  { code: 'YVR', name: 'Vancouver International', city: 'Vancouver', country: 'Canada', continent: 'North America', lat: 49.1939, lng: -123.1844 },
  { code: 'MEX', name: 'Mexico City International', city: 'Mexico City', country: 'Mexico', continent: 'North America', lat: 19.4363, lng: -99.0721 },

  // Europe
  { code: 'LHR', name: 'London Heathrow', city: 'London', country: 'UK', continent: 'Europe', lat: 51.4700, lng: -0.4543 },
  { code: 'CDG', name: 'Paris Charles de Gaulle', city: 'Paris', country: 'France', continent: 'Europe', lat: 49.0097, lng: 2.5479 },
  { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', continent: 'Europe', lat: 50.0379, lng: 8.5622 },
  { code: 'AMS', name: 'Amsterdam Schiphol', city: 'Amsterdam', country: 'Netherlands', continent: 'Europe', lat: 52.3105, lng: 4.7683 },
  { code: 'MAD', name: 'Adolfo Suárez Madrid-Barajas', city: 'Madrid', country: 'Spain', continent: 'Europe', lat: 40.4983, lng: -3.5676 },
  { code: 'BCN', name: 'Barcelona El Prat', city: 'Barcelona', country: 'Spain', continent: 'Europe', lat: 41.2974, lng: 2.0833 },
  { code: 'FCO', name: 'Leonardo da Vinci-Fiumicino', city: 'Rome', country: 'Italy', continent: 'Europe', lat: 41.8003, lng: 12.2389 },
  { code: 'MXP', name: 'Milan Malpensa', city: 'Milan', country: 'Italy', continent: 'Europe', lat: 45.6306, lng: 8.7281 },
  { code: 'SVO', name: 'Sheremetyevo International', city: 'Moscow', country: 'Russia', continent: 'Europe', lat: 55.9726, lng: 37.4146 },
  { code: 'LED', name: 'Pulkovo Airport', city: 'St. Petersburg', country: 'Russia', continent: 'Europe', lat: 59.8003, lng: 30.2625 },
  { code: 'OVB', name: 'Tolmachevo Airport', city: 'Novosibirsk', country: 'Russia', continent: 'Asia', lat: 55.0126, lng: 82.6507 },
  { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turkey', continent: 'Europe', lat: 41.2619, lng: 28.7419 },

  // Asia
  { code: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'UAE', continent: 'Asia', lat: 25.2532, lng: 55.3657 },
  { code: 'HND', name: 'Tokyo Haneda', city: 'Tokyo', country: 'Japan', continent: 'Asia', lat: 35.5494, lng: 139.7798 },
  { code: 'NRT', name: 'Tokyo Narita', city: 'Tokyo', country: 'Japan', continent: 'Asia', lat: 35.7720, lng: 140.3929 },
  { code: 'ICN', name: 'Seoul Incheon', city: 'Seoul', country: 'South Korea', continent: 'Asia', lat: 37.4602, lng: 126.4407 },
  { code: 'SIN', name: 'Singapore Changi', city: 'Singapore', country: 'Singapore', continent: 'Asia', lat: 1.3644, lng: 103.9915 },
  { code: 'HKG', name: 'Hong Kong International', city: 'Hong Kong', country: 'China', continent: 'Asia', lat: 22.3080, lng: 113.9185 },
  { code: 'PEK', name: 'Beijing Capital', city: 'Beijing', country: 'China', continent: 'Asia', lat: 40.0799, lng: 116.6031 },
  { code: 'PVG', name: 'Shanghai Pudong', city: 'Shanghai', country: 'China', continent: 'Asia', lat: 31.1443, lng: 121.8083 },
  { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', continent: 'Asia', lat: 13.6900, lng: 100.7501 },
  { code: 'KUL', name: 'Kuala Lumpur International', city: 'Kuala Lumpur', country: 'Malaysia', continent: 'Asia', lat: 2.7456, lng: 101.7099 },
  { code: 'DEL', name: 'Indira Gandhi International', city: 'New Delhi', country: 'India', continent: 'Asia', lat: 28.5562, lng: 77.1000 },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai', country: 'India', continent: 'Asia', lat: 19.0896, lng: 72.8656 },

  // Oceania
  { code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', country: 'Australia', continent: 'Oceania', lat: -33.9399, lng: 151.1753 },
  { code: 'MEL', name: 'Melbourne Airport', city: 'Melbourne', country: 'Australia', continent: 'Oceania', lat: -37.6690, lng: 144.8410 },
  { code: 'AKL', name: 'Auckland Airport', city: 'Auckland', country: 'New Zealand', continent: 'Oceania', lat: -37.0082, lng: 174.7850 },

  // South America
  { code: 'GRU', name: 'São Paulo-Guarulhos International', city: 'São Paulo', country: 'Brazil', continent: 'South America', lat: -23.4356, lng: -46.4731 },
  { code: 'GIG', name: 'Rio de Janeiro-Galeão International', city: 'Rio de Janeiro', country: 'Brazil', continent: 'South America', lat: -22.8099, lng: -43.2505 },
  { code: 'EZE', name: 'Ministro Pistarini International', city: 'Buenos Aires', country: 'Argentina', continent: 'South America', lat: -34.8222, lng: -58.5358 },
  { code: 'BOG', name: 'El Dorado International', city: 'Bogotá', country: 'Colombia', continent: 'South America', lat: 4.7016, lng: -74.1469 },
  { code: 'LIM', name: 'Jorge Chávez International', city: 'Lima', country: 'Peru', continent: 'South America', lat: -12.0219, lng: -77.1143 },
  { code: 'SCL', name: 'Arturo Merino Benítez International', city: 'Santiago', country: 'Chile', continent: 'South America', lat: -33.3930, lng: -70.7858 },

  // Africa
  { code: 'JNB', name: 'O. R. Tambo International', city: 'Johannesburg', country: 'South Africa', continent: 'Africa', lat: -26.1392, lng: 28.2460 },
  { code: 'CPT', name: 'Cape Town International', city: 'Cape Town', country: 'South Africa', continent: 'Africa', lat: -33.9715, lng: 18.6021 },
  { code: 'CAI', name: 'Cairo International', city: 'Cairo', country: 'Egypt', continent: 'Africa', lat: 30.1219, lng: 31.4056 },
  { code: 'ADD', name: 'Addis Ababa Bole International', city: 'Addis Ababa', country: 'Ethiopia', continent: 'Africa', lat: 8.9806, lng: 38.7992 },
  { code: 'NBO', name: 'Jomo Kenyatta International', city: 'Nairobi', country: 'Kenya', continent: 'Africa', lat: -1.3192, lng: 36.9278 },
  { code: 'LOS', name: 'Murtala Muhammed International', city: 'Lagos', country: 'Nigeria', continent: 'Africa', lat: 6.5774, lng: 3.3212 },
];

export const continents = [
  'All Continents',
  'North America',
  'South America',
  'Europe',
  'Asia',
  'Africa',
  'Oceania',
];

export const countries = Array.from(new Set(airports.map(a => a.country))).sort();

// Try loading airports from backend PocketBase collection. If successful,
// replace the exported `airports` array in-place so components keep references.
(function loadRemoteAirports() {
  try {
    fetch('/api/airports')
      .then(res => {
        if (!res.ok) throw new Error('network');
        return res.json();
      })
      .then((data: any[]) => {
        if (!Array.isArray(data) || data.length === 0) return;
        airports.length = 0;
        for (const a of data) {
          airports.push({
            id: a.id || null,
            code: a.iata_code || a.iata || a.code || '',
            name: a.name || '',
            city: a.city || '',
            country: a.country || '',
            continent: a.continent || '',
            lat: a.lat !== undefined && a.lat !== null ? Number(a.lat) : 0,
            lng: a.lon !== undefined && a.lon !== null ? Number(a.lon) : 0,
          });
        }
        // update countries list if needed
        try {
          const newCountries = Array.from(new Set(airports.map(a => a.country))).sort();
          countries.length = 0;
          for (const c of newCountries) countries.push(c);
        } catch (e) {
          // ignore
        }
        console.info('airports: loaded from backend, count=', airports.length);
      })
      .catch(() => {
        // keep local static list on any error
      });
  } catch (e) {
    // ignore
  }
})();
