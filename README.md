# КиноКаталог — React + Vite

Особенности:
- React + Vite проект.
- Маршрутизация: React Router (/, /movie/:id, /library).
- IndexedDB (через idb) для хранения библиотеки, оценок и комментариев.
- Клиентская виртуализация: react-window использована для рендеринга большого списка.
- Анимации: Framer Motion.
- Tailwind CSS для стилей.
- Данные берутся из `tmdb_movies_enriched.json` в корне проекта.

## Запуск (локально)
1. Установите зависимости:
```bash
npm install
```
2. Запустить dev-сервер:
```bash
npm run dev
```
В браузере откройте http://localhost:5173

## Сборка и деплой
```bash
npm run build
npm run preview
```
Для деплоя на GitHub Pages можно использовать `gh-pages` и собрать в папку `dist`.

## Примечания
- Файл `tmdb_movies_enriched.json` должен находиться в корне проекта (уже скопирован в zip).
- Если хотите, могу дополнительно:
  - Включить prebuilt `dist` для простого запуска через `file://` (но некоторые бандлы требуют статического сервера).
  - Подготовить GitHub Actions workflow и `gh-pages` конфигурацию для автодеплоя.
