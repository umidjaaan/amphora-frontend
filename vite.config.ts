import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import fs from "fs";
import path from "path";

// Режимы запуска:
//   npm run dev      — локально на ноутбуке: HTTPS, доступ по IP из локальной сети,
//                      прокси /api -> веб-сервис Go, /import-categories -> MinIO;
//   npm run deploy   — сборка в режиме "pages" для GitHub Pages: адреса с
//                      префиксом /amphora-frontend/, бэкенда нет — только mock.
const REPO = "amphora-frontend";

// Сертификаты для HTTPS создаются утилитой mkcert (см. README) и лежат в корне
// проекта. Приватные ключи в git не попадают (.gitignore: *.key, *.crt).
const certKey = path.resolve(__dirname, "cert.key");
const certCrt = path.resolve(__dirname, "cert.crt");
const https =
  fs.existsSync(certKey) && fs.existsSync(certCrt)
    ? { key: fs.readFileSync(certKey), cert: fs.readFileSync(certCrt) }
    : undefined;

export default defineConfig(({ mode }) => {
  const base = mode === "pages" ? `/${REPO}/` : "/";

  return {
    base,
    plugins: [
      react(),
      // PWA: manifest.webmanifest и service worker (Workbox) генерируются плагином.
      VitePWA({
        registerType: "autoUpdate",
        devOptions: { enabled: true }, // PWA и в режиме npm run dev
        includeAssets: ["favicon.svg", "apple-touch-icon.png"],
        manifest: {
          name: "Амфора — категории импорта",
          short_name: "Амфора",
          description: "Оценка торговых связей по статистике импортных находок",
          start_url: base,
          scope: base,
          display: "standalone",
          orientation: "portrait-primary",
          background_color: "#111110",
          theme_color: "#111110",
          lang: "ru",
          icons: [
            { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
            { src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
        },
        workbox: {
          // в кэш service worker попадают сборка, mock-фото и видео — приложение
          // открывается без сети (авиарежим)
          globPatterns: ["**/*.{js,css,html,svg,png,jpg,mp4,webmanifest}"],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          navigateFallback: "index.html",
          // запросы к веб-сервису и MinIO не подменяются страницей приложения
          navigateFallbackDenylist: [/^\/api\//, /^\/import-categories\//],
        },
      }),
    ],
    server: {
      port: 3000,
      host: true, // 0.0.0.0 — приложение доступно с телефона по IP ноутбука
      https,
      // Реверс-прокси (обход CORS): браузер -> dev-сервер Vite (Node.js, HTTPS :3000)
      // -> веб-сервис Go (HTTP :8080) и MinIO (HTTP :9000). Телефон обращается
      // только к ноутбуку по IP, а до бэкенда запросы доходят через прокси.
      proxy: {
        "/api": {
          target: "http://localhost:8080",
          changeOrigin: true,
        },
        // второй маршрут — объектное хранилище MinIO (S3) с фото и видео
        "/import-categories": {
          target: "http://localhost:9000",
          changeOrigin: true,
        },
      },
    },
  };
});
