<div align="center">
  <img src="./site/assets/koalastuff-logo-128.png" alt="KoalaStuff Logo" width="128" />
  <h1>KoalaStuff Support</h1>
  <p>The support and thank-you page behind <strong><a href="https://support.koalastuff.net">support.koalastuff.net</a></strong> — rate an extension, leave a short message, see where the server costs go, then find the Ko-fi link.</p>

  <p>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License MIT" /></a>
    <img src="https://img.shields.io/badge/Tracking-Zero-success?style=for-the-badge" alt="Zero Tracking" />
    <img src="https://img.shields.io/badge/Build-None%20(static)-blueviolet?style=for-the-badge" alt="No build step" />
  </p>
</div>

> [!NOTE]
> One static page, hand-written HTML/CSS/JS, no build step, no backend, no analytics, no cookies. Same design tokens as the other KoalaStuff product pages (light + dark via `prefers-color-scheme`), strict CSP.

---

## What the page does

1. **Thanks** — the visitor lands on a short thank-you hero instead of an instant redirect to Ko-fi.
2. **Rate an extension** — one card per shipped extension (KoalaSync, KoalaShot) plus a general "Something else" card. A visitor picks 1–5 stars and/or writes a short message; the button opens their own mail app with a pre-filled `mailto:` draft. A "Copy message" button is the fallback when no mail client is configured.
3. **Server costs** — what the money actually pays for: the Hetzner VPS, the domains, the one-time Chrome Web Store registration.
4. **Ko-fi** — the only place support comes in: <https://ko-fi.com/koaladev>.

Nothing on the page sends or stores anything: the feedback text becomes a `mailto:` link that leaves through the visitor's own mail client.

## Configuration (all in `site/index.html`)

| What | Where | Notes |
|---|---|---|
| Feedback address | `<body data-feedback-email="admin@koalastuff.net">` | Rendered into the trust list and used for every `mailto:`. Change it to a dedicated alias (e.g. `support@koalastuff.net`) once that mailbox exists. |
| Monthly total | `<strong data-monthly-cost=""></strong>` in the costs section | Empty = the total line stays hidden. Fill it with a string such as `€ 12 / month` and the line appears with the "per month" note. |
| Extension cards | `#extensions` → `<article class="card ext-card">` | Each card carries its own `<form class="feedback">`; the rating radios are named `rating-<extension id>`. The "Something else" card has no rating field and carries `data-extension="KoalaStuff"`. |
| Cost items | `#costs` → `.grid-3` | Three cards: Server, Domains, Store accounts. Add a fourth card if a cost class appears. |
| Ko-fi URL | `https://ko-fi.com/koaladev` | Header CTA, trust row link and footer link. |

## Local preview

```bash
python3 -m http.server 8123 --directory site
# then open http://localhost:8123/
```

## Deploy (Caddy on the koalastuff.net VPS)

The repo has no build pipeline: `site/` **is** the deployable folder.

1. Copy `site/*` to `/var/www/support` on the VPS.
2. Use `Caddyfile.example` as the `support.koalastuff.net` block (strict CSP, HSTS, immutable asset caching, zstd/gzip).
3. Remove the old `redir https://ko-fi.com/koaladev` block for this host.
4. `_headers` mirrors the same policy for Netlify-style hosts; Caddy reads the `header` blocks from the Caddyfile instead.

## Files

```
site/
  index.html      the whole page
  styles.css      design tokens (light + dark), layout, star rating widget
  main.js         star selection, mailto builder, copy fallback, optional monthly total
  404.html        one-pager 404
  robots.txt      allow all
  sitemap.xml     single URL
  _headers        CSP / cache policy for Netlify-style hosts
  assets/         logo, extension icons
Caddyfile.example production Caddy block
LICENSE           MIT (© 2026 Timo)
```
