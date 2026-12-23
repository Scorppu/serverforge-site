import { defineConfig, type Plugin } from "vite";

function serveGuideWithoutTrailingSlash(): Plugin {
  const rewrite = (req: { url?: string }) => {
    if (req.url === "/guides/port-forwarding" || req.url?.startsWith("/guides/port-forwarding?")) {
      req.url = req.url.replace("/guides/port-forwarding", "/guides/port-forwarding/");
    }
  };

  return {
    name: "serve-guide-without-trailing-slash",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req);
        next();
      });
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [serveGuideWithoutTrailingSlash()],
  build: {
    outDir: "out",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: "index.html",
        portForwarding: "guides/port-forwarding/index.html",
      },
    },
  },
});
