# gojopal studio — gojopal.ca

Official website for **gojopal studio** ([gojopal.ca](https://gojopal.ca)), an independent Canadian studio building AI-assisted apps, web pages, and games—featuring **Laureate** (`com.laureate.nobelapp`), a searchable Nobel Prize archive and suite of 6 daily word & trivia games.

## Structure

- `public/index.html` — Studio homepage, AI-assisted capabilities, and interactive **Laureate** showcase
- `public/privacy/index.html` — Privacy Policy for Laureate (`com.laureate.nobelapp`) and gojopal studio (Google Play Console ready)
- `public/support/index.html` — Help & Support FAQ with instant search, category filters, and bug report template
- `public/404.html` — Custom 404 page
- `public/assets/` — Vanilla CSS design system, client-side JS, SVG favicon, and optimized editorial visuals
- `wrangler.jsonc` — Cloudflare Workers Static Assets deployment configuration

## Local Development & Deployment

```bash
npm install
npm run dev      # Preview locally with Wrangler
npm run deploy   # Deploy to Cloudflare Workers (gojopal)
```
