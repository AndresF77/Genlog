const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export async function searchCarriers(fromCity, toCity) {
  const response = await fetch(`${API_BASE_URL}/api/carriers/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from_city: fromCity, to_city: toCity }),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody.detail || `Request failed with status ${response.status}`;
    throw new Error(typeof message === 'string' ? message : 'Search request failed');
  }

  return response.json();
}
