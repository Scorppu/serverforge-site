# ServerForge

Product page for ServerForge, a Tauri desktop app for creating and managing local Minecraft server instances. Version 0.1.0. Early software.

There is no public installer. The download button explains that and does not download anything.

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

`npm run dev` starts the local site.

`npm run build` writes the static site to `out/`.

`npm run preview` serves the `out/` build locally.

The guides index is a static page at `/guides/`. The quick start guide is a static page at `/guides/quick-start`. The port-forwarding guide is a static page at `/guides/port-forwarding`. The releases page is a static page at `/releases/` and links to the future GitHub repository that will hold the builds. A production build writes `out/guides/index.html`, `out/guides/quick-start/index.html`, `out/guides/port-forwarding/index.html`, and `out/releases/index.html`. `public/_redirects` proxies `/guides`, `/guides/quick-start`, `/guides/port-forwarding`, and `/releases` to those directories with status 200, so a direct load or refresh stays on the app URL. Do not rewrite those paths to a `.html` file: Cloudflare Pages canonicalizes `.html` URLs back to the extensionless path and can loop.

## Cloudflare Pages

`wrangler.toml` sets the Pages output directory to `out/` and the project name to `serverforge`. It does not attach a custom domain. `serverforge.scorppu.ltd` is not live. This repository does not deploy from these instructions.
