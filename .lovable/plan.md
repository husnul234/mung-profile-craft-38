

# Add `_redirects` file for Cloudflare Pages SPA routing

## Problem
Cloudflare Pages needs a `_redirects` file in the build output to handle SPA routing correctly. Without it, direct URL access or refresh returns HTML instead of JS/CSS assets.

## Change

### Create `public/_redirects`
Add a single-line file:
```
/*  /index.html  200
```

Vite automatically copies everything in `public/` to `dist/` during build, so this file will be included in the final output.

No other file changes needed.

