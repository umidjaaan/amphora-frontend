# Амфора — фронтенд

Одностраничное приложение (SPA) на **React + TypeScript** для системы
«Оценка торговых связей по статистике импортных находок»: просмотр категорий
импорта в виде **ленты** и **плитки** (гость), вход, добавление и публикация
категорий, удаление своих категорий и лайки (историк).

Бэкенд (веб-сервис на Go) — репозиторий
[web-app-development-2026](https://github.com/umidjaaan/web-app-development-2026).

| ЛР | Ветка | Что сделано |
|---|---|---|
| ЛР5 | [`guest-spa-mock`](../../tree/guest-spa-mock) | лента и плитка для гостя, mock-данные, изображение и видео по умолчанию |
| ЛР6 | [`redux-auth-codegen`](../../tree/redux-auth-codegen) | Redux Toolkit, redux-thunk, кодогенерация API (axios), вход/выход, добавление и публикация, удаление своих категорий, лайки |
| ЛР7 | [`pwa-pages-https`](../../tree/pwa-pages-https) | адаптивность трёх страниц, PWA, развёртывание на GitHub Pages (mock), HTTPS и доступ с телефона по IP |

**GitHub Pages (только mock):** <https://umidjaaan.github.io/amphora-frontend/>

## Стек

| Что | Зачем |
|---|---|
| React 18, TypeScript | компоненты и типизация |
| Vite | dev-сервер на порту 3000 и прокси: `/api` → веб-сервис `localhost:8080`, `/import-categories` → MinIO `localhost:9000` |
| React Router 6 | маршруты страниц |
| React-Bootstrap 2, Bootstrap 5 | `Card`, `Form`, `Button`, `Navbar`, `Nav`, `Row/Col`, `Badge`, `Spinner`, `Alert` |
| Redux Toolkit, react-redux | состояние пользователя, фильтр, список, лента, черновик |
| redux-thunk (`createAsyncThunk`) | запросы к домену `import_categories` |
| axios | HTTP-клиент; вход и выход — напрямую через axios |
| swagger-typescript-api | кодогенерация клиента API из Swagger веб-сервиса → `src/api/Api.ts` |
| vite-plugin-pwa | `manifest.webmanifest` и service worker (Workbox) — установка как PWA и работа без сети |
| gh-pages | публикация папки `dist` в ветку `gh-pages` (GitHub Pages) |
| mkcert | локальные сертификаты для HTTPS dev-сервера |

React Context не используется.

## Запуск

```shell
npm install
npm run generate-api   # нужен запущенный веб-сервис: берёт http://localhost:8080/swagger/doc.json
npm run dev            # https://localhost:3000 (с сертификатами, см. ЛР7) или http://localhost:3000
```

* **Без веб-сервиса** гость видит карточки из mock-объектов (`src/modules/mock.ts`),
  в шапке — метка «mock-данные».
* **С веб-сервисом** данные приходят из PostgreSQL, фото и видео — из MinIO через
  прокси `/import-categories`; метка «веб-сервис».

## ЛР7: адаптивность, PWA, GitHub Pages, HTTPS

### GitHub Pages (только mock)

```shell
npm run deploy   # сборка в режиме pages (base /amphora-frontend/) и публикация dist в ветку gh-pages
```

В настройках репозитория **Settings → Pages → Source: Deploy from a branch → `gh-pages` / root**.
Адрес: <https://umidjaaan.github.io/amphora-frontend/>. В режиме `pages` (`src/modules/target.ts`,
`IS_PAGES`) запросов к бэкенду нет — плитка и лента берут данные из mock-объектов, вход недоступен.
Роутер получает `basename` из `import.meta.env.BASE_URL`, файлы из `public/` — через `withBase()`.
`scripts/spa-404.mjs` копирует `index.html` в `404.html`, чтобы прямые ссылки на страницы работали.

### PWA

`vite-plugin-pwa` (`vite.config.ts`): манифест (название «Амфора», иконки `pwa-192x192.png`,
`pwa-512x512.png`, `display: standalone`) и service worker Workbox, который кэширует сборку,
mock-фото и видео. Регистрация — `registerSW()` в `src/main.tsx`. На телефоне: открыть сайт
Pages → меню браузера → «Добавить на главный экран» / «Установить приложение».

### HTTPS и доступ с телефона

```shell
npm install -g mkcert
mkcert create-ca                                              # ca.key, ca.crt — свой центр сертификации
mkcert create-cert --domains localhost,127.0.0.1,192.168.1.5  # cert.key, cert.crt (вместо 192.168.1.5 — IP ноутбука из ipconfig)
npm run dev                                                    # https://localhost:3000 и https://192.168.1.5:3000
```

Если в корне есть `cert.key` и `cert.crt`, dev-сервер Vite (Node.js) запускается по **HTTPS**;
`host: true` открывает его в локальной сети. Телефон и ноутбук — в одной Wi-Fi сети; на телефоне
открывается `https://<IP ноутбука>:3000`, а запросы `/api` и `/import-categories` dev-сервер
как **реверс-прокси** передаёт на веб-сервис `localhost:8080` и MinIO `localhost:9000` ноутбука.
Ключи (`*.key`, `*.crt`) в git не попадают.

### Адаптивность

Точки перелома — как у Bootstrap: `sm` 576, `md` 768, `lg` 992, `xl` 1200 px.

| Ширина экрана | Колонка приложения (`--screen`) | Плитка: карточек в ряд | Лента | Формы |
|---|---|---|---|---|
| < 576 px (телефон) | весь экран | 2 (`xs={2}`), отступ 16 px | видео на весь экран, текст поверх | на всю ширину |
| 576–767 px | весь экран | 3 (`sm={3}`) | то же | на всю ширину |
| 768–991 px (планшет) | 720 px | 3 (`md={3}`), отступ 24 px | видео 58 % слева, описание 42 % справа | вход 420 px; добавление 720 px, поля в 2 колонки |
| 992–1199 px | 960 px | 4 (`lg={4}`) | то же | то же |
| ≥ 1200 px | 1140 px | 5 (`xl={5}`) | то же, заголовок 36 px | то же |

Где в коде: `src/AppLayout.css` (ширина колонки), `src/pages/TilesPage.tsx` (`Row xs sm md lg xl`),
`src/components/CategoryCard.css` (фото 4:5, шрифт названия 14/15/16 px),
`src/pages/FeedPage.css` (две колонки ленты), `src/pages/FormPage.css` и
`src/pages/AddCategoryPage.tsx` (`Col xs={12} md={6}`).

## Страницы

### Лента — `/import_categories/feed`, `/import_categories/feed/:id`

| Элемент | Что делает |
|---|---|
| Видео на фоне, фото под ним | нет видео/фото — видео/изображение по умолчанию (`public/DefaultVideo.mp4`, `public/DefaultImage.jpg`) |
| Счётчик `2 / 14` | позиция категории в ленте |
| Название, период, автор, описание + **«Ещё»** | описание в 2 строки, по кнопке — полностью |
| Кнопка с **сердцем** | лайк / отмена лайка (только после входа), число лайков |
| Кнопка **«След.»** | следующая категория ленты |

Thunk: `fetchFeedItem`, `likeImportCategory`.

### Плитка — `/import_categories`

| Элемент | Что делает |
|---|---|
| Поле **«Дата начала — не позднее»** | фильтр по дате начала бытования (год до н. э.) |
| Кнопки **«Показать»** и **«сбросить фильтр»** | применить / сбросить фильтр (хранится в Redux, сбрасывается при выходе) |
| Карточка | фото, название, лайки, период; нажатие — категория в ленте |
| Кнопка **«Удалить»** | только у своих категорий историка (`is_creator = 1`) |

Thunk: `fetchImportCategories`, `deleteImportCategory`.

### Аутентификация — `/login`

Поля **«Логин»**, **«Пароль»**, кнопки **«Войти»** и **«Зарегистрироваться»**.
Запросы — через axios (`src/modules/auth.ts`), результат вручную передаётся в
Redux действием `setUser`. JWT хранится в памяти и копией в `localStorage`
(`amphora_jwt`). После **F5** Redux снова в состоянии гостя, а токен остаётся
во вкладке Application.

### Добавление категории — `/import_categories/add` (только историку)

| Шаг | Поля и кнопки | Thunk |
|---|---|---|
| 1 | **«Название»**, **«Фото»**, **«Видео»**, кнопка **«Далее»** — создаётся черновик | `createImportCategory` |
| 2 | **«Дата начала»**, **«Дата конца»**, **«Описание»**, кнопка **«Опубликовать»** | `publishImportCategory` |

При открытии загружается черновик (`fetchDraft`): если он есть — сразу шаг 2.

### Нижняя панель

`Navbar` из 4 пунктов: **Лента**, **Добавление**, **Плитка**, **Вход**. Гостю
недоступно «Добавление». После входа пункт «Вход» становится **«Выход»**:
запрос деавторизации (axios), сброс пользователя и фильтра в Redux.

Во время любого запроса страницу перекрывает анимация загрузки (`LoadingOverlay`),
кнопки недоступны.

## Состояние Redux

| Слайс | Поля |
|---|---|
| `user` | `isAuthenticated`, `id`, `login`, `isModerator` |
| `importCategories` | `dateStart` (фильтр), `list`, `listSource`, `feedItem`, `feedSource`, `draft`, `loading`, `error` |

Thunk в `src/slices/importCategoriesSlice.ts` вызывают сгенерированные методы
`api.importCategories.getImportCategories`, `getFeed`, `getDraft`,
`createImportCategory`, `publishImportCategory`, `deleteImportCategory`,
`likeImportCategory` (имена — `operationId` из Swagger веб-сервиса).

## Структура

```
scripts/generate-api.mjs   кодогенерация API (swagger-typescript-api, axios)
src/
  api/Api.ts               сгенерированный клиент (npm run generate-api)
  api/index.ts             экземпляр api + заголовок Authorization
  store.ts, hooks.ts       хранилище Redux и типизированные хуки
  slices/userSlice.ts      пользователь
  slices/importCategoriesSlice.ts  фильтр, список, лента, черновик + thunk
  pages/                   FeedPage, TilesPage, LoginPage, AddCategoryPage
  components/              TabBar, CategoryCard, DateFilter, SourceBadge, LoadingOverlay
  modules/                 auth.ts (axios), token.ts (JWT), mock.ts, types.ts, defaults.ts
```

## Хуки

| Хук | Где | Зачем |
|---|---|---|
| `useAppSelector` (`useSelector`) | страницы, `TabBar` | чтение состояния Redux |
| `useAppDispatch` (`useDispatch`) | страницы, `TabBar` | запуск thunk и действий |
| `useState` | страницы | поля форм, раскрытие описания |
| `useEffect` | страницы | загрузка данных при открытии и при смене фильтра, ид, пользователя |
| `useNavigate`, `useParams`, `useLocation` | страницы, `TabBar` | переходы, ид из адреса, активный пункт панели |

## Deployment-диаграмма

[docs/deployment.png](docs/deployment.png), исходник — [docs/deployment.drawio](docs/deployment.drawio):
iPhone 192.168.0.136 (Safari / PWA) → GitHub Pages (HTTPS, mock) и → ноутбук 192.168.0.170 (HTTPS :3000);
Node.js — Vite HTTPS-сервер (реверс-прокси и статика); Golang — веб-сервис :8080 (WEB API);
Docker — MinIO :9000, PostgreSQL :5433, Redis :6379.

## Атрибуты услуги (характеристики)

На странице «Подробнее» (лента) под описанием категории выводится список «Характеристики» — наименования атрибутов и их значения, например «Материал — глина», «Центр производства — о. Фасос». Список приходит в поле `attributes` ответа `GET /api/import_categories/feed`: `[{ "name": "Материал", "value": "глина" }, ...]`. В веб-сервисе атрибуты хранятся в двух таблицах: `attributes` (наименования) и вертикальной таблице значений `import_category_attributes` (связь «многие ко многим» между категориями и атрибутами). У каждой категории свой набор атрибутов, их можно добавлять и удалять без изменения структуры БД. В mock-данных (`src/modules/mock.ts`, `MOCK_ATTRIBUTES`) те же значения.

На телефоне характеристики открываются вместе с полным описанием кнопкой «Ещё», на экранах от 768 px показываются всегда.
