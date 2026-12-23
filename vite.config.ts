import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

function emitGuidePrettyUrl(): Plugin {
  return {
    name: "emit-guide-pretty-url",
    closeBundle() {
      const from = resolve("out/guides/port-forwarding/index.html");
      const to = resolve("out/guides/port-forwarding.html");
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(from, to);
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [emitGuidePrettyUrl()],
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
