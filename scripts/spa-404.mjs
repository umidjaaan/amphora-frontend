// GitHub Pages не знает маршрутов React Router: при открытии
// /amphora-frontend/import_categories напрямую сервер вернёт 404.html.
// Копируем index.html в 404.html — тогда приложение загрузится и
// откроет нужную страницу само.
import { copyFileSync } from "node:fs";

copyFileSync("dist/index.html", "dist/404.html");
console.log("dist/404.html создан");
