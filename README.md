# EcoPoint KZ — платформа эко-инициатив и пунктов приёма вторсырья

Итоговый командный проект по дисциплине «React Native», вариант №7.
Стек: Expo SDK 58, React Native 0.88, TypeScript (strict, без `any`), React Navigation 7, Redux Toolkit, AsyncStorage, expo-location, expo-image-picker, Jest, EAS Build.

## Функционал

| Экран | Что делает |
|---|---|
| **Эко-пункты** (Tab) | Каталог пунктов приёма из REST API (FlatList + поиск), фильтр по типу отходов (пластик / стекло / бумага / металл / батарейки), кнопка GPS «Найти ближайший пункт» с сортировкой по расстоянию, pull-to-refresh |
| **Пункт приёма** (Stack, `route.params`) | Детали пункта, эко-акции пункта с записью/отменой записи, фотоотчёт о сдаче вторсырья: тип, вес, фото с камеры или из галереи |
| **Мои эко-акции** (Tab) | Переключатель «Эко-акции / Мои сдачи»: список акций (сначала те, на которые записан), история сдачи вторсырья с фото, удаление долгим нажатием |
| **Эко-профиль** (Tab) | Эко-баллы, уровень с анимированной шкалой прогресса, статистика по типам отходов, переключатель светлой/тёмной темы, очистка истории |

## Соответствие требованиям экзамена

| Требование | Где реализовано |
|---|---|
| РО1. TypeScript без `any`, структура папок | `src/types/index.ts` (модели, ответы API, параметры маршрутов); папки `components, screens, navigation, store, services, types` (+ `context, theme, utils`) |
| РО2. Bottom Tabs + Native Stack, `route.params` | `src/navigation/TabNavigator.tsx`, `RootNavigator.tsx`; `PointDetails: { pointId, distanceKm? }` |
| РО2. FlatList (keyExtractor, ListEmptyComponent, RefreshControl) | `CatalogScreen.tsx`, `MyActionsScreen.tsx` |
| РО2. Анимации (Animated) | `PointCard.tsx` — каскадное появление и пружинное нажатие; `ProfileScreen.tsx` — шкала прогресса |
| РО3. Redux Toolkit | `src/store/index.ts` (`configureStore`, типизированные хуки), `src/store/ecoSlice.ts` (`createSlice`, `createAsyncThunk`, мемоизированный селектор `selectFilteredPoints`) |
| РО3. Context API — тема | `src/context/ThemeContext.tsx` (Light/Dark, сохраняется) |
| РО4. REST API, 3 состояния UI | `src/services/api.ts` (fetch, async/await, таймаут, `ApiError`); `StateViews.tsx` — `ActivityIndicator`, ошибка с кнопкой «Повторить», пустой список |
| РО5. AsyncStorage | `src/services/storage.ts` + автосохранение в `store/index.ts` (история, записи на акции, тема) |
| РО5. Нативные модули с разрешениями | `src/services/native.ts`: `requestForegroundPermissionsAsync` + GPS; `requestCameraPermissionsAsync` + камера |
| РО5. Jest (минимум 3 теста) | `__tests__/`: 4 набора, 19 тестов (редьюсеры, селектор, GPS-расчёты, статистика, сетевой слой) |
| РО5. EAS Build (preview → .apk) | `eas.json`, профиль `preview` с `buildType: apk` |

## Запуск

```bash
npm install
npx expo start          # сканировать QR-код в Expo Go
npm test                # тесты Jest
npm run typecheck       # проверка TypeScript
```

## Настройка REST API (обязательно перед запуском)

Тестовые данные (10 пунктов в Алматы, 8 акций) лежат в `db.json`. Названия пунктов, телефоны и акции — демонстрационные.

**Вариант А — My JSON Server (проще всего).** Загрузите проект в публичный GitHub-репозиторий (файл `db.json` в корне). В `src/services/config.ts` укажите:
```ts
export const API_BASE_URL = 'https://my-json-server.typicode.com/<ваш-логин>/<репозиторий>';
```

**Вариант Б — MockAPI.io.** Создайте проект, ресурсы `points` и `events`, вставьте в них массивы из `db.json`, укажите адрес вида `https://<id>.mockapi.io/api/v1`.

Проверка обработки ошибок на защите: включите авиарежим → «Потяните вниз» → появится сообщение об ошибке сети с кнопкой «Повторить».

## Сборка APK через EAS

```bash
npm install -g eas-cli
eas login
eas build:configure     # один раз, привяжет projectId
eas build -p android --profile preview
```
Ссылку на готовый `.apk` из консоли EAS загрузить в Teams/Platonus.

## Распределение по ролям (Git-ветки)

| Участник | Ветка | Файлы |
|---|---|---|
| 1. Frontend UI/UX & Navigation | `feature/ui-navigation` | `src/screens/*`, `src/navigation/*`, `src/components/*`, `src/theme/*` |
| 2. Architecture, State & API | `feature/state-api` | `src/types/*`, `src/store/*`, `src/services/api.ts`, `src/services/config.ts`, `src/context/*` |
| 3. Storage, Native APIs & QA | `feature/storage-native-qa` | `src/services/storage.ts`, `src/services/native.ts`, `src/utils/*`, `__tests__/*`, `eas.json`, `app.json` |
