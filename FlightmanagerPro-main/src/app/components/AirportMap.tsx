import { useState, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type React from 'react';
// We'll fetch airports from backend `/api/airports` and normalize them to this shape
export interface Airport {
  id?: string;
  code: string; // IATA or ICAO
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  continent?: string;
}
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Plane, MapPin, Search, X } from 'lucide-react';

interface AirportMapProps {
  onSelectAirport: (airport: Airport) => void;
  selectedAirport?: Airport | null;
}

// Custom marker component
const createCustomIcon = (isSelected: boolean) => {
  const iconMarkup = `
    <div class="custom-marker ${isSelected ? 'custom-marker-selected' : ''}">
      <div class="custom-marker-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>
        </svg>
      </div>
    </div>
  `;

  return new L.DivIcon({
    html: iconMarkup,
    className: 'custom-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

// Map controller to fit bounds when filters change
function MapController({ airports }: { airports: Airport[] }) {
  const map = useMap();

  useEffect(() => {
    if (airports.length > 0) {
      const bounds = airports.map(a => [a.lat, a.lng] as [number, number]);
      if (bounds.length === 1) {
        map.setView(bounds[0], 6);
      } else {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [airports, map]);

  return null;
}

export function AirportMap({ onSelectAirport, selectedAirport }: AirportMapProps) {
  const [selectedContinent, setSelectedContinent] = useState('All Continents');
  const [selectedCountry, setSelectedCountry] = useState('All Countries');
  const [airportsData, setAirportsData] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const r = await fetch('/api/airports');
        if (!r.ok) throw new Error(`Status ${r.status}`);
        const data = await r.json();
        // data expected as array of { id, iata_code, icao_code, name, city, country, lat, lon }
        const mapped = (Array.isArray(data) ? data : []).map((it: any) => ({
          id: it.id,
          code: (it.iata_code || it.icao_code || it.id || '').toUpperCase(),
          name: it.name || '',
          city: it.city || '',
          country: it.country || '',
          lat: Number(it.lat) || Number(it.latitude) || 0,
          lng: Number(it.lon) || Number(it.longitude) || 0,
          continent: it.continent || 'Unknown',
        }));
        if (mounted) setAirportsData(mapped);
      } catch (e) {
        console.warn('Failed to load airports from backend, falling back to empty', e);
        if (mounted) setAirportsData([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAirports = useMemo(() => {
    return airportsData.filter(airport => {
      const matchesContinent = selectedContinent === 'All Continents' || (airport.continent || 'Unknown') === selectedContinent;
      const matchesCountry = selectedCountry === 'All Countries' || (airport.country || '') === selectedCountry;
      const matchesSearch = searchQuery === '' || 
        (airport.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (airport.city || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (airport.code || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesContinent && matchesCountry && matchesSearch;
    });
  }, [airportsData, selectedContinent, selectedCountry, searchQuery]);

  const availableCountries = useMemo(() => {
    const allCountries = Array.from(new Set(airportsData.map(a => a.country).filter(Boolean))).sort();
    return ['All Countries', ...allCountries];
  }, [airportsData]);

  // Compute available continents from loaded airports to avoid relying on a global `continents` variable
  const availableContinents = useMemo(() => {
    const allContinents = Array.from(new Set(airportsData.map(a => (a.continent || 'Unknown')).filter(Boolean))).sort();
    return ['All Continents', ...allContinents];
  }, [airportsData]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="text-sm text-gray-400 mb-2 block">Search Airport</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Name, city or code..."
                className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg pl-10 pr-10 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Continent Filter */}
          <div>
            <label className="text-sm text-gray-400 mb-2 block">Continent</label>
            <select
              value={selectedContinent}
              onChange={(e) => {
                setSelectedContinent(e.target.value);
                setSelectedCountry('All Countries');
              }}
              className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
            >
              {availableContinents.map(continent => (
                <option key={continent} value={continent}>{continent}</option>
              ))}
            </select>
          </div>

          {/* Country Filter */}
          <div>
            <label className="text-sm text-gray-400 mb-2 block">Country</label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
            >
              {availableCountries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-3 pt-3 border-t border-[#2a2f3e] flex items-center justify-between">
          <div className="text-sm text-gray-400">
            Showing <span className="text-cyan-400 font-semibold">{filteredAirports.length}</span> airports
          </div>
          {selectedAirport && (
            <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
              <MapPin className="w-3 h-3 mr-1" />
              {selectedAirport.code} selected
            </Badge>
          )}
        </div>
      </Card>

      {/* Map */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-0 overflow-hidden">
        <div className="h-[500px] relative">
          <MapContainer
            center={[20, 0]}
            zoom={2}
            className="w-full h-full"
            style={{ background: '#0a0e1a' }}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            
            <MapController airports={filteredAirports} />

            {filteredAirports.map(airport => {
              const isSelected = selectedAirport?.code === airport.code;
              return (
                <Marker
                  key={airport.code}
                  position={[airport.lat, airport.lng]}
                  icon={createCustomIcon(isSelected)}
                  eventHandlers={{
                    click: () => onSelectAirport(airport),
                  }}
                >
                  <Popup>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50">
                              {airport.code}
                            </Badge>
                        <span className="text-xs text-gray-400">{airport.country}</span>
                      </div>
                      <div>
                        <div className="font-bold text-white">{airport.name}</div>
                        <div className="text-sm text-gray-400">{airport.city}</div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => onSelectAirport(airport)}
                        className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-xs"
                      >
                        <MapPin className="w-3 h-3 mr-1" />
                        Select as Hub
                      </Button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </Card>

      {/* Selected Airport Info */}
            {selectedAirport && (
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-white">{selectedAirport.name}</span>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                    {selectedAirport.code}
                  </Badge>
                </div>
                <div className="text-sm text-gray-400">
                  {selectedAirport.city}, {selectedAirport.country} • {selectedAirport.continent || 'Unknown'}
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSelectAirport(selectedAirport)}
              className="border-green-500/50 text-green-400 hover:bg-green-500/20"
            >
              <Plane className="w-4 h-4 mr-2" />
              Confirm Hub
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}