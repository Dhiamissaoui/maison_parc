const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error('timeout')), 15000);

  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      throw new ApiError(payload?.error?.message ?? 'Une erreur est survenue.', {
        status: response.status,
        details: payload?.error?.details,
      });
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error?.name === 'AbortError') throw error;
    throw new ApiError(
      "Impossible de joindre l'API. Vérifiez que le serveur backend est démarré.",
      { status: 0 }
    );
  } finally {
    clearTimeout(timeout);
  }
}

function toQuery(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export const api = {
  health: (signal) => request('/health', { signal }),
  listEquipments: (params, signal) => request(`/equipments${toQuery(params)}`, { signal }),
  getEquipment: (id, signal) => request(`/equipments/${id}`, { signal }),
  createEquipment: (payload) => request('/equipments', { method: 'POST', body: payload }),
  updateEquipment: (id, payload) =>
    request(`/equipments/${id}`, { method: 'PUT', body: payload }),
  deleteEquipment: (id) => request(`/equipments/${id}`, { method: 'DELETE' }),
  getStats: (signal) => request('/stats', { signal }),
};
