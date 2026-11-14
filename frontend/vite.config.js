import { defineConfig } from "vite";

const backendTarget = process.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

const createProxyConfig = () => ({
  target: backendTarget,
  changeOrigin: true,
  secure: false,
  configure: (proxy, _options) => {
    proxy.on("error", (err, req, res) => {
      console.warn(`[Vite Proxy] Backend connection error for ${req.url}: ${err.message}`);
      if (res && !res.headersSent && typeof res.writeHead === "function") {
        res.writeHead(503, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            error: {
              status_code: 503,
              message: `Backend service is unreachable at ${backendTarget}. Please ensure the FastAPI backend is running.`,
              code: "BACKEND_UNREACHABLE",
            },
          })
        );
      }
    });
  },
});

export default defineConfig({
  server: {
    port: 5173,
    host: true,
    proxy: {
      "/api": createProxyConfig(),
    },
  },
  preview: {
    port: 5173,
    host: true,
    proxy: {
      "/api": createProxyConfig(),
    },
  },
});
