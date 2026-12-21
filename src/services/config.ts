/**
 * Базовый адрес REST API.
 *
 * Вариант А (по умолчанию): My JSON Server — читает файл db.json из корня
 * публичного GitHub-репозитория команды:
 *   https://my-json-server.typicode.com/<github-логин>/<имя-репозитория>
 *
 * Вариант Б: MockAPI.io — создайте ресурсы `points` и `events`,
 * загрузите в них данные из db.json и укажите адрес проекта:
 *   https://<id>.mockapi.io/api/v1
 */
export const API_BASE_URL = 'https://my-json-server.typicode.com/qsdfbjjjj/ecopoint-kz';

export const REQUEST_TIMEOUT_MS = 10000;
