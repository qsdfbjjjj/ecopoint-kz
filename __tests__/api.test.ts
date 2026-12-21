import { ApiError, ecoApi } from '../src/services/api';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
});

describe('api — сетевой слой', () => {
  it('возвращает список пунктов при успешном ответе', async () => {
    mockFetch.mockResolvedValue({ ok: true, status: 200, json: async () => [{ id: '1' }] });
    const data = await ecoApi.getPoints();
    expect(data).toEqual([{ id: '1' }]);
    expect(mockFetch.mock.calls[0][0]).toMatch(/\/points$/);
  });

  it('выбрасывает ApiError при ответе сервера с ошибкой', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    await expect(ecoApi.getEvents()).rejects.toBeInstanceOf(ApiError);
  });

  it('выбрасывает понятную ошибку при отсутствии сети', async () => {
    mockFetch.mockRejectedValue(new TypeError('Network request failed'));
    await expect(ecoApi.getPoints()).rejects.toThrow('Нет подключения к сети');
  });
});
