# Andrew Romanov — Engineering Studio (`andrewromanov.dev`)

Production source code for **[andrewromanov.dev](https://andrewromanov.dev)** — a multilingual (`RU` / `EN` / `DE` / `ZH`) Web & Mobile engineering portfolio, architectural case-study archive, engineering journal, and interactive 10-section brief studio.

## Stack & Architecture

- **Core:** React 19, TypeScript 5.8, Vite 6
- **3D & Motion:** Custom WebGL (`OGL`) & procedural GLSL shaders (`60 FPS` frame-budgeted morphing scenes, `Lenis` smooth scroll choreography, `prefers-reduced-motion` support & graceful fallback)
- **Edge Routing & Hosting:** Cloudflare Workers (`worker.mjs` + `wrangler.jsonc`) with automatic edge locale detection (`cookie` / crawler UA / `Accept-Language` / geo), canonical `/ru/*`, `/en/*`, `/de/*`, `/zh/*` URLs, dynamic `hreflang` / Open Graph / `JSON-LD` (`Person` + `WebSite`), `sitemap.xml`, `robots.txt`
- **Visual System:** Matte Obsidian (`#070709`), Swiss architectural grid, fluid editorial typography (`Syne`, `Inter`, `JetBrains Mono`)
- **Client-Side Brief Engine:** Synchronized Express Brief + 10-section Project Brief modal with `localStorage` draft persistence and zero-backend A4 PDF generation (`src/briefPdfGenerator.ts`)

## License

Copyright (c) 2026 Andrew Romanov. **All Rights Reserved** — see [LICENSE](./LICENSE). Source code is published strictly for viewing, code review, and personal evaluation.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

Static output is emitted to `dist/` with SPA fallback rules pre-configured for **Cloudflare Pages** (`public/_redirects`) and **Vercel** (`vercel.json`).

## Project Structure

- `src/content.ts` — typed bilingual (`RU` / `EN`) content dictionary, case studies, R&D mobile specs, FAQ, and engineering journal articles
- `src/HomePage.tsx` / `src/WorkPage.tsx` — web & mobile flagship showcases (`MindFlow`, `Messenger`, commercial web launches)
- `src/AboutExperience.tsx` / `src/AboutMorphWorld.tsx` — interactive 3D scroll world, 4-stage personal story drawer, and engineering toolkit deck
- `src/JournalPage.tsx` — full-text searchable engineering journal with syntax-highlighted architecture snippets
- `src/ContactPage.tsx` / `src/ContactBriefModal.tsx` / `src/briefPdfGenerator.ts` — direct telemetry channels, synchronized brief state, and PDF dossier export

## Contact

- **Website:** [https://andrewromanov.dev](https://andrewromanov.dev)
- **Telegram:** [t.me/Andrew_Romanov_SPB](https://t.me/Andrew_Romanov_SPB)
- **Email:** [andrewhaskov@gmail.com](mailto:andrewhaskov@gmail.com)
- **GitHub:** [github.com/andrewcaulaincourt](https://github.com/andrewcaulaincourt)
- **LinkedIn:** [linkedin.com/in/andrew-romanov-dev](https://www.linkedin.com/in/andrew-romanov-dev/)
