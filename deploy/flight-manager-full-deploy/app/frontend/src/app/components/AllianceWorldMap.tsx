import { useMemo, memo, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { Globe, Crown, MapPin, Building2 } from 'lucide-react';
import { airports as airportData } from '../data/gameData';
import { CurvedFlightPath } from './CurvedFlightPath';

interface MapMember {
  airlineIata: string;
  airlineName: string;
  airlineLogo?: string;
  role: 'leader' | 'officer' | 'founder' | 'member';
  hub?: string;
  routes?: number;
  fleet?: number;
}

interface AllianceWorldMapProps {
  members: MapMember[];
  allianceColor?: string;
  height?: number;
}

// Auto-fit map to show all hub markers
function AutoFitBounds({ hubs }: { hubs: { lat: number; lng: number }[] }) {
  const map = useMap();

  useEffect(() => {
    if (hubs.length === 0) return;
    if (hubs.length === 1) {
      map.setView([hubs[0].lat, hubs[0].lng], 5, { animate: true });
      return;
    }
    const L = (window as any).L;
    if (!L) return;
    const bounds = L.latLngBounds(hubs.map(h => [h.lat, h.lng]));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 6, animate: true });
  }, [hubs, map]);

  return null;
}

// Route connections between hubs
const HubRoutes = memo(({ hubs, allianceColor }: {
  hubs: { lat: number; lng: number; code: string; isHQ: boolean }[];
  allianceColor: string;
}) => {
  const connections = useMemo(() => {
    const result: { from: [number, number]; to: [number, number]; key: string; isHQRoute: boolean }[] = [];
    // HQ connects to all, others connect to HQ only
    const hq = hubs.find(h => h.isHQ);
    if (!hq) {
      // Fallback: fully connected
      for (let i = 0; i < hubs.length; i++) {
        for (let j = i + 1; j < hubs.length; j++) {
          result.push({
            from: [hubs[i].lat, hubs[i].lng],
            to: [hubs[j].lat, hubs[j].lng],
            key: `${hubs[i].code}-${hubs[j].code}`,
            isHQRoute: false,
          });
        }
      }
    } else {
      // Star topology: HQ to every other hub
      hubs.filter(h => !h.isHQ).forEach(h => {
        result.push({
          from: [hq.lat, hq.lng],
          to: [h.lat, h.lng],
          key: `${hq.code}-${h.code}`,
          isHQRoute: true,
        });
      });
      // Also connect non-HQ hubs to each other with thinner lines
      const nonHQ = hubs.filter(h => !h.isHQ);
      for (let i = 0; i < nonHQ.length; i++) {
        for (let j = i + 1; j < nonHQ.length; j++) {
          result.push({
            from: [nonHQ[i].lat, nonHQ[i].lng],
            to: [nonHQ[j].lat, nonHQ[j].lng],
            key: `${nonHQ[i].code}-${nonHQ[j].code}`,
            isHQRoute: false,
          });
        }
      }
    }
    return result;
  }, [hubs]);

  return (
    <>
      {connections.map(c => (
        <CurvedFlightPath
          key={c.key}
          from={c.from}
          to={c.to}
          color={c.isHQRoute ? allianceColor : `${allianceColor}80`}
          weight={c.isHQRoute ? 2.5 : 1}
          opacity={c.isHQRoute ? 0.7 : 0.25}
          animate={false}
          gradient={true}
        />
      ))}
    </>
  );
});

// Hub markers layer
const HubMarkers = memo(({ hubs, allianceColor }: {
  hubs: {
    code: string; city: string; country: string;
    lat: number; lng: number;
    isHQ: boolean; airlineName: string; role: string;
    fleet?: number; routes?: number;
  }[];
  allianceColor: string;
}) => {
  return (
    <>
      {hubs.map(hub => {
        const isHQ = hub.isHQ;
        const radius = isHQ ? 9 : 6;
        const fillColor = isHQ ? '#fbbf24' : allianceColor; // Gold for HQ, alliance color for members
        const strokeColor = isHQ ? '#f59e0b' : allianceColor;

        return (
          <CircleMarker
            key={hub.code}
            center={[hub.lat, hub.lng]}
            radius={radius}
            pathOptions={{
              fillColor,
              fillOpacity: isHQ ? 1 : 0.85,
              color: strokeColor,
              weight: isHQ ? 3 : 2,
              opacity: isHQ ? 1 : 0.8,
            }}
          >
            <Popup
              offset={[0, -8]}
              closeButton={false}
              autoPan={false}
              className="custom-popup"
            >
              <div className="bg-[#1e2330] border border-[#2a2f3e] p-3 rounded-lg shadow-2xl min-w-[260px] relative">
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#1e2330] border-r border-b border-[#2a2f3e] rotate-45" />
                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isHQ
                        ? 'bg-gradient-to-br from-yellow-500/20 to-amber-500/10 border border-yellow-500/30'
                        : 'bg-[#0a0d14] border border-[#2a2f3e]'
                    }`}>
                      {isHQ ? (
                        <Building2 className="w-5 h-5 text-yellow-400" />
                      ) : (
                        <MapPin className="w-4 h-4" style={{ color: allianceColor }} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-bold text-white truncate">{hub.city}</span>
                        {isHQ && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 whitespace-nowrap flex items-center gap-0.5">
                            <Crown className="w-2.5 h-2.5" />
                            HQ
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wide font-mono" style={{ color: allianceColor, backgroundColor: `${allianceColor}15` }}>
                          {hub.code}
                        </span>
                        <span className="text-xs text-gray-400 truncate">{hub.country}</span>
                      </div>
                    </div>
                  </div>

                  {/* Airline info */}
                  <div className="bg-[#0a0d14] rounded-lg p-2 border border-[#141927]">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-gray-400">{hub.airlineName}</div>
                        <div className="text-[10px] text-gray-600 capitalize">{hub.role}</div>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-gray-500">
                        {hub.fleet != null && <span>{hub.fleet} aircraft</span>}
                        {hub.routes != null && <span>{hub.routes} routes</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
});

export function AllianceWorldMap({ members, allianceColor = '#06b6d4', height = 520 }: AllianceWorldMapProps) {
  const hubData = useMemo(() => {
    return members
      .filter(m => m.hub)
      .map(m => {
        const airport = airportData.find(a => a.code === m.hub);
        if (!airport) return null;
        const isHQ = m.role === 'leader' || m.role === 'founder';
        return {
          code: airport.code,
          city: airport.city,
          country: airport.country,
          lat: airport.lat,
          lng: airport.lng,
          isHQ,
          airlineName: m.airlineName,
          airlineLogo: m.airlineLogo,
          role: m.role,
          fleet: m.fleet,
          routes: m.routes,
        };
      })
      .filter(Boolean) as {
        code: string; city: string; country: string;
        lat: number; lng: number; isHQ: boolean;
        airlineName: string; airlineLogo?: string; role: string;
        fleet?: number; routes?: number;
      }[];
  }, [members]);

  // Ensure only one HQ: first founder/leader found
  const processedHubs = useMemo(() => {
    let hqFound = false;
    return hubData.map(h => {
      if (h.isHQ && !hqFound) {
        hqFound = true;
        return h;
      }
      if (h.isHQ && hqFound) {
        return { ...h, isHQ: false };
      }
      return h;
    });
  }, [hubData]);

  const hqHub = processedHubs.find(h => h.isHQ);

  if (processedHubs.length === 0) {
    return (
      <div
        className="relative bg-[#060a10] rounded-xl border border-[#1a1f2e] flex items-center justify-center"
        style={{ height }}
      >
        <div className="text-center">
          <Globe className="w-8 h-8 text-gray-700 mx-auto mb-2" />
          <span className="text-sm text-gray-600">No hub data available</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative rounded-xl border border-[#1a1f2e] overflow-hidden" style={{ height }}>
        <MapContainer
          center={hqHub ? [hqHub.lat, hqHub.lng] : [30, 0]}
          zoom={3}
          style={{ height: '100%', width: '100%', background: '#0a0d14' }}
          zoomControl={false}
          minZoom={2}
          maxZoom={10}
          preferCanvas={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; CARTO'
            subdomains={['a', 'b', 'c', 'd']}
          />

          <AutoFitBounds hubs={processedHubs} />

          <HubRoutes
            hubs={processedHubs}
            allianceColor={allianceColor}
          />

          <HubMarkers
            hubs={processedHubs}
            allianceColor={allianceColor}
          />
        </MapContainer>

        {/* Map Legend Overlay */}
        <div className="absolute bottom-3 left-3 z-[1000] flex flex-col gap-1.5">
          <div className="bg-[#0c1018]/90 backdrop-blur-sm border border-[#1e2538] rounded-lg px-3 py-2 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-400 border-2 border-yellow-500 shadow-sm shadow-yellow-500/30" />
            <span className="text-[10px] text-gray-300">Alliance HQ</span>
          </div>
          <div className="bg-[#0c1018]/90 backdrop-blur-sm border border-[#1e2538] rounded-lg px-3 py-2 flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: allianceColor, boxShadow: `0 0 6px ${allianceColor}60` }} />
            <span className="text-[10px] text-gray-300">Member Hub</span>
          </div>
        </div>

        {/* Stats overlay */}
        <div className="absolute top-3 right-3 z-[1000]">
          <div className="bg-[#0c1018]/90 backdrop-blur-sm border border-[#1e2538] rounded-lg px-3 py-2">
            <div className="text-[10px] text-gray-500 mb-0.5">Network</div>
            <div className="text-sm font-bold text-white">{processedHubs.length} hubs</div>
          </div>
        </div>
      </div>

      {/* Hub list below map */}
      <div className="flex flex-wrap gap-2">
        {processedHubs
          .sort((a, b) => (a.isHQ ? -1 : b.isHQ ? 1 : 0))
          .map(h => (
          <div
            key={h.code}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 border ${
              h.isHQ
                ? 'bg-yellow-500/5 border-yellow-500/20'
                : 'bg-[#0c1018] border-[#1a1f2e]'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                h.isHQ ? 'bg-yellow-400' : ''
              }`}
              style={h.isHQ ? {} : { backgroundColor: allianceColor }}
            />
            <span className={`text-xs font-mono ${h.isHQ ? 'text-yellow-400' : 'text-gray-400'}`}>
              {h.code}
            </span>
            {h.isHQ && (
              <Crown className="w-3 h-3 text-yellow-400" />
            )}
            <span className="text-[10px] text-gray-600">{h.airlineName}</span>
          </div>
        ))}
      </div>
    </div>
  );
}