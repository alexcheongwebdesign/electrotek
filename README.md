# Electrotek website

Preview of the Electrotek website: Glint AI, equipment connectivity, Cimetrix SDKs, engineering and support.
Built with TanStack Start (React), TypeScript and Tailwind CSS.

## Run it

Needs Node.js 22.

```
npm install
npm run build
npm start          # http://localhost:3000 (set PORT to change it)
```

## GitHub Pages

The `gh-pages` branch holds the finished pages. To rebuild them:

```
PAGES_BASE=/electrotek/ npm run build
PAGES_BASE=/electrotek/ npm run export     # writes dist/
```

## Vercel

`vercel.json` holds the settings: Vercel builds the `main` branch and serves the finished pages in `dist/` from the root address.

## Good to know

- Search engines are kept out (`NOINDEX` in `src/lib/site.ts` and `public/robots.txt`).
- The contact form checks its fields but sends nothing.
- Third-party notices are in `NOTICES.txt`. Site content, logos and pictures are not licensed for reuse.
