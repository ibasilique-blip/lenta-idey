import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import { ThemeProvider } from "./theme";
import "./index.css";

if (import.meta.env.PROD) {
  // skipWaiting и clientsClaim уже в воркере. На следующем открытии (и когда приложение
  // снова становится видимым) проверяем обновление; после активации страница один раз
  // перезагружается и отдаёт новую сборку.
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => { registration.update().catch(() => { /* нет сети */ }); };
      check();
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") check();
      });
    },
  });
}

const root = document.getElementById("root");
if (!root) throw new Error("root missing");

createRoot(root).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>,
);
