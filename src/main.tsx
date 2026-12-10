import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import { ThemeProvider } from "./theme";
import "./index.css";

if (import.meta.env.PROD) {
  // skipWaiting уже в воркере: при обновлении страница один раз перезагрузится и отдаст новую версию.
  registerSW({ immediate: true });
}

const root = document.getElementById("root");
if (!root) throw new Error("root missing");

createRoot(root).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>,
);
