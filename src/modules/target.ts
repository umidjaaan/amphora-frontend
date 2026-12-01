// Где запущено приложение.
// IS_PAGES — сборка для GitHub Pages (npm run deploy, режим --mode pages):
// там нет бэкенда, поэтому все данные берутся из mock-объектов.
export const IS_PAGES = import.meta.env.MODE === "pages";

// BASE — префикс адресов приложения: "/" локально и "/amphora-frontend/" на Pages.
export const BASE = import.meta.env.BASE_URL;

// withBase — путь к файлу из папки public/ с учётом префикса:
// "/img/a.jpg" -> "/amphora-frontend/img/a.jpg" на GitHub Pages.
export const withBase = (path: string): string => BASE + path.replace(/^\//, "");
