import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "cn": path.resolve(__dirname, "./src/lib/cn.ts"),
    },
  },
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
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("leaflet")) {
              return "vendor-leaflet";
            }
            return "vendor";
          }
          if (id.includes("src/utils/i18n.js")) {
            return "i18n-dictionary";
          }
          if (id.includes("src/pages/admin/AdminSystemGovernance.js")) {
            return "admin-governance";
          }
          if (id.includes("src/pages/admin/AdminUsers.js") || id.includes("src/pages/admin/AdminUserAdd.js")) {
            return "admin-users";
          }
          if (id.includes("src/pages/admin/AdminUniversities.js") || id.includes("src/pages/admin/AdminUniversityAdd.js")) {
            return "admin-universities";
          }
          if (id.includes("src/pages/admin/AdminVerification.js")) {
            return "admin-verification";
          }
          if (id.includes("src/pages/admin/")) {
            return "admin-portal";
          }
          if (id.includes("src/pages/uni-admin/")) {
            return "uni-admin-portal";
          }
          if (id.includes("src/pages/passenger/")) {
            return "passenger-portal";
          }
          if (id.includes("src/pages/rider/")) {
            return "rider-portal";
          }
          if (
            id.includes("src/pages/Home.js") ||
            id.includes("src/pages/About.js") ||
            id.includes("src/pages/Contact.js") ||
            id.includes("src/pages/FAQ.js") ||
            id.includes("src/pages/HowItWorks.js") ||
            id.includes("src/pages/SafetyGuidelines.js") ||
            id.includes("src/pages/TermsOfService.js") ||
            id.includes("src/pages/PrivacyPolicy.js") ||
            id.includes("src/pages/Impact.js")
          ) {
            return "public-pages";
          }
          if (id.includes("src/components/LiveRideMap.js")) {
            return "map-components";
          }
          if (id.includes("src/pages/BecomeRider.js")) {
            return "rider-application";
          }
          if (id.includes("src/pages/OfferRide.js") || id.includes("src/pages/FindRide.js") || id.includes("src/pages/RideDetails.js")) {
            return "ride-booking";
          }
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
