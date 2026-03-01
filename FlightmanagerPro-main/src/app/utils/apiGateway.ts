export async function apiGateway<T = any>(op: string, params: Record<string, any> = {}): Promise<T> {
  const response = await fetch('/api/gateway', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, params }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Gateway request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
