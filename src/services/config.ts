/**
 * Базовый адрес REST API.
 *
 * Данные (пункты приёма и эко-акции) лежат в папке api/ этого репозитория
 * и отдаются по HTTPS через raw.githubusercontent.com:
 *   GET {API_BASE_URL}/points
 *   GET {API_BASE_URL}/events
 *
 * Альтернатива: MockAPI.io — создайте ресурсы `points` и `events`,
 * загрузите в них данные из db.json и укажите адрес проекта:
 *   https://<id>.mockapi.io/api/v1
 */
export const API_BASE_URL = 'https://raw.githubusercontent.com/qsdfbjjjj/ecopoint-kz/main/api';

export const REQUEST_TIMEOUT_MS = 10000;
