import { defineConfig, type Plugin } from "vite";
import { injectDotPageLayout } from "./src/page-layout";

type RewritableRequest = {
  url?: string;
};

function serveDirectoryIndexWithoutTrailingSlash(): Plugin {
  const rewrite = (req: RewritableRequest) => {
    const raw = req.url ?? "";
    const queryIndex = raw.indexOf("?");
    const path = queryIndex === -1 ? raw : raw.slice(0, queryIndex);
    const query = queryIndex === -1 ? "" : raw.slice(queryIndex);

    if (path === "/guides/port-forwarding") {
      req.url = `/guides/port-forwarding/${query}`;
      return;
    }
    if (path === "/guides/quick-start") {
      req.url = `/guides/quick-start/${query}`;
      return;
    }
    if (path === "/guides") {
      req.url = `/guides/${query}`;
      return;
    }
    if (path === "/releases") {
      req.url = `/releases/${query}`;
    }
  };

  return {
    name: "serve-directory-index-without-trailing-slash",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req as RewritableRequest);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req as RewritableRequest);
        next();
      });
    },
  };
}

function applyDotPageLayout(): Plugin {
  return {
    name: "apply-dot-page-layout",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return injectDotPageLayout(html);
      },
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [serveDirectoryIndexWithoutTrailingSlash(), applyDotPageLayout()],
  build: {
    outDir: "out",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: "index.html",
        guides: "guides/index.html",
        quickStart: "guides/quick-start/index.html",
        portForwarding: "guides/port-forwarding/index.html",
        releases: "releases/index.html",
      },
    },
  },
});
