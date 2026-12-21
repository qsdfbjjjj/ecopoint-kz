import { EcoEvent, EcoPoint } from '../types';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from './config';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Универсальный GET-запрос с таймаутом и типизированным ответом */
async function request<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new ApiError(`Сервер вернул ошибку ${response.status}`, response.status);
    }
    return (await response.json()) as T;
  } catch (e: unknown) {
    if (e instanceof ApiError) throw e;
    if (e instanceof Error && e.name === 'AbortError') {
      throw new ApiError('Превышено время ожидания ответа сервера');
    }
    throw new ApiError('Нет подключения к сети. Проверьте интернет и повторите попытку');
  } finally {
    clearTimeout(timer);
  }
}

export const ecoApi = {
  getPoints: (): Promise<EcoPoint[]> => request<EcoPoint[]>('/points'),
  getEvents: (): Promise<EcoEvent[]> => request<EcoEvent[]>('/events'),
};
