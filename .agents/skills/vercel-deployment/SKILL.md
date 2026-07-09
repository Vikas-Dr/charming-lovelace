---
name: vercel-deployment
description: |
  Skill for deploying and managing the Result Dekho VTU project on Vercel.
  Covers deployment config, environment variables, custom domains, and CI/CD.
  Activate when working on deployment, hosting, or infrastructure for this project.
---

# Vercel Deployment Skill — Result Dekho VTU

## Project Setup on Vercel

### Initial Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel

# Production deploy
vercel --prod
```

### Vercel Project Settings
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`
- **Node.js Version**: 18.x or 20.x

## `vercel.json` Configuration

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" }
      ]
    }
  ]
}
```

> **Important**: The `rewrites` rule is critical for React Router (SPA) — it redirects all routes to `index.html` so client-side routing works correctly.

## Environment Variables on Vercel

Set these in the Vercel Dashboard → Project Settings → Environment Variables:

| Variable | Value (example) | Environment |
|---|---|---|
| `VITE_VTU_API_BASE_URL` | `https://api.yourproxy.com` | Production + Preview |
| `VITE_APP_TITLE` | `Result Dekho – VTU` | All |
| `VITE_APP_ENV` | `production` | Production only |

> **Note**: Vite requires `VITE_` prefix for client-side env vars to be exposed in the browser bundle.

## Preview Deployments

Every PR/branch push auto-deploys a preview URL:
- Format: `result-dekho-vtu-{branch}-{username}.vercel.app`
- Useful for testing features before merging to main

## Custom Domain Setup

1. Go to Vercel Dashboard → Project → Settings → Domains
2. Add domain: `resultdekho.in` (or your domain)
3. Point DNS:
   - `A` record → `76.76.19.61` (Vercel IP)
   - or `CNAME` → `cname.vercel-dns.com`
4. Vercel auto-provisions HTTPS via Let's Encrypt

## Performance Optimizations

### Vite Build Optimizations
```js
// vite.config.js
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          router: ['react-router-dom'],
        },
      },
    },
  },
});
```

### Lighthouse Targets
| Metric | Target |
|---|---|
| Performance | ≥ 90 |
| Accessibility | ≥ 95 |
| Best Practices | ≥ 95 |
| SEO | ≥ 90 |

## CI/CD with GitHub

Connect GitHub repo to Vercel for automatic deploys:

1. Vercel Dashboard → New Project → Import Git Repository
2. Select your GitHub repo
3. Configure build settings (auto-detected for Vite)
4. Every push to `main` triggers a production deploy
5. Every PR triggers a preview deploy

## Monitoring

- **Vercel Analytics** — Enable in project dashboard for real user metrics
- **Vercel Speed Insights** — Core Web Vitals tracking
- **Error tracking** — Integrate Sentry or similar if needed

## Rollback

```bash
# List recent deployments
vercel list

# Rollback to a specific deployment
vercel rollback [deployment-url]
```
