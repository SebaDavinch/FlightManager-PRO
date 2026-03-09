type GatewayPayload = {
  op: string;
  params?: Record<string, any>;
};

type MappedOperation = {
  op: string;
  routeParamName?: string;
  routeParamValue?: string;
};

function tryParseJson(text: string): any {
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

function mapOperation(pathname: string, method: string): MappedOperation | null {
  const m = method.toUpperCase();

  if (m === 'GET' && pathname === '/api/pb/worlds') return { op: 'worlds.list' };
  if (m === 'GET' && pathname === '/api/airports') return { op: 'airports.list' };
  if (m === 'POST' && pathname === '/api/register_full') return { op: 'auth.register_full' };
  if (m === 'POST' && pathname === '/api/auth/login') return { op: 'auth.login' };
  if (m === 'GET' && pathname === '/api/check') return { op: 'availability.check' };
  if (m === 'GET' && pathname === '/api/airlines') return { op: 'airlines.list' };
  if (m === 'POST' && pathname === '/api/airlines') return { op: 'airlines.create' };
  const airlinesUpdateMatch = pathname.match(/^\/api\/airlines\/([^/]+)$/);
  if (m === 'PATCH' && airlinesUpdateMatch) return { op: 'airlines.update', routeParamName: 'airline_id', routeParamValue: airlinesUpdateMatch[1] };
  if (m === 'GET' && pathname === '/api/aircraft_types') return { op: 'aircraft_types.list' };
  if (m === 'GET' && pathname === '/api/v2/dashboard') return { op: 'dashboard.v2' };
  if (m === 'GET' && pathname === '/api/v2/leaderboard') return { op: 'leaderboard.v2' };
  if (m === 'GET' && pathname === '/api/v2/live-map') return { op: 'routes.v2.list_live_map' };
  if (m === 'POST' && pathname === '/api/v2/routes') return { op: 'routes.v2.create' };
  if (m === 'GET' && pathname === '/api/v2/fleet') return { op: 'fleet.v2.list' };
  if (m === 'POST' && pathname === '/api/v2/aircraft/purchase') return { op: 'aircraft.v2.purchase' };
  if (m === 'GET' && pathname === '/api/aircraft_configs') return { op: 'aircraft_configs.list' };
  if (m === 'GET' && pathname === '/api/v2/ifs_services') return { op: 'ifs.v2.list' };
  if (m === 'POST' && pathname === '/api/v2/ifs_services') return { op: 'ifs.v2.create' };

  const slotsMatch = pathname.match(/^\/api\/v2\/routes\/([^/]+)\/slots_info$/);
  if (m === 'PUT' && slotsMatch) return { op: 'routes.v2.update_slots', routeParamName: 'route_id' };

  const ifsDeleteMatch = pathname.match(/^\/api\/v2\/ifs_services\/([^/]+)$/);
  if (m === 'DELETE' && ifsDeleteMatch) return { op: 'ifs.v2.delete', routeParamName: 'record_id' };

  return null;
}

export function installApiGatewayProxy() {
  const marker = '__fm_gateway_fetch_proxy_installed__';
  if ((globalThis as any)[marker]) return;
  (globalThis as any)[marker] = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const req = new Request(input as any, init);
    const url = new URL(req.url, window.location.origin);
    const pathname = url.pathname;

    if (!pathname.startsWith('/api/') || pathname === '/api/gateway') {
      return originalFetch(input as any, init);
    }

    if (pathname.startsWith('/api/upload/')) {
      return originalFetch(input as any, init);
    }

    const method = (init?.method || req.method || 'GET').toUpperCase();
    const mapped = mapOperation(pathname, method);
    if (!mapped) {
      return originalFetch(input as any, init);
    }

    let params: Record<string, any> = {};
    url.searchParams.forEach((value, key) => {
      params[key] = value;
    });

    if (method !== 'GET' && method !== 'HEAD') {
      let bodyObj: any = {};
      if (typeof init?.body === 'string') {
        bodyObj = tryParseJson(init.body);
      } else {
        const text = await req.clone().text();
        bodyObj = tryParseJson(text);
      }
      params = { ...params, ...(bodyObj || {}) };
    }

    if (mapped.routeParamName) {
      const routeId = mapped.routeParamValue || '';
      params[mapped.routeParamName] = decodeURIComponent(routeId || '');
    }

    const gatewayPayload: GatewayPayload = {
      op: mapped.op,
      params,
    };

    return originalFetch('/api/gateway', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(gatewayPayload),
      signal: init?.signal,
    });
  };
}
