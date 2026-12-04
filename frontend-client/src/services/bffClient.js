import axios from 'axios';

/**
 * Cliente HTTP exclusivo para el Backend for Frontend (BFF) en NestJS.
 * El frontend NUNCA consulta directamente la API externa.
 */
const BFF_BASE_URL =
  import.meta.env.VITE_BFF_URL || 'http://localhost:3001/api';

const bffHttp = axios.create({
  baseURL: BFF_BASE_URL,
  timeout: 8000,
  headers: {
    Accept: 'application/json',
  },
});

export async function fetchIndicatorsFromBff({
  simulateError = false,
  signal,
} = {}) {
  const params = simulateError ? { simulateError: 'true' } : {};
  const { data } = await bffHttp.get('/indicators', { params, signal });
  return data;
}

export async function fetchIndicatorDetailFromBff(
  code,
  { simulateError = false, signal } = {},
) {
  const params = simulateError ? { simulateError: 'true' } : {};
  const { data } = await bffHttp.get(`/indicators/${encodeURIComponent(code)}`, {
    params,
    signal,
  });
  return data;
}
