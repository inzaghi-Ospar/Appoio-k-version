import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { registerServiceWorker, isPushSupported } from "./lib/push-notifications";
import "./globals.css";

if (isPushSupported()) {
  registerServiceWorker();
}

const rootElement = document.getElementById("root")!;

// Adiciona um fallback visual imediato para diagnóstico
rootElement.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#333;">Carregando app...</div>';

createRoot(rootElement).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
