export async function apiGateway<T = any>(op: string, params: Record<string, any> = {}): Promise<T> {
  let authToken = '';
  try {
    const raw = localStorage.getItem('pb_session');
    if (raw) {
      const parsed = JSON.parse(raw) as { token?: string };
      authToken = String(parsed?.token || '');
    }
  } catch {
    authToken = '';
  }

  const response = await fetch('/api/gateway', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: JSON.stringify({ op, params }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Gateway request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
