# ServerForge

Product page for ServerForge, a Windows-first Tauri desktop app for creating and managing local Minecraft server instances. Version 0.1.0. Early software.

There is no public installer. “Get the app” explains that and does not download anything.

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

The port-forwarding guide is a static page at `/guides/port-forwarding`. A production build writes `out/guides/port-forwarding.html` and `out/guides/port-forwarding/index.html`, and `public/_redirects` keeps that exact path resolving on Cloudflare Pages, so a direct load or refresh does not 404.

## Cloudflare Pages

`wrangler.toml` sets the Pages output directory to `out/` and the project name to `serverforge`. It does not attach a custom domain. `serverforge.scorppu.ltd` is not live. This repository does not deploy from these instructions.
